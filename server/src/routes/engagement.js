import { Router } from 'express';
import {
  Booking,
  Category,
  ChatMessage,
  Complaint,
  ContactMessage,
  PaymentTransaction,
  Project,
  RefundRequest,
  Service,
  User,
} from '../models.js';
import { requireAuth, requireRole, serializeUser } from '../lib/auth.js';
import { getSocketIo, pushNotification } from '../lib/notify.js';

export const engagementRouter = Router();

const makeRoomKey = (a, b) => [String(a), String(b)].sort().join(':');

engagementRouter.get('/chats', requireAuth, async (req, res, next) => {
  try {
    const messages = await ChatMessage.find({ participants: req.user._id })
      .populate('sender', 'name businessName avatar role verified')
      .populate('recipient', 'name businessName avatar role verified')
      .sort({ createdAt: -1 })
      .limit(200);

    const threadMap = new Map();
    for (const msg of messages) {
      const peer = String(msg.sender._id) === String(req.user._id) ? msg.recipient : msg.sender;
      if (!peer) continue;
      const key = String(peer._id);
      if (!threadMap.has(key)) {
        threadMap.set(key, {
          peer: serializeUser(peer),
          lastMessage: msg.text,
          lastAt: msg.createdAt,
          unreadCount: 0,
        });
      }
      if (String(msg.recipient._id) === String(req.user._id) && !msg.readBy.map(String).includes(String(req.user._id))) {
        threadMap.get(key).unreadCount += 1;
      }
    }

    res.json(Array.from(threadMap.values()));
  } catch (err) {
    next(err);
  }
});

engagementRouter.get('/chats/:peerId', requireAuth, async (req, res, next) => {
  try {
    const roomKey = makeRoomKey(req.user._id, req.params.peerId);
    const [peer, messages] = await Promise.all([
      User.findById(req.params.peerId).select('-passwordHash'),
      ChatMessage.find({ roomKey }).sort({ createdAt: 1 }).limit(150),
    ]);
    if (!peer) return res.status(404).json({ error: 'User not found' });

    await ChatMessage.updateMany(
      { roomKey, recipient: req.user._id, readBy: { $ne: req.user._id } },
      { $addToSet: { readBy: req.user._id } }
    );

    res.json({ peer: serializeUser(peer), messages });
  } catch (err) {
    next(err);
  }
});

engagementRouter.post('/chats/:peerId', requireAuth, async (req, res, next) => {
  try {
    const { text, contextType = 'direct', contextId = '' } = req.body;
    if (!text || !String(text).trim()) return res.status(400).json({ error: 'Message text is required.' });
    const peer = await User.findById(req.params.peerId);
    if (!peer) return res.status(404).json({ error: 'Recipient not found.' });

    const roomKey = makeRoomKey(req.user._id, peer._id);
    const msg = await ChatMessage.create({
      participants: [req.user._id, peer._id],
      roomKey,
      sender: req.user._id,
      recipient: peer._id,
      text: String(text).trim(),
      contextType,
      contextId,
      readBy: [req.user._id],
    });

    const io = getSocketIo();
    if (io) {
      io.to(`user:${String(peer._id)}`).emit('chat:message', msg);
    }

    await pushNotification({
      userId: peer._id,
      type: 'chat',
      title: `Message from ${req.user.name}`,
      text: String(text).trim().slice(0, 80),
      link: `/app/chat?peer=${req.user._id}`,
    });

    res.status(201).json(msg);
  } catch (err) {
    next(err);
  }
});

engagementRouter.get('/complaints', requireAuth, async (req, res, next) => {
  try {
    const query = req.user.role === 'admin' ? {} : { reporter: req.user._id };
    const items = await Complaint.find(query)
      .populate('reporter', 'name email role city')
      .populate('againstUser', 'name businessName role')
      .sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

engagementRouter.post('/complaints', requireAuth, async (req, res, next) => {
  try {
    const { category, subject, description, targetType = 'platform', targetId = '', againstUser, priority = 'medium' } = req.body;
    if (!category || !subject || !description) {
      return res.status(400).json({ error: 'Category, subject, and description are required.' });
    }
    const created = await Complaint.create({
      reporter: req.user._id,
      againstUser: againstUser || undefined,
      targetType,
      targetId,
      category,
      subject,
      description,
      priority,
      timeline: [{ status: 'open', note: 'Complaint submitted by user', byName: req.user.name }],
    });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

engagementRouter.post('/complaints/:id/resolve', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const { status = 'resolved', resolutionNote = '' } = req.body;
    const item = await Complaint.findById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Complaint not found' });
    item.status = status;
    item.resolutionNote = resolutionNote;
    item.timeline.push({ status, note: resolutionNote || `Status updated to ${status}`, byName: req.user.name });
    await item.save();

    await pushNotification({
      userId: item.reporter,
      type: 'support',
      title: 'Support Ticket Updated',
      text: `"${item.subject}" is now ${status}. ${resolutionNote}`,
      link: '/app/complaints',
    });

    res.json(item);
  } catch (err) {
    next(err);
  }
});

// ---------------- ADMIN ENDPOINTS ----------------

engagementRouter.get('/admin/stats', requireAuth, requireRole('admin'), async (_req, res, next) => {
  try {
    const [
      usersCount,
      professionalsCount,
      businessesCount,
      customersCount,
      servicesCount,
      bookingsCount,
      projectsCount,
      pendingRefunds,
      openComplaints,
      pendingVerifications,
      topCategoriesAgg,
      topProfessionals,
      recentUsers,
      recentProjects,
      recentBookings,
      recentTransactions,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'professional' }),
      User.countDocuments({ role: 'business' }),
      User.countDocuments({ role: 'customer' }),
      Service.countDocuments(),
      Booking.countDocuments(),
      Project.countDocuments(),
      RefundRequest.countDocuments({ status: 'pending' }),
      Complaint.countDocuments({ status: { $in: ['open', 'investigating'] } }),
      User.countDocuments({ verificationStatus: 'pending' }),
      Service.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 6 },
      ]),
      User.find({ role: 'professional', active: true }).select('-passwordHash').sort({ ratingAvg: -1, reviewCount: -1 }).limit(5),
      User.find().select('name role createdAt').sort({ createdAt: -1 }).limit(3),
      Project.find().select('title createdAt').sort({ createdAt: -1 }).limit(3),
      Booking.find().select('status createdAt').sort({ createdAt: -1 }).limit(3),
      PaymentTransaction.find().select('kind amount createdAt').sort({ createdAt: -1 }).limit(3),
    ]);

    const totalCatServices = topCategoriesAgg.reduce((s, c) => s + c.count, 0) || 1;
    const topCategories = topCategoriesAgg.map((c) => ({
      name: c._id,
      count: c.count,
      percent: Math.round((c.count / totalCatServices) * 100),
    }));

    const activities = [
      ...recentUsers.map((u) => ({ id: `u-${u._id}`, kind: 'user', text: `New ${u.role} registered: ${u.name}`, at: u.createdAt })),
      ...recentProjects.map((p) => ({ id: `p-${p._id}`, kind: 'project', text: `New project posted: ${p.title}`, at: p.createdAt })),
      ...recentBookings.map((b) => ({ id: `b-${b._id}`, kind: 'booking', text: `Booking activity (${b.status})`, at: b.createdAt })),
      ...recentTransactions.map((t) => ({ id: `t-${t._id}`, kind: 'payment', text: `${t.kind.replace('_', ' ')}: ₹${t.amount.toLocaleString('en-IN')}`, at: t.createdAt })),
    ]
      .sort((a, b) => new Date(b.at) - new Date(a.at))
      .slice(0, 6);

    const series = [
      { label: 'Wk 1', users: Math.max(4, Math.round(usersCount * 0.45)), projects: Math.max(2, Math.round(projectsCount * 0.4)), bookings: Math.max(2, Math.round(bookingsCount * 0.35)) },
      { label: 'Wk 2', users: Math.max(6, Math.round(usersCount * 0.62)), projects: Math.max(3, Math.round(projectsCount * 0.58)), bookings: Math.max(3, Math.round(bookingsCount * 0.52)) },
      { label: 'Wk 3', users: Math.max(8, Math.round(usersCount * 0.78)), projects: Math.max(4, Math.round(projectsCount * 0.74)), bookings: Math.max(4, Math.round(bookingsCount * 0.71)) },
      { label: 'Wk 4', users: Math.max(10, Math.round(usersCount * 0.91)), projects: Math.max(5, Math.round(projectsCount * 0.88)), bookings: Math.max(5, Math.round(bookingsCount * 0.85)) },
      { label: 'Now', users: usersCount, projects: projectsCount, bookings: bookingsCount },
    ];

    res.json({
      users: usersCount,
      professionals: professionalsCount,
      businesses: businessesCount,
      customers: customersCount,
      services: servicesCount,
      bookings: bookingsCount,
      projects: projectsCount,
      pendingRefunds,
      openComplaints,
      pendingVerifications,
      topCategories,
      topProfessionals: topProfessionals.map(serializeUser),
      activities,
      series,
    });
  } catch (err) {
    next(err);
  }
});

engagementRouter.get('/admin/users', requireAuth, requireRole('admin'), async (_req, res, next) => {
  try {
    const users = await User.find().select('-passwordHash').sort({ createdAt: -1 });
    res.json(users.map(serializeUser));
  } catch (err) {
    next(err);
  }
});

engagementRouter.post('/admin/users/:id/verify', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const { decision = 'approve', tier = 'Verified', note = '' } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (decision === 'approve') {
      user.verified = true;
      user.verificationStatus = 'approved';
      user.tier = tier;
      user.verificationNote = note || 'Trust Passport approved by Admin.';
    } else {
      user.verified = false;
      user.verificationStatus = 'rejected';
      user.verificationNote = note || 'Please re-upload clearer verification documents.';
    }
    await user.save();

    await pushNotification({
      userId: user._id,
      type: 'verification',
      title: user.verified ? 'Trust Passport Approved!' : 'Verification Update',
      text: user.verificationNote,
      link: '/app/profile',
    });

    res.json(serializeUser(user));
  } catch (err) {
    next(err);
  }
});

engagementRouter.post('/admin/users/:id/toggle', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (String(user._id) === String(req.user._id)) return res.status(400).json({ error: 'Cannot deactivate yourself.' });
    user.active = !user.active;
    await user.save();
    res.json(serializeUser(user));
  } catch (err) {
    next(err);
  }
});

engagementRouter.get('/admin/categories', requireAuth, requireRole('admin'), async (_req, res, next) => {
  try {
    const list = await Category.find().sort({ name: 1 });
    res.json(list);
  } catch (err) {
    next(err);
  }
});

engagementRouter.post('/admin/categories', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const { name, tagline = '', subcategories = [], bookingFields = [] } = req.body;
    if (!name) return res.status(400).json({ error: 'Sector name is required.' });
    const slug = String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const created = await Category.create({ name, slug, tagline, subcategories, bookingFields });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

engagementRouter.put('/admin/categories/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const updated = await Category.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });
    if (!updated) return res.status(404).json({ error: 'Category not found' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

engagementRouter.get('/admin/bookings', requireAuth, requireRole('admin'), async (_req, res, next) => {
  try {
    const items = await Booking.find()
      .populate('customer', 'name email city')
      .populate('provider', 'name businessName email city')
      .populate('service', 'title category')
      .sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

engagementRouter.post('/admin/refunds/:id/process', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const { action = 'approve', adminNote = '' } = req.body;
    const refund = await RefundRequest.findById(req.params.id);
    if (!refund) return res.status(404).json({ error: 'Refund request not found' });
    if (refund.status !== 'pending') return res.status(400).json({ error: 'Refund already processed.' });

    refund.status = action === 'approve' ? 'approved' : 'rejected';
    refund.processedBy = req.user._id;
    refund.processedAt = new Date();
    refund.adminNote = adminNote;
    await refund.save();

    if (refund.status === 'approved') {
      await User.updateOne({ _id: refund.user }, { $inc: { walletBalance: refund.amount } });
      await PaymentTransaction.create({
        user: refund.user,
        targetType: 'refund',
        targetId: refund._id,
        kind: 'refund_credit',
        amount: refund.amount,
        reference: refund.reference,
        status: 'refunded',
        description: `Simulated refund credited (${refund.reference})`,
      });
    }

    await pushNotification({
      userId: refund.user,
      type: 'refund',
      title: `Refund ${refund.status === 'approved' ? 'Credited' : 'Declined'}`,
      text: `Refund request ${refund.reference} (₹${refund.amount.toLocaleString('en-IN')}) was ${refund.status}.`,
      link: '/app/payments',
    });

    res.json(refund);
  } catch (err) {
    next(err);
  }
});

engagementRouter.get('/admin/messages', requireAuth, requireRole('admin'), async (_req, res, next) => {
  try {
    const items = await ContactMessage.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    next(err);
  }
});
