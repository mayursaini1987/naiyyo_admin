const configuredApiBase = import.meta.env.VITE_API_BASE_URL || 'https://naiyyo.sainigirlshosteljbp.site/api/';

export const API_BASE_URL = configuredApiBase.replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function buildQueryPath(path, params) {
  const cleanPath = String(path).replace(/^\/+/, '');
  if (!params || typeof params !== 'object') {
    return cleanPath;
  }
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value));
    }
  });
  const qs = search.toString();
  if (!qs) {
    return cleanPath;
  }
  return cleanPath + (cleanPath.includes('?') ? '&' : '?') + qs;
}

export async function requestApi(path, options = {}) {
  const method = options.method || 'GET';
  const headers = {
    Accept: 'application/json',
  };

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (options.token) {
    headers.Authorization = 'Bearer ' + options.token;
  }

  let response;
  try {
    response = await fetch(API_BASE_URL + '/' + buildQueryPath(path, options.params), {
      method,
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      credentials: 'omit',
      mode: 'cors',
      signal: options.signal,
    });
  } catch (error) {
    if (error && error.name === 'AbortError') throw error;
    throw new ApiError('Cannot reach the Naiyo API at ' + API_BASE_URL + '. Check the server address, DNS, and CORS settings.');
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError('The API returned an invalid JSON response.', response.status);
  }

  if (!response.ok || payload?.success === false) {
    throw new ApiError(payload?.message || ('API request failed (' + response.status + ').'), response.status);
  }

  return payload?.data ?? payload;
}

export function getHealth(signal) {
  return requestApi('health', { signal });
}

export async function loginAdmin(email, password) {
  const result = await requestApi('auth/login', {
    method: 'POST',
    body: { email, password, role: 'admin' },
  });

  if (!result?.token || result?.user?.role !== 'admin') {
    throw new ApiError('Access denied. Only accounts with the admin role can sign in to this portal.', 403);
  }

  return { token: result.token, user: result.user };
}

export async function logoutAdmin(token) {
  if (!token) return;
  await requestApi('auth/logout', {
    method: 'POST',
    token,
  });
}

// ---------------------------------------------------------------------------
// Admin Overview & Platform Analytics
// ---------------------------------------------------------------------------

export function getAdminOverview(token, period = 'weekly', signal) {
  return requestApi('admin/overview', { token, params: { period }, signal });
}

// ---------------------------------------------------------------------------
// Consumers & Merchants Directories
// ---------------------------------------------------------------------------

export function getAdminConsumers(token, params = {}) {
  return requestApi('admin/consumers', { token, params: { limit: 200, ...params } });
}

export function saveAdminConsumer(token, body) {
  return requestApi('admin/consumers', { method: 'POST', token, body });
}

export function deleteAdminConsumer(token, id) {
  return requestApi('admin/consumers', { method: 'DELETE', token, params: { id } });
}

export function getAdminMerchants(token, params = {}) {
  return requestApi('admin/merchants', { token, params: { limit: 200, ...params } });
}

export function saveAdminMerchant(token, body) {
  return requestApi('admin/merchants', { method: 'POST', token, body });
}

export function deleteAdminMerchant(token, id) {
  return requestApi('admin/merchants', { method: 'DELETE', token, params: { id } });
}

// ---------------------------------------------------------------------------
// Studios & Verification
// ---------------------------------------------------------------------------

export function getAdminStudios(token, params = {}) {
  return requestApi('admin/studios', { token, params: { limit: 200, ...params } });
}

export function saveAdminStudio(token, body) {
  return requestApi('admin/studios', { method: 'POST', token, body });
}

export function toggleAdminStudioBookings(token, studioId, isAcceptingBookings) {
  return requestApi('admin/studios', {
    method: 'POST',
    token,
    body: { action: 'toggle-bookings', studioId, isAcceptingBookings },
  });
}

export function toggleAdminStudioVerify(token, studioId, isVerified) {
  return requestApi('admin/studios', {
    method: 'POST',
    token,
    body: { action: 'toggle-verify', studioId, isVerified },
  });
}

export function deleteAdminStudio(token, id) {
  return requestApi('admin/studios', { method: 'DELETE', token, params: { id } });
}

export function getAdminVerifications(token, params = {}) {
  return requestApi('admin/verification', { token, params: { limit: 200, ...params } });
}

export function updateAdminVerification(token, body) {
  return requestApi('admin/verification', { method: 'POST', token, body });
}

export async function fetchProtectedMediaBlobUrl(token, url) {
  if (!url) {
    throw new ApiError('Media URL is missing.', 400);
  }
  const resolvedUrl = /^https?:\/\//i.test(url)
    ? url
    : API_BASE_URL.replace(/\/api$/, '') + '/' + String(url).replace(/^\/+/, '');
  const response = await fetch(resolvedUrl, {
    headers: token ? { Authorization: 'Bearer ' + token } : {},
    credentials: 'omit',
    mode: 'cors',
  });
  if (!response.ok) {
    let message = 'Unable to load protected document (' + response.status + ').';
    try {
      const json = await response.json();
      if (json?.message) message = json.message;
    } catch {
      // ignore non-JSON body
    }
    throw new ApiError(message, response.status);
  }
  const blob = await response.blob();
  return {
    objectUrl: URL.createObjectURL(blob),
    contentType: response.headers.get('Content-Type') || blob.type || '',
  };
}

// ---------------------------------------------------------------------------
// Bookings, Services, Staff & Notifications
// ---------------------------------------------------------------------------

export function getAdminBookings(token, params = {}) {
  return requestApi('admin/bookings', { token, params: { limit: 200, ...params } });
}

export function performAdminBookingAction(token, body) {
  return requestApi('admin/bookings', { method: 'POST', token, body });
}

export function deleteAdminBooking(token, id) {
  return requestApi('admin/bookings', { method: 'DELETE', token, params: { id } });
}

export function getAdminBlockedSlots(token, params = {}) {
  return requestApi('admin/blocked-slots', { token, params: { limit: 200, ...params } });
}

export function saveAdminBlockedSlot(token, body) {
  return requestApi('admin/blocked-slots', { method: 'POST', token, body });
}

export function deleteAdminBlockedSlot(token, id) {
  return requestApi('admin/blocked-slots', { method: 'DELETE', token, params: { id } });
}

export function getAdminServices(token, params = {}) {
  return requestApi('admin/services', { token, params: { limit: 200, ...params } });
}

export async function getMasterServiceCatalog() {
  const catalog = await requestApi('service-catalog');
  return (catalog?.categories || []).flatMap((category) =>
    (category.subcategories || []).flatMap((subcategory) =>
      (subcategory.services || []).map((service) => ({
        ...service,
        categoryId: category.id,
        subcategoryId: subcategory.id,
        serviceName: service.name,
        categoryName: category.name,
        subcategoryName: subcategory.name,
      })),
    ),
  );
}

export function saveAdminService(token, body) {
  return requestApi('admin/services', { method: 'POST', token, body });
}

export function toggleAdminService(token, serviceId, isActive) {
  return requestApi('admin/services', {
    method: 'POST',
    token,
    body: { action: 'toggle', serviceId, isActive },
  });
}

export function deleteAdminService(token, id) {
  return requestApi('admin/services', { method: 'DELETE', token, params: { id } });
}

export function getAdminStaff(token, params = {}) {
  return requestApi('admin/staff', { token, params: { limit: 200, ...params } });
}

export function saveAdminStaff(token, body) {
  return requestApi('admin/staff', { method: 'POST', token, body });
}

export function toggleAdminStaff(token, staffId, isOnFloor) {
  return requestApi('admin/staff', {
    method: 'POST',
    token,
    body: { action: 'toggle', staffId, isOnFloor },
  });
}

export function verifyAdminStaff(token, body) {
  return requestApi('admin/staff', {
    method: 'POST',
    token,
    body: { action: 'verify', ...body },
  });
}

export function deleteAdminStaff(token, id) {
  return requestApi('admin/staff', { method: 'DELETE', token, params: { id } });
}

export function getAdminStaffCatalog(token) {
  return requestApi('admin/staff-catalog', { token, params: { limit: 500 } });
}

export function saveAdminStaffCatalogItem(token, body) {
  return requestApi('admin/staff-catalog', { method: 'POST', token, body });
}

export function deleteAdminStaffCatalogItem(token, id) {
  return requestApi('admin/staff-catalog', { method: 'DELETE', token, params: { id } });
}

export function getAdminNotifications(token, params = {}) {
  return requestApi('admin/notifications', { token, params: { limit: 200, ...params } });
}

export function sendAdminNotification(token, body) {
  return requestApi('admin/notifications', { method: 'POST', token, body });
}

export function markAdminNotificationRead(token, id) {
  return requestApi('admin/notifications', {
    method: 'POST',
    token,
    body: { action: 'mark-read', id },
  });
}

export function markAllAdminNotificationsRead(token, role = 'all') {
  return requestApi('admin/notifications', {
    method: 'POST',
    token,
    body: { action: 'mark-all-read', role },
  });
}

export function deleteAdminNotification(token, id) {
  return requestApi('admin/notifications', { method: 'DELETE', token, params: { id } });
}

// ---------------------------------------------------------------------------
// Payouts, Memberships, Plans, Media & OTP Activity
// ---------------------------------------------------------------------------

export function getAdminPayouts(token, params = {}) {
  return requestApi('admin/payouts', { token, params: { limit: 200, ...params } });
}

export function updateAdminPayoutStatus(token, body) {
  return requestApi('admin/payouts', { method: 'POST', token, body });
}

export function getAdminMemberships(token, params = {}) {
  return requestApi('admin/memberships', { token, params: { limit: 200, ...params } });
}

export function saveAdminMembership(token, body) {
  return requestApi('admin/memberships', { method: 'POST', token, body });
}

export function deleteAdminMembership(token, id) {
  return requestApi('admin/memberships', { method: 'DELETE', token, params: { id } });
}

export function getAdminPlans(token, params = {}) {
  return requestApi('admin/plans', { token, params: { limit: 200, ...params } });
}

export function saveAdminPlan(token, body) {
  return requestApi('admin/plans', { method: 'POST', token, body });
}

export function deleteAdminPlan(token, id) {
  return requestApi('admin/plans', { method: 'DELETE', token, params: { id } });
}

export function getAdminOffers(token, params = {}) {
  return requestApi('admin/offers', { token, params: { limit: 200, ...params } });
}

export function saveAdminOffer(token, body) {
  return requestApi('admin/offers', { method: 'POST', token, body });
}

export function deleteAdminOffer(token, id) {
  return requestApi('admin/offers', { method: 'DELETE', token, params: { id } });
}

export function getAdminMedia(token, params = {}) {
  return requestApi('admin/media', { token, params: { limit: 200, ...params } });
}

export function saveAdminMedia(token, body) {
  return requestApi('admin/media', { method: 'POST', token, body });
}

export function deleteAdminMedia(token, id) {
  return requestApi('admin/media', { method: 'DELETE', token, params: { id } });
}

export function getAdminOtpActivity(token, params = {}) {
  return requestApi('admin/otp-activity', { token, params: { limit: 200, ...params } });
}

export function getAdminRegistrationOtps(token, params = {}) {
  return requestApi('admin/registration-otps', { token, params: { purpose: 'registration', limit: 200, ...params } });
}
