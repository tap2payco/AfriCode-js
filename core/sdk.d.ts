/**
 * AfriCode SDK — TypeScript definitions
 *
 * Mirrors the runtime surface of core/sdk.js. Symbols whose shape is not yet
 * modelled in detail are declared with permissive types rather than omitted,
 * so importing them from TypeScript does not error. Narrow these over time;
 * do not tighten a type here without checking the implementation.
 */

// ---------------------------------------------------------------------------
// HTML templating
// ---------------------------------------------------------------------------

/** Frozen wrapper marking a string as pre-escaped markup. */
export interface RawHtml {
  readonly value: string;
  readonly __type: 'RawHtml';
  toString(): string;
  valueOf(): string;
}

/** Interpolated values are HTML-escaped unless they are already RawHtml. */
export function html(strings: TemplateStringsArray, ...values: unknown[]): RawHtml;

export interface LayoutOptions {
  title?: string;
  meta?: string | RawHtml;
  /** Set to '' to omit the stylesheet link. */
  stylesheet?: string;
  /** Defaults to the bundled dist build. Set to '' to omit the script tag. */
  script?: string;
  children?: string | RawHtml;
}

/** Renders a full HTML document. Returns RawHtml, not an element. */
export function Layout(options?: LayoutOptions): RawHtml;

// ---------------------------------------------------------------------------
// Reactive state
// ---------------------------------------------------------------------------

export type ReactiveState<T extends Record<string, unknown>> = T;

export type Signal<T> = () => T;
export type SignalSetter<T> = (value: T | ((prev: T) => T)) => void;
export type Subscriber<T> = (newValue: T, oldValue?: T) => void;
export type Effect = () => void | (() => void);

export function createReactiveState<T extends Record<string, unknown>>(
  initialState: T
): ReactiveState<T>;

/** Returns an unsubscribe function. */
export function subscribe<T extends Record<string, unknown>>(
  state: ReactiveState<T>,
  callback: Subscriber<T>
): () => void;

export function createSignal<T>(initialValue: T): [Signal<T>, SignalSetter<T>];

/** Returns a cleanup function. */
export function createEffect(effect: Effect): () => void;

// ---------------------------------------------------------------------------
// Global store
// ---------------------------------------------------------------------------

export interface GlobalStore {
  theme: string;
  language: string;
  ui: Record<string, unknown>;
  user: Record<string, unknown>;
  config: Record<string, unknown>;
  [key: string]: unknown;
}

export interface StoreActions {
  setTheme(theme: string): void;
  setLanguage(lang: string): void;
  toggleSidebar(): void;
  setActivePage(page: string): void;
  [key: string]: (...args: never[]) => unknown;
}

export const store: GlobalStore;
export const actions: StoreActions;
export const runtimeActions: Record<string, (...args: never[]) => unknown>;

// ---------------------------------------------------------------------------
// Procedural SVG patterns
// ---------------------------------------------------------------------------

export interface PatternOptions {
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  size?: number;
  [key: string]: unknown;
}

export type PatternGenerator = (options?: PatternOptions) => string;

/** 32 generators; see COMPONENT_SCHEMA.json and core/patterns.js. */
export const patterns: Record<string, PatternGenerator> & {
  generateKente: PatternGenerator;
  generateShuka: PatternGenerator;
  generateKanga: PatternGenerator;
  generateKangaBorder: PatternGenerator;
  generateAdinkra: PatternGenerator;
  generateAdire: PatternGenerator;
  generateAnkara: PatternGenerator;
  generateAsoOke: PatternGenerator;
  generateAkanKente: PatternGenerator;
  generateBerber: PatternGenerator;
  generateBogolan: PatternGenerator;
  generateBoli: PatternGenerator;
  generateCircuit: PatternGenerator;
  generateGeez: PatternGenerator;
  generateHadzabe: PatternGenerator;
  generateImigongo: PatternGenerator;
  generateKitenge: PatternGenerator;
  generateKuba: PatternGenerator;
  generateKubaBorder: PatternGenerator;
  generateMasaiShield: PatternGenerator;
  generateNdebele: PatternGenerator;
  generateNdebelePaint: PatternGenerator;
  generatePolygon: PatternGenerator;
  generateSwazi: PatternGenerator;
  generateTibeb: PatternGenerator;
  generateTuareg: PatternGenerator;
  generateXhosa: PatternGenerator;
  generateYorubaAdire: PatternGenerator;
  generateZulu: PatternGenerator;
  generateZuluBeads: PatternGenerator;
  applyPattern: PatternGenerator;
};

// ---------------------------------------------------------------------------
// Motion
// ---------------------------------------------------------------------------

export const motion: {
  Easing: Record<string, string>;
  animateStaggered(...args: never[]): unknown;
  transitionPage(...args: never[]): unknown;
  [key: string]: unknown;
};

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

export const schemas: Record<string, unknown>;
export const rules: Record<string, unknown>;
export const afri: Record<string, unknown>;
export function Validation(...args: never[]): unknown;
export class AfriFieldBuilder {
  constructor(...args: never[]);
}
export function normalizeInput(...args: never[]): unknown;
export function buildSchema(...args: never[]): unknown;

// ---------------------------------------------------------------------------
// Framework & runtime
// ---------------------------------------------------------------------------

/** Registers core components, plus any project components passed in. */
export function init(projectComponentMap?: Record<string, unknown>): void;
export function createFramework(...args: never[]): unknown;
export function getConfig(...args: never[]): unknown;
export function initBunRuntime(...args: never[]): unknown;

export interface Logger {
  readonly format: 'json' | 'pretty';
  readonly level: 'debug' | 'info' | 'warn' | 'error';
  debug(msg: string, fields?: Record<string, unknown>): void;
  info(msg: string, fields?: Record<string, unknown>): void;
  warn(msg: string, fields?: Record<string, unknown>): void;
  error(msg: string, fields?: Record<string, unknown>): void;
  child(fields: Record<string, unknown>): Logger;
}
export function createLogger(options?: {
  format?: 'json' | 'pretty';
  level?: 'debug' | 'info' | 'warn' | 'error';
  fields?: Record<string, unknown>;
  write?: (level: string, line: string) => void;
}): Logger;
export interface BunHTTPServerOptions {
  projectRoot?: string;
  pagesDir?: string;
  port?: number;
  hostname?: string;
  dev?: boolean;
  config?: Record<string, unknown>;
  configPath?: string | false;
  logger?: Logger;
}
export class BunHTTPServer {
  constructor(options?: BunHTTPServerOptions);
  port: number;
  hostname: string;
  shuttingDown: boolean;
  start(options?: { handleSignals?: boolean; shutdownTimeoutMs?: number }): Promise<unknown>;
  stop(options?: { timeoutMs?: number }): Promise<void>;
  fetch(req: Request, server?: unknown): Promise<Response>;
  handleRequest(req: Request, server?: unknown, requestId?: string): Promise<Response>;
}
export class BunDatabase {
  constructor(...args: never[]);
}
export class PerformanceMonitor {
  constructor(...args: never[]);
}
export class HotReloadEngine {
  constructor(...args: never[]);
}

// ---------------------------------------------------------------------------
// Sessions, requests, middleware
// ---------------------------------------------------------------------------

export const SESSION_COOKIE_NAME: string;
export const sessionStore: Record<string, unknown>;
export const requestAnalytics: Record<string, unknown>;

export function getRequestIdentity(...args: never[]): unknown;
export function parseCookieHeader(header?: string | null): Record<string, string>;
export function createSessionId(...args: never[]): string;

export class MiddlewareManager {
  constructor(...args: never[]);
}
export function loggerMiddleware(...args: never[]): unknown;
export function authMiddleware(...args: never[]): unknown;

// ---------------------------------------------------------------------------
// A2UI protocol
// ---------------------------------------------------------------------------

export function initA2UI(...args: never[]): unknown;
export class A2UIRenderer {
  constructor(...args: never[]);
}
export class A2UIProtocol {
  constructor(...args: never[]);
}

// ---------------------------------------------------------------------------
// Fintech modules
//
// Scaffolding. These model a Bank of Tanzania payment lifecycle but do not
// contact NIDA, TIPS or the FIU. See the warning block in AGENTS.md.
// ---------------------------------------------------------------------------

export class NIDAClient {
  constructor(...args: never[]);
}
export class TIPSClient {
  constructor(...args: never[]);
}
export class AMLComplianceEngine {
  constructor(...args: never[]);
}
export class ComplianceMiddleware {
  constructor(...args: never[]);
}

// ---------------------------------------------------------------------------
// Errors
// ---------------------------------------------------------------------------

export class AfriCodeError extends Error {
  constructor(message?: string, ...args: never[]);
}
export class ValidationError extends AfriCodeError {}
export class InvalidUrlError extends AfriCodeError {}
export class SecurityError extends AfriCodeError {}
export class CsrfError extends AfriCodeError {}
export class RateLimitError extends AfriCodeError {}
export class DatabaseError extends AfriCodeError {}
export class ComponentError extends AfriCodeError {}

// ---------------------------------------------------------------------------
// Default export
// ---------------------------------------------------------------------------

declare const sdk: {
  createReactiveState: typeof createReactiveState;
  subscribe: typeof subscribe;
  createSignal: typeof createSignal;
  createEffect: typeof createEffect;
  store: typeof store;
  actions: typeof actions;
  patterns: typeof patterns;
  motion: typeof motion;
  html: typeof html;
  Layout: typeof Layout;
  init: typeof init;
  [key: string]: unknown;
};

export default sdk;
