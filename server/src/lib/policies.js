/**
 * Cancellation Policy Engine, Pro-Rata Contract Refund Calculator,
 * Slot Availability Generator, and Trust Passport Scoring.
 */

export const DEFAULT_WEEKLY_HOURS = [
  { day: 0, enabled: false, start: '10:00', end: '16:00' }, // Sunday
  { day: 1, enabled: true, start: '09:00', end: '18:00' },
  { day: 2, enabled: true, start: '09:00', end: '18:00' },
  { day: 3, enabled: true, start: '09:00', end: '18:00' },
  { day: 4, enabled: true, start: '09:00', end: '18:00' },
  { day: 5, enabled: true, start: '09:00', end: '18:00' },
  { day: 6, enabled: true, start: '10:00', end: '16:00' },
];

export function evaluateBookingCancellation({ booking, actorRole, now = new Date() }) {
  if (!booking) throw new Error('Booking not found');
  if (['completed', 'cancelled', 'rejected'].includes(booking.status)) {
    return { allowed: false, reason: `Bookings with status "${booking.status}" cannot be cancelled.` };
  }

  const paid = ['paid', 'escrow'].includes(booking.paymentStatus);
  const amount = Number(booking.priceAgreed || 0);

  if (booking.status === 'pending') {
    return {
      allowed: true,
      autoApproved: true,
      status: 'approved',
      policyRule: 'Pending bookings auto-approve immediately with 100% refund if paid.',
      refundEligible: paid && amount > 0,
      eligibleRefundPercent: paid ? 100 : 0,
      eligibleRefundAmount: paid ? amount : 0,
    };
  }

  if (actorRole === 'provider') {
    return {
      allowed: true,
      autoApproved: true,
      status: 'approved',
      policyRule: 'Provider-initiated cancellation auto-approves with 100% refund eligibility.',
      refundEligible: paid && amount > 0,
      eligibleRefundPercent: paid ? 100 : 0,
      eligibleRefundAmount: paid ? amount : 0,
    };
  }

  if (booking.status === 'in_progress') {
    return {
      allowed: true,
      autoApproved: false,
      status: 'pending',
      policyRule: 'In-progress bookings require review before settlement or refund.',
      refundEligible: paid && amount > 0,
      eligibleRefundPercent: paid ? 50 : 0,
      eligibleRefundAmount: paid ? Math.round(amount * 0.5) : 0,
    };
  }

  // Accepted booking: check 24-hour window
  const slotDateTime = new Date(`${booking.date}T${booking.timeSlot || '09:00'}:00`);
  const hoursUntilSlot = (slotDateTime.getTime() - now.getTime()) / (1000 * 60 * 60);

  if (Number.isNaN(hoursUntilSlot) || hoursUntilSlot >= 24) {
    return {
      allowed: true,
      autoApproved: true,
      status: 'approved',
      policyRule: 'Cancelled >= 24 hours before appointment — auto-approved with 100% refund eligibility.',
      refundEligible: paid && amount > 0,
      eligibleRefundPercent: paid ? 100 : 0,
      eligibleRefundAmount: paid ? amount : 0,
    };
  }

  return {
    allowed: true,
    autoApproved: false,
    status: 'pending',
    policyRule: 'Cancelled < 24 hours before appointment — requires provider/admin review (up to 75% refund).',
    refundEligible: paid && amount > 0,
    eligibleRefundPercent: paid ? 75 : 0,
    eligibleRefundAmount: paid ? Math.round(amount * 0.75) : 0,
  };
}

export function evaluateContractCancellation({ contract }) {
  if (!contract) throw new Error('Contract not found');
  if (['completed', 'cancelled'].includes(contract.status)) {
    return { allowed: false, reason: `Contracts with status "${contract.status}" cannot be cancelled.` };
  }

  const agreed = Number(contract.agreedPrice || 0);
  const approvedTotal = (contract.milestones || [])
    .filter((m) => m.status === 'approved')
    .reduce((sum, m) => sum + Number(m.amount || 0), 0);

  const unapprovedAmount = Math.max(0, agreed - approvedTotal);
  const eligibleRefundPercent = agreed > 0 ? Math.round((unapprovedAmount / agreed) * 100) : 0;
  const paidOrEscrowed = Boolean(contract.escrowFunded);

  return {
    allowed: true,
    autoApproved: false,
    status: 'pending',
    policyRule: `Pro-rata refund calculated from unapproved milestones (${eligibleRefundPercent}% of ₹${agreed.toLocaleString('en-IN')}).`,
    refundEligible: paidOrEscrowed && unapprovedAmount > 0,
    eligibleRefundPercent: paidOrEscrowed ? eligibleRefundPercent : 0,
    eligibleRefundAmount: paidOrEscrowed ? unapprovedAmount : 0,
  };
}

export function generateDaySlots({ availability, dateStr, activeBookings = [] }) {
  if (!dateStr) return [];
  if (availability?.busy) return [];
  if ((availability?.holidays || []).includes(dateStr)) return [];

  const parsedDate = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsedDate.getTime())) return [];
  const dayIndex = parsedDate.getDay();

  const hoursList = availability?.weeklyHours?.length ? availability.weeklyHours : DEFAULT_WEEKLY_HOURS;
  const dayConf = hoursList.find((w) => Number(w.day) === dayIndex);
  if (!dayConf || !dayConf.enabled) return [];

  const toMins = (hhmm) => {
    const [h, m] = String(hhmm || '09:00').split(':').map(Number);
    return h * 60 + (m || 0);
  };
  const toLabel = (mins) => {
    const h = String(Math.floor(mins / 60)).padStart(2, '0');
    const m = String(mins % 60).padStart(2, '0');
    return `${h}:${m}`;
  };

  const step = Math.max(30, Number(availability?.slotMinutes || 60));
  const startM = toMins(dayConf.start);
  const endM = toMins(dayConf.end);
  const blockedSet = new Set(
    (availability?.blockedSlots || []).filter((b) => b.date === dateStr).map((b) => b.timeSlot)
  );
  const bookedSet = new Set(
    activeBookings.filter((b) => b.date === dateStr && ['pending', 'accepted', 'in_progress'].includes(b.status)).map((b) => b.timeSlot)
  );

  const slots = [];
  for (let m = startM; m + step <= endM; m += step) {
    const label = toLabel(m);
    const blocked = blockedSet.has(label);
    const booked = bookedSet.has(label);
    slots.push({
      timeSlot: label,
      available: !blocked && !booked,
      status: booked ? 'booked' : blocked ? 'blocked' : 'available',
    });
  }
  return slots;
}

export function computeTrustScore(user) {
  let score = 40; // Base registered account
  if (user.verified || user.verificationStatus === 'approved') score += 25;
  if ((user.verificationDocs || []).length > 0) score += 8;
  if (user.bio && user.bio.length > 25) score += 7;
  if (Number(user.completedCount || 0) > 0) score += Math.min(10, Number(user.completedCount) * 2);
  if (Number(user.ratingAvg || 0) >= 4.5 && Number(user.reviewCount || 0) > 0) score += 10;
  return Math.min(100, score);
}
