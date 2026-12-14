import { Router } from 'express';
import {
  Availability,
  Booking,
  Cancellation,
  PaymentTransaction,
  RefundRequest,
  Review,
  Service,
  User,
} from '../models.js';
import { requireAuth, requireRole } from '../lib/auth.js';
import { evaluateBookingCancellation, generateDaySlots } from '../lib/policies.js';
import { pushNotification } from '../lib/notify.js';

export const bookingsRouter = Router();

const makeRef = (prefix) => `${prefix}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

bookingsRouter.post('/bookings', requireAuth, requireRole('customer', 'business'), async (req, res, next) => {
  try {
    const { serviceId, date, timeSlot, groupSize = 1, workMode = 'onsite', city = '', customAnswers = {}, notes = '' } = req.body;
    if (!serviceId || !date || !timeSlot) {
      return res.status(400).json({ error: 'Service, date, and time slot are required.' });
    }
    const service = await Service.findById(serviceId).populate('provider');
    if (!service || !service.active) return res.status(404).json({ error: 'Service not found.' });
    if (String(service.provider._id) === String(req.user._id)) {
      return res.status(400).json({ error: 'You cannot book your own service.' });
    }

    const [avail, activeBookings] = await Promise.all([
      Availability.findOne({ provider: service.provider._id }),
      Booking.find({ provider: service.provider._id, date, status: { $in: ['pending', 'accepted', 'in_progress'] } }),
    ]);

    const slots = generateDaySlots({ availability: avail, dateStr: date, activeBookings });
    const matchedSlot = slots.find((s) => s.timeSlot === timeSlot);
    if (!matchedSlot || !matchedSlot.available) {
      return res.status(409).json({
        error: 'That time slot is no longer available. Please choose another slot or view smart alternatives.',
      });
    }

    const basePrice = Number(service.priceMin || 0);
    const qty = Math.max(1, Number(groupSize || 1));
    const priceAgreed = qty > 1 ? Math.round(basePrice * (1 + (qty - 1) * 0.7)) : basePrice;

    const booking = await Booking.create({
      customer: req.user._id,
      provider: service.provider._id,
      service: service._id,
      date,
      timeSlot,
      groupSize: qty,
      workMode,
      city: city || service.city,
      customAnswers,
      notes,
      priceAgreed,
    });

    await Service.updateOne({ _id: service._id }, { $inc: { bookingCount: 1 } });

    await pushNotification({
      userId: service.provider._id,
      type: 'booking',
      title: 'New Booking Request',
      text: `${req.user.name} requested "${service.title}" on ${date} at ${timeSlot}.`,
      link: `/app/bookings/${booking._id}`,
    });

    res.status(201).json(booking);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'Double-booking prevented: slot was just reserved by another customer.' });
    }
    return next(err);
  }
});

bookingsRouter.get('/bookings', requireAuth, async (req, res, next) => {
  try {
    const query =
      req.user.role === 'admin'
        ? {}
        : { $or: [{ customer: req.user._id }, { provider: req.user._id }] };
    const bookings = await Booking.find(query)
      .populate('customer', 'name email avatar city role')
      .populate('provider', 'name businessName email avatar city role verified')
      .populate('service', 'title category subcategory priceType coverImage')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    next(err);
  }
});

bookingsRouter.get('/bookings/:id', requireAuth, async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('customer', 'name email avatar city phone')
      .populate('provider', 'name businessName email avatar city phone verified ratingAvg')
      .populate('service');
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    const isParticipant =
      req.user.role === 'admin' ||
      String(booking.customer._id) === String(req.user._id) ||
      String(booking.provider._id) === String(req.user._id);
    if (!isParticipant) return res.status(403).json({ error: 'Access denied' });

    const cancellation = await Cancellation.findOne({ targetType: 'booking', targetId: booking._id }).sort({ createdAt: -1 });
    const refund = cancellation ? await RefundRequest.findOne({ cancellation: cancellation._id }) : null;

    res.json({ booking, cancellation, refund });
  } catch (err) {
    next(err);
  }
});

bookingsRouter.post('/bookings/:id/status', requireAuth, async (req, res, next) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findById(req.params.id).populate('service', 'title');
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    const isProvider = String(booking.provider) === String(req.user._id);
    if (!isProvider && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only the service provider can update booking status.' });
    }

    const transitions = {
      pending: ['accepted', 'rejected'],
      accepted: ['in_progress', 'completed'],
      in_progress: ['completed'],
    };
    if (!transitions[booking.status]?.includes(status)) {
      return res.status(400).json({ error: `Cannot transition booking from ${booking.status} to ${status}.` });
    }

    booking.status = status;
    await booking.save();

    if (status === 'completed') {
      await User.updateOne({ _id: booking.provider }, { $inc: { completedCount: 1 } });
      if (booking.paymentStatus === 'escrow') {
        booking.paymentStatus = 'paid';
        await booking.save();
        await User.updateOne({ _id: booking.provider }, { $inc: { walletBalance: booking.priceAgreed } });
        await PaymentTransaction.create({
          user: booking.provider,
          counterparty: booking.customer,
          targetType: 'booking',
          targetId: booking._id,
          kind: 'milestone_release',
          amount: booking.priceAgreed,
          reference: booking.paymentRef || makeRef('SIM'),
          status: 'completed',
          description: `Released booking escrow for "${booking.service?.title || 'Service'}"`,
        });
      }
    }

    await pushNotification({
      userId: booking.customer,
      type: 'booking',
      title: 'Booking Status Updated',
      text: `Your booking for "${booking.service?.title || 'Service'}" is now ${status.replace('_', ' ')}.`,
      link: `/app/bookings/${booking._id}`,
    });

    res.json(booking);
  } catch (err) {
    next(err);
  }
});

bookingsRouter.post('/bookings/:id/reschedule', requireAuth, async (req, res, next) => {
  try {
    const { date, timeSlot, reason = 'Schedule update' } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    const isParticipant =
      String(booking.customer) === String(req.user._id) || String(booking.provider) === String(req.user._id);
    if (!isParticipant) return res.status(403).json({ error: 'Access denied' });
    if (!['pending', 'accepted'].includes(booking.status)) {
      return res.status(400).json({ error: 'Only pending or accepted bookings can be rescheduled.' });
    }

    const [avail, activeBookings] = await Promise.all([
      Availability.findOne({ provider: booking.provider }),
      Booking.find({
        _id: { $ne: booking._id },
        provider: booking.provider,
        date,
        status: { $in: ['pending', 'accepted', 'in_progress'] },
      }),
    ]);

    const slots = generateDaySlots({ availability: avail, dateStr: date, activeBookings });
    if (!slots.some((s) => s.timeSlot === timeSlot && s.available)) {
      return res.status(409).json({ error: 'Selected new slot is unavailable.' });
    }

    booking.rescheduleHistory.push({
      fromDate: booking.date,
      fromSlot: booking.timeSlot,
      toDate: date,
      toSlot: timeSlot,
      by: req.user._id,
      reason,
    });
    booking.date = date;
    booking.timeSlot = timeSlot;
    await booking.save();

    const recipientId = String(booking.customer) === String(req.user._id) ? booking.provider : booking.customer;
    await pushNotification({
      userId: recipientId,
      type: 'booking',
      title: 'Booking Rescheduled',
      text: `Booking moved to ${date} at ${timeSlot} (${reason}).`,
      link: `/app/bookings/${booking._id}`,
    });

    res.json(booking);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: 'New slot conflict detected.' });
    return next(err);
  }
});

bookingsRouter.post('/bookings/:id/pay', requireAuth, async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('service', 'title');
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    if (String(booking.customer) !== String(req.user._id)) {
      return res.status(403).json({ error: 'Only the customer can fund booking escrow.' });
    }
    if (['escrow', 'paid'].includes(booking.paymentStatus)) {
      return res.status(400).json({ error: 'Booking is already paid.' });
    }
    if (req.user.walletBalance < booking.priceAgreed) {
      return res.status(400).json({ error: 'Insufficient simulated wallet balance. Top up your wallet first.' });
    }

    const reference = makeRef('SIM');
    req.user.walletBalance -= booking.priceAgreed;
    await req.user.save();

    booking.paymentStatus = booking.status === 'completed' ? 'paid' : 'escrow';
    booking.paymentRef = reference;
    await booking.save();

    if (booking.status === 'completed') {
      await User.updateOne({ _id: booking.provider }, { $inc: { walletBalance: booking.priceAgreed } });
    }

    await PaymentTransaction.create({
      user: req.user._id,
      counterparty: booking.provider,
      targetType: 'booking',
      targetId: booking._id,
      kind: 'booking_payment',
      amount: booking.priceAgreed,
      reference,
      status: booking.status === 'completed' ? 'completed' : 'escrow',
      description: `Escrow payment for "${booking.service?.title || 'Service'}"`,
    });

    await pushNotification({
      userId: booking.provider,
      type: 'payment',
      title: 'Escrow Payment Funded',
      text: `Customer funded ₹${booking.priceAgreed.toLocaleString('en-IN')} into SkillBridge escrow (${reference}).`,
      link: `/app/bookings/${booking._id}`,
    });

    res.json({ booking, reference, walletBalance: req.user.walletBalance });
  } catch (err) {
    next(err);
  }
});

bookingsRouter.post('/bookings/:id/review', requireAuth, async (req, res, next) => {
  try {
    const { rating, comment = '', tags = [] } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    if (String(booking.customer) !== String(req.user._id)) {
      return res.status(403).json({ error: 'Only the customer can leave a booking review.' });
    }
    if (booking.status !== 'completed') {
      return res.status(400).json({ error: 'You can review a booking after it is marked completed.' });
    }
    if (booking.reviewed) return res.status(400).json({ error: 'Already reviewed.' });

    const review = await Review.create({
      author: req.user._id,
      provider: booking.provider,
      service: booking.service,
      targetType: 'booking',
      targetId: booking._id,
      rating: Math.max(1, Math.min(5, Number(rating || 5))),
      tags: Array.isArray(tags) ? tags : [],
      comment,
    });
    booking.reviewed = true;
    await booking.save();

    const allReviews = await Review.find({ provider: booking.provider });
    const avg = allReviews.reduce((s, r) => s + r.rating, 0) / Math.max(1, allReviews.length);
    await User.updateOne({ _id: booking.provider }, { ratingAvg: Number(avg.toFixed(1)), reviewCount: allReviews.length });
    await Service.updateOne({ _id: booking.service }, { ratingAvg: Number(avg.toFixed(1)), reviewCount: allReviews.length });

    res.status(201).json(review);
  } catch (err) {
    next(err);
  }
});

bookingsRouter.post('/bookings/:id/cancel', requireAuth, async (req, res, next) => {
  try {
    const { reason = 'Schedule changed' } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    const isCustomer = String(booking.customer) === String(req.user._id);
    const isProvider = String(booking.provider) === String(req.user._id);
    if (!isCustomer && !isProvider && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const evalRes = evaluateBookingCancellation({
      booking,
      actorRole: isProvider ? 'provider' : 'customer',
    });
    if (!evalRes.allowed) return res.status(400).json({ error: evalRes.reason });

    const cancellation = await Cancellation.create({
      targetType: 'booking',
      targetId: booking._id,
      requestedBy: req.user._id,
      otherParty: isCustomer ? booking.provider : booking.customer,
      reason,
      policyRule: evalRes.policyRule,
      autoApproved: evalRes.autoApproved,
      status: evalRes.status,
      refundEligible: evalRes.refundEligible,
      eligibleRefundPercent: evalRes.eligibleRefundPercent,
      eligibleRefundAmount: evalRes.eligibleRefundAmount,
      ...(evalRes.autoApproved ? { resolvedBy: req.user._id, resolvedAt: new Date() } : {}),
    });

    if (evalRes.autoApproved) {
      booking.status = 'cancelled';
      await booking.save();
    }

    await pushNotification({
      userId: isCustomer ? booking.provider : booking.customer,
      type: 'cancellation',
      title: evalRes.autoApproved ? 'Booking Cancelled' : 'Cancellation Requested',
      text: `${req.user.name} initiated cancellation (${evalRes.policyRule})`,
      link: '/app/cancellations',
    });

    res.status(201).json({ cancellation, booking });
  } catch (err) {
    next(err);
  }
});

bookingsRouter.get('/cancellations', requireAuth, async (req, res, next) => {
  try {
    const query =
      req.user.role === 'admin'
        ? {}
        : { $or: [{ requestedBy: req.user._id }, { otherParty: req.user._id }] };
    const list = await Cancellation.find(query)
      .populate('requestedBy', 'name role city')
      .populate('otherParty', 'name role city')
      .sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    next(err);
  }
});

bookingsRouter.post('/cancellations/:id/resolve', requireAuth, async (req, res, next) => {
  try {
    const { decision } = req.body;
    const cancel = await Cancellation.findById(req.params.id);
    if (!cancel) return res.status(404).json({ error: 'Cancellation not found' });
    if (cancel.status !== 'pending') return res.status(400).json({ error: 'Already resolved.' });

    const canResolve = req.user.role === 'admin' || String(cancel.otherParty) === String(req.user._id);
    if (!canResolve) return res.status(403).json({ error: 'Only the counterparty or admin can resolve.' });

    cancel.status = decision === 'approve' ? 'approved' : 'rejected';
    cancel.resolvedBy = req.user._id;
    cancel.resolvedAt = new Date();
    await cancel.save();

    if (cancel.status === 'approved') {
      if (cancel.targetType === 'booking') {
        await Booking.updateOne({ _id: cancel.targetId }, { $set: { status: 'cancelled' } });
      } else {
        const { Contract } = await import('../models.js');
        await Contract.updateOne({ _id: cancel.targetId }, { $set: { status: 'cancelled' } });
      }
    }

    res.json(cancel);
  } catch (err) {
    next(err);
  }
});

bookingsRouter.get('/refunds', requireAuth, async (req, res, next) => {
  try {
    const query = req.user.role === 'admin' ? {} : { user: req.user._id };
    const list = await RefundRequest.find(query)
      .populate('user', 'name email role')
      .sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    next(err);
  }
});

bookingsRouter.post('/refunds', requireAuth, async (req, res, next) => {
  try {
    const { cancellationId, reason = 'Cancellation refund request' } = req.body;
    const cancel = await Cancellation.findById(cancellationId);
    if (!cancel) return res.status(404).json({ error: 'Cancellation record not found' });
    if (cancel.status !== 'approved' || !cancel.refundEligible) {
      return res.status(400).json({ error: 'This cancellation is not eligible for a refund.' });
    }
    const existing = await RefundRequest.findOne({ cancellation: cancel._id });
    if (existing) return res.status(409).json({ error: 'Refund already requested.' });

    const refund = await RefundRequest.create({
      user: req.user._id,
      cancellation: cancel._id,
      targetType: cancel.targetType,
      targetId: cancel.targetId,
      amount: cancel.eligibleRefundAmount,
      reference: makeRef('REF'),
      reason,
    });
    res.status(201).json(refund);
  } catch (err) {
    next(err);
  }
});

bookingsRouter.get('/payments/history', requireAuth, async (req, res, next) => {
  try {
    const query =
      req.user.role === 'admin'
        ? {}
        : { $or: [{ user: req.user._id }, { counterparty: req.user._id }] };
    const list = await PaymentTransaction.find(query)
      .populate('user', 'name role')
      .populate('counterparty', 'name businessName role')
      .sort({ createdAt: -1 });
    res.json({ walletBalance: req.user.walletBalance, transactions: list });
  } catch (err) {
    next(err);
  }
});

bookingsRouter.post('/wallet/topup', requireAuth, async (req, res, next) => {
  try {
    const amount = Math.max(100, Math.min(200000, Number(req.body?.amount || 0)));
    if (!amount) return res.status(400).json({ error: 'Enter a valid amount.' });
    req.user.walletBalance += amount;
    await req.user.save();

    const tx = await PaymentTransaction.create({
      user: req.user._id,
      targetType: 'wallet',
      kind: 'wallet_topup',
      amount,
      reference: makeRef('SIM'),
      status: 'completed',
      description: 'Simulated SkillBridge Wallet top-up',
    });

    res.json({ walletBalance: req.user.walletBalance, transaction: tx });
  } catch (err) {
    next(err);
  }
});
