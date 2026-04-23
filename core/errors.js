/**
 * AfriCode Error System
 *
 * Standardized error hierarchy for the entire framework.
 * Every error has: code, message, field (optional), context (optional).
 *
 * Design:
 * - All framework errors extend AfriCodeError
 * - Errors carry structured metadata for programmatic handling
 * - toJSON() produces a consistent API response format
 * - Error codes are namespaced: VALIDATION_*, SECURITY_*, DB_*, etc.
 *
 * @module core/errors
 */

/**
 * Base error class for all AfriCode framework errors.
 *
 * @example
 * throw new AfriCodeError('Something failed', 'GENERIC_ERROR', { detail: '...' });
 *
 * @example
 * // In an API handler:
 * try { ... } catch (err) {
 *   if (err instanceof AfriCodeError) {
 *     return new Response(JSON.stringify(err.toJSON()), { status: err.statusCode });
 *   }
 * }
 */
export class AfriCodeError extends Error {
  /**
   * @param {string} message - Human-readable error message
   * @param {string} code - Machine-readable error code (e.g. 'VALIDATION_FAILED')
   * @param {Object} [context={}] - Additional context for debugging
   * @param {number} [statusCode=500] - HTTP status code
   */
  constructor(message, code = 'INTERNAL_ERROR', context = {}, statusCode = 500) {
    super(message);
    this.name = 'AfriCodeError';
    this.code = code;
    this.context = context;
    this.statusCode = statusCode;
    this.timestamp = new Date().toISOString();
  }

  /**
   * Produce a consistent JSON structure for API responses.
   * @returns {Object}
   */
  toJSON() {
    return {
      error: {
        code: this.code,
        message: this.message,
        ...(this.context.field ? { field: this.context.field } : {}),
        ...(Object.keys(this.context).length > 0 ? { context: this.context } : {})
      }
    };
  }

  /**
   * Create an HTTP Response from this error.
   * @returns {Response}
   */
  toResponse() {
    return new Response(JSON.stringify(this.toJSON()), {
      status: this.statusCode,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

/**
 * Validation error — thrown when input fails schema validation.
 *
 * @example
 * throw new ValidationError("Field 'avatar_url' must be a valid URL or null", 'avatar_url');
 */
export class ValidationError extends AfriCodeError {
  /**
   * @param {string} message
   * @param {string} [field] - The field that failed validation
   * @param {Object} [context={}]
   */
  constructor(message, field = null, context = {}) {
    super(message, 'VALIDATION_FAILED', { field, ...context }, 422);
    this.name = 'ValidationError';
  }

  /**
   * Create a ValidationError from a Zod error.
   * @param {import('zod').ZodError} zodError
   * @returns {ValidationError}
   */
  static fromZodError(zodError) {
    const firstIssue = zodError.issues[0];
    const field = firstIssue?.path?.join('.') || null;
    const message = firstIssue?.message || 'Validation failed';

    return new ValidationError(message, field, {
      issues: zodError.issues.map(issue => ({
        field: issue.path.join('.'),
        message: issue.message,
        code: issue.code
      }))
    });
  }
}

/**
 * Invalid URL error — specific subtype of validation error for URL fields.
 *
 * @example
 * throw new InvalidUrlError('avatar_url', '');
 * // → { error: { code: "INVALID_URL", message: "Field 'avatar_url' ...", field: "avatar_url" } }
 */
export class InvalidUrlError extends AfriCodeError {
  /**
   * @param {string} field - The URL field name
   * @param {*} value - The invalid value that was provided
   */
  constructor(field, value) {
    const valueDesc = value === '' ? 'an empty string' : `"${value}"`;
    super(
      `Field '${field}' must be a valid URL or null. Got ${valueDesc}.`,
      'INVALID_URL',
      { field, received: value },
      422
    );
    this.name = 'InvalidUrlError';
  }
}

/**
 * Security error — thrown for CSRF violations, rate limiting, etc.
 */
export class SecurityError extends AfriCodeError {
  /**
   * @param {string} message
   * @param {string} [code='SECURITY_VIOLATION']
   * @param {Object} [context={}]
   * @param {number} [statusCode=403]
   */
  constructor(message, code = 'SECURITY_VIOLATION', context = {}, statusCode = 403) {
    super(message, code, context, statusCode);
    this.name = 'SecurityError';
  }
}

/**
 * CSRF error — thrown when CSRF token is missing or mismatched.
 */
export class CsrfError extends SecurityError {
  constructor(reason = 'missing') {
    const messages = {
      missing: 'CSRF token missing. Include the token in both the cookie and the X-CSRF-Token header.',
      mismatch: 'CSRF token mismatch. The header token does not match the cookie token.'
    };
    super(messages[reason] || messages.missing, 'CSRF_FAILURE', { reason });
    this.name = 'CsrfError';
  }
}

/**
 * Rate limit error — thrown when request limit is exceeded.
 */
export class RateLimitError extends SecurityError {
  /**
   * @param {number} retryAfter - Seconds until the client can retry
   * @param {string} [message]
   */
  constructor(retryAfter, message = 'Too many requests. Please try again later.') {
    super(message, 'RATE_LIMIT_EXCEEDED', { retryAfter }, 429);
    this.name = 'RateLimitError';
  }
}

/**
 * Database error — thrown for DB operation failures.
 */
export class DatabaseError extends AfriCodeError {
  /**
   * @param {string} message
   * @param {string} [operation] - The operation that failed (e.g. 'INSERT', 'UPDATE')
   * @param {Object} [context={}]
   */
  constructor(message, operation = null, context = {}) {
    super(message, 'DATABASE_ERROR', { operation, ...context }, 500);
    this.name = 'DatabaseError';
  }
}

/**
 * Component error — thrown for Web Component failures.
 */
export class ComponentError extends AfriCodeError {
  /**
   * @param {string} message
   * @param {string} componentName - The component tag name (e.g. 'af-button')
   * @param {Object} [context={}]
   */
  constructor(message, componentName, context = {}) {
    super(
      `Component Error in <${componentName}>: ${message}`,
      'COMPONENT_ERROR',
      { componentName, ...context },
      500
    );
    this.name = 'ComponentError';
  }
}

export default {
  AfriCodeError,
  ValidationError,
  InvalidUrlError,
  SecurityError,
  CsrfError,
  RateLimitError,
  DatabaseError,
  ComponentError
};
