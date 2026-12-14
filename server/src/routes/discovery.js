import { Router } from 'express';
import { Availability, Category, ContactMessage, Review, Service, User } from '../models.js';
import { requireAuth, requireRole, serializeUser } from '../lib/auth.js';
import { estimatePrice, translatePlainNeed } from '../lib/needTranslator.js';
import { findSmartAlternatives } from '../lib/matching.js';

export const discoveryRouter = Router();

discoveryRouter.get('/categories', async (_req, res, next) => {
  try {
    const categories = await Category.find({ active: true }).sort({ name: 1 });
    res.json(categories);
  } catch (err) {
    next(err);
  }
});

discoveryRouter.get('/services', async (req, res, next) => {
  try {
    const { q = '', category = '', subcategory = '', city = '', minPrice, maxPrice, minRating, minExp, verifiedOnly, sort = 'relevant' } = req.query;

    const filter = { active: true };
    if (category) filter.category = category;
    if (subcategory) filter.subcategory = subcategory;
    if (city && city !== 'All Locations') filter.city = new RegExp(String(city), 'i');
    if (minPrice !== undefined && minPrice !== '') filter.priceMax = { $gte: Number(minPrice) };
    if (maxPrice !== undefined && maxPrice !== '') filter.priceMin = { $lte: Number(maxPrice) };
    if (minRating) filter.ratingAvg = { $gte: Number(minRating) };
    if (q) {
      const rx = new RegExp(String(q).trim(), 'i');
      filter.$or = [{ title: rx }, { description: rx }, { category: rx }, { subcategory: rx }, { tags: rx }];
    }

    let queryExec = Service.find(filter).populate('provider', '-passwordHash');
    if (sort === 'price_asc') queryExec = queryExec.sort({ priceMin: 1 });
    else if (sort === 'price_desc') queryExec = queryExec.sort({ priceMin: -1 });
    else if (sort === 'rating') queryExec = queryExec.sort({ ratingAvg: -1, reviewCount: -1 });
    else if (sort === 'newest') queryExec = queryExec.sort({ createdAt: -1 });
    else queryExec = queryExec.sort({ ratingAvg: -1, bookingCount: -1 });

    let items = await queryExec;
    if (verifiedOnly === 'true') {
      items = items.filter((s) => s.provider?.verified);
    }
    if (minExp) {
      items = items.filter((s) => Number(s.provider?.experienceYears || 0) >= Number(minExp));
    }

    res.json({
      items: items.map((s) => {
        const obj = s.toObject();
        obj.provider = serializeUser(obj.provider);
        return obj;
      }),
      total: items.length,
    });
  } catch (err) {
    next(err);
  }
});

discoveryRouter.get('/services/my', requireAuth, requireRole('business', 'professional'), async (req, res, next) => {
  try {
    const items = await Service.find({ provider: req.user._id }).sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

discoveryRouter.get('/services/:id', async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id).populate('provider', '-passwordHash');
    if (!service) return res.status(404).json({ error: 'Service not found' });

    const [category, reviews, avail] = await Promise.all([
      Category.findOne({ name: service.category }),
      Review.find({ provider: service.provider._id }).populate('author', 'name avatar city').sort({ createdAt: -1 }).limit(20),
      Availability.findOne({ provider: service.provider._id }),
    ]);

    const obj = service.toObject();
    obj.provider = serializeUser(obj.provider);
    res.json({ service: obj, category, reviews, availability: avail });
  } catch (err) {
    next(err);
  }
});

discoveryRouter.post('/services', requireAuth, requireRole('business', 'professional'), async (req, res, next) => {
  try {
    const {
      title,
      category,
      subcategory = '',
      description,
      deliverables = [],
      priceType = 'fixed',
      priceMin,
      priceMax,
      durationMinutes = 60,
      workModes = ['remote', 'onsite'],
      city,
      tags = [],
      coverImage = '',
    } = req.body;

    if (!title || !category || !description || priceMin === undefined) {
      return res.status(400).json({ error: 'Title, category, description, and price are required.' });
    }

    const svc = await Service.create({
      provider: req.user._id,
      title,
      category,
      subcategory,
      description,
      deliverables: Array.isArray(deliverables) ? deliverables : [],
      priceType,
      priceMin: Number(priceMin),
      priceMax: Number(priceMax || priceMin),
      durationMinutes: Number(durationMinutes || 60),
      workModes: Array.isArray(workModes) && workModes.length ? workModes : ['remote'],
      city: city || req.user.city || 'Ahmedabad',
      tags: Array.isArray(tags) ? tags : [],
      coverImage,
    });
    res.status(201).json(svc);
  } catch (err) {
    next(err);
  }
});

discoveryRouter.put('/services/:id', requireAuth, requireRole('business', 'professional'), async (req, res, next) => {
  try {
    const svc = await Service.findOne({ _id: req.params.id, provider: req.user._id });
    if (!svc) return res.status(404).json({ error: 'Service not found' });
    Object.assign(svc, req.body);
    await svc.save();
    res.json(svc);
  } catch (err) {
    next(err);
  }
});

discoveryRouter.delete('/services/:id', requireAuth, requireRole('business', 'professional'), async (req, res, next) => {
  try {
    const deleted = await Service.findOneAndDelete({ _id: req.params.id, provider: req.user._id });
    if (!deleted) return res.status(404).json({ error: 'Service not found' });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

discoveryRouter.get('/professionals', async (req, res, next) => {
  try {
    const { q = '', city = '', skill = '', minExp, maxRate, minRating, verifiedOnly, sort = 'relevant' } = req.query;
    const filter = { role: 'professional', active: true };
    if (city && city !== 'All Locations') filter.city = new RegExp(String(city), 'i');
    if (minExp) filter.experienceYears = { $gte: Number(minExp) };
    if (maxRate) filter.hourlyRateMin = { $lte: Number(maxRate) };
    if (minRating) filter.ratingAvg = { $gte: Number(minRating) };
    if (verifiedOnly === 'true') filter.verified = true;
    if (skill) filter.skills = { $in: [new RegExp(String(skill), 'i')] };
    if (q) {
      const rx = new RegExp(String(q).trim(), 'i');
      filter.$or = [{ name: rx }, { headline: rx }, { bio: rx }, { skills: rx }, { city: rx }];
    }

    let queryExec = User.find(filter).select('-passwordHash');
    if (sort === 'rating') queryExec = queryExec.sort({ ratingAvg: -1, reviewCount: -1 });
    else if (sort === 'rate_asc') queryExec = queryExec.sort({ hourlyRateMin: 1 });
    else if (sort === 'exp_desc') queryExec = queryExec.sort({ experienceYears: -1 });
    else queryExec = queryExec.sort({ verified: -1, ratingAvg: -1 });

    const list = await queryExec;
    res.json({ items: list.map(serializeUser), total: list.length });
  } catch (err) {
    next(err);
  }
});

discoveryRouter.get('/businesses', async (req, res, next) => {
  try {
    const { q = '', city = '', verifiedOnly } = req.query;
    const filter = { role: 'business', active: true };
    if (city && city !== 'All Locations') filter.city = new RegExp(String(city), 'i');
    if (verifiedOnly === 'true') filter.verified = true;
    if (q) {
      const rx = new RegExp(String(q).trim(), 'i');
      filter.$or = [{ businessName: rx }, { name: rx }, { businessType: rx }, { bio: rx }, { skills: rx }];
    }
    const businesses = await User.find(filter).select('-passwordHash').sort({ verified: -1, ratingAvg: -1 });
    const withServices = await Promise.all(
      businesses.map(async (b) => {
        const services = await Service.find({ provider: b._id, active: true }).limit(4);
        return { ...serializeUser(b), services };
      })
    );
    res.json({ items: withServices, total: withServices.length });
  } catch (err) {
    next(err);
  }
});

discoveryRouter.get('/professionals/:id', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-passwordHash');
    if (!user || !['professional', 'business'].includes(user.role)) {
      return res.status(404).json({ error: 'Provider not found' });
    }
    const [services, reviews, avail] = await Promise.all([
      Service.find({ provider: user._id, active: true }),
      Review.find({ provider: user._id }).populate('author', 'name avatar city').sort({ createdAt: -1 }),
      Availability.findOne({ provider: user._id }),
    ]);
    res.json({ provider: serializeUser(user), services, reviews, availability: avail });
  } catch (err) {
    next(err);
  }
});

discoveryRouter.get('/professionals/:id/reviews', async (req, res, next) => {
  try {
    const reviews = await Review.find({ provider: req.params.id })
      .populate('author', 'name avatar city')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    next(err);
  }
});

discoveryRouter.post('/price-suggestion', (req, res) => {
  const result = estimatePrice(req.body || {});
  res.json(result);
});

discoveryRouter.post('/need-translator', (req, res) => {
  const result = translatePlainNeed(req.body?.text || '');
  res.json(result);
});

discoveryRouter.get('/alternatives', async (req, res, next) => {
  try {
    const { q = '', category = '', city = '' } = req.query;
    const [services, providers] = await Promise.all([
      Service.find({ active: true }).populate('provider', '-passwordHash').sort({ ratingAvg: -1 }).limit(30),
      User.find({ role: { $in: ['professional', 'business'] }, active: true }).select('-passwordHash').sort({ ratingAvg: -1 }).limit(20),
    ]);
    const result = findSmartAlternatives({
      services: services.map((s) => ({ ...s.toObject(), provider: serializeUser(s.provider) })),
      providers: providers.map(serializeUser),
      query: q,
      category,
      city,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

discoveryRouter.post('/assistant/ask', async (req, res, next) => {
  try {
    const text = String(req.body?.text || '').trim();
    const translated = translatePlainNeed(text);
    const matchingServices = await Service.find({
      active: true,
      category: translated.category,
    })
      .populate('provider', '-passwordHash')
      .sort({ ratingAvg: -1 })
      .limit(3);

    res.json({
      reply: translated.recognized
        ? `I translated that into **${translated.category}** (${translated.complexity} scope). Typical range is **₹${translated.estimate.min.toLocaleString('en-IN')} – ₹${translated.estimate.max.toLocaleString('en-IN')}**.`
        : `Here is how I can help: you can browse verified services, compare professionals with BridgeMatch scores, or describe your goal in plain words to get an instant cost estimate.`,
      translated,
      suggestedServices: matchingServices.map((s) => ({
        _id: s._id,
        title: s.title,
        priceMin: s.priceMin,
        priceMax: s.priceMax,
        providerName: s.provider?.businessName || s.provider?.name,
      })),
      quickLinks: [
        { label: `Browse ${translated.category}`, to: `/services?category=${encodeURIComponent(translated.category)}` },
        { label: 'Post Project with Auto-Fill', to: `/post-project?need=${encodeURIComponent(text)}` },
        { label: 'Find Professionals', to: '/professionals' },
      ],
    });
  } catch (err) {
    next(err);
  }
});

discoveryRouter.post('/contact', async (req, res, next) => {
  try {
    const { name, email, topic = 'General', message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email, and message are required.' });
    }
    const created = await ContactMessage.create({ name, email, topic, message });
    res.status(201).json({ ok: true, id: created._id });
  } catch (err) {
    next(err);
  }
});
