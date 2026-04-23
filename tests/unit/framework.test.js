import { describe, it, expect, beforeEach } from 'bun:test';
import {
  AfriCodeError, ValidationError, InvalidUrlError,
  SecurityError, CsrfError, RateLimitError,
  DatabaseError, ComponentError
} from '../../core/errors.js';
import {
  createFramework, getConfig, resetConfig, isInitialized,
  emitValidationError, emitSecurityViolation, emitRateLimit,
  emitDatabaseError, emitRequest
} from '../../core/config.js';
import { afri, normalizeInput } from '../../core/validation.js';

// ─────────────────────────────────────────────────────────────
// Error System
// ─────────────────────────────────────────────────────────────

describe('Error System', () => {
  describe('AfriCodeError', () => {
    it('should create an error with code, message, and statusCode', () => {
      const err = new AfriCodeError('Something failed', 'GENERIC', {}, 500);
      expect(err.message).toBe('Something failed');
      expect(err.code).toBe('GENERIC');
      expect(err.statusCode).toBe(500);
      expect(err.timestamp).toBeDefined();
    });

    it('should produce consistent JSON via toJSON()', () => {
      const err = new AfriCodeError('Fail', 'TEST_CODE', { field: 'name' });
      const json = err.toJSON();
      expect(json.error.code).toBe('TEST_CODE');
      expect(json.error.message).toBe('Fail');
      expect(json.error.field).toBe('name');
    });

    it('should create an HTTP Response via toResponse()', () => {
      const err = new AfriCodeError('Fail', 'TEST', {}, 422);
      const response = err.toResponse();
      expect(response).toBeInstanceOf(Response);
      expect(response.status).toBe(422);
    });

    it('should be an instance of Error', () => {
      const err = new AfriCodeError('test');
      expect(err).toBeInstanceOf(Error);
      expect(err).toBeInstanceOf(AfriCodeError);
    });
  });

  describe('ValidationError', () => {
    it('should have VALIDATION_FAILED code and 422 status', () => {
      const err = new ValidationError('Invalid input', 'email');
      expect(err.code).toBe('VALIDATION_FAILED');
      expect(err.statusCode).toBe(422);
      expect(err.context.field).toBe('email');
    });

    it('should be an instance of AfriCodeError', () => {
      const err = new ValidationError('test');
      expect(err).toBeInstanceOf(AfriCodeError);
    });
  });

  describe('InvalidUrlError', () => {
    it('should produce clear message for empty string', () => {
      const err = new InvalidUrlError('avatar_url', '');
      expect(err.code).toBe('INVALID_URL');
      expect(err.message).toContain('avatar_url');
      expect(err.message).toContain('empty string');
      expect(err.context.field).toBe('avatar_url');
    });

    it('should produce clear message for invalid URL', () => {
      const err = new InvalidUrlError('demo_url', 'not-a-url');
      expect(err.message).toContain('demo_url');
      expect(err.message).toContain('not-a-url');
    });

    it('should produce valid JSON for API response', () => {
      const err = new InvalidUrlError('repo_url', '');
      const json = err.toJSON();
      expect(json.error.code).toBe('INVALID_URL');
      expect(json.error.field).toBe('repo_url');
    });
  });

  describe('CsrfError', () => {
    it('should handle missing token reason', () => {
      const err = new CsrfError('missing');
      expect(err.code).toBe('CSRF_FAILURE');
      expect(err.statusCode).toBe(403);
      expect(err.message).toContain('missing');
    });

    it('should handle mismatch reason', () => {
      const err = new CsrfError('mismatch');
      expect(err.message).toContain('mismatch');
    });
  });

  describe('RateLimitError', () => {
    it('should include retryAfter in context', () => {
      const err = new RateLimitError(30);
      expect(err.code).toBe('RATE_LIMIT_EXCEEDED');
      expect(err.statusCode).toBe(429);
      expect(err.context.retryAfter).toBe(30);
    });
  });

  describe('DatabaseError', () => {
    it('should include operation in context', () => {
      const err = new DatabaseError('Insert failed', 'INSERT');
      expect(err.code).toBe('DATABASE_ERROR');
      expect(err.context.operation).toBe('INSERT');
    });
  });

  describe('ComponentError', () => {
    it('should include component name in message', () => {
      const err = new ComponentError('Invalid prop', 'af-button');
      expect(err.message).toContain('af-button');
      expect(err.code).toBe('COMPONENT_ERROR');
    });
  });
});

// ─────────────────────────────────────────────────────────────
// Configuration System
// ─────────────────────────────────────────────────────────────

describe('Configuration System', () => {
  beforeEach(() => {
    resetConfig();
  });

  describe('createFramework', () => {
    it('should initialize with default config', () => {
      createFramework();
      const config = getConfig();
      expect(config.validation.trimStrings).toBe(false);
      expect(config.validation.emptyAsNullDefault).toBe(false);
      expect(config.security.csrf.enabled).toBe(true);
      expect(config.security.rateLimit.enabled).toBe(true);
      expect(config.security.rateLimit.maxRequests).toBe(60);
    });

    it('should merge user config with defaults', () => {
      createFramework({
        validation: { trimStrings: true },
        security: { rateLimit: { maxRequests: 100 } }
      });
      const config = getConfig();
      expect(config.validation.trimStrings).toBe(true);
      expect(config.validation.emptyAsNullDefault).toBe(false); // kept default
      expect(config.security.rateLimit.maxRequests).toBe(100);
      expect(config.security.csrf.enabled).toBe(true); // kept default
    });

    it('should mark framework as initialized', () => {
      expect(isInitialized()).toBe(false);
      createFramework();
      expect(isInitialized()).toBe(true);
    });
  });

  describe('getConfig', () => {
    it('should return a frozen config object', () => {
      createFramework();
      const config = getConfig();
      // Top-level should be frozen
      expect(Object.isFrozen(config)).toBe(true);
    });
  });

  describe('resetConfig', () => {
    it('should reset to default values', () => {
      createFramework({ validation: { trimStrings: true } });
      resetConfig();
      const config = getConfig();
      expect(config.validation.trimStrings).toBe(false);
      expect(isInitialized()).toBe(false);
    });
  });
});

// ─────────────────────────────────────────────────────────────
// Observability Hooks
// ─────────────────────────────────────────────────────────────

describe('Observability Hooks', () => {
  beforeEach(() => {
    resetConfig();
  });

  it('should call onValidationError hook', () => {
    let captured = null;
    createFramework({
      hooks: {
        onValidationError: (err) => { captured = err; }
      }
    });

    const error = new ValidationError('test error', 'field_name');
    emitValidationError(error);
    expect(captured).toBe(error);
  });

  it('should call onSecurityViolation hook', () => {
    let captured = null;
    createFramework({
      hooks: {
        onSecurityViolation: (err) => { captured = err; }
      }
    });

    const error = new CsrfError('missing');
    emitSecurityViolation(error);
    expect(captured).toBe(error);
  });

  it('should call onRateLimit hook', () => {
    let capturedKey = null;
    createFramework({
      hooks: {
        onRateLimit: (key) => { capturedKey = key; }
      }
    });

    emitRateLimit('192.168.1.1');
    expect(capturedKey).toBe('192.168.1.1');
  });

  it('should call onDatabaseError hook', () => {
    let captured = null;
    createFramework({
      hooks: {
        onDatabaseError: (err) => { captured = err; }
      }
    });

    const error = new DatabaseError('Insert failed', 'INSERT');
    emitDatabaseError(error);
    expect(captured).toBe(error);
  });

  it('should call onRequest hook', () => {
    let captured = null;
    createFramework({
      hooks: {
        onRequest: (req) => { captured = req; }
      }
    });

    const request = new Request('http://localhost/api/test');
    emitRequest(request);
    expect(captured).toBe(request);
  });

  it('should not throw if hook is not set', () => {
    createFramework(); // No hooks set
    expect(() => emitValidationError(new ValidationError('test'))).not.toThrow();
    expect(() => emitSecurityViolation(new SecurityError('test'))).not.toThrow();
    expect(() => emitRateLimit('key')).not.toThrow();
  });

  it('should catch errors thrown inside hooks without propagating', () => {
    createFramework({
      hooks: {
        onValidationError: () => { throw new Error('hook crashed'); }
      }
    });

    // Should not throw even though the hook throws
    expect(() => emitValidationError(new ValidationError('test'))).not.toThrow();
  });
});

// ─────────────────────────────────────────────────────────────
// Trim Support in normalizeInput
// ─────────────────────────────────────────────────────────────

describe('Trim Support', () => {
  beforeEach(() => {
    resetConfig();
  });

  it('should trim strings when .trim() is used on a field', () => {
    const fields = {
      name: afri.string({ min: 2 }).trim()
    };

    const raw = { name: '  AfriCode  ' };
    const cleaned = normalizeInput(fields, raw);
    expect(cleaned.name).toBe('AfriCode');
  });

  it('should NOT trim strings by default', () => {
    const fields = {
      name: afri.string({ min: 2 })
    };

    const raw = { name: '  AfriCode  ' };
    const cleaned = normalizeInput(fields, raw);
    expect(cleaned.name).toBe('  AfriCode  ');
  });

  it('should trim globally when config.validation.trimStrings is true', () => {
    createFramework({ validation: { trimStrings: true } });

    const fields = {
      name: afri.string({ min: 2 }),
      bio: afri.string({ max: 500 })
    };

    const raw = { name: '  AfriCode  ', bio: '  Hello world  ' };
    const cleaned = normalizeInput(fields, raw);
    expect(cleaned.name).toBe('AfriCode');
    expect(cleaned.bio).toBe('Hello world');
  });

  it('should handle trim + emptyAsNull: "   " → "" → null', () => {
    const fields = {
      avatar_url: afri.url().nullable().emptyAsNull().trim()
    };

    const raw = { avatar_url: '   ' };
    const cleaned = normalizeInput(fields, raw);
    expect(cleaned.avatar_url).toBe(null);
  });

  it('should set trim in field metadata', () => {
    const meta = afri.string().trim().getMeta();
    expect(meta.trim).toBe(true);
  });

  it('should not set trim by default in metadata', () => {
    const meta = afri.string().getMeta();
    expect(meta.trim).toBe(false);
  });
});
