import { Router } from 'express';
import {
  Availability,
  Cancellation,
  Contract,
  PaymentTransaction,
  Project,
  Review,
  User,
} from '../models.js';
import { requireAuth, requireRole, serializeUser } from '../lib/auth.js';
import { scoreMatch } from '../lib/matching.js';
import { estimatePrice } from '../lib/needTranslator.js';
import { evaluateContractCancellation } from '../lib/policies.js';
import { pushNotification } from '../lib/notify.js';

export const projectsRouter = Router();
const makeRef = (prefix) => `${prefix}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

projectsRouter.get('/projects', requireAuth, async (req, res, next) => {
  try {
    const { scope } = req.query;
    let query = {};
    if (req.user.role === 'customer' || scope === 'mine') {
      query = req.user.role === 'admin' ? {} : { customer: req.user._id };
    } else if (['business', 'professional'].includes(req.user.role)) {
      query =
        scope === 'applied'
          ? { 'applications.provider': req.user._id }
          : { $or: [{ status: 'open' }, { customer: req.user._id }, { 'applications.provider': req.user._id }] };
    }
    const items = await Project.find(query)
      .populate('customer', 'name avatar city role verified')
      .populate('applications.provider', 'name businessName avatar city role ratingAvg reviewCount experienceYears skills verified tier')
      .sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

projectsRouter.post('/projects', requireAuth, requireRole('customer', 'business'), async (req, res, next) => {
  try {
    const {
      title,
      plainNeedInput = '',
      category,
      description,
      skills = [],
      projectType = 'one_time',
      complexity = 'medium',
      experienceLevel = '2-4',
      workMode = 'remote',
      location = 'Ahmedabad',
      durationLabel = '1-2 Weeks',
      budgetMin,
      budgetMax,
      attachments = [],
      suggestedMilestones = [],
    } = req.body;

    if (!title || !category || !description) {
      return res.status(400).json({ error: 'Project title, category, and description are required.' });
    }

    const est = estimatePrice({
      category,
      complexity,
      durationLabel,
      skillsCount: Array.isArray(skills) ? skills.length : 3,
      workMode,
    });

    const project = await Project.create({
      customer: req.user._id,
      title,
      plainNeedInput,
      category,
      description,
      skills: Array.isArray(skills) ? skills : [],
      projectType,
      complexity,
      experienceLevel,
      workMode,
      location,
      durationLabel,
      budgetMin: Number(budgetMin || est.min),
      budgetMax: Number(budgetMax || est.max),
      estimatedRange: { min: est.min, max: est.max, rationale: est.rationale },
      attachments: Array.isArray(attachments) ? attachments.slice(0, 4) : [],
      suggestedMilestones:
        Array.isArray(suggestedMilestones) && suggestedMilestones.length ? suggestedMilestones : est.suggestedMilestones,
    });

    res.status(201).json(project);
  } catch (err) {
    next(err);
  }
});

projectsRouter.get('/projects/:id', requireAuth, async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('customer', 'name email avatar city role verified')
      .populate('applications.provider', '-passwordHash')
      .populate('applications.counterHistory.by', 'name role');
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const [providers, avails, contract] = await Promise.all([
      User.find({ role: { $in: ['professional', 'business'] }, active: true, _id: { $ne: project.customer._id } })
        .select('-passwordHash')
        .limit(20),
      Availability.find(),
      Contract.findOne({ project: project._id }),
    ]);

    const availMap = new Map(avails.map((a) => [String(a.provider), a]));
    const matches = providers
      .map((p) => {
        const match = scoreMatch({ project, provider: p, availability: availMap.get(String(p._id)) });
        return { provider: serializeUser(p), ...match };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 6);

    const obj = project.toObject();
    obj.applications = (obj.applications || []).map((app) => ({
      ...app,
      provider: serializeUser(app.provider),
      match: scoreMatch({ project, provider: app.provider || {}, availability: availMap.get(String(app.provider?._id)), quotePrice: app.proposedPrice }),
    }));

    res.json({ project: obj, matches, contract });
  } catch (err) {
    next(err);
  }
});

projectsRouter.post('/projects/:id/cancel', requireAuth, async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    if (String(project.customer) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only the project owner can cancel this project.' });
    }
    if (project.status !== 'open') {
      return res.status(400).json({ error: 'Only open projects without an active contract can be cancelled directly.' });
    }
    project.status = 'cancelled';
    await project.save();
    res.json(project);
  } catch (err) {
    next(err);
  }
});

projectsRouter.post('/projects/:id/applications', requireAuth, requireRole('business', 'professional'), async (req, res, next) => {
  try {
    const { proposedPrice, estimatedDays = 7, message = '', milestones = [] } = req.body;
    const project = await Project.findById(req.params.id);
    if (!project || project.status !== 'open') {
      return res.status(400).json({ error: 'Project is not open for quotations.' });
    }
    if (String(project.customer) === String(req.user._id)) {
      return res.status(400).json({ error: 'You cannot quote on your own project.' });
    }
    if (project.applications.some((a) => String(a.provider) === String(req.user._id))) {
      return res.status(409).json({ error: 'You already submitted a quotation for this project.' });
    }

    const price = Number(proposedPrice);
    if (!price || price <= 0) return res.status(400).json({ error: 'Valid proposed price is required.' });

    project.applications.push({
      provider: req.user._id,
      proposedPrice: price,
      estimatedDays: Number(estimatedDays || 7),
      message,
      milestones: Array.isArray(milestones) && milestones.length ? milestones : project.suggestedMilestones,
      counterHistory: [{ by: req.user._id, role: req.user.role, price, note: message || 'Initial quotation' }],
    });
    await project.save();

    await pushNotification({
      userId: project.customer,
      type: 'quote',
      title: 'New Quote Received',
      text: `${req.user.businessName || req.user.name} quoted ₹${price.toLocaleString('en-IN')} on "${project.title}".`,
      link: `/app/projects/${project._id}`,
    });

    res.status(201).json(project);
  } catch (err) {
    next(err);
  }
});

projectsRouter.post('/projects/:id/applications/:appId/counter', requireAuth, async (req, res, next) => {
  try {
    const { price, note = '' } = req.body;
    const project = await Project.findById(req.params.id);
    if (!project || project.status !== 'open') return res.status(400).json({ error: 'Project is not open.' });

    const appItem = project.applications.id(req.params.appId);
    if (!appItem) return res.status(404).json({ error: 'Quotation not found.' });

    const isCustomer = String(project.customer) === String(req.user._id);
    const isProvider = String(appItem.provider) === String(req.user._id);
    if (!isCustomer && !isProvider) return res.status(403).json({ error: 'Access denied.' });

    const nextPrice = Number(price);
    if (!nextPrice || nextPrice <= 0) return res.status(400).json({ error: 'Valid counter-offer amount is required.' });

    appItem.proposedPrice = nextPrice;
    appItem.status = 'countered';
    appItem.counterHistory.push({ by: req.user._id, role: req.user.role, price: nextPrice, note: note || 'Counter-offer' });
    await project.save();

    const notifyTarget = isCustomer ? appItem.provider : project.customer;
    await pushNotification({
      userId: notifyTarget,
      type: 'negotiation',
      title: 'Counter-Offer Updated',
      text: `${req.user.name} proposed ₹${nextPrice.toLocaleString('en-IN')} on "${project.title}".`,
      link: `/app/projects/${project._id}`,
    });

    res.json(project);
  } catch (err) {
    next(err);
  }
});

projectsRouter.post('/projects/:id/applications/:appId/accept', requireAuth, async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project || project.status !== 'open') return res.status(400).json({ error: 'Project is not open.' });
    if (String(project.customer) !== String(req.user._id)) {
      return res.status(403).json({ error: 'Only the project owner can accept a quotation.' });
    }

    const appItem = project.applications.id(req.params.appId);
    if (!appItem) return res.status(404).json({ error: 'Quotation not found.' });

    appItem.status = 'accepted';
    for (const other of project.applications) {
      if (String(other._id) !== String(appItem._id) && other.status !== 'rejected') {
        other.status = 'rejected';
      }
    }
    project.status = 'in_contract';
    await project.save();

    const agreedPrice = Number(appItem.proposedPrice);
    const blueprint = appItem.milestones?.length
      ? appItem.milestones
      : project.suggestedMilestones?.length
      ? project.suggestedMilestones
      : [
          { title: 'Discovery & Design', description: 'Agree scope and design mockups', percent: 30 },
          { title: 'Core Implementation', description: 'Build core deliverables', percent: 40 },
          { title: 'Testing & Final Handover', description: 'Verify quality and wrap up', percent: 30 },
        ];

    const totalPct = blueprint.reduce((s, m) => s + Number(m.percent || 0), 0) || 100;
    let allocated = 0;
    const milestones = blueprint.map((m, idx) => {
      const isLast = idx === blueprint.length - 1;
      const pct = Math.round((Number(m.percent || 0) / totalPct) * 100);
      const amount = isLast ? Math.max(0, agreedPrice - allocated) : Math.round((agreedPrice * pct) / 100);
      allocated += amount;
      return { title: m.title, description: m.description || '', percent: pct, amount, status: 'pending' };
    });

    const contract = await Contract.create({
      project: project._id,
      customer: project.customer,
      provider: appItem.provider,
      agreedPrice,
      milestones,
    });

    await pushNotification({
      userId: appItem.provider,
      type: 'contract',
      title: 'Quotation Accepted!',
      text: `Your ₹${agreedPrice.toLocaleString('en-IN')} quote for "${project.title}" was accepted. Milestone contract is live.`,
      link: `/app/contracts/${contract._id}`,
    });

    res.status(201).json({ project, contract });
  } catch (err) {
    next(err);
  }
});

projectsRouter.post('/projects/:id/applications/:appId/reject', requireAuth, async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found.' });
    if (String(project.customer) !== String(req.user._id)) {
      return res.status(403).json({ error: 'Only the project owner can reject quotes.' });
    }
    const appItem = project.applications.id(req.params.appId);
    if (!appItem) return res.status(404).json({ error: 'Quotation not found.' });
    appItem.status = 'rejected';
    await project.save();
    res.json(project);
  } catch (err) {
    next(err);
  }
});

projectsRouter.get('/contracts', requireAuth, async (req, res, next) => {
  try {
    const query =
      req.user.role === 'admin'
        ? {}
        : { $or: [{ customer: req.user._id }, { provider: req.user._id }] };
    const list = await Contract.find(query)
      .populate('project', 'title category budgetMin budgetMax durationLabel')
      .populate('customer', 'name avatar city')
      .populate('provider', 'name businessName avatar city verified')
      .sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    next(err);
  }
});

projectsRouter.get('/contracts/:id', requireAuth, async (req, res, next) => {
  try {
    const contract = await Contract.findById(req.params.id)
      .populate('project')
      .populate('customer', 'name email avatar city')
      .populate('provider', 'name businessName email avatar city verified ratingAvg');
    if (!contract) return res.status(404).json({ error: 'Contract not found' });

    const isParticipant =
      req.user.role === 'admin' ||
      String(contract.customer._id) === String(req.user._id) ||
      String(contract.provider._id) === String(req.user._id);
    if (!isParticipant) return res.status(403).json({ error: 'Access denied' });

    const cancellation = await Cancellation.findOne({ targetType: 'contract', targetId: contract._id }).sort({ createdAt: -1 });
    res.json({ contract, cancellation });
  } catch (err) {
    next(err);
  }
});

projectsRouter.post('/contracts/:id/pay', requireAuth, async (req, res, next) => {
  try {
    const contract = await Contract.findById(req.params.id).populate('project', 'title');
    if (!contract) return res.status(404).json({ error: 'Contract not found' });
    if (String(contract.customer) !== String(req.user._id)) {
      return res.status(403).json({ error: 'Only the customer can fund contract escrow.' });
    }
    if (contract.escrowFunded) return res.status(400).json({ error: 'Escrow is already funded.' });
    if (req.user.walletBalance < contract.agreedPrice) {
      return res.status(400).json({ error: 'Insufficient wallet balance. Top up your simulated wallet first.' });
    }

    const reference = makeRef('SIM');
    req.user.walletBalance -= contract.agreedPrice;
    await req.user.save();

    contract.escrowFunded = true;
    contract.escrowAmount = contract.agreedPrice;
    contract.paymentRef = reference;
    await contract.save();

    await PaymentTransaction.create({
      user: req.user._id,
      counterparty: contract.provider,
      targetType: 'contract',
      targetId: contract._id,
      kind: 'contract_escrow',
      amount: contract.agreedPrice,
      reference,
      status: 'escrow',
      description: `Funded milestone escrow for "${contract.project?.title || 'Project'}"`,
    });

    await pushNotification({
      userId: contract.provider,
      type: 'payment',
      title: 'Contract Escrow Funded',
      text: `₹${contract.agreedPrice.toLocaleString('en-IN')} locked in SkillBridge escrow for "${contract.project?.title}".`,
      link: `/app/contracts/${contract._id}`,
    });

    res.json({ contract, reference, walletBalance: req.user.walletBalance });
  } catch (err) {
    next(err);
  }
});

projectsRouter.post('/contracts/:id/milestones/:index', requireAuth, async (req, res, next) => {
  try {
    const { action, deliverableNote = '', deliverableLink = '' } = req.body;
    const idx = Number(req.params.index);
    const contract = await Contract.findById(req.params.id).populate('project', 'title');
    if (!contract) return res.status(404).json({ error: 'Contract not found' });
    const ms = contract.milestones[idx];
    if (!ms) return res.status(404).json({ error: 'Milestone not found' });

    const isProvider = String(contract.provider) === String(req.user._id);
    const isCustomer = String(contract.customer) === String(req.user._id);

    if (action === 'submit') {
      if (!isProvider) return res.status(403).json({ error: 'Only the provider can submit deliverables.' });
      ms.status = 'submitted';
      ms.deliverableNote = deliverableNote || 'Milestone work submitted for review.';
      ms.deliverableLink = deliverableLink;
      ms.submittedAt = new Date();
      await contract.save();

      await pushNotification({
        userId: contract.customer,
        type: 'milestone',
        title: 'Milestone Submitted',
        text: `"${ms.title}" is ready for your approval on "${contract.project?.title}".`,
        link: `/app/contracts/${contract._id}`,
      });
      return res.json(contract);
    }

    if (action === 'revision') {
      if (!isCustomer) return res.status(403).json({ error: 'Only the customer can request revisions.' });
      ms.status = 'revision_requested';
      if (deliverableNote) ms.deliverableNote = `${ms.deliverableNote}\nRevision note: ${deliverableNote}`;
      await contract.save();
      return res.json(contract);
    }

    if (action === 'approve') {
      if (!isCustomer) return res.status(403).json({ error: 'Only the customer can approve milestones.' });
      if (ms.status === 'approved') return res.status(400).json({ error: 'Already approved.' });
      ms.status = 'approved';
      ms.approvedAt = new Date();

      if (contract.escrowFunded) {
        contract.releasedAmount += ms.amount;
        await User.updateOne({ _id: contract.provider }, { $inc: { walletBalance: ms.amount } });
        await PaymentTransaction.create({
          user: contract.provider,
          counterparty: contract.customer,
          targetType: 'contract',
          targetId: contract._id,
          kind: 'milestone_release',
          amount: ms.amount,
          reference: contract.paymentRef || makeRef('SIM'),
          status: 'completed',
          description: `Milestone "${ms.title}" released`,
        });
      }

      if (contract.milestones.every((m) => m.status === 'approved')) {
        contract.status = 'completed';
        await Project.updateOne({ _id: contract.project._id }, { $set: { status: 'completed' } });
        await User.updateOne({ _id: contract.provider }, { $inc: { completedCount: 1 } });
      }
      await contract.save();

      await pushNotification({
        userId: contract.provider,
        type: 'milestone',
        title: 'Milestone Approved!',
        text: `Customer approved "${ms.title}"${contract.escrowFunded ? ` and released ₹${ms.amount.toLocaleString('en-IN')}` : ''}.`,
        link: `/app/contracts/${contract._id}`,
      });
      return res.json(contract);
    }

    return res.status(400).json({ error: 'Unsupported milestone action.' });
  } catch (err) {
    next(err);
  }
});

projectsRouter.post('/contracts/:id/cancel', requireAuth, async (req, res, next) => {
  try {
    const { reason = 'Mutual cancellation' } = req.body;
    const contract = await Contract.findById(req.params.id);
    if (!contract) return res.status(404).json({ error: 'Contract not found' });

    const isCustomer = String(contract.customer) === String(req.user._id);
    const isProvider = String(contract.provider) === String(req.user._id);
    if (!isCustomer && !isProvider && req.user.role !== 'admin') return res.status(403).json({ error: 'Access denied' });

    const evalRes = evaluateContractCancellation({ contract });
    if (!evalRes.allowed) return res.status(400).json({ error: evalRes.reason });

    const cancellation = await Cancellation.create({
      targetType: 'contract',
      targetId: contract._id,
      requestedBy: req.user._id,
      otherParty: isCustomer ? contract.provider : contract.customer,
      reason,
      policyRule: evalRes.policyRule,
      autoApproved: false,
      status: 'pending',
      refundEligible: evalRes.refundEligible,
      eligibleRefundPercent: evalRes.eligibleRefundPercent,
      eligibleRefundAmount: evalRes.eligibleRefundAmount,
    });

    res.status(201).json({ cancellation, contract });
  } catch (err) {
    next(err);
  }
});

projectsRouter.post('/contracts/:id/review', requireAuth, async (req, res, next) => {
  try {
    const { rating, comment = '', tags = [] } = req.body;
    const contract = await Contract.findById(req.params.id);
    if (!contract) return res.status(404).json({ error: 'Contract not found' });
    if (String(contract.customer) !== String(req.user._id)) return res.status(403).json({ error: 'Access denied' });
    if (contract.status !== 'completed') return res.status(400).json({ error: 'Complete all milestones before reviewing.' });
    if (contract.reviewed) return res.status(400).json({ error: 'Already reviewed.' });

    const review = await Review.create({
      author: req.user._id,
      provider: contract.provider,
      targetType: 'contract',
      targetId: contract._id,
      rating: Math.max(1, Math.min(5, Number(rating || 5))),
      tags: Array.isArray(tags) ? tags : [],
      comment,
    });
    contract.reviewed = true;
    await contract.save();

    const allReviews = await Review.find({ provider: contract.provider });
    const avg = allReviews.reduce((s, r) => s + r.rating, 0) / Math.max(1, allReviews.length);
    await User.updateOne({ _id: contract.provider }, { ratingAvg: Number(avg.toFixed(1)), reviewCount: allReviews.length });

    res.status(201).json(review);
  } catch (err) {
    next(err);
  }
});
