import test from 'node:test';
import assert from 'node:assert/strict';
import { estimatePrice, translatePlainNeed } from '../src/lib/needTranslator.js';
import { findSmartAlternatives, scoreMatch } from '../src/lib/matching.js';
import {
  evaluateBookingCancellation,
  evaluateContractCancellation,
  generateDaySlots,
} from '../src/lib/policies.js';
import { isValidEmail, validatePasswordStrength } from '../src/lib/validation.js';

test('Plain-language translator converts bakery website need into Technology project & estimate', () => {
  const res = translatePlainNeed('I want customers to order cakes from my bakery online urgently');
  assert.equal(res.recognized, true);
  assert.equal(res.category, 'Technology');
  assert.ok(res.skills.includes('React.js'));
  assert.ok(res.estimate.min > 0 && res.estimate.max > res.estimate.min);
  assert.equal(res.estimate.suggestedMilestones.length, 3);
});

test('Price estimator scales upward with complexity and duration', () => {
  const low = estimatePrice({ category: 'Technology', complexity: 'low', durationLabel: '3-5 Days' });
  const high = estimatePrice({ category: 'Technology', complexity: 'high', durationLabel: '1-3 Months' });
  assert.ok(high.min > low.max);
});

test('BridgeMatch 5-factor scoring weights Skills(40), Exp(25), Rating(15), Budget(15), Avail(5)', () => {
  const project = { skills: ['React.js', 'Node.js'], experienceLevel: '2-4', budgetMin: 8000, budgetMax: 15000 };
  const strong = { skills: ['React.js', 'Node.js', 'MongoDB'], experienceYears: 4, ratingAvg: 4.9, hourlyRateMin: 1000, completedCount: 5, verified: true };
  const weak = { skills: ['Photoshop'], experienceYears: 1, ratingAvg: 3.5, hourlyRateMin: 2500, completedCount: 0 };

  const s1 = scoreMatch({ project, provider: strong, availability: { busy: false } });
  const s2 = scoreMatch({ project, provider: weak, availability: { busy: true } });

  assert.ok(s1.score > s2.score);
  assert.equal(s1.breakdown.skills, 40);
  assert.equal(s1.breakdown.availability, 5);
  assert.equal(s2.breakdown.availability, 1);
  assert.ok(s1.reasons.length >= 4);
});

test('Smart Alternative Finder ranks remote/same-sector options cleanly', () => {
  const alt = findSmartAlternatives({
    services: [
      { _id: '1', title: 'React Storefront', category: 'Technology', workModes: ['remote'], ratingAvg: 4.9, city: 'Surat' },
      { _id: '2', title: 'Plumbing Fix', category: 'Home Services', workModes: ['onsite'], ratingAvg: 4.5, city: 'Anand' },
    ],
    category: 'Technology',
    query: 'store',
    city: 'Ahmedabad',
  });
  assert.equal(alt.services[0].service._id, '1');
});

test('Booking cancellation rules auto-approve pending and >=24h accepted bookings', () => {
  const pending = evaluateBookingCancellation({
    booking: { status: 'pending', paymentStatus: 'escrow', priceAgreed: 5000, date: '2026-12-20', timeSlot: '10:00' },
    actorRole: 'customer',
  });
  assert.equal(pending.autoApproved, true);
  assert.equal(pending.eligibleRefundPercent, 100);

  const now = new Date('2026-12-14T10:00:00');
  const near = evaluateBookingCancellation({
    booking: { status: 'accepted', paymentStatus: 'escrow', priceAgreed: 4000, date: '2026-12-14', timeSlot: '15:00' },
    actorRole: 'customer',
    now,
  });
  assert.equal(near.autoApproved, false);
  assert.equal(near.status, 'pending');
});

test('Contract cancellation calculates pro-rata refund from unapproved milestones', () => {
  const res = evaluateContractCancellation({
    contract: {
      status: 'active',
      agreedPrice: 10000,
      escrowFunded: true,
      milestones: [
        { amount: 3000, status: 'approved' },
        { amount: 7000, status: 'pending' },
      ],
    },
  });
  assert.equal(res.eligibleRefundPercent, 70);
  assert.equal(res.eligibleRefundAmount, 7000);
});

test('Slot generator blocks booked slots, blocked slots, and holidays', () => {
  const slots = generateDaySlots({
    availability: {
      busy: false,
      slotMinutes: 60,
      weeklyHours: [{ day: 1, enabled: true, start: '09:00', end: '12:00' }],
      holidays: ['2026-12-25'],
      blockedSlots: [{ date: '2026-12-21', timeSlot: '11:00' }],
    },
    dateStr: '2026-12-21', // Monday
    activeBookings: [{ date: '2026-12-21', timeSlot: '09:00', status: 'accepted' }],
  });
  assert.equal(slots.length, 3);
  assert.equal(slots[0].available, false); // 09:00 booked
  assert.equal(slots[1].available, true);  // 10:00 free
  assert.equal(slots[2].available, false); // 11:00 blocked
});

test('Password and email validation enforce all security requirements', () => {
  assert.equal(isValidEmail('maitri@skillbridge.in'), true);
  assert.equal(isValidEmail('invalid-email'), false);

  const weakShort = validatePasswordStrength('Ab1!');
  assert.equal(weakShort.valid, false);
  assert.equal(weakShort.checks.minLength, false);

  const noSpecial = validatePasswordStrength('SkillBridge123');
  assert.equal(noSpecial.valid, false);
  assert.equal(noSpecial.checks.special, false);

  const strong = validatePasswordStrength('SkillBridge@2026');
  assert.equal(strong.valid, true);
});
