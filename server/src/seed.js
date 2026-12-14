import { connectDb } from './lib/db.js';
import { hashPassword } from './lib/auth.js';
import { DEFAULT_WEEKLY_HOURS } from './lib/policies.js';
import {
  Availability,
  Booking,
  Category,
  ChatMessage,
  Complaint,
  Contract,
  Notification,
  PaymentTransaction,
  Project,
  Review,
  Service,
  User,
} from './models.js';

export const SECTORS = [
  {
    name: 'Healthcare',
    slug: 'healthcare',
    icon: 'HeartPulse',
    tagline: 'Clinics, wellness & appointment care',
    accent: 'rose',
    subcategories: ['General Physician', 'Physiotherapy', 'Nutrition & Diet', 'Dental Care'],
    baseRateMin: 400,
    baseRateMax: 1500,
    bookingFields: [
      { key: 'visitType', label: 'Visit Preference', type: 'select', options: ['Clinic Visit', 'Video Consultation', 'Home Visit'], required: true },
      { key: 'patientAgeGroup', label: 'Patient Age Group', type: 'select', options: ['Child (<12)', 'Adult (12-60)', 'Senior (60+)'], required: true },
      { key: 'reasonSummary', label: 'Brief Reason for Visit (No medical records)', type: 'text', placeholder: 'e.g. Routine wellness checkup', required: false },
    ],
  },
  {
    name: 'Technology',
    slug: 'technology',
    icon: 'Code2',
    tagline: 'Websites, apps & IT support',
    accent: 'blue',
    subcategories: ['Web Development', 'Mobile Apps', 'IT Support', 'UI Prototyping'],
    baseRateMin: 8000,
    baseRateMax: 25000,
    bookingFields: [
      { key: 'platform', label: 'Target Platform', type: 'select', options: ['Website / Web App', 'Android / iOS App', 'Desktop / IT Fix'], required: true },
      { key: 'hasDesign', label: 'Do you already have designs?', type: 'select', options: ['No, need help with design', 'Yes, Figma/images ready', 'Redesigning existing site'], required: true },
      { key: 'goalUrl', label: 'Reference Link (Optional)', type: 'text', placeholder: 'https://...', required: false },
    ],
  },
  {
    name: 'Education',
    slug: 'education',
    icon: 'GraduationCap',
    tagline: 'Tutoring, exam prep & skill coaching',
    accent: 'violet',
    subcategories: ['1-on-1 Tutoring', 'Coding & MERN Coaching', 'Exam Prep (CMAT/IELTS)', 'Spoken English'],
    baseRateMin: 1200,
    baseRateMax: 5000,
    bookingFields: [
      { key: 'learnerLevel', label: 'Learner Level', type: 'select', options: ['School Student', 'College / BCA / B.Tech', 'Working Professional'], required: true },
      { key: 'sessionFormat', label: 'Session Style', type: 'select', options: ['1-on-1 Live Online', 'Home Tutor', 'Small Group Batch'], required: true },
      { key: 'subjectFocus', label: 'Subject or Exam Goal', type: 'text', placeholder: 'e.g. React.js project or Algebra basics', required: true },
    ],
  },
  {
    name: 'Home Services',
    slug: 'home-services',
    icon: 'Home',
    tagline: 'Repairs, interior setup & cleaning',
    accent: 'amber',
    subcategories: ['AC & Appliance Repair', 'Plumbing & Electrical', 'Home Interior Design', 'Deep Cleaning'],
    baseRateMin: 500,
    baseRateMax: 3500,
    bookingFields: [
      { key: 'propertyType', label: 'Property Type', type: 'select', options: ['Apartment / Flat', 'Independent House', 'Office / Shop'], required: true },
      { key: 'urgency', label: 'Urgency', type: 'select', options: ['Standard Slot', 'Urgent Same-Week', 'Inspection First'], required: true },
      { key: 'issueNote', label: 'What needs attention?', type: 'text', placeholder: 'e.g. Living room AC cooling issue', required: true },
    ],
  },
  {
    name: 'Business & Finance',
    slug: 'business-finance',
    icon: 'TrendingUp',
    tagline: 'GST filing, accounting & advisory',
    accent: 'emerald',
    subcategories: ['GST & Tax Filing', 'Bookkeeping', 'Startup Pitch & Plan', 'Audit Support'],
    baseRateMin: 2000,
    baseRateMax: 12000,
    bookingFields: [
      { key: 'entityType', label: 'Business Type', type: 'select', options: ['Individual / Freelancer', 'Shop / Proprietorship', 'Pvt Ltd / LLP'], required: true },
      { key: 'servicePeriod', label: 'Period Covered', type: 'select', options: ['Monthly', 'Quarterly', 'Annual Filing'], required: true },
    ],
  },
  {
    name: 'Design & Creative',
    slug: 'design-creative',
    icon: 'Palette',
    tagline: 'Logos, UI/UX, branding & video',
    accent: 'fuchsia',
    subcategories: ['Graphic Design', 'UI/UX Design', 'Brand Identity', 'Video Editing'],
    baseRateMin: 2000,
    baseRateMax: 10000,
    bookingFields: [
      { key: 'deliverableFormat', label: 'Output Format Needed', type: 'select', options: ['Social Media + Print Pack', 'Figma UI Prototype', 'Logo + Brand Kit'], required: true },
      { key: 'brandVibe', label: 'Preferred Style', type: 'text', placeholder: 'e.g. Clean blue & modern minimal', required: false },
    ],
  },
  {
    name: 'Digital Marketing',
    slug: 'digital-marketing',
    icon: 'Megaphone',
    tagline: 'SEO, social growth & Google Ads',
    accent: 'sky',
    subcategories: ['SEO Optimization', 'Social Media Growth', 'Google & Meta Ads', 'Content Writing'],
    baseRateMin: 4000,
    baseRateMax: 15000,
    bookingFields: [
      { key: 'primaryGoal', label: 'Main Goal', type: 'select', options: ['More Local Customers', 'Website Traffic & SEO', 'Instagram Reels & Brand'], required: true },
      { key: 'monthlyAdBudget', label: 'Optional Ad Spend', type: 'text', placeholder: 'e.g. ₹3,000/month', required: false },
    ],
  },
  {
    name: 'Photography & Events',
    slug: 'photography-events',
    icon: 'Camera',
    tagline: 'Product shoots, portraits & events',
    accent: 'indigo',
    subcategories: ['Product Photography', 'Event Coverage', 'Corporate Headshots', 'Reel Shoots'],
    baseRateMin: 2500,
    baseRateMax: 14000,
    bookingFields: [
      { key: 'eventType', label: 'Shoot Category', type: 'select', options: ['Product / Catalog', 'Family / Celebration', 'College / Corporate Event'], required: true },
      { key: 'hoursNeeded', label: 'Estimated Duration (Hours)', type: 'number', placeholder: 'e.g. 4', required: true },
    ],
  },
  {
    name: 'Legal & Compliance',
    slug: 'legal-compliance',
    icon: 'Scale',
    tagline: 'Agreements, NDAs & registrations',
    accent: 'slate',
    subcategories: ['Contract Review', 'Freelancer Agreements', 'Trademark & IP', 'MSME Registration'],
    baseRateMin: 2500,
    baseRateMax: 12000,
    bookingFields: [
      { key: 'docType', label: 'Document Needed', type: 'select', options: ['Client Service Agreement', 'NDA / Partnership', 'Trademark Filing'], required: true },
    ],
  },
  {
    name: 'Travel & Hospitality',
    slug: 'travel-hospitality',
    icon: 'Plane',
    tagline: 'Custom trips, stays & event catering',
    accent: 'cyan',
    subcategories: ['Custom Itineraries', 'Group Tour Planning', 'Boutique Catering'],
    baseRateMin: 1500,
    baseRateMax: 7000,
    bookingFields: [
      { key: 'travelersCount', label: 'Number of Travelers / Guests', type: 'number', placeholder: 'e.g. 4', required: true },
      { key: 'destination', label: 'Destination or Venue', type: 'text', placeholder: 'e.g. Udaipur / Goa', required: true },
    ],
  },
  {
    name: 'Automotive & Repairs',
    slug: 'automotive-repairs',
    icon: 'Car',
    tagline: 'Doorstep car checkups & detailing',
    accent: 'orange',
    subcategories: ['Car Servicing', 'Interior Detailing', 'Pre-Purchase Inspection'],
    baseRateMin: 800,
    baseRateMax: 4500,
    bookingFields: [
      { key: 'vehicleModel', label: 'Vehicle Brand & Model', type: 'text', placeholder: 'e.g. Hyundai i20 2022', required: true },
      { key: 'serviceLocation', label: 'Service Mode', type: 'select', options: ['Doorstep Visit', 'Workshop Drop-off'], required: true },
    ],
  },
];

async function upsertUser(data, passwordHash) {
  let user = await User.findOne({ email: data.email });
  if (!user) {
    user = await User.create({ ...data, passwordHash });
  }
  return user;
}

export async function seedDatabase({ quiet = false } = {}) {
  for (const sector of SECTORS) {
    await Category.findOneAndUpdate({ name: sector.name }, { $set: sector }, { upsert: true, new: true });
  }

  const demoPassHash = await hashPassword('SkillBridge@123');
  const adminPassHash = await hashPassword('Admin@SkillBridge123');

  const maitri = await upsertUser(
    {
      name: 'Maitri Thakkar',
      email: 'maitri@skillbridge.in',
      role: 'customer',
      city: 'Ahmedabad',
      phone: '+91 98250 11223',
      headline: 'Product Builder & Small Business Owner',
      bio: 'Looking for reliable verified professionals and local businesses with transparent milestone tracking.',
      verified: true,
      verificationStatus: 'approved',
      tier: 'Verified',
      ratingAvg: 4.8,
      reviewCount: 6,
      walletBalance: 12500,
      isDemo: true,
    },
    demoPassHash
  );

  const admin = await upsertUser(
    {
      name: 'Super Admin',
      email: 'admin@skillbridge.in',
      role: 'admin',
      city: 'Ahmedabad',
      headline: 'SkillBridge Platform Trust & Quality Lead',
      verified: true,
      verificationStatus: 'approved',
      tier: 'Premium',
      walletBalance: 50000,
      isDemo: true,
    },
    adminPassHash
  );

  const rohan = await upsertUser(
    {
      name: 'Rohan Desai',
      email: 'rohan@skillbridge.in',
      role: 'professional',
      city: 'Ahmedabad',
      headline: 'Full Stack MERN Developer',
      bio: '4+ years building fast e-commerce platforms, booking systems, and business dashboards with React, Node.js, and MongoDB.',
      skills: ['React.js', 'Node.js', 'MongoDB', 'Tailwind CSS', 'UI/UX Design'],
      experienceYears: 4,
      hourlyRateMin: 1000,
      hourlyRateMax: 1500,
      workModes: ['remote', 'hybrid'],
      verified: true,
      verificationStatus: 'approved',
      tier: 'Verified',
      ratingAvg: 4.9,
      reviewCount: 180,
      completedCount: 34,
      walletBalance: 24500,
      isDemo: true,
    },
    demoPassHash
  );

  const isha = await upsertUser(
    {
      name: 'Isha Trivedi',
      email: 'isha@skillbridge.in',
      role: 'professional',
      city: 'Ahmedabad',
      headline: 'UI/UX Designer & Data Scientist',
      bio: 'Designing clear, non-jargon user experiences in Figma and building practical analytics dashboards.',
      skills: ['Figma', 'UI/UX Design', 'Python', 'Machine Learning', 'Data Analysis'],
      experienceYears: 3,
      hourlyRateMin: 900,
      hourlyRateMax: 1300,
      workModes: ['remote', 'onsite'],
      verified: true,
      verificationStatus: 'approved',
      tier: 'Verified',
      ratingAvg: 4.9,
      reviewCount: 76,
      completedCount: 22,
      isDemo: true,
    },
    demoPassHash
  );

  const meet = await upsertUser(
    {
      name: 'Meet Patel',
      email: 'meet@skillbridge.in',
      role: 'professional',
      city: 'Vadodara',
      headline: 'Web Developer & Designer',
      bio: 'Crafting conversion-focused business websites with Next.js, React, and Tailwind CSS.',
      skills: ['React.js', 'Next.js', 'Tailwind CSS', 'Figma'],
      experienceYears: 3,
      hourlyRateMin: 700,
      hourlyRateMax: 1100,
      workModes: ['remote', 'hybrid'],
      verified: true,
      verificationStatus: 'approved',
      tier: 'Top Rated',
      ratingAvg: 4.8,
      reviewCount: 98,
      completedCount: 28,
      isDemo: true,
    },
    demoPassHash
  );

  const divya = await upsertUser(
    {
      name: 'Divya Shah',
      email: 'divya@skillbridge.in',
      role: 'professional',
      city: 'Anand',
      headline: 'Graphic & Brand Identity Designer',
      bio: 'Logos, menus, social media kits, and print-ready packaging for growing local brands.',
      skills: ['Photoshop', 'Illustrator', 'Figma', 'Canva', 'Graphic Design'],
      experienceYears: 2,
      hourlyRateMin: 600,
      hourlyRateMax: 900,
      workModes: ['remote'],
      verified: true,
      verificationStatus: 'approved',
      tier: 'Rising Star',
      ratingAvg: 4.7,
      reviewCount: 87,
      completedCount: 19,
      isDemo: true,
    },
    demoPassHash
  );

  const yash = await upsertUser(
    {
      name: 'Yash Shah',
      email: 'yash@skillbridge.in',
      role: 'professional',
      city: 'Surat',
      headline: 'Mobile App Developer',
      bio: 'Cross-platform Android and iOS apps using React Native, Flutter, and Firebase.',
      skills: ['React Native', 'Flutter', 'Firebase', 'Node.js'],
      experienceYears: 3,
      hourlyRateMin: 700,
      hourlyRateMax: 1100,
      workModes: ['remote', 'hybrid'],
      verified: true,
      verificationStatus: 'approved',
      tier: 'Top Rated',
      ratingAvg: 4.7,
      reviewCount: 69,
      completedCount: 17,
      isDemo: true,
    },
    demoPassHash
  );

  const priya = await upsertUser(
    {
      name: 'Priya Mehta',
      email: 'priya@skillbridge.in',
      role: 'professional',
      city: 'Vadodara',
      headline: 'Digital Marketing & SEO Expert',
      bio: 'Helping local shops and D2C startups grow organic Google & Instagram leads.',
      skills: ['SEO', 'Social Media', 'Google Ads', 'Content Writing'],
      experienceYears: 4,
      hourlyRateMin: 800,
      hourlyRateMax: 1400,
      workModes: ['remote', 'onsite'],
      verified: true,
      verificationStatus: 'approved',
      tier: 'Premium',
      ratingAvg: 4.8,
      reviewCount: 112,
      completedCount: 31,
      isDemo: true,
    },
    demoPassHash
  );

  const kavya = await upsertUser(
    {
      name: 'Dr. Kavya Nair',
      email: 'kavya@skillbridge.in',
      role: 'professional',
      city: 'Anand',
      headline: 'General Physician & Preventive Wellness',
      bio: 'Friendly, easy-to-book clinic and video wellness appointments across Anand & Gujarat.',
      skills: ['General Consultation', 'Wellness Plan', 'Nutrition'],
      experienceYears: 8,
      hourlyRateMin: 300,
      hourlyRateMax: 700,
      workModes: ['onsite', 'remote'],
      verified: true,
      verificationStatus: 'approved',
      tier: 'Verified',
      ratingAvg: 4.9,
      reviewCount: 250,
      completedCount: 85,
      isDemo: true,
    },
    demoPassHash
  );

  const aarav = await upsertUser(
    {
      name: 'Aarav Joshi',
      email: 'aarav@skillbridge.in',
      role: 'professional',
      city: 'Vadodara',
      headline: 'Home Repair & Electrical Technician',
      bio: 'Transparent diagnostics, AC servicing, plumbing leak fixes, and safe electrical work.',
      skills: ['Home Repair', 'Electrical', 'Plumbing', 'AC Service'],
      experienceYears: 6,
      hourlyRateMin: 400,
      hourlyRateMax: 1200,
      workModes: ['onsite'],
      verified: true,
      verificationStatus: 'approved',
      tier: 'Verified',
      ratingAvg: 4.8,
      reviewCount: 220,
      completedCount: 64,
      isDemo: true,
    },
    demoPassHash
  );

  const abcBiz = await upsertUser(
    {
      name: 'Vikram Soni',
      email: 'abc@skillbridge.in',
      role: 'business',
      businessName: 'ABC Business Solutions',
      businessType: 'Web & IT Services Agency',
      teamSize: 12,
      gstNumber: '24AABCA1234F1Z5',
      city: 'Ahmedabad',
      headline: 'End-to-End Business Websites & Cloud Support',
      bio: 'Registered Gujarat IT agency delivering full websites, GST billing tools, and reliable annual maintenance.',
      skills: ['Web Development', 'React.js', 'Node.js', 'IT Support', 'SEO'],
      experienceYears: 6,
      hourlyRateMin: 900,
      hourlyRateMax: 1600,
      workModes: ['remote', 'onsite', 'hybrid'],
      verified: true,
      verificationStatus: 'approved',
      tier: 'Premium',
      ratingAvg: 4.9,
      reviewCount: 145,
      completedCount: 52,
      isDemo: true,
    },
    demoPassHash
  );

  const dreamSpaces = await upsertUser(
    {
      name: 'Neha Parekh',
      email: 'dreamspaces@skillbridge.in',
      role: 'business',
      businessName: 'Dream Spaces',
      businessType: 'Home Interior & Architecture Studio',
      teamSize: 8,
      gstNumber: '24AABCD5678G1Z9',
      city: 'Ahmedabad',
      headline: 'Modern Home & Boutique Interior Design',
      bio: 'Practical 3D room planning, modular kitchen layouts, and turnkey home makeovers.',
      skills: ['Interior Design', '3D Visualization', 'Home Services', 'Space Planning'],
      experienceYears: 5,
      hourlyRateMin: 800,
      hourlyRateMax: 1500,
      workModes: ['onsite', 'hybrid'],
      verified: true,
      verificationStatus: 'approved',
      tier: 'Top Rated',
      ratingAvg: 4.8,
      reviewCount: 94,
      completedCount: 37,
      isDemo: true,
    },
    demoPassHash
  );

  const cityCare = await upsertUser(
    {
      name: 'Dr. Parth Mehta',
      email: 'citycare@skillbridge.in',
      role: 'business',
      businessName: 'City Care Hospital',
      businessType: 'Multi-Specialty Clinic & Wellness',
      teamSize: 18,
      city: 'Ahmedabad',
      headline: 'Hassle-Free Outpatient Appointment Scheduling',
      bio: 'Trusted neighborhood clinic for general health checkups, nutrition, and physiotherapy sessions.',
      skills: ['General Consultation', 'Physiotherapy', 'Preventive Checkup'],
      experienceYears: 10,
      hourlyRateMin: 350,
      hourlyRateMax: 800,
      workModes: ['onsite', 'remote'],
      verified: true,
      verificationStatus: 'approved',
      tier: 'Verified',
      ratingAvg: 4.9,
      reviewCount: 310,
      completedCount: 120,
      isDemo: true,
    },
    demoPassHash
  );

  const allProviders = [rohan, isha, meet, divya, yash, priya, kavya, aarav, abcBiz, dreamSpaces, cityCare];
  for (const p of allProviders) {
    await Availability.findOneAndUpdate(
      { provider: p._id },
      { $setOnInsert: { provider: p._id, weeklyHours: DEFAULT_WEEKLY_HOURS, slotMinutes: 60 } },
      { upsert: true }
    );
  }

  // Seed rich services if fewer than 6 exist
  const existingServices = await Service.countDocuments();
  let createdServices = [];
  if (existingServices < 6) {
    const svcSeed = [
      {
        provider: abcBiz._id,
        title: 'Website Development',
        category: 'Technology',
        subcategory: 'Web Development',
        description: 'Build modern, mobile-friendly websites for shops, startups, and local businesses with clear milestone handovers.',
        deliverables: ['Responsive 5-page React website', 'WhatsApp & contact integration', 'Live deployment & training'],
        priceType: 'fixed',
        priceMin: 8000,
        priceMax: 15000,
        durationMinutes: 60,
        workModes: ['remote', 'hybrid'],
        city: 'Ahmedabad',
        tags: ['React.js', 'Node.js', 'E-commerce'],
        ratingAvg: 4.9,
        reviewCount: 420,
        bookingCount: 48,
      },
      {
        provider: divya._id,
        title: 'Graphic Design',
        category: 'Design & Creative',
        subcategory: 'Graphic Design',
        description: 'Creative brand logos, product brochures, Instagram templates, and print-ready banners.',
        deliverables: ['3 logo/poster concepts', '2 rounds of edits', 'Print PDF + transparent PNGs'],
        priceType: 'fixed',
        priceMin: 2000,
        priceMax: 6000,
        durationMinutes: 60,
        workModes: ['remote'],
        city: 'Vadodara',
        tags: ['Logo', 'Canva', 'Figma'],
        ratingAvg: 4.8,
        reviewCount: 310,
        bookingCount: 39,
      },
      {
        provider: kavya._id,
        title: 'General Physician Consultation',
        category: 'Healthcare',
        subcategory: 'General Physician',
        description: 'Expert wellness & general physician appointment slot discovery (clinic visit or video call).',
        deliverables: ['20-minute dedicated appointment', 'Clear wellness check guidance'],
        priceType: 'session',
        priceMin: 300,
        priceMax: 700,
        durationMinutes: 60,
        workModes: ['onsite', 'remote'],
        city: 'Anand',
        tags: ['Clinic', 'Wellness', 'Consultation'],
        ratingAvg: 4.9,
        reviewCount: 250,
        bookingCount: 65,
      },
      {
        provider: priya._id,
        title: 'Digital Marketing',
        category: 'Digital Marketing',
        subcategory: 'Social Media Growth',
        description: 'Grow your business online with local Google visibility, Instagram reels strategy, and ad setup.',
        deliverables: ['Competitor & SEO audit', '12 social post templates', 'Google Business profile setup'],
        priceType: 'fixed',
        priceMin: 5000,
        priceMax: 12000,
        durationMinutes: 60,
        workModes: ['remote', 'hybrid'],
        city: 'Ahmedabad',
        tags: ['SEO', 'Instagram', 'Google Ads'],
        ratingAvg: 4.7,
        reviewCount: 190,
        bookingCount: 29,
      },
      {
        provider: aarav._id,
        title: 'Home Repair Services',
        category: 'Home Services',
        subcategory: 'AC & Appliance Repair',
        description: 'Reliable home repair, AC servicing, plumbing leak fixes, and electrical safety inspection.',
        deliverables: ['Upfront fault diagnosis', 'Clean doorstep repair', '15-day workmanship check'],
        priceType: 'session',
        priceMin: 500,
        priceMax: 1500,
        durationMinutes: 60,
        workModes: ['onsite'],
        city: 'Vadodara',
        tags: ['AC Repair', 'Plumbing', 'Electrical'],
        ratingAvg: 4.8,
        reviewCount: 220,
        bookingCount: 54,
      },
      {
        provider: yash._id,
        title: 'Photography & Product Shoot',
        category: 'Photography & Events',
        subcategory: 'Product Photography',
        description: 'Capture crisp product shots, store ambience photos, and milestone events with color grading.',
        deliverables: ['25 edited high-res photos', 'Web & social optimized crops', '48-hour delivery'],
        priceType: 'session',
        priceMin: 2500,
        priceMax: 10000,
        durationMinutes: 120,
        workModes: ['onsite'],
        city: 'Anand',
        tags: ['Product Shoot', 'Events', 'Editing'],
        ratingAvg: 4.9,
        reviewCount: 280,
        bookingCount: 33,
      },
      {
        provider: dreamSpaces._id,
        title: 'Home Interior Design Consultation',
        category: 'Home Services',
        subcategory: 'Home Interior Design',
        description: 'Transform your living room, bedroom, or cafe with practical 3D moodboards and budget material guides.',
        deliverables: ['Space layout plan', '3D concept views', 'Material & vendor checklist'],
        priceType: 'fixed',
        priceMin: 4500,
        priceMax: 14000,
        durationMinutes: 90,
        workModes: ['onsite', 'hybrid'],
        city: 'Ahmedabad',
        tags: ['Interior', '3D Design', 'Home'],
        ratingAvg: 4.8,
        reviewCount: 142,
        bookingCount: 25,
      },
      {
        provider: isha._id,
        title: 'UI/UX Design & App Prototyping',
        category: 'Design & Creative',
        subcategory: 'UI/UX Design',
        description: 'User-friendly clickable Figma prototypes tested for non-IT customers before you spend on coding.',
        deliverables: ['User journey flow', 'Clickable Figma screens', 'Developer handoff tokens'],
        priceType: 'fixed',
        priceMin: 6000,
        priceMax: 14000,
        durationMinutes: 60,
        workModes: ['remote'],
        city: 'Ahmedabad',
        tags: ['Figma', 'UI/UX', 'Prototype'],
        ratingAvg: 4.9,
        reviewCount: 124,
        bookingCount: 27,
      },
      {
        provider: rohan._id,
        title: 'Full Stack MERN Web Application',
        category: 'Technology',
        subcategory: 'Web Development',
        description: 'Custom database-backed portals, booking dashboards, and e-commerce stores built cleanly in MERN.',
        deliverables: ['MongoDB & Express API', 'Responsive React UI', 'Vercel deployment'],
        priceType: 'fixed',
        priceMin: 10000,
        priceMax: 22000,
        durationMinutes: 60,
        workModes: ['remote', 'hybrid'],
        city: 'Ahmedabad',
        tags: ['MERN', 'React.js', 'MongoDB'],
        ratingAvg: 4.9,
        reviewCount: 180,
        bookingCount: 41,
      },
      {
        provider: meet._id,
        title: 'MERN & Frontend Mentorship',
        category: 'Education',
        subcategory: 'Coding & MERN Coaching',
        description: 'Practical 1-on-1 coding sessions covering React, Tailwind, Git, and college semester project architecture.',
        deliverables: ['Live code walkthrough', 'Architecture review', 'Practice tasks'],
        priceType: 'hourly',
        priceMin: 700,
        priceMax: 1200,
        durationMinutes: 60,
        workModes: ['remote'],
        city: 'Vadodara',
        tags: ['React.js', 'Mentorship', 'Projects'],
        ratingAvg: 4.8,
        reviewCount: 98,
        bookingCount: 22,
      },
      {
        provider: cityCare._id,
        title: 'Consultation Service',
        category: 'Healthcare',
        subcategory: 'General Physician',
        description: 'Book an appointment slot with verified City Care Hospital wellness specialists.',
        deliverables: ['Scheduled clinic slot', 'Follow-up care summary'],
        priceType: 'session',
        priceMin: 400,
        priceMax: 900,
        durationMinutes: 60,
        workModes: ['onsite', 'remote'],
        city: 'Ahmedabad',
        tags: ['Hospital', 'Appointment', 'Wellness'],
        ratingAvg: 4.9,
        reviewCount: 310,
        bookingCount: 74,
      },
      {
        provider: abcBiz._id,
        title: 'GST & Small Business Advisory',
        category: 'Business & Finance',
        subcategory: 'GST & Tax Filing',
        description: 'Hassle-free GST registration, monthly invoice checks, and compliant tax filing for shops and freelancers.',
        deliverables: ['GST compliance checklist', 'Quarterly/monthly return filing', 'Profit summary sheet'],
        priceType: 'fixed',
        priceMin: 2500,
        priceMax: 7500,
        durationMinutes: 60,
        workModes: ['remote', 'onsite'],
        city: 'Ahmedabad',
        tags: ['GST', 'Tax', 'Business'],
        ratingAvg: 4.8,
        reviewCount: 86,
        bookingCount: 19,
      },
    ];
    createdServices = await Service.insertMany(svcSeed);
  } else {
    createdServices = await Service.find().limit(12);
  }

  // Seed showcase bookings, project, contract, chat, notifications, transactions if none exist
  const bookingCount = await Booking.countDocuments();
  if (bookingCount === 0 && createdServices.length >= 7) {
    const webSvc = createdServices.find((s) => s.title === 'Website Development') || createdServices[0];
    const interiorSvc = createdServices.find((s) => s.title === 'Home Interior Design Consultation') || createdServices[1];
    const clinicSvc = createdServices.find((s) => s.title === 'Consultation Service') || createdServices[2];

    const futureDate = (daysAhead) => new Date(Date.now() + daysAhead * 86400000).toISOString().slice(0, 10);

    await Booking.create([
      {
        customer: maitri._id,
        provider: abcBiz._id,
        service: webSvc._id,
        date: futureDate(2),
        timeSlot: '10:00',
        workMode: 'hybrid',
        city: 'Ahmedabad',
        status: 'accepted',
        priceAgreed: 8000,
        paymentStatus: 'escrow',
        paymentRef: 'SIM-WEB101',
        notes: 'Need showcase website for boutique.',
      },
      {
        customer: maitri._id,
        provider: dreamSpaces._id,
        service: interiorSvc._id,
        date: futureDate(5),
        timeSlot: '14:00',
        workMode: 'onsite',
        city: 'Ahmedabad',
        status: 'pending',
        priceAgreed: 4500,
        paymentStatus: 'unpaid',
        notes: 'Living room makeover discussion.',
      },
      {
        customer: maitri._id,
        provider: cityCare._id,
        service: clinicSvc._id,
        date: futureDate(7),
        timeSlot: '11:00',
        workMode: 'onsite',
        city: 'Ahmedabad',
        status: 'accepted',
        priceAgreed: 500,
        paymentStatus: 'paid',
        paymentRef: 'SIM-HLT204',
        notes: 'Annual preventive checkup slot.',
      },
    ]);

    maitri.favorites = {
      services: [webSvc._id, createdServices[1]._id],
      providers: [rohan._id, isha._id],
    };
    await maitri.save();
  }

  const projectCount = await Project.countDocuments();
  if (projectCount === 0) {
    const ecomProject = await Project.create({
      customer: maitri._id,
      title: 'E-commerce Website',
      plainNeedInput: 'I want local customers to browse and order products online with clean tracking.',
      category: 'Technology',
      description: 'Need a modern online store with product filters, cart, customer dashboard, and order notifications.',
      skills: ['React.js', 'Node.js', 'MongoDB', 'Tailwind CSS'],
      projectType: 'one_time',
      complexity: 'medium',
      experienceLevel: '2-4',
      workMode: 'remote',
      location: 'Ahmedabad',
      durationLabel: '2-4 Weeks',
      budgetMin: 10000,
      budgetMax: 15000,
      estimatedRange: { min: 10000, max: 16000, rationale: 'Estimated for Technology medium scope with 4 core skills.' },
      status: 'in_contract',
      applications: [
        {
          provider: rohan._id,
          proposedPrice: 12500,
          estimatedDays: 14,
          message: 'I have built 8+ similar stores with clean milestone delivery and Vercel hosting.',
          status: 'accepted',
          counterHistory: [
            { by: rohan._id, role: 'professional', price: 14000, note: 'Initial quote including deployment' },
            { by: maitri._id, role: 'customer', price: 12500, note: 'Can we lock ₹12,500 across 3 milestones?' },
            { by: rohan._id, role: 'professional', price: 12500, note: 'Agreed! Ready to start.' },
          ],
        },
      ],
    });

    await Contract.create({
      project: ecomProject._id,
      customer: maitri._id,
      provider: rohan._id,
      agreedPrice: 12500,
      status: 'active',
      escrowFunded: true,
      escrowAmount: 12500,
      releasedAmount: 3750,
      paymentRef: 'SIM-ECM901',
      milestones: [
        {
          title: 'UI/UX Design & Storefront Layout',
          description: 'Figma screens and responsive Tailwind layout.',
          percent: 30,
          amount: 3750,
          status: 'approved',
          deliverableNote: 'Shared clickable Figma & live preview link.',
          deliverableLink: 'https://skillbridge-theapp.vercel.app',
          submittedAt: new Date(Date.now() - 4 * 86400000),
          approvedAt: new Date(Date.now() - 3 * 86400000),
        },
        {
          title: 'Catalog, Cart & Database API',
          description: 'MongoDB products, filters, and order checkout flow.',
          percent: 40,
          amount: 5000,
          status: 'submitted',
          deliverableNote: 'Completed REST endpoints and interactive cart — ready for your approval!',
          deliverableLink: 'https://github.com/Thakkar1810/SkillBridge',
          submittedAt: new Date(Date.now() - 3600000),
        },
        {
          title: 'Launch & Handover Training',
          description: 'Final testing, SEO tags, and admin walkthrough.',
          percent: 30,
          amount: 3750,
          status: 'pending',
        },
      ],
    });

    await Project.create({
      customer: maitri._id,
      title: 'Brand Logo & Instagram Launch Kit',
      plainNeedInput: 'Need a modern logo and 10 Instagram post templates for a new cafe.',
      category: 'Design & Creative',
      description: 'Looking for warm, modern visual identity with editable Canva/Figma templates and menu header.',
      skills: ['Figma', 'Graphic Design', 'Canva', 'Illustrator'],
      projectType: 'one_time',
      complexity: 'low',
      experienceLevel: '0-2',
      workMode: 'remote',
      location: 'Ahmedabad',
      durationLabel: '1-2 Weeks',
      budgetMin: 3500,
      budgetMax: 6500,
      estimatedRange: { min: 3200, max: 6800, rationale: 'Estimated for Design & Creative low-medium scope.' },
      status: 'open',
      applications: [
        {
          provider: divya._id,
          proposedPrice: 4500,
          estimatedDays: 6,
          message: 'I can deliver 3 fresh logo concepts plus 12 editable Instagram templates.',
          status: 'pending',
          counterHistory: [{ by: divya._id, role: 'professional', price: 4500, note: 'Initial quote' }],
        },
      ],
    });
  }

  const chatCount = await ChatMessage.countDocuments();
  if (chatCount === 0) {
    const roomKey = [String(maitri._id), String(rohan._id)].sort().join(':');
    await ChatMessage.create([
      {
        participants: [maitri._id, rohan._id],
        roomKey,
        sender: rohan._id,
        recipient: maitri._id,
        text: 'Hi Maitri! I just submitted Milestone 2 for your E-commerce Website so you can test and approve it.',
        readBy: [rohan._id],
      },
      {
        participants: [maitri._id, rohan._id],
        roomKey,
        sender: maitri._id,
        recipient: rohan._id,
        text: 'Awesome Rohan! Checking the live preview right now.',
        readBy: [maitri._id, rohan._id],
      },
    ]);
  }

  const notifCount = await Notification.countDocuments();
  if (notifCount === 0) {
    await Notification.create([
      {
        user: maitri._id,
        type: 'milestone',
        title: 'Milestone Ready for Review',
        text: 'Rohan Desai submitted Milestone 2 on "E-commerce Website".',
        link: '/app/contracts',
      },
      {
        user: maitri._id,
        type: 'quote',
        title: 'New Quotation Received',
        text: 'Divya Shah quoted ₹4,500 on "Brand Logo & Instagram Launch Kit".',
        link: '/app/projects',
      },
      {
        user: maitri._id,
        type: 'booking',
        title: 'Booking Confirmed',
        text: 'ABC Business Solutions confirmed your Website Development session.',
        link: '/app/bookings',
      },
    ]);
  }

  const txCount = await PaymentTransaction.countDocuments();
  if (txCount === 0) {
    await PaymentTransaction.create([
      {
        user: maitri._id,
        targetType: 'wallet',
        kind: 'wallet_topup',
        amount: 25000,
        reference: 'SIM-TOP001',
        status: 'completed',
        description: 'Initial simulated SkillBridge wallet balance',
      },
      {
        user: maitri._id,
        counterparty: rohan._id,
        targetType: 'contract',
        kind: 'contract_escrow',
        amount: 12500,
        reference: 'SIM-ECM901',
        status: 'escrow',
        description: 'Escrow funded for E-commerce Website',
      },
    ]);
  }

  const reviewCount = await Review.countDocuments();
  if (reviewCount === 0 && createdServices.length > 0) {
    await Review.create([
      {
        author: maitri._id,
        provider: rohan._id,
        service: createdServices[0]._id,
        targetType: 'contract',
        targetId: rohan._id,
        rating: 5,
        tags: ['On-time', 'Zero jargon', 'Clean UI'],
        comment: 'Super clear milestone updates and delivered exactly what our shop needed!',
      },
      {
        author: maitri._id,
        provider: isha._id,
        service: createdServices[1]._id,
        targetType: 'booking',
        targetId: isha._id,
        rating: 5,
        tags: ['Creative', 'Patient explanations'],
        comment: 'Made UI wireframes so simple even our non-tech staff understood immediately.',
      },
    ]);
  }

  const complaintCount = await Complaint.countDocuments();
  if (complaintCount === 0) {
    await Complaint.create({
      reporter: maitri._id,
      category: 'Billing & Escrow',
      subject: 'Question on milestone partial release invoice',
      description: 'Wanted confirmation on how downloadable GST/escrow receipt formats appear after milestone 2 approval.',
      priority: 'low',
      status: 'open',
      timeline: [{ status: 'open', note: 'Ticket opened by Maitri Thakkar', byName: 'Maitri Thakkar' }],
    });
  }

  if (!quiet) {
    console.log('SkillBridge seed complete: 11 sectors, showcase users, services, bookings, project, contract & chat.');
  }
}

// Run standalone if executed directly: `node src/seed.js`
if (process.argv[1]?.endsWith('seed.js')) {
  connectDb()
    .then(() => seedDatabase())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed error:', err);
      process.exit(1);
    });
}
