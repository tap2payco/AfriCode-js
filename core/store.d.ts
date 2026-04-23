/**
 * AfriCode Store (Global State) - TypeScript Definitions
 */

/**
 * Global store interface
 */
export interface GlobalStore {
  /** Current theme (light/dark/custom) */
  theme: string;
  
  /** Current language code (en/sw/fr/ar/am/yo) */
  language: string;
  
  /** Current user (if authenticated) */
  user?: {
    id: string;
    name: string;
    email: string;
    roles?: string[];
  };
  
  /** App-level notifications */
  notifications?: Array<{
    id: string;
    message: string;
    type: 'info' | 'success' | 'warning' | 'error';
    timestamp: number;
  }>;
  
  /** Global loading state */
  isLoading?: boolean;
  
  /** Global error state */
  error?: Error | null;
  
  /** Additional properties */
  [key: string]: any;
}

/**
 * Store actions interface
 */
export interface StoreActions {
  /** Set theme */
  setTheme(theme: string): void;
  
  /** Set language */
  setLanguage(language: string): void;
  
  /** Set user */
  setUser(user: GlobalStore['user']): void;
  
  /** Clear user (logout) */
  clearUser(): void;
  
  /** Show notification */
  notify(message: string, type?: string): void;
  
  /** Set loading state */
  setLoading(isLoading: boolean): void;
  
  /** Set error */
  setError(error: Error | null): void;
  
  /** Clear error */
  clearError(): void;
  
  /** Additional actions */
  [key: string]: any;
}

/**
 * Global reactive store object
 */
export const store: GlobalStore;

/**
 * Store action methods
 */
export const actions: StoreActions;

/**
 * Subscribe to store changes
 */
export function watchStore<K extends keyof GlobalStore>(
  key: K,
  callback: (value: GlobalStore[K]) => void
): () => void; // Unsubscribe function

/**
 * Watch for user changes
 */
export function watchUser(
  callback: (user: GlobalStore['user']) => void
): () => void;

/**
 * Watch for theme changes
 */
export function watchTheme(
  callback: (theme: string) => void
): () => void;

/**
 * Watch for language changes
 */
export function watchLanguage(
  callback: (lang: string) => void
): () => void;

/**
 * Reset store to initial state
 */
export function resetStore(): void;

/**
 * Get store snapshot
 */
export function getStoreSnapshot(): Readonly<GlobalStore>;

export default store;
