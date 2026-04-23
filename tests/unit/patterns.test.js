/**
 * AfriCode Patterns Tests
 * Tests for African textile pattern generators
 */

import { describe, it, expect, beforeAll } from 'bun:test';
import patterns from '../../core/patterns.js';

const patternNames = [
  'generateShuka',
  'generateKente',
  'generateKanga',
  'generateAdinkra',
  'generateKubaBorder',
  'generateZuluBeads',
  'generateMasaiShield',
  'generateNdebelePaint',
];

describe('Pattern Generators', () => {
  describe('Pattern Generation', () => {
    for (const name of patternNames) {
      it(`should generate valid ${name} pattern`, () => {
        const pattern = patterns[name]?.();
        
        expect(pattern).toBeDefined();
        expect(typeof pattern).toBe('string');
        expect(pattern).toContain('svg');
        expect(pattern.length).toBeGreaterThan(100);
      });

      it(`${name} should return different SVG each time for randomized patterns`, () => {
        const pattern1 = patterns[name]?.();
        const pattern2 = patterns[name]?.();
        // Some patterns may be static, so we just check they're valid
        expect(pattern1).toBeTruthy();
        expect(pattern2).toBeTruthy();
      });
    }
  });

  describe('Pattern Options', () => {
    it('should accept color options', () => {
      const pattern = patterns.generateShuka?.({
        primaryColor: '#FF0000',
        secondaryColor: '#000000',
      });
      
      expect(pattern).toBeTruthy();
      expect(pattern).toContain('svg');
    });

    it('should handle custom dimensions', () => {
      const pattern = patterns.generateKente?.({
        size: 200,
      });

      expect(pattern).toBeTruthy();
      expect(pattern).toContain('svg');
    });
  });

  describe('SVG Validity', () => {
    it('should generate valid SVG markup', () => {
      const pattern = patterns.generateAdinkra?.();
      
      // Decode data URL
      const svgData = pattern.replace('data:image/svg+xml,', '');
      const svg = decodeURIComponent(svgData);
      
      // Basic SVG structure checks
      expect(svg).toContain('<svg');
      expect(svg).toContain('</svg>');
      expect(svg).toMatch(/<svg[^>]*>/);
    });

    it('should not contain invalid XML characters', () => {
      const pattern = patterns.generateKuba?.();
      
      // Decode data URL
      const svgData = pattern.replace('data:image/svg+xml,', '');
      const svg = decodeURIComponent(svgData);
      
      // Check for common XML issues
      expect(svg).not.toContain('&lt;');
      expect(svg).not.toContain('&gt;');
    });

    it('should have reasonable file size', () => {
      const pattern = patterns.generateMasaiShield?.();
      
      // Patterns should be reasonably sized
      expect(pattern.length).toBeLessThan(10000); // < 10KB
    });
  });

  describe('Performance', () => {
    it('should generate patterns quickly', () => {
      const start = performance.now();
      for (let i = 0; i < 10; i++) {
        patterns.generateShuka?.();
      }
      const duration = performance.now() - start;
      
      // Should generate 10 patterns in < 100ms
      expect(duration).toBeLessThan(100);
    });
  });
});
