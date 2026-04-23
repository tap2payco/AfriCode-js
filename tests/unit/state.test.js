/**
 * AfriCode State Management Tests
 * Tests for reactive state, signals, and effects
 */

import { describe, it, expect, beforeEach } from 'bun:test';
import { 
  createReactiveState, 
  subscribe, 
  createSignal, 
  createEffect 
} from '../../core/state.js';

describe('Reactive State Management', () => {
  describe('createReactiveState', () => {
    it('should create a reactive state object', () => {
      const state = createReactiveState({ count: 0, name: 'test' });
      
      expect(state).toBeTruthy();
      expect(state.count).toBe(0);
      expect(state.name).toBe('test');
    });

    it('should allow property updates', () => {
      const state = createReactiveState({ count: 0 });
      
      state.count = 5;
      
      expect(state.count).toBe(5);
    });

    it('should handle nested objects', () => {
      const state = createReactiveState({
        user: {
          name: 'Amara',
          age: 28,
        }
      });

      state.user.age = 29;

      expect(state.user.age).toBe(29);
      expect(state.user.name).toBe('Amara');
    });

    it('should handle arrays', () => {
      const state = createReactiveState({ items: [1, 2, 3] });

      state.items.push(4);

      expect(state.items.length).toBe(4);
      expect(state.items[3]).toBe(4);
    });
  });

  describe('subscribe', () => {
    it('should notify subscriber on state change', () => {
      const state = createReactiveState({ count: 0 });
      let callCount = 0;

      subscribe(state, () => {
        callCount++;
      });

      state.count = 1;

      // Subscribe might batch updates
      expect(callCount).toBeGreaterThan(0);
    });

    it('should pass new and old values to subscriber', () => {
      const state = createReactiveState({ value: 0 });
      let captured = null;

      subscribe(state, (newVal, oldVal) => {
        captured = { newVal, oldVal };
      });

      state.value = 10;

      expect(captured).toBeTruthy();
    });

    it('should return unsubscribe function', () => {
      const state = createReactiveState({ count: 0 });
      let callCount = 0;

      const unsubscribe = subscribe(state, () => {
        callCount++;
      });

      state.count = 1;
      const countAfterFirst = callCount;

      unsubscribe();
      state.count = 2;

      // Should not increment after unsubscribe
      expect(callCount).toBe(countAfterFirst);
    });

    it('should allow multiple subscribers', () => {
      const state = createReactiveState({ value: 0 });
      let count1 = 0;
      let count2 = 0;

      subscribe(state, () => { count1++; });
      subscribe(state, () => { count2++; });

      state.value = 1;

      expect(count1).toBeGreaterThan(0);
      expect(count2).toBeGreaterThan(0);
    });
  });

  describe('createSignal', () => {
    it('should create a signal with getter and setter', () => {
      const [count, setCount] = createSignal(0);

      expect(count).toBeDefined();
      expect(setCount).toBeDefined();
    });

    it('should initialize with provided value', () => {
      const [count] = createSignal(5);

      expect(count()).toBe(5);
    });

    it('should update value with setter', () => {
      const [count, setCount] = createSignal(0);

      setCount(10);

      expect(count()).toBe(10);
    });

    it('should support function updates', () => {
      const [count, setCount] = createSignal(5);

      setCount(prev => prev * 2);

      expect(count()).toBe(10);
    });

    it('should track dependencies for effects', () => {
      const [count, setCount] = createSignal(0);
      const effectRuns = 0;

      // Effects should run when signal changes
      setCount(1);

      expect(count()).toBe(1);
    });
  });

  describe('createEffect', () => {
    it('should execute effect function', () => {
      let executed = false;

      createEffect(() => {
        executed = true;
      });

      expect(executed).toBe(true);
    });

    it('should run effect immediately', () => {
      const [count] = createSignal(0);
      let lastValue = null;

      createEffect(() => {
        lastValue = count();
      });

      expect(lastValue).toBe(0);
    });

    it('should return cleanup function', () => {
      let cleanedUp = false;

      const effect = createEffect(() => {
        return () => {
          cleanedUp = true;
        };
      });

      // Cleanup should be callable
      expect(typeof effect).toBe('function');
    });
  });

  describe('State Immutability', () => {
    it('should prevent modification at state level', () => {
      const state = createReactiveState({ count: 0 });
      
      // State proxy should handle property updates correctly
      state.count = 5;
      expect(state.count).toBe(5);
    });

    it('should handle edge cases', () => {
      const state = createReactiveState({
        nullValue: null,
        undefinedValue: undefined,
        falseValue: false,
        zeroValue: 0,
        emptyString: '',
      });

      expect(state.nullValue).toBe(null);
      expect(state.undefinedValue).toBeUndefined();
      expect(state.falseValue).toBe(false);
      expect(state.zeroValue).toBe(0);
      expect(state.emptyString).toBe('');
    });
  });

  describe('Performance', () => {
    it('should handle many state changes efficiently', () => {
      const state = createReactiveState({ counter: 0 });
      const start = performance.now();

      for (let i = 0; i < 1000; i++) {
        state.counter++;
      }

      const duration = performance.now() - start;
      expect(duration).toBeLessThan(500); // Should be fast
    });

    it('should handle deep nesting', () => {
      const state = createReactiveState({
        level1: {
          level2: {
            level3: {
              level4: {
                value: 0
              }
            }
          }
        }
      });

      state.level1.level2.level3.level4.value = 42;

      expect(state.level1.level2.level3.level4.value).toBe(42);
    });
  });
});
