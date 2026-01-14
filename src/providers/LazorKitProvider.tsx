'use client';

/**
 * LazorKit Provider
 * Wraps the application with LazorKit SDK context and related providers
 */

import React, { type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { getConfig } from '@/lib/solana';

// ============================================================================
// Query Client Configuration
// ============================================================================

/**
 * React Query client with optimized defaults
 */
const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 30 * 1000, // 30 seconds
            gcTime: 5 * 60 * 1000, // 5 minutes (formerly cacheTime)
            retry: 2,
            refetchOnWindowFocus: false,
        },
    },
});

// ============================================================================
// LazorKit Provider Component
// ============================================================================

interface LazorKitProviderProps {
    children: ReactNode;
}

/**
 * LazorKit Provider Component
 * 
 * Provides the following contexts to child components:
 * - React Query client for data fetching
 * - Toast notifications
 * - LazorKit SDK configuration
 * 
 * @example
 * ```tsx
 * // In app/layout.tsx
 * export default function RootLayout({ children }) {
 *   return (
 *     <html>
 *       <body>
 *         <LazorKitProvider>
 *           {children}
 *         </LazorKitProvider>
 *       </body>
 *     </html>
 *   );
 * }
 * ```
 */
export function LazorKitProvider({ children }: LazorKitProviderProps) {
    const config = getConfig();

    return (
        <QueryClientProvider client={queryClient}>
            {/* LazorKit SDK Provider would wrap here when using the actual SDK */}
            {/* For demo, we use our custom Zustand store + direct API calls */}
            <LazorKitConfigContext.Provider value={config}>
                {children}
                <Toaster
                    position="bottom-right"
                    toastOptions={{
                        duration: 4000,
                        style: {
                            background: 'rgba(15, 23, 42, 0.95)',
                            color: '#f8fafc',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            backdropFilter: 'blur(16px)',
                            borderRadius: '12px',
                            padding: '12px 16px',
                        },
                        success: {
                            iconTheme: {
                                primary: '#14F195',
                                secondary: '#0f172a',
                            },
                        },
                        error: {
                            iconTheme: {
                                primary: '#ef4444',
                                secondary: '#0f172a',
                            },
                        },
                    }}
                />
            </LazorKitConfigContext.Provider>
        </QueryClientProvider>
    );
}

// ============================================================================
// Config Context
// ============================================================================

import type { LazorKitConfig } from '@/types';

const LazorKitConfigContext = React.createContext<LazorKitConfig | null>(null);

/**
 * Hook to access LazorKit configuration
 * 
 * @returns LazorKitConfig object
 * @throws Error if used outside of LazorKitProvider
 */
export function useLazorKitConfig(): LazorKitConfig {
    const config = React.useContext(LazorKitConfigContext);

    if (!config) {
        throw new Error('useLazorKitConfig must be used within a LazorKitProvider');
    }

    return config;
}

export default LazorKitProvider;
