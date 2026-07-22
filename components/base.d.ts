/**
 * AfriCode Components - Base Class TypeScript Definitions
 */

/**
 * Component element creation options
 */
export interface ElementOptions {
  classes?: string[];
  attributes?: Record<string, string>;
  text?: string;
  html?: string;
  children?: (HTMLElement | string)[];
}

/**
 * Custom event detail
 */
export interface ComponentEvent<T = any> extends CustomEvent {
  detail: T;
}

/**
 * AfriCode Component Base Class
 * All AfriCode components extend this class
 */
export class AfriCodeComponent extends HTMLElement {
  /**
   * Shadow DOM root
   */
  shadowRoot: ShadowRoot;

  /**
   * Component name (e.g., 'af-button')
   */
  static readonly is: string;

  /**
   * Observed attributes that trigger attributeChanged callback
   */
  static readonly observedAttributes: string[];

  /**
   * Create a DOM element with options
   */
  createElement(
    tag: string,
    options?: ElementOptions
  ): HTMLElement;

  /**
   * Emit a custom event
   */
  emit<T = any>(name: string, detail?: T): void;

  /**
   * Load and apply component styles
   */
  loadStyles(css?: string): Promise<void>;

  /**
   * Render component to shadow DOM
   */
  render(): void;

  /**
   * Mount lifecycle hook
   */
  connectedCallback?(): void;

  /**
   * Unmount lifecycle hook
   */
  disconnectedCallback?(): void;

  /**
   * Attribute change lifecycle hook
   */
  attributeChangedCallback?(
    name: string,
    oldValue: string | null,
    newValue: string | null
  ): void;

  /**
   * Adopt node into shadow DOM
   */
  adoptNode(node: Node): Node;

  /**
   * Check if attribute exists
   */
  hasAttribute(name: string): boolean;

  /**
   * Get attribute value
   */
  getAttribute(name: string): string | null;

  /**
   * Set attribute value
   */
  setAttribute(name: string, value: string): void;

  /**
   * Remove attribute
   */
  removeAttribute(name: string): void;

  /**
   * Query shadow DOM
   */
  querySelector(selector: string): Element | null;

  /**
   * Query all in shadow DOM
   */
  querySelectorAll(selector: string): NodeListOf<Element>;
}

/**
 * Component registration
 */
export function registerComponent(
  name: string,
  component: typeof AfriCodeComponent
): void;

/**
 * Component registry
 */
export const componentRegistry: Map<string, typeof AfriCodeComponent>;

/**
 * Get registered component
 */
export function getComponent(name: string): typeof AfriCodeComponent | undefined;

export default AfriCodeComponent;
