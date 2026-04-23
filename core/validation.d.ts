/**
 * AfriCode Validation System Type Definitions
 *
 * Philosophy: Strict by default. Convenient by composition. Secure early.
 *
 * TypeScript definitions for Zod-based validation schemas, AfriFieldBuilder,
 * afri namespace, and normalizeInput utility.
 */

import { z } from 'zod';

// ─────────────────────────────────────────────────────────────
// Result Types
// ─────────────────────────────────────────────────────────────

export interface ValidationResult<T = any> {
  success: boolean;
  data?: T;
  errors?: Record<string, string>;
}

export interface FieldValidationResult {
  success: boolean;
  error?: string;
}

// ─────────────────────────────────────────────────────────────
// Schemas
// ─────────────────────────────────────────────────────────────

export interface ValidationSchemas {
  login: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
  }>;

  register: z.ZodObject<{
    name: z.ZodString;
    email: z.ZodString;
    password: z.ZodString;
    confirmPassword: z.ZodString;
  }>;

  contact: z.ZodObject<{
    name: z.ZodString;
    email: z.ZodString;
    message: z.ZodString;
  }>;

  /** User profile update — avatar_url is a strict URL, nullable */
  userProfile: z.ZodObject<{
    full_name: z.ZodOptional<z.ZodString>;
    bio: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    avatar_url: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    theme: z.ZodOptional<z.ZodEnum<['africanity', 'dark', 'light', 'system']>>;
    language: z.ZodOptional<z.ZodString>;
  }>;

  /** Project creation/update — repository_url, demo_url are strict URLs, nullable */
  project: z.ZodObject<{
    name: z.ZodString;
    description: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    repository_url: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    demo_url: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    tags: z.ZodOptional<z.ZodArray<z.ZodString>>;
    is_public: z.ZodOptional<z.ZodBoolean>;
  }>;

  email: z.ZodString;
  password: z.ZodString;
  phone: z.ZodString;
  url: z.ZodString;
  required: z.ZodString;
  positiveNumber: z.ZodNumber;
  integer: z.ZodNumber;
  futureDate: z.ZodDate;
  imageFile: z.ZodType<File>;
}

// ─────────────────────────────────────────────────────────────
// Validation Class
// ─────────────────────────────────────────────────────────────

export declare class Validation {
  static validate<T>(
    schema: z.ZodSchema<T>,
    data: unknown
  ): ValidationResult<T>;

  static validateField(
    schema: z.ZodSchema,
    value: unknown
  ): FieldValidationResult;

  static getFieldError(
    validationResult: ValidationResult,
    fieldPath: string
  ): string | null;

  static hasFieldError(
    validationResult: ValidationResult,
    fieldPath: string
  ): boolean;
}

// ─────────────────────────────────────────────────────────────
// Rules
// ─────────────────────────────────────────────────────────────

export interface ValidationRules {
  required: (message?: string) => z.ZodString;
  email: (message?: string) => z.ZodString;
  minLength: (min: number, message?: string) => z.ZodString;
  maxLength: (max: number, message?: string) => z.ZodString;
  pattern: (regex: RegExp, message: string) => z.ZodString;
  numeric: (message?: string) => z.ZodString;
  phone: (message?: string) => z.ZodString;
  url: (message?: string) => z.ZodString;
}

// ─────────────────────────────────────────────────────────────
// AfriFieldBuilder — Chainable field schema builder
//
// Strict by default. Convenient by composition.
// ─────────────────────────────────────────────────────────────

export interface AfriFieldMeta {
  fieldType: string;
  isNullable: boolean;
  isOptional: boolean;
  emptyAsNull: boolean;
}

/**
 * Chainable field builder for AfriCode validation schemas.
 * Wraps Zod with framework-level semantics.
 *
 * .emptyAsNull() does NOT alter the Zod schema itself.
 * It marks the field for preprocessing via normalizeInput().
 */
export declare class AfriFieldBuilder {
  constructor(baseSchema: z.ZodSchema, fieldType?: string);

  /** Allow null as a valid value */
  nullable(): this;

  /** Allow undefined (field can be omitted) */
  optional(): this;

  /**
   * Mark this field for empty-string-to-null conversion.
   * Requires .nullable() to have been called first.
   * The conversion happens in normalizeInput(), not in the Zod schema.
   */
  emptyAsNull(): this;

  /** Set a custom error message */
  message(message: string): this;

  /** Build the final Zod schema */
  build(): z.ZodSchema;

  /** Get the metadata for this field (used by normalizeInput) */
  getMeta(): AfriFieldMeta;
}

// ─────────────────────────────────────────────────────────────
// afri namespace — Field factory
// ─────────────────────────────────────────────────────────────

export interface AfriNamespace {
  /** Create a strict URL field builder. Empty strings always rejected at core. */
  url(message?: string): AfriFieldBuilder;

  /** Create a strict email field builder. */
  email(message?: string): AfriFieldBuilder;

  /** Create a string field builder. */
  string(opts?: { min?: number; max?: number; message?: string }): AfriFieldBuilder;

  /** Create a number field builder. */
  number(opts?: { min?: number; max?: number; int?: boolean }): AfriFieldBuilder;

  /** Create a phone field builder. */
  phone(message?: string): AfriFieldBuilder;
}

export declare const afri: AfriNamespace;

// ─────────────────────────────────────────────────────────────
// Preprocessing Utilities
// ─────────────────────────────────────────────────────────────

/**
 * Normalize input data before validation.
 * Examines field metadata from AfriFieldBuilder instances and applies
 * transformations like converting empty strings to null for .emptyAsNull() fields.
 *
 * Separation of concerns:
 * - normalizeInput() = input adapter (flexible)
 * - Validation.validate() = core validation (strict)
 */
export declare function normalizeInput(
  fieldBuilders: Record<string, AfriFieldBuilder>,
  data: Record<string, unknown>
): Record<string, unknown>;

/**
 * Build a Zod object schema from a map of AfriFieldBuilder instances.
 * Convenience method to go from builders → Zod schema in one step.
 */
export declare function buildSchema(
  fieldBuilders: Record<string, AfriFieldBuilder | z.ZodSchema>
): z.ZodObject<any>;

// ─────────────────────────────────────────────────────────────
// Exports
// ─────────────────────────────────────────────────────────────

export declare const schemas: ValidationSchemas;
export declare const rules: ValidationRules;

declare const validation: {
  schemas: ValidationSchemas;
  Validation: typeof Validation;
  rules: ValidationRules;
  afri: AfriNamespace;
  AfriFieldBuilder: typeof AfriFieldBuilder;
  normalizeInput: typeof normalizeInput;
  buildSchema: typeof buildSchema;
};

export default validation;