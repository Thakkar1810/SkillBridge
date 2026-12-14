import mongoose from 'mongoose';

const { Schema } = mongoose;

const verificationDocSchema = new Schema(
  {
    title: { type: String, required: true },
    docType: { type: String, enum: ['id', 'business_license', 'certificate', 'portfolio'], default: 'id' },
    fileName: { type: String, required: true },
    dataUrl: { type: String, default: '' },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['customer', 'business', 'professional', 'admin'], default: 'customer' },
    avatar: { type: String, default: '' },
    city: { type: String, default: 'Ahmedabad', trim: true },
    phone: { type: String, default: '' },
    bio: { type: String, default: '' },
    headline: { type: String, default: '' },
    businessName: { type: String, default: '' },
    businessType: { type: String, default: '' },
    teamSize: { type: Number, default: 1 },
    gstNumber: { type: String, default: '' },
    skills: { type: [String], default: [] },
    experienceYears: { type: Number, default: 0, min: 0 },
    hourlyRateMin: { type: Number, default: 500, min: 0 },
    hourlyRateMax: { type: Number, default: 1200, min: 0 },
    workModes: { type: [String], default: ['remote', 'onsite'] },
    tier: { type: String, enum: ['Standard', 'Verified', 'Rising Star', 'Top Rated', 'Premium'], default: 'Standard' },
    verified: { type: Boolean, default: false },
    verificationStatus: { type: String, enum: ['unsubmitted', 'pending', 'approved', 'rejected'], default: 'unsubmitted' },
    verificationNote: { type: String, default: '' },
    verificationDocs: { type: [verificationDocSchema], default: [] },
    ratingAvg: { type: Number, default: 4.8, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    completedCount: { type: Number, default: 0, min: 0 },
    walletBalance: { type: Number, default: 12500, min: 0 },
    favorites: {
      services: [{ type: Schema.Types.ObjectId, ref: 'Service' }],
      providers: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    },
    active: { type: Boolean, default: true },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const bookingFieldSchema = new Schema(
  {
    key: { type: String, required: true },
    label: { type: String, required: true },
    type: { type: String, enum: ['text', 'select', 'number', 'textarea'], default: 'text' },
    options: { type: [String], default: [] },
    required: { type: Boolean, default: false },
    placeholder: { type: String, default: '' },
  },
  { _id: false }
);

const categorySchema = new Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    icon: { type: String, default: 'Briefcase' },
    tagline: { type: String, default: '' },
    accent: { type: String, default: 'blue' },
    subcategories: { type: [String], default: [] },
    bookingFields: { type: [bookingFieldSchema], default: [] },
    baseRateMin: { type: Number, default: 1500 },
    baseRateMax: { type: Number, default: 8000 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const serviceSchema = new Schema(
  {
    provider: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    category: { type: String, required: true, index: true },
    subcategory: { type: String, default: '' },
    description: { type: String, required: true },
    deliverables: { type: [String], default: [] },
    priceType: { type: String, enum: ['fixed', 'session', 'hourly', 'daily'], default: 'fixed' },
    priceMin: { type: Number, required: true, min: 0 },
    priceMax: { type: Number, required: true, min: 0 },
    durationMinutes: { type: Number, default: 60 },
    workModes: { type: [String], default: ['remote', 'onsite'] },
    city: { type: String, default: 'Ahmedabad' },
    coverImage: { type: String, default: '' },
    tags: { type: [String], default: [] },
    ratingAvg: { type: Number, default: 4.8 },
    reviewCount: { type: Number, default: 0 },
    bookingCount: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const weeklyHourSchema = new Schema(
  {
    day: { type: Number, min: 0, max: 6, required: true },
    enabled: { type: Boolean, default: true },
    start: { type: String, default: '09:00' },
    end: { type: String, default: '18:00' },
  },
  { _id: false }
);

const blockedSlotSchema = new Schema(
  {
    date: { type: String, required: true },
    timeSlot: { type: String, required: true },
    reason: { type: String, default: 'Unavailable' },
  },
  { _id: false }
);

const availabilitySchema = new Schema(
  {
    provider: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    busy: { type: Boolean, default: false },
    slotMinutes: { type: Number, default: 60 },
    weeklyHours: { type: [weeklyHourSchema], default: [] },
    holidays: { type: [String], default: [] },
    blockedSlots: { type: [blockedSlotSchema], default: [] },
  },
  { timestamps: true }
);

const bookingSchema = new Schema(
  {
    customer: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    provider: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    service: { type: Schema.Types.ObjectId, ref: 'Service', required: true },
    date: { type: String, required: true },
    timeSlot: { type: String, required: true },
    groupSize: { type: Number, default: 1, min: 1, max: 50 },
    workMode: { type: String, enum: ['remote', 'onsite', 'hybrid'], default: 'onsite' },
    city: { type: String, default: '' },
    customAnswers: { type: Schema.Types.Mixed, default: {} },
    notes: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'in_progress', 'completed', 'cancelled', 'rejected'],
      default: 'pending',
    },
    priceAgreed: { type: Number, required: true, min: 0 },
    paymentStatus: { type: String, enum: ['unpaid', 'escrow', 'paid', 'refunded'], default: 'unpaid' },
    paymentRef: { type: String, default: '' },
    rescheduleHistory: {
      type: [
        {
          fromDate: String,
          fromSlot: String,
          toDate: String,
          toSlot: String,
          by: { type: Schema.Types.ObjectId, ref: 'User' },
          reason: String,
          at: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
    reviewed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Atomic double-booking shield for active bookings
bookingSchema.index(
  { provider: 1, date: 1, timeSlot: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ['pending', 'accepted', 'in_progress'] } },
  }
);

const counterEntrySchema = new Schema(
  {
    by: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, default: '' },
    price: { type: Number, required: true },
    note: { type: String, default: '' },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const projectApplicationSchema = new Schema(
  {
    provider: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    proposedPrice: { type: Number, required: true, min: 0 },
    estimatedDays: { type: Number, default: 7, min: 1 },
    message: { type: String, default: '' },
    milestones: {
      type: [{ title: String, description: String, percent: Number }],
      default: [],
    },
    status: { type: String, enum: ['pending', 'countered', 'accepted', 'rejected'], default: 'pending' },
    counterHistory: { type: [counterEntrySchema], default: [] },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const projectSchema = new Schema(
  {
    customer: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    plainNeedInput: { type: String, default: '' },
    category: { type: String, required: true },
    description: { type: String, required: true },
    skills: { type: [String], default: [] },
    projectType: { type: String, enum: ['one_time', 'ongoing'], default: 'one_time' },
    complexity: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    experienceLevel: { type: String, default: '2-4' },
    workMode: { type: String, enum: ['remote', 'onsite', 'hybrid'], default: 'remote' },
    location: { type: String, default: 'Ahmedabad' },
    durationLabel: { type: String, default: '1-2 Weeks' },
    budgetMin: { type: Number, required: true, min: 0 },
    budgetMax: { type: Number, required: true, min: 0 },
    estimatedRange: {
      min: Number,
      max: Number,
      rationale: String,
    },
    attachments: {
      type: [{ name: String, size: Number, mimeType: String, dataUrl: String }],
      default: [],
    },
    suggestedMilestones: {
      type: [{ title: String, description: String, percent: Number }],
      default: [],
    },
    status: { type: String, enum: ['open', 'in_contract', 'completed', 'cancelled'], default: 'open' },
    applications: { type: [projectApplicationSchema], default: [] },
  },
  { timestamps: true }
);

const milestoneSchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: '' },
    percent: { type: Number, required: true, min: 1, max: 100 },
    amount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['pending', 'submitted', 'approved', 'revision_requested'],
      default: 'pending',
    },
    deliverableNote: { type: String, default: '' },
    deliverableLink: { type: String, default: '' },
    submittedAt: Date,
    approvedAt: Date,
  },
  { _id: true }
);

const contractSchema = new Schema(
  {
    project: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    customer: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    provider: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    agreedPrice: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['active', 'completed', 'cancelled'], default: 'active' },
    escrowFunded: { type: Boolean, default: false },
    escrowAmount: { type: Number, default: 0 },
    releasedAmount: { type: Number, default: 0 },
    paymentRef: { type: String, default: '' },
    milestones: { type: [milestoneSchema], default: [] },
    reviewed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const cancellationSchema = new Schema(
  {
    targetType: { type: String, enum: ['booking', 'contract'], required: true },
    targetId: { type: Schema.Types.ObjectId, required: true },
    requestedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    otherParty: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    reason: { type: String, required: true },
    policyRule: { type: String, default: '' },
    autoApproved: { type: Boolean, default: false },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    refundEligible: { type: Boolean, default: false },
    eligibleRefundPercent: { type: Number, default: 0 },
    eligibleRefundAmount: { type: Number, default: 0 },
    resolvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    resolvedAt: Date,
  },
  { timestamps: true }
);

const paymentTransactionSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    counterparty: { type: Schema.Types.ObjectId, ref: 'User' },
    targetType: { type: String, enum: ['wallet', 'booking', 'contract', 'refund'], default: 'booking' },
    targetId: { type: Schema.Types.ObjectId },
    kind: {
      type: String,
      enum: ['wallet_topup', 'booking_payment', 'contract_escrow', 'milestone_release', 'refund_credit'],
      required: true,
    },
    amount: { type: Number, required: true },
    reference: { type: String, required: true },
    status: { type: String, enum: ['completed', 'escrow', 'refunded'], default: 'completed' },
    description: { type: String, default: '' },
  },
  { timestamps: true }
);

const refundRequestSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    cancellation: { type: Schema.Types.ObjectId, ref: 'Cancellation', required: true },
    targetType: { type: String, enum: ['booking', 'contract'], required: true },
    targetId: { type: Schema.Types.ObjectId, required: true },
    amount: { type: Number, required: true },
    reference: { type: String, required: true },
    reason: { type: String, default: '' },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    processedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    processedAt: Date,
    adminNote: { type: String, default: '' },
  },
  { timestamps: true }
);

const reviewSchema = new Schema(
  {
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    provider: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    service: { type: Schema.Types.ObjectId, ref: 'Service' },
    targetType: { type: String, enum: ['booking', 'contract'], required: true },
    targetId: { type: Schema.Types.ObjectId, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    tags: { type: [String], default: [] },
    comment: { type: String, default: '' },
  },
  { timestamps: true }
);

const chatMessageSchema = new Schema(
  {
    participants: [{ type: Schema.Types.ObjectId, ref: 'User', required: true }],
    roomKey: { type: String, required: true, index: true },
    sender: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    recipient: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, required: true },
    contextType: { type: String, enum: ['direct', 'booking', 'project', 'support'], default: 'direct' },
    contextId: { type: String, default: '' },
    readBy: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

const complaintSchema = new Schema(
  {
    reporter: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    againstUser: { type: Schema.Types.ObjectId, ref: 'User' },
    targetType: { type: String, enum: ['booking', 'contract', 'service', 'platform'], default: 'platform' },
    targetId: { type: String, default: '' },
    category: { type: String, required: true },
    subject: { type: String, required: true },
    description: { type: String, required: true },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    status: { type: String, enum: ['open', 'investigating', 'resolved', 'closed'], default: 'open' },
    resolutionNote: { type: String, default: '' },
    timeline: {
      type: [{ status: String, note: String, byName: String, at: { type: Date, default: Date.now } }],
      default: [],
    },
  },
  { timestamps: true }
);

const notificationSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, default: 'info' },
    title: { type: String, default: 'SkillBridge Update' },
    text: { type: String, required: true },
    link: { type: String, default: '/app/notifications' },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const contactMessageSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    topic: { type: String, default: 'General' },
    message: { type: String, required: true },
    status: { type: String, enum: ['new', 'replied', 'archived'], default: 'new' },
  },
  { timestamps: true }
);

export const User = mongoose.models.User || mongoose.model('User', userSchema);
export const Category = mongoose.models.Category || mongoose.model('Category', categorySchema);
export const Service = mongoose.models.Service || mongoose.model('Service', serviceSchema);
export const Availability = mongoose.models.Availability || mongoose.model('Availability', availabilitySchema);
export const Booking = mongoose.models.Booking || mongoose.model('Booking', bookingSchema);
export const Project = mongoose.models.Project || mongoose.model('Project', projectSchema);
export const Contract = mongoose.models.Contract || mongoose.model('Contract', contractSchema);
export const Cancellation = mongoose.models.Cancellation || mongoose.model('Cancellation', cancellationSchema);
export const PaymentTransaction =
  mongoose.models.PaymentTransaction || mongoose.model('PaymentTransaction', paymentTransactionSchema);
export const RefundRequest = mongoose.models.RefundRequest || mongoose.model('RefundRequest', refundRequestSchema);
export const Review = mongoose.models.Review || mongoose.model('Review', reviewSchema);
export const ChatMessage = mongoose.models.ChatMessage || mongoose.model('ChatMessage', chatMessageSchema);
export const Complaint = mongoose.models.Complaint || mongoose.model('Complaint', complaintSchema);
export const Notification = mongoose.models.Notification || mongoose.model('Notification', notificationSchema);
export const ContactMessage = mongoose.models.ContactMessage || mongoose.model('ContactMessage', contactMessageSchema);
