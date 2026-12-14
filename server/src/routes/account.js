import { Router } from 'express';
import { Availability, Booking, Service, User, Notification } from '../models.js';
import {
  comparePassword,
  hashPassword,
  requireAuth,
  requireRole,
  serializeUser,
  signToken,
} from '../lib/auth.js';
import { DEFAULT_WEEKLY_HOURS, generateDaySlots } from '../lib/policies.js';
import { pushNotification } from '../lib/notify.js';
import { isValidEmail, validatePasswordStrength } from '../lib/validation.js';

export const accountRouter = Router();

accountRouter.post('/auth/register', async (req, res, next) => {
  try {
    const { name, email, password, confirmPassword, role = 'customer', city = 'Ahmedabad', businessName = '', skills = [] } = req.body;
    if (!name || !String(name).trim() || !email || !password) {
      return res.status(400).json({ error: 'Full name, email, and password are required.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    const pwCheck = validatePasswordStrength(password);
    if (!pwCheck.valid) {
      return res.status(400).json({ error: pwCheck.message });
    }
    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({ error: 'Password and confirm password do not match.' });
    }
    const allowedRoles = ['customer', 'business', 'professional'];
    const safeRole = allowedRoles.includes(role) ? role : 'customer';

    const existing = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await hashPassword(password);
    const user = await User.create({
      name: String(name).trim(),
      email: String(email).toLowerCase().trim(),
      passwordHash,
      role: safeRole,
      city: city || 'Ahmedabad',
      businessName: safeRole === 'business' ? businessName || `${name} Studio` : '',
      skills: Array.isArray(skills) ? skills : [],
      walletBalance: 12500,
    });

    if (['business', 'professional'].includes(safeRole)) {
      await Availability.create({ provider: user._id, weeklyHours: DEFAULT_WEEKLY_HOURS });
    }

    await pushNotification({
      userId: user._id,
      type: 'welcome',
      title: 'Welcome to SkillBridge!',
      text: `Hi ${user.name}, your ${safeRole} workspace is ready. Explore services or post your first project.`,
      link: '/app',
    });

    const token = signToken(user);
    return res.status(201).json({ token, user: serializeUser(user) });
  } catch (err) {
    return next(err);
  }
});

accountRouter.post('/auth/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    const user = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (!user || !(await comparePassword(password, user.passwordHash))) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    if (!user.active) {
      return res.status(403).json({ error: 'This account has been deactivated by an administrator.' });
    }
    const token = signToken(user);
    return res.json({ token, user: serializeUser(user) });
  } catch (err) {
    return next(err);
  }
});

// One-click demo persona sign-in for portfolio / faculty walkthroughs
accountRouter.post('/auth/demo', async (req, res, next) => {
  try {
    const { role = 'customer' } = req.body;
    const map = {
      customer: 'maitri@skillbridge.in',
      professional: 'rohan@skillbridge.in',
      business: 'abc@skillbridge.in',
      admin: 'admin@skillbridge.in',
    };
    const email = map[role] || map.customer;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: 'Demo persona account is not seeded yet.' });
    }
    const token = signToken(user);
    return res.json({ token, user: serializeUser(user) });
  } catch (err) {
    return next(err);
  }
});

accountRouter.get('/auth/me', requireAuth, (req, res) => {
  res.json({ user: serializeUser(req.user) });
});

accountRouter.post('/auth/change-password', requireAuth, async (req, res, next) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current password and new password are required.' });
    }
    const matches = await comparePassword(currentPassword, req.user.passwordHash);
    if (!matches) {
      return res.status(401).json({ error: 'Current password is incorrect.' });
    }
    const pwCheck = validatePasswordStrength(newPassword);
    if (!pwCheck.valid) {
      return res.status(400).json({ error: pwCheck.message });
    }
    if (confirmPassword !== undefined && newPassword !== confirmPassword) {
      return res.status(400).json({ error: 'New password and confirm password do not match.' });
    }
    req.user.passwordHash = await hashPassword(newPassword);
    await req.user.save();
    return res.json({ ok: true, message: 'Password updated successfully.' });
  } catch (err) {
    return next(err);
  }
});

accountRouter.get('/profile', requireAuth, (req, res) => {
  res.json({ user: serializeUser(req.user) });
});

accountRouter.put('/profile', requireAuth, async (req, res, next) => {
  try {
    const editable = [
      'name',
      'city',
      'phone',
      'bio',
      'headline',
      'avatar',
      'businessName',
      'businessType',
      'teamSize',
      'gstNumber',
      'skills',
      'experienceYears',
      'hourlyRateMin',
      'hourlyRateMax',
      'workModes',
    ];
    for (const key of editable) {
      if (req.body[key] !== undefined) {
        req.user[key] = req.body[key];
      }
    }
    await req.user.save();
    res.json({ user: serializeUser(req.user) });
  } catch (err) {
    next(err);
  }
});

accountRouter.post('/verification/docs', requireAuth, requireRole('business', 'professional'), async (req, res, next) => {
  try {
    const { title, docType = 'id', fileName, dataUrl = '' } = req.body;
    if (!title || !fileName) {
      return res.status(400).json({ error: 'Document title and file name are required.' });
    }
    if (String(dataUrl).length > 2_000_000) {
      return res.status(400).json({ error: 'Document size must be under 1.5 MB.' });
    }
    req.user.verificationDocs.push({ title, docType, fileName, dataUrl });
    req.user.verificationStatus = 'pending';
    await req.user.save();

    await pushNotification({
      userId: req.user._id,
      type: 'verification',
      title: 'Verification Submitted',
      text: `Your document "${title}" was submitted for Admin Trust Passport review.`,
      link: '/app/profile',
    });

    res.status(201).json({ user: serializeUser(req.user) });
  } catch (err) {
    next(err);
  }
});

accountRouter.get('/favorites', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .populate({ path: 'favorites.services', populate: { path: 'provider', select: '-passwordHash' } })
      .populate('favorites.providers', '-passwordHash');
    res.json({
      services: user.favorites?.services || [],
      providers: (user.favorites?.providers || []).map(serializeUser),
    });
  } catch (err) {
    next(err);
  }
});

accountRouter.post('/favorites/toggle', requireAuth, async (req, res, next) => {
  try {
    const { type, targetId } = req.body;
    if (!['service', 'provider'].includes(type) || !targetId) {
      return res.status(400).json({ error: 'Invalid favorite target.' });
    }
    const key = type === 'service' ? 'services' : 'providers';
    const current = (req.user.favorites?.[key] || []).map(String);
    const exists = current.includes(String(targetId));
    if (exists) {
      req.user.favorites[key] = req.user.favorites[key].filter((id) => String(id) !== String(targetId));
    } else {
      req.user.favorites[key].push(targetId);
    }
    await req.user.save();
    res.json({ saved: !exists, favorites: req.user.favorites });
  } catch (err) {
    next(err);
  }
});

accountRouter.get('/availability', requireAuth, requireRole('business', 'professional'), async (req, res, next) => {
  try {
    let avail = await Availability.findOne({ provider: req.user._id });
    if (!avail) {
      avail = await Availability.create({ provider: req.user._id, weeklyHours: DEFAULT_WEEKLY_HOURS });
    }
    res.json(avail);
  } catch (err) {
    next(err);
  }
});

accountRouter.put('/availability', requireAuth, requireRole('business', 'professional'), async (req, res, next) => {
  try {
    const { busy, slotMinutes, weeklyHours, holidays, blockedSlots } = req.body;
    const avail = await Availability.findOneAndUpdate(
      { provider: req.user._id },
      {
        $set: {
          ...(busy !== undefined ? { busy: Boolean(busy) } : {}),
          ...(slotMinutes !== undefined ? { slotMinutes: Number(slotMinutes) } : {}),
          ...(weeklyHours !== undefined ? { weeklyHours } : {}),
          ...(holidays !== undefined ? { holidays } : {}),
          ...(blockedSlots !== undefined ? { blockedSlots } : {}),
        },
      },
      { new: true, upsert: true }
    );
    res.json(avail);
  } catch (err) {
    next(err);
  }
});

accountRouter.get('/providers/:id/slots', async (req, res, next) => {
  try {
    const { id } = req.params;
    const dateStr = req.query.date || new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    const [avail, bookings] = await Promise.all([
      Availability.findOne({ provider: id }),
      Booking.find({ provider: id, date: dateStr, status: { $in: ['pending', 'accepted', 'in_progress'] } }),
    ]);

    const slots = generateDaySlots({ availability: avail, dateStr, activeBookings: bookings });
    const availableCount = slots.filter((s) => s.available).length;

    // Suggest next available day if today's date has 0 slots
    let nextAvailableDate = null;
    if (availableCount === 0 && !avail?.busy) {
      for (let i = 1; i <= 7; i += 1) {
        const d = new Date(new Date(`${dateStr}T00:00:00`).getTime() + i * 86400000)
          .toISOString()
          .slice(0, 10);
        const dayBookings = await Booking.find({
          provider: id,
          date: d,
          status: { $in: ['pending', 'accepted', 'in_progress'] },
        });
        const nextSlots = generateDaySlots({ availability: avail, dateStr: d, activeBookings: dayBookings });
        if (nextSlots.some((s) => s.available)) {
          nextAvailableDate = d;
          break;
        }
      }
    }

    res.json({
      date: dateStr,
      busy: Boolean(avail?.busy),
      slots,
      availableCount,
      nextAvailableDate,
    });
  } catch (err) {
    next(err);
  }
});

accountRouter.get('/notifications', requireAuth, async (req, res, next) => {
  try {
    const items = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50);
    const unreadCount = items.filter((n) => !n.read).length;
    res.json({ items, unreadCount });
  } catch (err) {
    next(err);
  }
});

accountRouter.post('/notifications/read', requireAuth, async (req, res, next) => {
  try {
    const { id } = req.body || {};
    if (id) {
      await Notification.updateOne({ _id: id, user: req.user._id }, { $set: { read: true } });
    } else {
      await Notification.updateMany({ user: req.user._id, read: false }, { $set: { read: true } });
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});
