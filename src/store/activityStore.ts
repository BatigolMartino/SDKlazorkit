/**
 * Activity Store
 * Centralized Zustand store for tracking all wallet activities
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

// ============================================================================
// Types
// ============================================================================

export type ActivityType = 'airdrop' | 'send' | 'receive' | 'swap' | 'subscribe';
export type ActivityStatus = 'pending' | 'confirmed' | 'failed';

export interface Activity {
    id: string;
    type: ActivityType;
    title: string;
    description: string;
    amount?: number;
    token?: string;
    fromToken?: string;
    toToken?: string;
    address?: string;
    timestamp: number;
    status: ActivityStatus;
    signature?: string;
    metadata?: Record<string, unknown>;
}

interface ActivityStore {
    activities: Activity[];

    // Actions
    addActivity: (activity: Activity) => void;
    updateActivity: (id: string, updates: Partial<Activity>) => void;
    removeActivity: (id: string) => void;
    clearActivities: () => void;
    getRecentActivities: (limit?: number) => Activity[];
}

// ============================================================================
// Store
// ============================================================================

export const useActivityStore = create<ActivityStore>()(
    persist(
        (set, get) => ({
            activities: [],

            addActivity: (activity) => {
                set((state) => ({
                    activities: [activity, ...state.activities].slice(0, 100), // Keep last 100
                }));
            },

            updateActivity: (id, updates) => {
                set((state) => ({
                    activities: state.activities.map((a) =>
                        a.id === id ? { ...a, ...updates } : a
                    ),
                }));
            },

            removeActivity: (id) => {
                set((state) => ({
                    activities: state.activities.filter((a) => a.id !== id),
                }));
            },

            clearActivities: () => {
                set({ activities: [] });
            },

            getRecentActivities: (limit = 10) => {
                return get().activities.slice(0, limit);
            },
        }),
        {
            name: 'lazorkit-activity-storage',
            storage: createJSONStorage(() => {
                if (typeof window !== 'undefined') {
                    return localStorage;
                }
                return {
                    getItem: () => null,
                    setItem: () => { },
                    removeItem: () => { },
                };
            }),
        }
    )
);

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Create an airdrop activity
 */
export function createAirdropActivity(amount: number, signature: string): Activity {
    return {
        id: `airdrop-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        type: 'airdrop',
        title: 'Airdrop Received',
        description: `Received ${amount} SOL from Devnet Faucet`,
        amount,
        token: 'SOL',
        address: 'Devnet Faucet',
        timestamp: Date.now(),
        status: 'confirmed',
        signature,
    };
}

/**
 * Create a send activity
 */
export function createSendActivity(
    amount: number,
    token: string,
    recipient: string,
    signature: string
): Activity {
    return {
        id: `send-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        type: 'send',
        title: 'Transfer Sent',
        description: `Sent ${amount} ${token} to ${recipient.slice(0, 4)}...${recipient.slice(-4)}`,
        amount,
        token,
        address: recipient,
        timestamp: Date.now(),
        status: 'confirmed',
        signature,
    };
}

/**
 * Create a swap activity
 */
export function createSwapActivity(
    fromAmount: number,
    fromToken: string,
    toAmount: number,
    toToken: string,
    signature: string
): Activity {
    return {
        id: `swap-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        type: 'swap',
        title: 'Token Swap',
        description: `Swapped ${fromAmount} ${fromToken} → ${toAmount.toFixed(4)} ${toToken}`,
        amount: fromAmount,
        fromToken,
        toToken,
        timestamp: Date.now(),
        status: 'confirmed',
        signature,
        metadata: { toAmount },
    };
}

/**
 * Create a subscription activity
 */
export function createSubscribeActivity(
    tier: string,
    amount: number,
    signature: string
): Activity {
    return {
        id: `subscribe-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        type: 'subscribe',
        title: 'Subscription',
        description: `Subscribed to ${tier} tier`,
        amount,
        token: 'SOL',
        timestamp: Date.now(),
        status: 'confirmed',
        signature,
        metadata: { tier },
    };
}

export default useActivityStore;
