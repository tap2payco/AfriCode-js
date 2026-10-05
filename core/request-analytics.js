/**
 * AfriCode Request Identity System
 * 
 * Identifies and tracks request origins, geolocation, and device characteristics
 * to enhance security and analytics in the African digital economy context.
 * 
 * Features:
 * - IP geolocation detection (Africa-focused)
 * - Device fingerprinting
 * - Request origin tracking
 * - Bot detection
 * - Fraud pattern recognition
 * 
 * @module core/request-identity
 */

import { frameworkLog } from './logging.js';

/**
 * African countries ISO codes for geolocation
 */
const _AFRICAN_COUNTRIES = [
  'AO', 'BF', 'BI', 'BJ', 'BW', 'CD', 'CF', 'CG', 'CI', 'CM', 'CV', 'DJ', 
  'DZ', 'EG', 'EH', 'ER', 'ET', 'GA', 'GH', 'GM', 'GN', 'GQ', 'GW', 'KE', 
  'KM', 'LR', 'LS', 'LY', 'MA', 'MG', 'ML', 'MR', 'MU', 'MW', 'MZ', 'NA', 
  'NE', 'NG', 'RE', 'RW', 'SC', 'SD', 'SH', 'SL', 'SN', 'SO', 'SS', 'ST', 
  'SZ', 'TD', 'TG', 'TN', 'TZ', 'UG', 'YT', 'ZA', 'ZM', 'ZW'
];

/**
 * Detect bot traffic based on common patterns
 */
function isBotUserAgent(userAgent) {
  if (!userAgent) {return false;}
  
  const botPatterns = [
    /bot/i,
    /crawl/i,
    /spider/i,
    /slurp/i,
    /facebookexternalhit/i,
    /linkedinbot/i,
    /twitterbot/i,
    /whatsapp/i,
    /telegram/i
  ];
  
  return botPatterns.some(pattern => pattern.test(userAgent));
}

/**
 * Extract country from IP (simplified - in real implementation would use a service)
 */
function getCountryFromIP(_ip) {
  // This would normally call a geolocation service
  // For now, return a mock implementation
  // In production, integrate with services like ipapi.co or ipinfo.io
  return 'UNKNOWN';
}

/**
 * Generate request fingerprint
 */
function generateFingerprint(req) {
  const headers = req.headers || new Headers();
  const userAgent = headers.get('user-agent') || '';
  const acceptLanguage = headers.get('accept-language') || '';
  const acceptEncoding = headers.get('accept-encoding') || '';
  
  // Get IP from various headers (considering proxies)
  let ip = headers.get('x-forwarded-for') || 
           headers.get('x-real-ip') || 
           headers.get('x-client-ip') ||
           (req.connection ? req.connection.remoteAddress : null) ||
           (req.socket ? req.socket.remoteAddress : null) ||
           (req.connection ? req.connection.socket.remoteAddress : null) ||
           '127.0.0.1';
           
  // Handle comma-separated IPs from x-forwarded-for
  if (ip.includes(',')) {
    ip = ip.split(',')[0].trim();
  }
  
  // Create a hash of the identifying characteristics
  const fingerprintData = {
    ip,
    userAgent: sanitizeUserAgent(userAgent),
    acceptLanguage,
    acceptEncoding,
    path: req.url || '',
    method: req.method || 'GET'
  };
  
  return calculateHash(JSON.stringify(fingerprintData));
}

/**
 * Sanitize user agent to remove potentially identifying info
 */
function sanitizeUserAgent(userAgent) {
  if (!userAgent) {return '';}
  
  // Remove version numbers and build info for privacy
  return userAgent
    .replace(/\d+\.\d+(\.\d+)?/g, '[VERSION]')
    .replace(/\([^)]*\)/g, '(***REDACTED***)');
}

/**
 * Simple hash function for fingerprinting
 */
function calculateHash(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(36);
}

/**
 * Enhanced logging with request identity
 */
export function requestIdentityMiddleware(options = {}) {
  const {
    logAllRequests = false,
    logSuspicious: _logSuspicious = true,
    logAfricanTraffic: _logAfricanTraffic = true,
    fraudDetection: _fraudDetection = true
  } = options;
  
  return async (ctx) => {
    const startTime = Date.now();
    const fingerprint = generateFingerprint(ctx.req);
    
    // Add identity info to context
    ctx.identity = {
      fingerprint,
      timestamp: new Date().toISOString(),
      userAgent: ctx.req.headers?.get('user-agent') || '',
      ip: getIPFromRequest(ctx.req),
      isBot: isBotUserAgent(ctx.req.headers?.get('user-agent')),
      country: getCountryFromIP(getIPFromRequest(ctx.req)),
      isAfrican: false, // Would be set based on geolocation
      responseTime: 0
    };
    
    // Log request if configured
    if (logAllRequests) {
      frameworkLog('info', `[Request Identity] ${ctx.req.method} ${ctx.pathname} | Fingerprint: ${fingerprint}`);
    }
    
    // Continue with request processing
    const result = {};
    
    // Set up response time calculation for post-processing
    const originalEnd = ctx.res?.end;
    if (originalEnd) {
      ctx.res.end = function(...args) {
        ctx.identity.responseTime = Date.now() - startTime;
        if (ctx.identity.responseTime > 5000) { // Slow requests
          frameworkLog('warn', `[Slow Request] ${ctx.pathname} took ${ctx.identity.responseTime}ms`);
        }
        return originalEnd.apply(this, args);
      };
    }
    
    return result;
  };
}

/**
 * Get IP from request considering various proxy headers
 */
function getIPFromRequest(req) {
  const headers = req.headers || new Headers();
  let ip = headers.get('x-forwarded-for') || 
           headers.get('x-real-ip') || 
           headers.get('x-client-ip') ||
           (req.connection ? req.connection.remoteAddress : null) ||
           (req.socket ? req.socket.remoteAddress : null) ||
           (req.connection ? req.connection.socket.remoteAddress : null) ||
           '127.0.0.1';
           
  // Handle comma-separated IPs from x-forwarded-for
  if (ip.includes(',')) {
    ip = ip.split(',')[0].trim();
  }
  
  return ip;
}

/**
 * Fraud detection middleware
 */
export function fraudDetectionMiddleware(options = {}) {
  const {
    maxRequestsPerMinute = 60,
    suspiciousPatterns: _suspiciousPatterns = [],
    blockBots = true
  } = options;
  
  // In-memory store for request tracking (would use Redis in production)
  const requestCounts = new Map();
  
  return async (ctx) => {
    const ip = getIPFromRequest(ctx.req);
    const now = Date.now();
    const minuteKey = `${ip}:${Math.floor(now / 60000)}`;
    
    // Track requests per minute
    if (!requestCounts.has(minuteKey)) {
      requestCounts.set(minuteKey, 0);
    }
    requestCounts.set(minuteKey, requestCounts.get(minuteKey) + 1);
    
    const requestCount = requestCounts.get(minuteKey);
    
    // Check for excessive requests
    if (requestCount > maxRequestsPerMinute) {
      frameworkLog('warn', `[Fraud Detection] Potential DoS from IP: ${ip}, requests: ${requestCount}`);
      return {
        response: new Response('Too many requests', { status: 429 })
      };
    }
    
    // Check for bot traffic if configured
    if (blockBots && isBotUserAgent(ctx.req.headers?.get('user-agent'))) {
      frameworkLog('info', `[Bot Traffic] Blocked bot: ${ctx.req.headers?.get('user-agent')} from ${ip}`);
      return {
        response: new Response('Bot traffic not allowed', { status: 403 })
      };
    }
    
    // Add identity info to context
    ctx.identity = ctx.identity || {};
    Object.assign(ctx.identity, {
      ip,
      isBot: isBotUserAgent(ctx.req.headers?.get('user-agent')),
      requestCount
    });
    
    return {};
  };
}

export default {
  requestIdentityMiddleware,
  fraudDetectionMiddleware,
  generateFingerprint,
  getIPFromRequest,
  isBotUserAgent
};