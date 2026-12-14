/**
 * Plain-Language Need Translator & Smart Price Estimator.
 * Turns everyday language (e.g., "customers want to order cakes from my shop")
 * into structured sector, skills, complexity, transparent ₹ price range, and milestones.
 */

const INTENT_RULES = [
  {
    category: 'Technology',
    keywords: ['website', 'app', 'ecommerce', 'e-commerce', 'shop online', 'order', 'bakery', 'portal', 'react', 'node', 'mern', 'software', 'coding', 'bug', 'database', 'api', 'saas', 'mobile'],
    skills: ['React.js', 'Node.js', 'MongoDB', 'Tailwind CSS', 'UI/UX Design'],
    baseMin: 9000,
    baseMax: 18000,
    titlePrefix: 'Custom Web / App Solution',
    summaryHint: 'Responsive website or application with clean customer experience and database support.',
    milestones: [
      { title: 'UI/UX Wireframe & Plan', description: 'Finalize layout, pages, and user flow in plain visual previews.', percent: 30 },
      { title: 'Core Build & Database', description: 'Develop pages, booking/order logic, and test responsive screens.', percent: 40 },
      { title: 'Launch & Handover', description: 'Deploy live, verify speed/security, and walk through usage.', percent: 30 },
    ],
  },
  {
    category: 'Design & Creative',
    keywords: ['logo', 'brand', 'poster', 'flyer', 'figma', 'ui', 'ux', 'graphic', 'video', 'edit', 'reel', 'brochure', 'menu', 'illustration', 'packaging', 'interior'],
    skills: ['Figma', 'Graphic Design', 'Photoshop', 'Illustrator', 'Canva'],
    baseMin: 2500,
    baseMax: 7500,
    titlePrefix: 'Creative Brand & Visual Design',
    summaryHint: 'Custom visual assets ready for both print and digital platforms.',
    milestones: [
      { title: 'Moodboard & 2 Concepts', description: 'Share visual direction and initial concept options.', percent: 35 },
      { title: 'Primary Design & Revisions', description: 'Refine selected concept with your feedback.', percent: 35 },
      { title: 'Final Source & Print Files', description: 'Deliver high-resolution PNG, SVG, PDF, and editable files.', percent: 30 },
    ],
  },
  {
    category: 'Digital Marketing',
    keywords: ['instagram', 'social media', 'seo', 'google ads', 'marketing', 'followers', 'leads', 'promotion', 'campaign', 'ads', 'content'],
    skills: ['SEO', 'Social Media', 'Google Ads', 'Content Strategy'],
    baseMin: 5000,
    baseMax: 14000,
    titlePrefix: 'Growth & Digital Marketing Campaign',
    summaryHint: 'Targeted campaign setup, creative posts, and measurable reach tracking.',
    milestones: [
      { title: 'Audit & Campaign Roadmap', description: 'Review current presence and lock target audience keywords.', percent: 30 },
      { title: 'Creative Rollout & Ad Setup', description: 'Publish campaign creatives and tracking analytics.', percent: 40 },
      { title: 'Performance Report & Optimization', description: 'Deliver conversion metrics and next-month playbook.', percent: 30 },
    ],
  },
  {
    category: 'Home Services',
    keywords: ['ac', 'repair', 'leak', 'plumbing', 'electric', 'clean', 'paint', 'carpenter', 'furniture', 'appliance', 'home', 'tap', 'wiring', 'shifting'],
    skills: ['Home Repair', 'Diagnostics', 'Safety Check', 'Installation'],
    baseMin: 600,
    baseMax: 2500,
    titlePrefix: 'Verified Home Service & Repair',
    summaryHint: 'On-site inspection, transparent parts estimate, and clean completion.',
    milestones: [
      { title: 'On-Site Inspection', description: 'Diagnose root issue and confirm any parts required.', percent: 30 },
      { title: 'Repair & Installation', description: 'Complete repair safely using standard tools.', percent: 50 },
      { title: 'Quality & Safety Test', description: 'Test operation together and clean workspace.', percent: 20 },
    ],
  },
  {
    category: 'Healthcare',
    keywords: ['doctor', 'physician', 'clinic', 'checkup', 'physio', 'therapy', 'nutrition', 'diet', 'dental', 'health', 'pain', 'consultation'],
    skills: ['General Consultation', 'Wellness Plan', 'Follow-up Care'],
    baseMin: 400,
    baseMax: 1500,
    titlePrefix: 'Healthcare & Wellness Appointment',
    summaryHint: 'Appointment discovery & consultation scheduling (no medical records stored).',
    milestones: [
      { title: 'Initial Consultation Slot', description: 'Structured discussion of wellness goals and appointment needs.', percent: 60 },
      { title: 'Care Guidance & Follow-Up', description: 'Clear next-step appointment summary.', percent: 40 },
    ],
  },
  {
    category: 'Education',
    keywords: ['tutor', 'tuition', 'math', 'science', 'coding class', 'english', 'ielts', 'exam', 'coaching', 'mentor', 'study', 'training', 'workshop'],
    skills: ['1-on-1 Tutoring', 'Concept Clarity', 'Practice Tests'],
    baseMin: 1500,
    baseMax: 5500,
    titlePrefix: 'Personal Tutoring & Skill Coaching',
    summaryHint: 'Structured learning sessions tailored to student pace and syllabus.',
    milestones: [
      { title: 'Skill Assessment & Study Plan', description: 'Identify current level and weekly milestones.', percent: 30 },
      { title: 'Core Guided Sessions', description: 'Interactive lessons with practice exercises.', percent: 50 },
      { title: 'Mock Review & Progress Report', description: 'Evaluate mastery and share revision guide.', percent: 20 },
    ],
  },
  {
    category: 'Business & Finance',
    keywords: ['gst', 'tax', 'accounting', 'ca', 'bookkeeping', 'business plan', 'pitch', 'finance', 'audit', 'invoice', 'startup', 'consulting'],
    skills: ['GST & Tax Filing', 'Bookkeeping', 'Financial Modeling'],
    baseMin: 2500,
    baseMax: 10000,
    titlePrefix: 'Business & Finance Advisory',
    summaryHint: 'Compliant financial filing, clarity on numbers, and actionable recommendations.',
    milestones: [
      { title: 'Document Checklist & Review', description: 'Verify statements, invoices, and compliance requirements.', percent: 30 },
      { title: 'Filing / Model Preparation', description: 'Prepare filings or financial plan for review.', percent: 45 },
      { title: 'Submission & Summary Walkthrough', description: 'Submit verified documents and explain outcomes clearly.', percent: 25 },
    ],
  },
  {
    category: 'Legal & Compliance',
    keywords: ['contract', 'agreement', 'legal', 'trademark', 'registration', 'nda', 'affidavit', 'lawyer', 'compliance', 'copyright'],
    skills: ['Contract Drafting', 'Compliance Review', 'Trademark Filing'],
    baseMin: 3000,
    baseMax: 12000,
    titlePrefix: 'Legal & Documentation Support',
    summaryHint: 'Clear, plain-English legal agreements and verified compliance filings.',
    milestones: [
      { title: 'Requirement & Clause Intake', description: 'Understand parties, terms, and risk boundaries.', percent: 30 },
      { title: 'Draft Review & Edits', description: 'Walk through draft in plain terms and refine.', percent: 45 },
      { title: 'Final Signed-Ready Pack', description: 'Deliver finalized documents and next filing steps.', percent: 25 },
    ],
  },
  {
    category: 'Photography & Events',
    keywords: ['photo', 'camera', 'wedding', 'event', 'birthday', 'shoot', 'product photography', 'videography', 'drone'],
    skills: ['Event Photography', 'Color Grading', 'Lighting'],
    baseMin: 3500,
    baseMax: 15000,
    titlePrefix: 'Photography & Event Coverage',
    summaryHint: 'Professional shoot coverage with curated, color-graded digital delivery.',
    milestones: [
      { title: 'Shot List & Schedule Lock', description: 'Confirm venue, lighting plan, and key moments.', percent: 25 },
      { title: 'Shoot Day Coverage', description: 'On-location photography/video capture.', percent: 45 },
      { title: 'Edited Gallery Delivery', description: 'Deliver retouched high-res album and highlights.', percent: 30 },
    ],
  },
  {
    category: 'Travel & Hospitality',
    keywords: ['travel', 'trip', 'itinerary', 'tour', 'hotel', 'flight', 'holiday', 'catering', 'vacation', 'guide'],
    skills: ['Itinerary Planning', 'Group Logistics', 'Local Curation'],
    baseMin: 1500,
    baseMax: 6000,
    titlePrefix: 'Custom Travel & Hospitality Plan',
    summaryHint: 'Stress-free itinerary, verified stays, and clear day-by-day budgeting.',
    milestones: [
      { title: 'Preferences & Route Options', description: 'Compare 2–3 curated route and stay options.', percent: 35 },
      { title: 'Bookings & Day-Wise Guide', description: 'Finalize bookings, timings, and local tips.', percent: 65 },
    ],
  },
  {
    category: 'Automotive & Repairs',
    keywords: ['car', 'bike', 'service', 'detailing', 'battery', 'tyre', 'engine', 'mechanic', 'wash', 'dent', 'vehicle'],
    skills: ['Vehicle Inspection', 'Maintenance', 'Detailing'],
    baseMin: 800,
    baseMax: 4500,
    titlePrefix: 'Automotive Inspection & Service',
    summaryHint: 'Transparent inspection report before work, genuine spares, and road test.',
    milestones: [
      { title: 'Diagnostic Inspection', description: 'Share checklist of findings and upfront cost.', percent: 30 },
      { title: 'Service & Road Check', description: 'Complete work and verify smooth performance.', percent: 70 },
    ],
  },
];

const COMPLEXITY_MULTIPLIER = {
  low: 0.75,
  medium: 1.0,
  high: 1.6,
};

const DURATION_MULTIPLIER = {
  '3-5 Days': 0.85,
  '1-2 Weeks': 1.0,
  '2-4 Weeks': 1.35,
  '1-3 Months': 1.85,
};

export function estimatePrice({ category = 'Technology', complexity = 'medium', days = 7, durationLabel = '', skillsCount = 3, workMode = 'remote' }) {
  const rule = INTENT_RULES.find((r) => r.category.toLowerCase() === String(category).toLowerCase()) || INTENT_RULES[0];
  const compMul = COMPLEXITY_MULTIPLIER[String(complexity).toLowerCase()] || 1.0;
  const durMul = durationLabel && DURATION_MULTIPLIER[durationLabel]
    ? DURATION_MULTIPLIER[durationLabel]
    : Math.max(0.8, Math.min(2.0, Number(days || 7) / 7));
  const skillMul = 1 + Math.max(0, Math.min(6, Number(skillsCount || 3) - 2)) * 0.08;
  const modeMul = workMode === 'onsite' ? 1.12 : workMode === 'hybrid' ? 1.06 : 1.0;

  const round100 = (n) => Math.max(300, Math.round(n / 100) * 100);
  const min = round100(rule.baseMin * compMul * durMul * skillMul * modeMul);
  const max = Math.max(min + 1000, round100(rule.baseMax * compMul * durMul * skillMul * modeMul));

  return {
    category: rule.category,
    min,
    max,
    rationale: `Estimated for ${rule.category} (${complexity} scope, ${durationLabel || `${days} days`}, ${skillsCount} skill${skillsCount === 1 ? '' : 's'}, ${workMode} mode).`,
    factors: [
      { label: 'Sector Base Range', value: `₹${rule.baseMin.toLocaleString('en-IN')} – ₹${rule.baseMax.toLocaleString('en-IN')}` },
      { label: 'Scope Complexity', value: `${complexity.toUpperCase()} (${compMul}x)` },
      { label: 'Timeline Factor', value: `${durMul.toFixed(2)}x` },
      { label: 'Work Mode', value: `${workMode} (${modeMul}x)` },
    ],
    suggestedMilestones: rule.milestones,
  };
}

export function translatePlainNeed(rawText = '') {
  const text = String(rawText || '').trim();
  const lower = text.toLowerCase();
  if (!text) {
    return {
      recognized: false,
      category: 'Technology',
      suggestedTitle: '',
      structuredDescription: '',
      skills: ['React.js', 'Node.js'],
      complexity: 'medium',
      workMode: 'remote',
      durationLabel: '1-2 Weeks',
      estimate: estimatePrice({ category: 'Technology' }),
      plainExplanation: 'Describe what you want done in everyday words—no technical terms needed.',
    };
  }

  let bestRule = INTENT_RULES[0];
  let bestHits = 0;
  const matchedKeywords = [];

  for (const rule of INTENT_RULES) {
    const hits = rule.keywords.filter((kw) => lower.includes(kw));
    if (hits.length > bestHits) {
      bestHits = hits.length;
      bestRule = rule;
      matchedKeywords.length = 0;
      matchedKeywords.push(...hits);
    }
  }

  const isUrgent = /urgent|today|asap|tomorrow|immediately|quick/.test(lower);
  const isComplex = /ecommerce|e-commerce|payment|multi|dashboard|full|complete|custom|portal|automation/.test(lower);
  const complexity = isComplex ? 'high' : bestHits <= 1 && lower.length < 45 ? 'low' : 'medium';
  const isOnsite = /home|visit|repair|leak|clinic|shop|onsite|on-site|photo|shoot|ahmedabad|vadodara|surat|anand/.test(lower);
  const workMode = isOnsite && !/website|app|logo|seo/.test(lower) ? 'onsite' : 'remote';
  const durationLabel = isUrgent ? '3-5 Days' : complexity === 'high' ? '2-4 Weeks' : '1-2 Weeks';

  const cleanSnippet = text.charAt(0).toUpperCase() + text.slice(1).replace(/[.]+$/, '');
  const suggestedTitle = `${bestRule.titlePrefix}: ${cleanSnippet.slice(0, 56)}${cleanSnippet.length > 56 ? '...' : ''}`;
  const structuredDescription = [
    `Goal in plain words: ${cleanSnippet}.`,
    `Expected outcome: ${bestRule.summaryHint}`,
    `Deliverables & milestones: Clear step-by-step progress checks before each escrow release.`,
  ].join('\n\n');

  const estimate = estimatePrice({
    category: bestRule.category,
    complexity,
    durationLabel,
    skillsCount: bestRule.skills.length,
    workMode,
  });

  return {
    recognized: bestHits > 0,
    matchedKeywords,
    category: bestRule.category,
    suggestedTitle,
    structuredDescription,
    skills: bestRule.skills,
    complexity,
    workMode,
    durationLabel,
    estimate,
    plainExplanation: `Translated your request into ${bestRule.category} (${complexity} scope) with ${bestRule.skills.length} recommended skills and a ${bestRule.milestones.length}-step milestone plan so both sides stay protected.`,
  };
}
