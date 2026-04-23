import { describe, it, expect } from 'bun:test';
import { Validation, rules, schemas, afri, AfriFieldBuilder, normalizeInput, buildSchema } from '../../core/validation.js';

// ─────────────────────────────────────────────────────────────
// Existing tests (preserved)
// ─────────────────────────────────────────────────────────────

describe('Validation Core', () => {
  it('should validate a valid login payload successfully', () => {
    const payload = {
      email: 'user@example.com',
      password: 'Secure123'
    };

    const result = Validation.validate(schemas.login, payload);
    expect(result.success).toBe(true);
    expect(result.data).toEqual(payload);
  });

  it('should return a descriptive error for invalid email', () => {
    const payload = {
      email: 'invalid-email',
      password: 'Secure123'
    };

    const result = Validation.validate(schemas.login, payload);
    expect(result.success).toBe(false);
    expect(result.errors.email).toBe('Please enter a valid email address');
  });

  it('should validate single field rules correctly', () => {
    const schema = rules.minLength(5, 'Minimum length is 5');
    const result = Validation.validateField(schema, 'abc');

    expect(result.success).toBe(false);
    expect(result.error).toBe('Minimum length is 5');
  });

  it('should allow a phone rule to accept a valid number', () => {
    const schema = rules.phone();
    const result = Validation.validateField(schema, '+1234567890');

    expect(result.success).toBe(true);
  });
});

// ─────────────────────────────────────────────────────────────
// Strict URL Validation (Core: Option C)
// ─────────────────────────────────────────────────────────────

describe('Strict URL Validation', () => {
  it('should accept a valid URL', () => {
    const result = Validation.validateField(schemas.url, 'https://africode.dev');
    expect(result.success).toBe(true);
  });

  it('should reject an empty string', () => {
    const result = Validation.validateField(schemas.url, '');
    expect(result.success).toBe(false);
  });

  it('should reject an invalid URL', () => {
    const result = Validation.validateField(schemas.url, 'not-a-url');
    expect(result.success).toBe(false);
  });

  it('should reject a bare domain without protocol', () => {
    const result = Validation.validateField(schemas.url, 'example.com');
    expect(result.success).toBe(false);
  });

  it('should accept URLs with different protocols', () => {
    const https = Validation.validateField(schemas.url, 'https://example.com');
    const http = Validation.validateField(schemas.url, 'http://example.com');
    expect(https.success).toBe(true);
    expect(http.success).toBe(true);
  });

  it('rules.url() should also reject empty string', () => {
    const schema = rules.url();
    const result = Validation.validateField(schema, '');
    expect(result.success).toBe(false);
  });
});

// ─────────────────────────────────────────────────────────────
// AfriFieldBuilder — Chainable API
// ─────────────────────────────────────────────────────────────

describe('AfriFieldBuilder', () => {
  describe('afri.url()', () => {
    it('should create a builder that produces a strict URL schema', () => {
      const schema = afri.url().build();
      const valid = Validation.validateField(schema, 'https://africode.dev');
      const invalid = Validation.validateField(schema, 'not-a-url');
      const empty = Validation.validateField(schema, '');

      expect(valid.success).toBe(true);
      expect(invalid.success).toBe(false);
      expect(empty.success).toBe(false);
    });

    it('should reject null by default', () => {
      const schema = afri.url().build();
      const result = Validation.validateField(schema, null);
      expect(result.success).toBe(false);
    });
  });

  describe('.nullable()', () => {
    it('should accept null when nullable', () => {
      const schema = afri.url().nullable().build();
      const result = Validation.validateField(schema, null);
      expect(result.success).toBe(true);
    });

    it('should still accept valid URL when nullable', () => {
      const schema = afri.url().nullable().build();
      const result = Validation.validateField(schema, 'https://example.com');
      expect(result.success).toBe(true);
    });

    it('should still reject empty string when nullable', () => {
      const schema = afri.url().nullable().build();
      const result = Validation.validateField(schema, '');
      expect(result.success).toBe(false);
    });

    it('should still reject invalid URL when nullable', () => {
      const schema = afri.url().nullable().build();
      const result = Validation.validateField(schema, 'not-a-url');
      expect(result.success).toBe(false);
    });
  });

  describe('.optional()', () => {
    it('should accept undefined when optional', () => {
      const schema = afri.url().optional().build();
      const result = Validation.validateField(schema, undefined);
      expect(result.success).toBe(true);
    });

    it('should still reject empty string when optional', () => {
      const schema = afri.url().optional().build();
      const result = Validation.validateField(schema, '');
      expect(result.success).toBe(false);
    });
  });

  describe('.emptyAsNull()', () => {
    it('should throw if .nullable() was not called first', () => {
      expect(() => afri.url().emptyAsNull()).toThrow();
    });

    it('should not throw if .nullable() was called first', () => {
      expect(() => afri.url().nullable().emptyAsNull()).not.toThrow();
    });

    it('should set emptyAsNull in metadata', () => {
      const builder = afri.url().nullable().emptyAsNull();
      const meta = builder.getMeta();
      expect(meta.emptyAsNull).toBe(true);
      expect(meta.isNullable).toBe(true);
      expect(meta.fieldType).toBe('url');
    });

    it('should provide helpful error message when called without nullable', () => {
      try {
        afri.url().emptyAsNull();
      } catch (e) {
        expect(e.message).toContain('.nullable()');
        expect(e.message).toContain('afri.url()');
      }
    });
  });

  describe('getMeta()', () => {
    it('should return correct metadata for a simple field', () => {
      const meta = afri.url().getMeta();
      expect(meta.fieldType).toBe('url');
      expect(meta.isNullable).toBe(false);
      expect(meta.isOptional).toBe(false);
      expect(meta.emptyAsNull).toBe(false);
    });

    it('should return correct metadata for a fully configured field', () => {
      const meta = afri.url().nullable().optional().emptyAsNull().getMeta();
      expect(meta.fieldType).toBe('url');
      expect(meta.isNullable).toBe(true);
      expect(meta.isOptional).toBe(true);
      expect(meta.emptyAsNull).toBe(true);
    });
  });
});

// ─────────────────────────────────────────────────────────────
// afri namespace — other field types
// ─────────────────────────────────────────────────────────────

describe('afri namespace', () => {
  it('afri.email() should validate emails strictly', () => {
    const schema = afri.email().build();
    expect(Validation.validateField(schema, 'user@example.com').success).toBe(true);
    expect(Validation.validateField(schema, '').success).toBe(false);
    expect(Validation.validateField(schema, 'invalid').success).toBe(false);
  });

  it('afri.string() should respect min/max', () => {
    const schema = afri.string({ min: 2, max: 10 }).build();
    expect(Validation.validateField(schema, 'abc').success).toBe(true);
    expect(Validation.validateField(schema, 'a').success).toBe(false);
    expect(Validation.validateField(schema, 'a'.repeat(11)).success).toBe(false);
  });

  it('afri.number() should validate numbers', () => {
    const schema = afri.number({ min: 0, max: 100 }).build();
    expect(Validation.validateField(schema, 50).success).toBe(true);
    expect(Validation.validateField(schema, -1).success).toBe(false);
    expect(Validation.validateField(schema, 101).success).toBe(false);
  });

  it('afri.number({ int: true }) should reject decimals', () => {
    const schema = afri.number({ int: true }).build();
    expect(Validation.validateField(schema, 5).success).toBe(true);
    expect(Validation.validateField(schema, 5.5).success).toBe(false);
  });

  it('afri.phone() should validate phone numbers', () => {
    const schema = afri.phone().build();
    expect(Validation.validateField(schema, '+255710375264').success).toBe(true);
    expect(Validation.validateField(schema, '').success).toBe(false);
  });
});

// ─────────────────────────────────────────────────────────────
// normalizeInput() — Preprocessing layer
// ─────────────────────────────────────────────────────────────

describe('normalizeInput', () => {
  it('should convert empty string to null for emptyAsNull fields', () => {
    const fields = {
      avatar_url: afri.url().nullable().emptyAsNull()
    };

    const raw = { avatar_url: '' };
    const cleaned = normalizeInput(fields, raw);

    expect(cleaned.avatar_url).toBe(null);
  });

  it('should NOT convert empty string to null for non-emptyAsNull fields', () => {
    const fields = {
      avatar_url: afri.url().nullable()
    };

    const raw = { avatar_url: '' };
    const cleaned = normalizeInput(fields, raw);

    expect(cleaned.avatar_url).toBe('');
  });

  it('should leave valid URLs untouched', () => {
    const fields = {
      avatar_url: afri.url().nullable().emptyAsNull()
    };

    const raw = { avatar_url: 'https://example.com/avatar.jpg' };
    const cleaned = normalizeInput(fields, raw);

    expect(cleaned.avatar_url).toBe('https://example.com/avatar.jpg');
  });

  it('should leave null values untouched', () => {
    const fields = {
      avatar_url: afri.url().nullable().emptyAsNull()
    };

    const raw = { avatar_url: null };
    const cleaned = normalizeInput(fields, raw);

    expect(cleaned.avatar_url).toBe(null);
  });

  it('should handle multiple fields', () => {
    const fields = {
      avatar_url: afri.url().nullable().emptyAsNull(),
      repo_url: afri.url().nullable().emptyAsNull(),
      name: afri.string({ min: 1 })
    };

    const raw = { avatar_url: '', repo_url: 'https://github.com/africode', name: 'Test' };
    const cleaned = normalizeInput(fields, raw);

    expect(cleaned.avatar_url).toBe(null);
    expect(cleaned.repo_url).toBe('https://github.com/africode');
    expect(cleaned.name).toBe('Test');
  });

  it('should not modify the original data object', () => {
    const fields = {
      avatar_url: afri.url().nullable().emptyAsNull()
    };

    const raw = { avatar_url: '' };
    const cleaned = normalizeInput(fields, raw);

    expect(raw.avatar_url).toBe('');
    expect(cleaned.avatar_url).toBe(null);
  });
});

// ─────────────────────────────────────────────────────────────
// buildSchema() — Schema builder from field builders
// ─────────────────────────────────────────────────────────────

describe('buildSchema', () => {
  it('should build a Zod object schema from field builders', () => {
    const schema = buildSchema({
      name: afri.string({ min: 2, max: 50 }),
      avatar_url: afri.url().nullable().emptyAsNull()
    });

    const valid = Validation.validate(schema, {
      name: 'AfriCode',
      avatar_url: null
    });
    expect(valid.success).toBe(true);
  });

  it('should reject invalid data', () => {
    const schema = buildSchema({
      name: afri.string({ min: 2, max: 50 }),
      avatar_url: afri.url().nullable()
    });

    const invalid = Validation.validate(schema, {
      name: 'A', // too short
      avatar_url: 'not-a-url' // invalid
    });
    expect(invalid.success).toBe(false);
    expect(invalid.errors).toBeDefined();
  });
});

// ─────────────────────────────────────────────────────────────
// End-to-end: normalizeInput → buildSchema → Validation.validate
// ─────────────────────────────────────────────────────────────

describe('End-to-End: Normalize → Build → Validate', () => {
  it('should handle the full pipeline: empty string → null → valid', () => {
    // Define fields (framework developer)
    const fields = {
      avatar_url: afri.url().nullable().emptyAsNull(),
      name: afri.string({ min: 2, max: 50 })
    };

    // Raw form data (app developer input)
    const rawFormData = { avatar_url: '', name: 'AfriCode' };

    // Step 1: Normalize (input adapter — flexible)
    const cleaned = normalizeInput(fields, rawFormData);
    expect(cleaned.avatar_url).toBe(null);

    // Step 2: Build schema
    const schema = buildSchema(fields);

    // Step 3: Validate (core — strict)
    const result = Validation.validate(schema, cleaned);
    expect(result.success).toBe(true);
  });

  it('should reject empty string if emptyAsNull is NOT used', () => {
    const fields = {
      avatar_url: afri.url().nullable(),
      name: afri.string({ min: 2, max: 50 })
    };

    const rawFormData = { avatar_url: '', name: 'AfriCode' };

    // No normalization → empty string passes through
    const schema = buildSchema(fields);
    const result = Validation.validate(schema, rawFormData);

    // Should fail because "" is not a valid URL
    expect(result.success).toBe(false);
  });
});

// ─────────────────────────────────────────────────────────────
// DB Model Schemas — userProfile, project
// ─────────────────────────────────────────────────────────────

describe('DB Model Schemas', () => {
  describe('schemas.userProfile', () => {
    it('should accept valid profile data with URL', () => {
      const result = Validation.validate(schemas.userProfile, {
        full_name: 'Amara Sule',
        avatar_url: 'https://example.com/avatar.jpg'
      });
      expect(result.success).toBe(true);
    });

    it('should accept null for avatar_url', () => {
      const result = Validation.validate(schemas.userProfile, {
        full_name: 'Amara Sule',
        avatar_url: null
      });
      expect(result.success).toBe(true);
    });

    it('should reject empty string for avatar_url', () => {
      const result = Validation.validate(schemas.userProfile, {
        full_name: 'Amara Sule',
        avatar_url: ''
      });
      expect(result.success).toBe(false);
    });

    it('should reject invalid URL for avatar_url', () => {
      const result = Validation.validate(schemas.userProfile, {
        full_name: 'Amara Sule',
        avatar_url: 'not-a-url'
      });
      expect(result.success).toBe(false);
    });

    it('should accept partial updates (optional fields)', () => {
      const result = Validation.validate(schemas.userProfile, {
        theme: 'dark'
      });
      expect(result.success).toBe(true);
    });
  });

  describe('schemas.project', () => {
    it('should accept valid project data with URLs', () => {
      const result = Validation.validate(schemas.project, {
        name: 'AfriCode Framework',
        repository_url: 'https://github.com/africode',
        demo_url: 'https://africode.dev'
      });
      expect(result.success).toBe(true);
    });

    it('should accept null for URL fields', () => {
      const result = Validation.validate(schemas.project, {
        name: 'AfriCode Framework',
        repository_url: null,
        demo_url: null
      });
      expect(result.success).toBe(true);
    });

    it('should reject empty string for repository_url', () => {
      const result = Validation.validate(schemas.project, {
        name: 'AfriCode Framework',
        repository_url: ''
      });
      expect(result.success).toBe(false);
    });

    it('should reject empty string for demo_url', () => {
      const result = Validation.validate(schemas.project, {
        name: 'AfriCode Framework',
        demo_url: ''
      });
      expect(result.success).toBe(false);
    });

    it('should require project name', () => {
      const result = Validation.validate(schemas.project, {});
      expect(result.success).toBe(false);
    });
  });
});
