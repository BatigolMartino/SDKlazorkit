'use client';

/**
 * useLazorKit Hook
 * Custom hook for LazorKit wallet interactions with real devnet functionality
 */

import { useCallback, useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useWalletStore } from '@/store';
import {
    getConnection,
    lamportsToSol,
    checkPasskeySupport,
    isValidAddress,
} from '@/lib/solana';
import {
    getOrCreateDemoWallet,
    requestDevnetAirdrop,
    sendSolFromDemoWallet,
} from '@/lib/demoWallet';
import {
    useActivityStore,
    createAirdropActivity,
    createSendActivity,
} from '@/store/activityStore';
import type {
    WalletError,
    WalletSession,
    TransferRequest,
    TransactionResult,
    PasskeySupport,
} from '@/types';

// ============================================================================
// Constants
// ============================================================================

/** Session validity duration (24 hours) */
const SESSION_DURATION_MS = 24 * 60 * 60 * 1000;

/** Query keys for React Query */
const QUERY_KEYS = {
    balance: (address: string) => ['balance', address] as const,
    passkeySupport: ['passkeySupport'] as const,
};

// ============================================================================
// Error Handling
// ============================================================================

/**
 * Create a structured wallet error from any error type
 */
function createWalletError(error: unknown, defaultCode: WalletError['code'] = 'UNKNOWN'): WalletError {
    if (error instanceof Error) {
        // Check for known error patterns
        if (error.message.includes('cancelled') || error.message.includes('aborted')) {
            return {
                code: 'USER_CANCELLED',
                message: 'Authentication was cancelled',
                recoverable: true,
            };
        }
        if (error.message.includes('network') || error.message.includes('fetch')) {
            return {
                code: 'NETWORK_ERROR',
                message: 'Network error. Please check your connection.',
                recoverable: true,
            };
        }
        if (error.message.includes('passkey') || error.message.includes('WebAuthn')) {
            return {
                code: 'PASSKEY_UNSUPPORTED',
                message: 'Passkey authentication is not supported on this device.',
                recoverable: false,
            };
        }
        return {
            code: defaultCode,
            message: error.message,
            details: error,
            recoverable: true,
        };
    }

    return {
        code: 'UNKNOWN',
        message: 'An unexpected error occurred',
        details: error,
        recoverable: true,
    };
}

// ============================================================================
// Hook Definition
// ============================================================================

/**
 * Custom hook for LazorKit wallet interactions
 * Now uses real ephemeral wallets on Solana Devnet for demo purposes
 */
export function useLazorKit() {
    const queryClient = useQueryClient();

    // Zustand store state
    const {
        address,
        balanceLamports,
        isConnected,
        isLoading,
        isAuthenticating,
        error,
        session,
        setBalance,
        setAuthenticating,
        setError,
        setSession,
        connect: storeConnect,
        disconnect: storeDisconnect,
    } = useWalletStore();

    // Local state for passkey support
    const [passkeySupport, setPasskeySupport] = useState<PasskeySupport | null>(null);

    // ============================================================================
    // Passkey Support Check
    // ============================================================================

    useEffect(() => {
        checkPasskeySupport().then(result => {
            setPasskeySupport({
                available: result.available,
                platformAuthenticator: result.platformAuthenticator,
                reason: result.reason,
            });
        });
    }, []);

    // ============================================================================
    // Balance Query - Now fetches real balance
    // ============================================================================

    const balanceQuery = useQuery({
        queryKey: QUERY_KEYS.balance(address ?? ''),
        queryFn: async () => {
            if (!address) throw new Error('No address');
            const connection = getConnection();
            const lamports = await connection.getBalance(new (await import('@solana/web3.js')).PublicKey(address));
            return lamports;
        },
        enabled: !!address && isConnected,
        refetchInterval: 10000, // Refetch every 10 seconds
        staleTime: 5000, // Consider stale after 5 seconds
    });

    // Update store when balance changes
    useEffect(() => {
        if (balanceQuery.data !== undefined) {
            setBalance(balanceQuery.data);
        }
    }, [balanceQuery.data, setBalance]);

    // ============================================================================
    // Connect Function - Now creates real demo wallet
    // ============================================================================

    /**
     * Connect wallet via passkey authentication
     * Creates a real ephemeral wallet on Solana Devnet
     */
    const connect = useCallback(async () => {
        // Check passkey support first
        if (!passkeySupport?.available) {
            const error: WalletError = {
                code: 'PASSKEY_UNSUPPORTED',
                message: 'Passkeys are not supported on this browser/device',
                recoverable: false,
            };
            setError(error);
            toast.error(error.message);
            return;
        }

        setAuthenticating(true);
        setError(null);

        try {
            // Simulate passkey authentication UI delay
            await new Promise(resolve => setTimeout(resolve, 1500));

            // Get or create a real demo wallet
            const demoWallet = getOrCreateDemoWallet();

            // Create session
            const now = Date.now();
            const newSession: WalletSession = {
                createdAt: now,
                lastActiveAt: now,
                expiresAt: now + SESSION_DURATION_MS,
                credentialId: 'demo-passkey-credential',
            };

            // Update store with real wallet address
            storeConnect(demoWallet.publicKey, newSession);

            toast.success('Wallet connected successfully!');
        } catch (err) {
            const walletError = createWalletError(err, 'AUTH_FAILED');
            setError(walletError);
            toast.error(walletError.message);
        } finally {
            setAuthenticating(false);
        }
    }, [passkeySupport, setAuthenticating, setError, storeConnect]);

    // ============================================================================
    // Disconnect Function
    // ============================================================================

    /**
     * Disconnect wallet and clear session
     */
    const disconnect = useCallback(() => {
        storeDisconnect();
        queryClient.removeQueries({ queryKey: QUERY_KEYS.balance(address ?? '') });
        toast.success('Wallet disconnected');
    }, [storeDisconnect, queryClient, address]);

    // ============================================================================
    // Airdrop Function - Now works with real devnet
    // ============================================================================

    const airdropMutation = useMutation({
        mutationFn: async (amountSol: number = 1): Promise<string> => {
            if (!address) {
                throw new Error('Wallet not connected');
            }
            return await requestDevnetAirdrop(address, amountSol);
        },
        onSuccess: (signature, amountSol) => {
            toast.success(`Airdrop successful!`);

            // Add to activity store
            const activity = createAirdropActivity(amountSol, signature);
            useActivityStore.getState().addActivity(activity);

            // Refetch balance
            queryClient.invalidateQueries({ queryKey: QUERY_KEYS.balance(address ?? '') });
        },
        onError: (error) => {
            console.error('Airdrop error:', error);
            toast.error('Airdrop failed. Try again in a few seconds.');
        },
    });

    const requestAirdrop = useCallback(
        async (amountSol: number = 1) => {
            return airdropMutation.mutateAsync(amountSol);
        },
        [airdropMutation]
    );

    // ============================================================================
    // Transfer Mutation - Now executes real transactions
    // ============================================================================

    const transferMutation = useMutation({
        mutationFn: async (request: TransferRequest): Promise<TransactionResult & { request: TransferRequest }> => {
            if (!address) {
                throw new Error('Wallet not connected');
            }

            if (!isValidAddress(request.recipient)) {
                throw new Error('Invalid recipient address');
            }

            // Execute real transfer on devnet
            if (request.token === 'SOL') {
                const signature = await sendSolFromDemoWallet(request.recipient, request.amount);
                return {
                    signature,
                    status: 'confirmed',
                    blockTime: Math.floor(Date.now() / 1000),
                    request,
                };
            } else {
                // For non-SOL tokens, simulate for now
                await new Promise(resolve => setTimeout(resolve, 2000));
                return {
                    signature: `demo-tx-${Date.now()}`,
                    status: 'confirmed',
                    blockTime: Math.floor(Date.now() / 1000),
                    request,
                };
            }
        },
        onSuccess: (result) => {
            toast.success(`Transaction confirmed!`);

            // Add to activity store
            const activity = createSendActivity(
                result.request.amount,
                result.request.token,
                result.request.recipient,
                result.signature
            );
            useActivityStore.getState().addActivity(activity);

            // Refetch balance after successful transfer
            queryClient.invalidateQueries({ queryKey: QUERY_KEYS.balance(address ?? '') });
        },
        onError: (error) => {
            const walletError = createWalletError(error, 'TRANSACTION_FAILED');
            setError(walletError);
            toast.error(walletError.message);
        },
    });

    /**
     * Send a gasless transfer
     */
    const sendTransfer = useCallback(
        async (request: TransferRequest) => {
            return transferMutation.mutateAsync(request);
        },
        [transferMutation]
    );

    // ============================================================================
    // Session Management
    // ============================================================================

    /**
     * Check if current session is valid
     */
    const isSessionValid = useCallback(() => {
        if (!session) return false;
        return Date.now() < session.expiresAt;
    }, [session]);

    /**
     * Refresh session activity timestamp
     */
    const refreshSession = useCallback(() => {
        if (session && isSessionValid()) {
            setSession({
                ...session,
                lastActiveAt: Date.now(),
            });
        }
    }, [session, isSessionValid, setSession]);

    // Auto-refresh session on activity
    useEffect(() => {
        let cleanup: (() => void) | undefined;

        if (isConnected && session) {
            const interval = setInterval(refreshSession, 60000); // Every minute
            cleanup = () => clearInterval(interval);
        }

        return cleanup;
    }, [isConnected, session, refreshSession]);

    // Check session validity on mount
    useEffect(() => {
        if (address && session && !isSessionValid()) {
            // Session expired, disconnect
            storeDisconnect();
            toast.error('Session expired. Please reconnect.');
        }
    }, [address, session, isSessionValid, storeDisconnect]);

    // ============================================================================
    // Return Hook Interface
    // ============================================================================

    return {
        // State
        address,
        balance: lamportsToSol(balanceLamports),
        balanceLamports,
        isConnected,
        isLoading: isLoading || balanceQuery.isLoading,
        isAuthenticating,
        error,
        session,
        passkeySupport,

        // Actions
        connect,
        disconnect,
        sendTransfer,
        requestAirdrop,
        refreshSession,

        // Query status
        isBalanceLoading: balanceQuery.isLoading,
        isBalanceError: balanceQuery.isError,
        refetchBalance: () => queryClient.invalidateQueries({
            queryKey: QUERY_KEYS.balance(address ?? '')
        }),

        // Transfer status
        isTransferring: transferMutation.isPending,
        transferError: transferMutation.error,

        // Airdrop status
        isAirdropping: airdropMutation.isPending,
        airdropError: airdropMutation.error,

        // Utilities
        isSessionValid,
    };
}

export default useLazorKit;
