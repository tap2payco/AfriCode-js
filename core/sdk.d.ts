/**
 * AfriCode SDK - TypeScript Definitions
 * Main entry point and API surface
 */

import { 
  createReactiveState, 
  subscribe, 
  createSignal, 
  createEffect 
} from './state';

// State types
export interface ReactiveState<T extends Record<string, any>> {
  [K in keyof T]: T[K];
}

export interface Signal<T> {
  (): T;
}

export interface SignalSetter<T> {
  (value: T | ((prev: T) => T)): void;
}

export interface Subscriber<T> {
  (newValue: T, oldValue?: T): void;
}

export interface Effect {
  (): void | (() => void);
}

// State management
export function createReactiveState<T extends Record<string, any>>(
  initialState: T
): ReactiveState<T>;

export function subscribe<T extends Record<string, any>>(
  state: ReactiveState<T>,
  callback: Subscriber<T>
): () => void; // Unsubscribe function

export function createSignal<T>(initialValue: T): [Signal<T>, SignalSetter<T>];

export function createEffect(effect: Effect): () => void; // Cleanup function

// Patterns
export interface PatternOptions {
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  size?: number;
}

export const patterns: {
  generateShuka: (options?: PatternOptions) => string;
  generateKente: (options?: PatternOptions) => string;
  generateKanga: (options?: PatternOptions) => string;
  generateAdinkra: (options?: PatternOptions) => string;
  generateKubaBorder: (options?: PatternOptions) => string;
  generateZuluBeads: (options?: PatternOptions) => string;
  generateMasaiShield: (options?: PatternOptions) => string;
  generateNdebelePaint: (options?: PatternOptions) => string;
  [key: string]: (options?: PatternOptions) => string;
};

// Motion/Animation
export const motion: {
  fadeIn: animation config;
  slideUp: animation config;
  popIn: animation config;
  [key: string]: any;
};

// HTML template engine
export function html(
  strings: TemplateStringsArray,
  ...values: any[]
): string;

// Layout utilities
export interface LayoutProps {
  vertical?: boolean;
  gap?: number;
  align?: 'start' | 'center' | 'end';
  justify?: 'start' | 'center' | 'end' | 'between';
}

export class Layout {
  constructor(props?: LayoutProps);
  render(): HTMLElement;
}

// Hydration
export function hydrate(componentMap: Record<string, any>): void;

// Store
export interface GlobalStore {
  theme: 'light' | 'dark' | string;
  language: string;
  [key: string]: any;
}

export interface StoreActions {
  setTheme: (theme: string) => void;
  setLanguage: (lang: string) => void;
  [key: string]: any;
}

export const store: GlobalStore;
export const actions: StoreActions;

// Framework initialization
export function init(projectComponents?: Record<string, any>): void;

// Default export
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
  hydrate: typeof hydrate;
  init: typeof init;
};

export default sdk;
