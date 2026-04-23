/**
 * AfriCode State Management - TypeScript Definitions
 * Reactive state, signals, and effects
 */

/**
 * Creates a reactive state object with Proxy-based reactivity
 * @template T - The shape of the state object
 * @param initialState - Initial state values
 * @returns Reactive proxy of the state
 */
export function createReactiveState<T extends Record<string, any>>(
  initialState: T
): T & {
  [K in keyof T]: T[K];
};

/**
 * Subscriber callback type
 */
export type Subscriber<T extends Record<string, any>> = (
  newValue: T,
  oldValue?: T
) => void;

/**
 * Subscribe to state changes
 * @param state - Reactive state object to subscribe to
 * @param callback - Called when state changes
 * @returns Unsubscribe function
 */
export function subscribe<T extends Record<string, any>>(
  state: T,
  callback: Subscriber<T>
): () => void;

/**
 * Signal getter function
 */
export type SignalGetter<T> = () => T;

/**
 * Signal setter function - accepts value or updater function
 */
export type SignalSetter<T> = (value: T | ((prev: T) => T)) => void;

/**
 * Signal tuple return type
 */
export type Signal<T> = [getter: SignalGetter<T>, setter: SignalSetter<T>];

/**
 * Create a reactive signal with getter and setter
 * @template T - Signal value type
 * @param initialValue - Initial signal value
 * @returns Tuple of [getter, setter]
 */
export function createSignal<T>(initialValue: T): Signal<T>;

/**
 * Effect callback - can optionally return cleanup function
 */
export type EffectCallback = () => void | (() => void);

/**
 * Effect cleanup function
 */
export type EffectCleanup = () => void;

/**
 * Create an effect that runs side effects
 * Effects track dependencies from signals and state
 * @param effect - Effect function to run
 * @returns Cleanup function
 */
export function createEffect(effect: EffectCallback): EffectCleanup;

/**
 * Internal subscriber map (for advanced use)
 */
export const subscribers: WeakMap<object, Set<Subscriber<any>>>;

/**
 * Internal signal registry (for advanced use)
 */
export const signals: WeakMap<object, any>;
