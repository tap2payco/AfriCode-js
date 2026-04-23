/**
 * AfriCode Patterns - TypeScript Definitions
 * Procedural SVG generation for African textile patterns
 */

/**
 * Options for pattern generation
 */
export interface PatternOptions {
  /** Primary color for pattern (hex or rgb) */
  primaryColor?: string;
  /** Secondary color for pattern (hex or rgb) */
  secondaryColor?: string;
  /** Accent/highlight color (hex or rgb) */
  accentColor?: string;
  /** Pattern size in pixels */
  size?: number;
  /** Pattern complexity (1-10, default 5) */
  complexity?: number;
  /** Random seed for reproducibility */
  seed?: number;
}

/**
 * Pattern generator function type
 */
export type PatternGenerator = (options?: PatternOptions) => string;

/**
 * Shuka Pattern - Traditional Maasai & East African textile pattern
 * Red and blue geometric designs representing warrior tradition
 */
export const generateShuka: PatternGenerator;

/**
 * Kente Pattern - Traditional Ghanaian cloth pattern
 * Intricate woven patterns with deep cultural meaning
 */
export const generateKente: PatternGenerator;

/**
 * Kanga Pattern - Traditional East African printed cloth
 * Features traditional Swahili sayings and geometric patterns
 */
export const generateKanga: PatternGenerator;

/**
 * Adinkra Pattern - Traditional Ghanaian symbols
 * Each symbol represents a specific proverb or concept
 */
export const generateAdinkra: PatternGenerator;

/**
 * Kuba Border Pattern - Traditional Congo patterns
 * Complex geometric borders used in ceremonial clothing
 */
export const generateKubaBorder: PatternGenerator;

/**
 * Zulu Beads Pattern - Traditional South African beadwork
 * Colorful beaded patterns with symbolic meanings
 */
export const generateZuluBeads: PatternGenerator;

/**
 * Maasai Shield Pattern - Traditional Maasai warrior shield designs
 * Bold geometric patterns representing protection and pride
 */
export const generateMasaiShield: PatternGenerator;

/**
 * Ndebele Paint Pattern - Traditional South African house paintings
 * Vibrant geometric designs with mathematical precision
 */
export const generateNdebelePaint: PatternGenerator;

/**
 * Bogolan Pattern - Traditional Malian mud cloth
 * Earth-toned geometric and symbolic patterns
 */
export const generateBogolan: PatternGenerator;

/**
 * Dashiki Pattern - West African textile pattern
 * Bold geometric designs common in traditional garments
 */
export const generateDashiki: PatternGenerator;

/**
 * Ankara Pattern - Modern African wax print pattern
 * Contemporary adaptation of traditional motifs
 */
export const generateAnkara: PatternGenerator;

/**
 * Batik Pattern - Indonesian-inspired pattern popular in Africa
 * Wax-resist dyeing creating unique organic patterns
 */
export const generateBatik: PatternGenerator;

/**
 * All patterns registry
 */
export const patterns: Record<string, PatternGenerator>;

/**
 * Get all available pattern names
 */
export function getPatternNames(): string[];

/**
 * Generate random pattern
 */
export function generateRandomPattern(options?: PatternOptions): string;

/**
 * Batch generate patterns
 */
export function generatePatterns(
  names: string[],
  options?: PatternOptions
): Record<string, string>;

export default patterns;
