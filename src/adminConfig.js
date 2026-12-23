import {
  getAdminBookings,
  getAdminConsumers,
  getAdminMedia,
  getAdminMemberships,
  getAdminMerchants,
  getAdminNotifications,
  getAdminOtpActivity,
  getAdminOverview,
  getAdminPayouts,
  getAdminPlans,
  getAdminRegistrationOtps,
  getAdminServices,
  getMasterServiceCatalog,
  getAdminStaff,
  getAdminStudios,
  getAdminVerifications,
} from './api.js';

export const navSections = [
  {
    label: 'WORKSPACE',
    items: [
      ['Overview', 'grid'],
      ['Registration OTPs', 'key'],
      ['Bookings', 'calendar'],
      ['Studios', 'store'],
      ['Verification', 'shield'],
    ],
  },
  {
    label: 'DIRECTORIES',
    items: [
      ['Consumers', 'users'],
      ['Merchants', 'store'],
      ['Services', 'scissors'],
      ['Master catalog', 'scissors'],
      ['Staff', 'users'],
    ],
  },
  {
    label: 'BILLING & PLANS',
    items: [
      ['Payouts', 'wallet'],
      ['Memberships', 'badge'],
      ['Plans', 'badge'],
    ],
  },
  {
    label: 'PLATFORM & LOGS',
    items: [
      ['Studio media', 'image'],
      ['Notifications', 'bell'],
      ['OTP activity', 'key'],
    ],
  },
];

export const resourceLoaders = [
  ['overview', (token, period) => getAdminOverview(token, period)],
  ['bookings', (token) => getAdminBookings(token)],
  ['studios', (token) => getAdminStudios(token)],
  ['verification', (token) => getAdminVerifications(token)],
  ['consumers', (token) => getAdminConsumers(token)],
  ['merchants', (token) => getAdminMerchants(token)],
  ['services', (token) => getAdminServices(token)],
  ['masterCatalog', () => getMasterServiceCatalog()],
  ['staff', (token) => getAdminStaff(token)],
  ['payouts', (token) => getAdminPayouts(token)],
  ['memberships', (token) => getAdminMemberships(token)],
  ['plans', (token) => getAdminPlans(token)],
  ['media', (token) => getAdminMedia(token)],
  ['notifications', (token) => getAdminNotifications(token)],
  ['otpActivity', (token) => getAdminOtpActivity(token)],
  ['registrationOtps', (token) => getAdminRegistrationOtps(token, { purpose: 'registration', limit: 200 })],
];

export const pageData = {
  Bookings: {
    description: 'Platform-wide appointments and walk-in sessions with admin lifecycle controls.',
    endpoint: 'GET|POST|DELETE /admin/bookings',
    source: 'bookings',
    filterOptions: ['All', 'Upcoming', 'Live', 'Completed', 'Cancelled'],
    columns: [
      ['code', 'BOOKING'],
      ['customer', 'CONSUMER'],
      ['studio', 'SALON'],
      ['service', 'SERVICE'],
      ['time', 'APPOINTMENT'],
      ['amount', 'VALUE'],
      ['status', 'STATUS'],
    ],
  },
  Studios: {
    description: 'Registered salons, chair capacity, booking availability, and verification status.',
    endpoint: 'GET|POST|DELETE /admin/studios',
    source: 'studios',
    createLabel: 'New studio',
    filterOptions: ['All', 'Verified', 'Unverified', 'Accepting', 'Paused'],
    columns: [
      ['name', 'STUDIO'],
      ['merchantName', 'MERCHANT'],
      ['city', 'CITY'],
      ['chairsLabel', 'CHAIRS'],
      ['servicesCount', 'SERVICES'],
      ['bookingState', 'AVAILABILITY'],
      ['status', 'VERIFICATION'],
    ],
  },
  Verification: {
    description: 'Compliance queue, Indian KYC records, bank proof, and approval workflow.',
    endpoint: 'GET|POST /admin/verification',
    source: 'verification',
    filterOptions: ['All', 'Submitted', 'Under Review', 'Verified', 'Rejected', 'Draft'],
    columns: [
      ['studioName', 'STUDIO'],
      ['merchantName', 'MERCHANT'],
      ['city', 'CITY'],
      ['panNumber', 'PAN'],
      ['bankSummary', 'BANK'],
      ['status', 'STATUS'],
    ],
  },
  Consumers: {
    description: 'Consumer accounts, onboarding completion, bookings, and lifetime spend.',
    endpoint: 'GET|POST|DELETE /admin/consumers',
    source: 'consumers',
    createLabel: 'New consumer',
    filterOptions: ['All', 'Active', 'None'],
    columns: [
      ['name', 'CONSUMER'],
      ['email', 'EMAIL'],
      ['phoneNumber', 'PHONE'],
      ['city', 'CITY'],
      ['bookingCount', 'BOOKINGS'],
      ['amount', 'LIFETIME VALUE'],
      ['status', 'MEMBERSHIP'],
    ],
  },
  Merchants: {
    description: 'Studio partner accounts, verification coverage, bookings, and payouts.',
    endpoint: 'GET|POST|DELETE /admin/merchants',
    source: 'merchants',
    createLabel: 'New merchant',
    filterOptions: ['All', 'Verified', 'Pending', 'Not Submitted'],
    columns: [
      ['name', 'MERCHANT'],
      ['email', 'EMAIL'],
      ['studioName', 'STUDIO'],
      ['studioCount', 'STUDIOS'],
      ['bookingCount', 'BOOKINGS'],
      ['status', 'VERIFICATION'],
    ],
  },
  'Master catalog': {
    description: 'Platform service categories and the services available to salons during onboarding.',
    endpoint: 'GET /service-catalog',
    source: 'masterCatalog',
    readOnly: true,
    filterOptions: ['All', 'Male', 'Female', 'Unisex'],
    columns: [
      ['name', 'SERVICE'],
      ['categoryName', 'CATEGORY'],
      ['subcategoryName', 'SUBCATEGORY'],
      ['genderTarget', 'GENDER'],
    ],
  },
  Services: {
    description: 'Service catalog across all studios with admin create, edit, toggle, and delete.',
    endpoint: 'GET|POST|DELETE /admin/services',
    source: 'services',
    createLabel: 'New service',
    filterOptions: ['All', 'Active', 'Inactive'],
    columns: [
      ['name', 'SERVICE'],
      ['studio', 'SALON'],
      ['category', 'CATEGORY'],
      ['duration', 'DURATION'],
      ['price', 'PRICE'],
      ['status', 'STATUS'],
    ],
  },
  Staff: {
    description: 'Barbers and stylists across studios with floor presence and identity verification.',
    endpoint: 'GET|POST|DELETE /admin/staff',
    source: 'staff',
    createLabel: 'New staff',
    filterOptions: ['All', 'On floor', 'Off floor', 'Verified', 'Incomplete'],
    columns: [
      ['name', 'TEAM MEMBER'],
      ['studio', 'SALON'],
      ['roleDesignation', 'ROLE / DESIGNATION'],
      ['specialty', 'SPECIALTY'],
      ['experience', 'EXPERIENCE'],
      ['rating', 'RATING'],
      ['floor', 'FLOOR STATUS'],
      ['verified', 'IDENTITY'],
    ],
  },
  Payouts: {
    description: 'Merchant withdrawal requests and settlement status tracking.',
    endpoint: 'GET|POST /admin/payouts',
    source: 'payouts',
    createLabel: 'Record payout',
    filterOptions: ['All', 'Pending', 'Processing', 'Paid', 'Failed', 'Rejected'],
    columns: [
      ['merchantName', 'MERCHANT'],
      ['studioName', 'STUDIO'],
      ['amount', 'AMOUNT'],
      ['bankAccountMask', 'BANK'],
      ['dateLabel', 'DATE'],
      ['status', 'STATUS'],
    ],
  },
  Memberships: {
    description: 'Consumer membership subscriptions, plans, and monthly savings.',
    endpoint: 'GET|POST|DELETE /admin/memberships',
    source: 'memberships',
    createLabel: 'Assign membership',
    filterOptions: ['All', 'Active', 'Cancelled', 'Expired'],
    columns: [
      ['consumerName', 'CONSUMER'],
      ['planName', 'PLAN'],
      ['monthlyPrice', 'MONTHLY'],
      ['renewalDate', 'RENEWAL'],
      ['savedThisMonth', 'SAVED'],
      ['status', 'STATUS'],
    ],
  },
  Plans: {
    description: 'Subscription tiers and benefits shown in the consumer membership catalog.',
    endpoint: 'GET|POST|DELETE /admin/plans',
    source: 'plans',
    createLabel: 'New plan',
    filterOptions: ['All', 'Popular'],
    columns: [
      ['name', 'PLAN NAME'],
      ['tagline', 'TAGLINE'],
      ['monthlyPrice', 'MONTHLY'],
      ['annualPrice', 'ANNUAL'],
      ['badge', 'BADGE'],
      ['popularLabel', 'POPULAR'],
    ],
  },
  'Studio media': {
    description: 'Cover banners, slider galleries, and storefront images across studios.',
    endpoint: 'GET|POST|DELETE /admin/media',
    source: 'media',
    createLabel: 'Add media',
    filterOptions: ['All', 'Cover', 'Slider', 'Storefront'],
    columns: [
      ['studioName', 'STUDIO'],
      ['mediaRole', 'ROLE'],
      ['categoryTag', 'CATEGORY TAG'],
      ['sortOrder', 'ORDER'],
      ['imageUrl', 'URL / ASSET'],
    ],
  },
  Notifications: {
    description: 'Platform notifications across consumer, merchant, and admin channels.',
    endpoint: 'GET|POST|DELETE /admin/notifications',
    source: 'notifications',
    createLabel: 'Send notification',
    filterOptions: ['All', 'Unread', 'Read', 'Consumer', 'Merchant', 'Admin'],
    columns: [
      ['title', 'NOTIFICATION'],
      ['message', 'MESSAGE'],
      ['role', 'AUDIENCE'],
      ['time', 'SENT'],
      ['type', 'TYPE'],
      ['status', 'READ STATUS'],
    ],
  },
  'OTP activity': {
    description: 'Masked OTP delivery audit log (OTP codes are never exposed).',
    endpoint: 'GET /admin/otp-activity',
    source: 'otpActivity',
    readOnly: true,
    filterOptions: ['All', 'Active', 'Expired', 'Consumed'],
    columns: [
      ['destination', 'DESTINATION'],
      ['purpose', 'PURPOSE'],
      ['expiresAt', 'EXPIRES AT'],
      ['createdAt', 'CREATED AT'],
      ['status', 'STATUS'],
    ],
  },
};

export const initials = (name = '') =>
  String(name)
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase() || 'A';

export const inr = (value) => '₹' + Number(value || 0).toLocaleString('en-IN');

export const titleCase = (value = '') =>
  String(value)
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

export const asRows = (value) => (Array.isArray(value) ? value : []);

export function normalizeRecords(data) {
  const bookings = asRows(data.bookings).map((row) => ({
    ...row,
    code: row.bookingCode || row.id,
    customer: row.customerName || '—',
    studio: row.studioName || 'Platform studio',
    service: row.serviceName || '—',
    staff: row.barberName || '—',
    time: row.timeLabel || row.dateTimeLabel || row.timeSlot || row.dateLabel || '—',
    amount: row.totalAmount ?? row.price ?? 0,
    rawStatus: row.status || 'upcoming',
    status: titleCase(row.status || 'unknown'),
    payment: row.isPrepaid ? 'Prepaid' : 'Pay at studio',
  }));

  const studios = asRows(data.studios).map((row) => ({
    ...row,
    merchantName: row.merchantName || 'Unassigned',
    city: row.city || '—',
    chairsLabel: Number(row.totalChairs || 1) + ' chairs',
    bookingState: row.isAcceptingBookings ? 'Accepting' : 'Paused',
    rawStatus: row.verificationStatus || (row.isVerified ? 'verified' : 'draft'),
    status: row.isVerified ? 'Verified' : titleCase(row.verificationStatus || 'Unverified'),
  }));

  const verification = asRows(data.verification).map((row) => ({
    ...row,
    name: row.studioName || '—',
    merchantName: row.merchantName || '—',
    city: row.city || '—',
    panNumber: row.panNumber || '—',
    bankSummary: row.bankName
      ? `${row.bankName}${row.bankAccountLast4 ? ' ••' + row.bankAccountLast4 : ''}`
      : row.bankAccountLast4
        ? '••' + row.bankAccountLast4
        : '—',
    rawStatus: row.verificationStatus || 'draft',
    status: titleCase(row.verificationStatus || 'draft'),
  }));

  const consumers = asRows(data.consumers).map((row) => ({
    ...row,
    name: row.name || 'Unnamed consumer',
    email: row.email || '—',
    phoneNumber: row.phoneNumber || '—',
    city: row.city || '—',
    amount: row.lifetimeValue ?? 0,
    status: row.membershipStatus === 'active' ? 'Active' : 'None',
  }));

  const merchants = asRows(data.merchants).map((row) => ({
    ...row,
    name: row.name || 'Unnamed merchant',
    email: row.email || '—',
    studioName: row.studioName || 'No studio yet',
    rawStatus: row.verificationStatus || 'not_submitted',
    status: titleCase(row.verificationStatus || 'not_submitted'),
  }));

  const services = asRows(data.services).map((row) => ({
    ...row,
    name: row.name || '—',
    studio: row.studioName || 'Platform studio',
    category: row.category || '—',
    duration: Number(row.durationMinutes || 0) + ' min',
    price: row.price,
    status: row.isActive ? 'Active' : 'Inactive',
  }));

  const masterCatalog = asRows(data.masterCatalog).map((row) => ({
    ...row,
    name: row.serviceName || row.name || '—',
    categoryName: row.categoryName || '—',
    subcategoryName: row.subcategoryName || '—',
    rawGenderTarget: row.genderTarget || 'unisex',
    genderTarget: titleCase(row.genderTarget || 'unisex'),
  }));

  const staff = asRows(data.staff).map((row) => ({
    ...row,
    name: row.name || '—',
    studio: row.studioName || 'Platform studio',
    rawRoleDesignation: row.roleDesignation ?? row.designation ?? '',
    roleDesignation: row.roleDesignation || row.designation || '—',
    rawSpecialty: row.specialty ?? '',
    specialty: row.specialty || '—',
    experience: Number(row.experienceYears || 0) + ' years',
    rating: row.rating,
    shift: row.shiftLabel || '—',
    floor: row.isOnFloor ? 'On floor' : 'Off floor',
    verified: row.isIdVerified && row.isSelfieVerified ? 'ID + selfie verified' : 'Incomplete',
  }));

  const payouts = asRows(data.payouts).map((row) => ({
    ...row,
    name: row.merchantName || 'Merchant',
    merchantName: row.merchantName || '—',
    studioName: row.studioName || '—',
    bankAccountMask: row.bankAccountMask || '—',
    dateLabel: row.dateLabel || '—',
    rawStatus: row.status || 'pending',
    status: titleCase(row.status || 'pending'),
  }));

  const memberships = asRows(data.memberships).map((row) => ({
    ...row,
    name: row.consumerName || 'Consumer',
    consumerName: row.consumerName || '—',
    planName: row.planName || '—',
    monthlyPrice: row.monthlyPrice ?? 0,
    renewalDate: row.renewalDate || '—',
    savedThisMonth: row.savedThisMonth ?? 0,
    rawStatus: row.status || 'active',
    status: titleCase(row.status || 'active'),
  }));

  const plans = asRows(data.plans).map((row) => ({
    ...row,
    tagline: row.tagline || '—',
    badge: row.badge || '—',
    popularLabel: row.isPopular ? 'Popular' : 'Standard',
    status: row.isPopular ? 'Popular' : 'Standard',
  }));

  const media = asRows(data.media).map((row) => ({
    ...row,
    name: row.studioName || 'Studio media',
    studioName: row.studioName || '—',
    mediaRole: titleCase(row.mediaRole || 'slider'),
    rawMediaRole: row.mediaRole || 'slider',
    categoryTag: row.categoryTag || '—',
    status: titleCase(row.mediaRole || 'slider'),
  }));

  const notifications = asRows(data.notifications).map((row) => ({
    ...row,
    title: row.title || '—',
    message: row.message || '—',
    time: row.timeAgo || '—',
    type: row.type || 'system',
    role: titleCase(row.role || 'admin'),
    rawRole: row.role || 'admin',
    status: row.isRead ? 'Read' : 'Unread',
  }));

  const otpActivity = asRows(data.otpActivity).map((row) => ({
    ...row,
    name: row.destination || 'OTP Event',
    purpose: titleCase(row.purpose || 'phone'),
    status: titleCase(row.status || 'active'),
  }));

  return {
    Bookings: bookings,
    Studios: studios,
    Verification: verification,
    Consumers: consumers,
    Merchants: merchants,
    Services: services,
    'Master catalog': masterCatalog,
    Staff: staff,
    Payouts: payouts,
    Memberships: memberships,
    Plans: plans,
    'Studio media': media,
    Notifications: notifications,
    'OTP activity': otpActivity,
  };
}
