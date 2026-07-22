/**
 * AfriCode HTML Template Engine - TypeScript Definitions
 * JSX-free template literal engine
 */

export class RawHtml {
  constructor(value: string);
  toString(): string;
  valueOf(): string;
}

/**
 * HTML template tag function.
 * Returns a RawHtml wrapper so callers can opt into trusted output.
 */
export function html(
  strings: TemplateStringsArray,
  ...values: any[]
): RawHtml;

export interface LayoutProps {
  title?: string;
  meta?: string;
  stylesheet?: string | false;
  children?: RawHtml | string;
}

export function Layout(props?: LayoutProps): RawHtml;

export default html;
