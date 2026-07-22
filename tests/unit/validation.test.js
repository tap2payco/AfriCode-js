/**
 * Unit tests for the validation system (validation.js)
 */

import { describe, it, expect } from 'bun:test';
import { Validation, schemas, afri, normalizeInput, buildSchema } from '../../core/validation.js';

describe('Validation System', () => {
  describe('Basic Validation', () => {
    it('should validate correct data successfully', () => {
      const result = Validation.validate(schemas.email, 'test@example.com');
      expect(result.success).toBe(true);
      expect(result.data).toBe('test@example.com');
    });

    it('should return errors for invalid data', () => {
      const result = Validation.validate(schemas.email, 'invalid-email');
      expect(result.success).toBe(false);
      expect(result.errors).toBeDefined();
      // The error path might be different depending on the schema
      const errorKeys = Object.keys(result.errors);
      expect(errorKeys.length).toBeGreaterThan(0);
      const errorMessage = result.errors[errorKeys[0]];
      expect(errorMessage).toContain('valid email');
    });

    it('should validate login schema correctly', () => {
      const validLogin = {
        email: 'user@example.com',
        password: 'ValidPass123'
      };
      
      const result = Validation.validate(schemas.login, validLogin);
      expect(result.success).toBe(true);
    });

    it('should reject invalid login data', () => {
      const invalidLogin = {
        email: 'invalid-email',
        password: 'short'
      };
      
      const result = Validation.validate(schemas.login, invalidLogin);
      expect(result.success).toBe(false);
      expect(result.errors).toHaveProperty('email');
      expect(result.errors).toHaveProperty('password');
    });
  });

  describe('AfriFieldBuilder', () => {
    it('should create a URL field builder', () => {
      const urlBuilder = afri.url();
      expect(urlBuilder).toBeDefined();
      expect(urlBuilder._fieldType).toBe('url');
    });

    it('should create a nullable URL field', () => {
      const urlBuilder = afri.url().nullable();
      const schema = urlBuilder.build();
      
      // Test with a valid URL
      const validResult = Validation.validateField(schema, 'https://example.com');
      expect(validResult.success).toBe(true);
      
      // Test with null
      const nullResult = Validation.validateField(schema, null);
      expect(nullResult.success).toBe(true);
    });

    it('should create an email field builder', () => {
      const emailBuilder = afri.email();
      expect(emailBuilder).toBeDefined();
      expect(emailBuilder._fieldType).toBe('email');
    });

    it('should create a string field builder', () => {
      const stringBuilder = afri.string({ min: 3, max: 10 });
      expect(stringBuilder).toBeDefined();
      expect(stringBuilder._fieldType).toBe('string');
    });

    it('should create a number field builder', () => {
      const numberBuilder = afri.number({ min: 1, max: 100 });
      expect(numberBuilder).toBeDefined();
      expect(numberBuilder._fieldType).toBe('number');
    });

    it('should create a phone field builder', () => {
      const phoneBuilder = afri.phone();
      expect(phoneBuilder).toBeDefined();
      expect(phoneBuilder._fieldType).toBe('phone');
    });

    it('should properly handle emptyAsNull with validation', () => {
      const fieldBuilders = {
        avatar_url: afri.url().nullable().emptyAsNull(),
        name: afri.string({ min: 2 }).trim()
      };

      const rawData = {
        avatar_url: '',  // Should become null
        name: '  AfriCode  '  // Should become 'AfriCode'
      };

      const normalized = normalizeInput(fieldBuilders, rawData);
      
      expect(normalized.avatar_url).toBeNull();
      expect(normalized.name).toBe('AfriCode');
    });

    it('should build schema from field builders', () => {
      const schema = buildSchema({
        avatar_url: afri.url().nullable().emptyAsNull(),
        name: afri.string({ min: 2, max: 50 })
      });

      // Test with valid data
      const validData = { avatar_url: 'https://example.com', name: 'Test' };
      const result = Validation.validate(schema, validData);
      expect(result.success).toBe(true);

      // Test with empty string for nullable field
      const emptyData = { avatar_url: '', name: 'Test' };
      const normalizedEmpty = normalizeInput({
        avatar_url: afri.url().nullable().emptyAsNull(),
        name: afri.string({ min: 2, max: 50 })
      }, emptyData);
      
      const resultEmpty = Validation.validate(schema, normalizedEmpty);
      expect(resultEmpty.success).toBe(true);
      expect(resultEmpty.data.avatar_url).toBeNull();
    });
  });

  describe('normalizeInput function', () => {
    it('should properly normalize input data', () => {
      const fieldBuilders = {
        name: afri.string().trim(),
        bio: afri.string({ max: 100 }).nullable()
      };

      const rawData = {
        name: '  AfriCode Framework  ',
        bio: 'A Bun-native framework'
      };

      const normalized = normalizeInput(fieldBuilders, rawData);
      expect(normalized.name).toBe('AfriCode Framework');
      expect(normalized.bio).toBe('A Bun-native framework');
    });

    it('should handle emptyAsNull correctly', () => {
      const fieldBuilders = {
        website: afri.url().nullable().emptyAsNull()
      };

      const rawData = { website: '' };
      const normalized = normalizeInput(fieldBuilders, rawData);
      expect(normalized.website).toBeNull();

      const rawData2 = { website: 'https://example.com' };
      const normalized2 = normalizeInput(fieldBuilders, rawData2);
      expect(normalized2.website).toBe('https://example.com');
    });
  });
});