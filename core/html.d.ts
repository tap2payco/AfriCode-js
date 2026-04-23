/**
 * AfriCode HTML Template Engine - TypeScript Definitions
 * JSX-free template literal engine
 */

/**
 * HTML template tag function
 * Safely renders template literals as HTML strings
 * 
 * Usage:
 * ```ts
 * const name = 'Alice';
 * const result = html`<h1>Hello ${name}</h1>`;
 * ```
 * 
 * @param strings - Template string parts
 * @param values - Interpolated values
 * @returns Rendered HTML string
 */
export function html(
  strings: TemplateStringsArray,
  ...values: any[]
): string;

/**
 * Render options
 */
export interface RenderOptions {
  /** Escape HTML special characters */
  escape?: boolean;
  /** Keep falsy values as string */
  keepFalsy?: boolean;
  /** Custom serializer */
  serializer?: (value: any) => string;
}

/**
 * Safe HTML rendering with custom options
 */
export function renderHtml(
  strings: TemplateStringsArray,
  values: any[],
  options?: RenderOptions
): string;

/**
 * Layout component props
 */
export interface LayoutProps {
  /** Use vertical layout (default: horizontal) */
  vertical?: boolean;
  /** Spacing between items (px) */
  gap?: number;
  /** Vertical alignment */
  align?: 'start' | 'center' | 'end' | 'stretch';
  /** Horizontal justification */
  justify?: 'start' | 'center' | 'end' | 'between' | 'around';
  /** Additional CSS classes */
  class?: string;
  /** Inline styles */
  style?: Record<string, string>;
}

/**
 * Layout component class
 */
export class Layout {
  constructor(props?: LayoutProps);
  
  /**
   * Add child element or text
   */
  addChild(child: HTMLElement | string): this;
  
  /**
   * Render to HTML element
   */
  render(): HTMLElement;
  
  /**
   * Get HTML string representation
   */
  toString(): string;
}

/**
 * Flex layout shorthand
 */
export function flex(
  options?: LayoutProps
): HTMLElement;

/**
 * Grid layout shorthand
 */
export function grid(
  columnCount: number,
  gap?: number
): HTMLElement;

/**
 * Create safe text node
 */
export function text(content: string): string;

/**
 * Escape HTML entities
 */
export function escape(str: string): string;

/**
 * Unescape HTML entities
 */
export function unescape(str: string): string;

export default html;
