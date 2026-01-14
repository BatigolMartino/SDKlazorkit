/**
 * Wallet Store
 * Zustand store for global wallet state management
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { WalletState, WalletError, WalletSession } from '@/types';

// ============================================================================
// Store Interface
// ============================================================================

interface WalletStore extends WalletState {
    // Actions
    setAddress: (address: string | null) => void;
    setBalance: (balanceLamports: number) => void;
    setLoading: (isLoading: boolean) => void;
    setAuthenticating: (isAuthenticating: boolean) => void;
    setError: (error: WalletError | null) => void;
    setSession: (session: WalletSession | null) => void;
    connect: (address: string, session: WalletSession) => void;
    disconnect: () => void;
    reset: () => void;
}

// ============================================================================
// Initial State
// ============================================================================

const initialState: WalletState = {
    address: null,
    balanceLamports: 0,
    balance: 0,
    isConnected: false,
    isLoading: false,
    isAuthenticating: false,
    error: null,
    session: null,
};

// ============================================================================
// Store Definition
// ============================================================================

/**
 * Global wallet store with persistence
 * 
 * @example
 * ```tsx
 * function WalletInfo() {
 *   const { address, balance, isConnected } = useWalletStore();
 *   
 *   if (!isConnected) {
 *     return <p>Not connected</p>;
 *   }
 *   
 *   return (
 *     <div>
 *       <p>Address: {address}</p>
 *       <p>Balance: {balance} SOL</p>
 *     </div>
 *   );
 * }
 * ```
 */
export const useWalletStore = create<WalletStore>()(
    persist(
        (set) => ({
            // Initial state
            ...initialState,

            // Actions
            setAddress: (address) =>
                set({
                    address,
                    isConnected: address !== null,
                }),

            setBalance: (balanceLamports) =>
                set({
                    balanceLamports,
                    balance: balanceLamports / 1e9, // Convert to SOL
                }),

            setLoading: (isLoading) => set({ isLoading }),

            setAuthenticating: (isAuthenticating) => set({ isAuthenticating }),

            setError: (error) => set({ error }),

            setSession: (session) => set({ session }),

            connect: (address, session) =>
                set({
                    address,
                    isConnected: true,
                    isLoading: false,
                    isAuthenticating: false,
                    error: null,
                    session,
                }),

            disconnect: () =>
                set({
                    ...initialState,
                }),

            reset: () => set({ ...initialState }),
        }),
        {
            name: 'lazorkit-wallet-storage',
            storage: createJSONStorage(() => {
                // Check if we're in browser environment
                if (typeof window !== 'undefined') {
                    return localStorage;
                }
                // Return a no-op storage for SSR
                return {
                    getItem: () => null,
                    setItem: () => { },
                    removeItem: () => { },
                };
            }),
            partialize: (state) => ({
                // Only persist these fields
                address: state.address,
                session: state.session,
            }),
        }
    )
);

// ============================================================================
// Selectors
// ============================================================================

/**
 * Selector for connection status
 */
export const selectIsConnected = (state: WalletStore) => state.isConnected;

/**
 * Selector for wallet address
 */
export const selectAddress = (state: WalletStore) => state.address;

/**
 * Selector for balance
 */
export const selectBalance = (state: WalletStore) => state.balance;

/**
 * Selector for loading state
 */
export const selectIsLoading = (state: WalletStore) => state.isLoading;

/**
 * Selector for error state
 */
export const selectError = (state: WalletStore) => state.error;
