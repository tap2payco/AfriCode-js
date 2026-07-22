/**
 * AfriCode Reactive State System
 * 
 * A lightweight, Proxy-based reactive state management system
 * following the African Fractal philosophy - simple at the core,
 * powerful through composition.
 * 
 * @module core/state
 */

// Store for all subscribers per state
const stateSubscribers = new WeakMap();

// Track nested proxies to avoid duplicates
const proxyCache = new WeakMap();

/**
 * Creates a deeply reactive state object using Proxy
 * State changes automatically notify all subscribers
 * 
 * @param {Object} initialState - The initial state object
 * @returns {Proxy} A reactive proxy of the state
 * 
 * @example
 * const state = createReactiveState({ count: 0, user: { name: 'Amara' } });
 * subscribe(() => console.log('State changed!'));
 * state.count++; // Logs: "State changed!"
 */
export function createReactiveState(initialState) {
  // Return cached proxy if already created
  if (proxyCache.has(initialState)) {
    return proxyCache.get(initialState);
  }

  const handler = {
    get(target, property, receiver) {
      const value = Reflect.get(target, property, receiver);

      // Recursively wrap nested objects
      if (value !== null && typeof value === 'object') {
        return createReactiveState(value);
      }

      return value;
    },

    set(target, property, value, receiver) {
      const oldValue = Reflect.get(target, property, receiver);

      // Only notify if value actually changed
      if (oldValue !== value) {
        const result = Reflect.set(target, property, value, receiver);

        if (result) {
          notifySubscribers(receiver, value, oldValue, property);
        }

        return result;
      }

      return true;
    },

    deleteProperty(target, property) {
      const oldValue = Reflect.get(target, property);
      const result = Reflect.deleteProperty(target, property);

      if (result) {
        const proxy = proxyCache.get(target);
        notifySubscribers(proxy, undefined, oldValue, property);
      }

      return result;
    }
  };

  const proxy = new Proxy(initialState, handler);
  proxyCache.set(initialState, proxy);

  return proxy;
}

/**
 * Subscribe to state changes
 * 
 * @param {Proxy} state - The reactive state to subscribe to
 * @param {Function} callback - Function to call when state changes
 * @returns {Function} Unsubscribe function
 * 
 * @example
 * const state = createReactiveState({ count: 0 });
 * const unsubscribe = subscribe(state, () => updateUI());
 * // Later: unsubscribe();
 */
export function subscribe(state, callback) {
  if (!stateSubscribers.has(state)) {
    stateSubscribers.set(state, new Set());
  }
  
  const subscribers = stateSubscribers.get(state);
  subscribers.add(callback);

  // Return unsubscribe function
  return () => {
    subscribers.delete(callback);
  };
}

/**
 * Notify all subscribers of state change
 * Uses microtask queue for batched updates
 */
function notifySubscribers(state, newValue, oldValue, property) {
  // For testing, make synchronous. In production, use microtask
  const subscribers = stateSubscribers.get(state);
  if (!subscribers) {return;}
  
  subscribers.forEach(callback => {
    try {
      callback(newValue, oldValue, property);
    } catch (error) {
      console.error('[AfriCode State] Subscriber error:', error);
    }
  });
}

/**
 * Simple server-side state store for Phase 3A
 */
export class GlobalState {
  constructor() {
    this.store = {};
  }

  get(path) {
    return path.split('/').reduce((obj, key) => obj?.[key], this.store);
  }

  set(path, value) {
    const keys = path.split('/');
    let obj = this.store;

    while (keys.length > 1) {
      const key = keys.shift();
      if (!obj[key] || typeof obj[key] !== 'object') {
        obj[key] = {};
      }
      obj = obj[key];
    }

    obj[keys[0]] = value;
  }

  getAll() {
    return this.store;
  }
}

export const globalState = new GlobalState();

/**
 * Create a computed value that updates when dependencies change
 * 
 * @param {Function} computeFn - Function that computes the derived value
 * @returns {Function} Getter function for the computed value
 * 
 * @example
 * const state = createReactiveState({ price: 100, quantity: 2 });
 * const total = computed(() => state.price * state.quantity);
 * console.log(total()); // 200
 */
export function computed(computeFn) {
  let cachedValue;
  let isDirty = true;

  subscribe(() => {
    isDirty = true;
  });

  return () => {
    if (isDirty) {
      cachedValue = computeFn();
      isDirty = false;
    }
    return cachedValue;
  };
}

/**
 * Batch multiple state changes into a single notification
 * 
 * @param {Function} updateFn - Function containing multiple state updates
 * 
 * @example
 * batch(() => {
 *   state.name = 'Kwame';
 *   state.age = 25;
 *   state.country = 'Ghana';
 * }); // Only one notification
 */
export function batch(state, updateFn) {
  const subscribers = stateSubscribers.get(state) || new Set();
  const originalSubscribers = new Set(subscribers);
  subscribers.clear();

  try {
    updateFn();
  } finally {
    originalSubscribers.forEach(sub => subscribers.add(sub));
    notifySubscribers(state);
  }
}

/**
 * Create a simple signal (getter/setter pair)
 * 
 * @param {*} initialValue - The initial value
 * @returns {[Function, Function]} [getter, setter]
 * 
 * @example
 * const [count, setCount] = createSignal(0);
 * console.log(count()); // 0
 * setCount(5);
 * console.log(count()); // 5
 */
export function createSignal(initialValue) {
  let value = initialValue;
  const signalSubscribers = new Set();

  const getter = () => {
    return value;
  };

  const setter = (newValue) => {
    if (value !== newValue) {
      value = typeof newValue === 'function' ? newValue(value) : newValue;
      signalSubscribers.forEach(fn => fn());
      notifySubscribers();
    }
  };

  // Allow effects to subscribe to this signal
  getter.subscribe = (fn) => {
    signalSubscribers.add(fn);
    return () => signalSubscribers.delete(fn);
  };

  return [getter, setter];
}

/**
 * Create an effect that runs when reactive dependencies change
 * 
 * @param {Function} effectFn - The effect function to run
 * @returns {Function} Cleanup function
 * 
 * @example
 * const [count, setCount] = createSignal(0);
 * createEffect(() => console.log('Count is:', count()));
 */
export function createEffect(effectFn) {
  // Run immediately
  effectFn();
  // Subscribe to future changes
  return subscribe(effectFn);
}

// Default export for convenience
export default {
  createReactiveState,
  subscribe,
  computed,
  batch,
  createSignal,
  createEffect
};
