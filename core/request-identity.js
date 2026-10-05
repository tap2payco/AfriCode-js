/**
 * AfriCode Request Identity Utilities
 * 
 * Core utilities for handling request identity, cookies, and session management
 * that are referenced by the SDK
 * 
 * @module core/request-identity
 */

/**
 * Parse cookie header into key-value pairs
 * @param {string} cookieHeader - The Cookie header value
 * @returns {Object} Parsed cookies as key-value pairs
 */
export function parseCookieHeader(cookieHeader) {
  if (!cookieHeader) {return {};}
  
  const cookies = {};
  cookieHeader.split(';').forEach(cookie => {
    const [name, value] = cookie.trim().split('=');
    if (name && value) {
      cookies[decodeURIComponent(name)] = decodeURIComponent(value);
    }
  });
  
  return cookies;
}

/**
 * Create a secure session ID
 * @returns {string} A cryptographically secure session ID
 */
export function createSessionId() {
  // Use crypto.randomUUID() for secure UUID generation
  return crypto.randomUUID();
}

/**
 * Get request identity (session ID from cookies)
 * @param {Request} request - The incoming request
 * @returns {string|null} Session ID from cookie
 */
export function getRequestIdentity(request) {
  const headers = request.headers || {};
  const cookieHeader = headers.get('cookie');
  const cookies = parseCookieHeader(cookieHeader);
  return cookies[SESSION_COOKIE_NAME] || null;
}

/**
 * Get full request identity information
 * @param {Request} request - The incoming request
 * @returns {Object} Detailed request identity information
 */
export function getFullRequestIdentity(request) {
  const headers = request.headers || {};
  const userAgent = headers.get('user-agent') || '';
  const forwardedFor = headers.get('x-forwarded-for');
  const realIp = headers.get('x-real-ip') || headers.get('x-client-ip');
  const cfConnectingIp = headers.get('cf-connecting-ip');
  const xClusterClientIp = headers.get('x-cluster-client-ip');
  
  let ip = realIp || forwardedFor?.split(',')[0] || cfConnectingIp || xClusterClientIp;
  if (!ip) {
    ip = request.connection?.remoteAddress || request.socket?.remoteAddress;
  }
  if (!ip) {ip = '127.0.0.1';}
  if (ip.startsWith('::ffff:')) {
    ip = ip.substring(7);
  }
  
  return {
    ip,
    userAgent,
    sessionId: parseCookieHeader(headers.get('cookie'))[SESSION_COOKIE_NAME] || null,
    timestamp: new Date().toISOString(),
    method: request.method || 'GET',
    url: request.url || '',
    referer: headers.get('referer') || headers.get('referrer') || '',
    language: headers.get('accept-language') || ''
  };
}

/**
 * Constant for session cookie name
 */
export const SESSION_COOKIE_NAME = 'session_id';

export default {
  parseCookieHeader,
  createSessionId,
  getRequestIdentity,
  SESSION_COOKIE_NAME
};