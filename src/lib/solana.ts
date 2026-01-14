/**
 * Solana Connection Utilities
 * Provides connection management, balance fetching, and network utilities
 * with comprehensive error handling and retry logic.
 */

import { Connection, PublicKey, clusterApiUrl, LAMPORTS_PER_SOL } from '@solana/web3.js';
import type { LazorKitConfig } from '@/types';

// ============================================================================
// Constants
// ============================================================================

/** Maximum number of retry attempts for network operations */
const MAX_RETRIES = 3;

/** Base delay for exponential backoff (ms) */
const BASE_DELAY = 1000;

/** Connection timeout (ms) */
const TIMEOUT_MS = 30000;

// ============================================================================
// Custom Error Classes
// ============================================================================

/**
 * Base error class for Solana-related errors
 */
export class SolanaError extends Error {
    constructor(
        message: string,
        public readonly code: string,
        public readonly recoverable: boolean = true
    ) {
        super(message);
        this.name = 'SolanaError';
    }
}

/**
 * Error thrown when connection to Solana fails
 */
export class SolanaConnectionError extends SolanaError {
    constructor(message: string, public readonly originalError?: unknown) {
        super(message, 'CONNECTION_ERROR', true);
        this.name = 'SolanaConnectionError';
    }
}

/**
 * Error thrown when balance fetch fails
 */
export class BalanceFetchError extends SolanaError {
    constructor(
        message: string,
        public readonly address: string,
        public readonly originalError?: unknown
    ) {
        super(message, 'BALANCE_FETCH_ERROR', true);
        this.name = 'BalanceFetchError';
    }
}

/**
 * Error thrown for invalid address format
 */
export class InvalidAddressError extends SolanaError {
    constructor(address: string) {
        super(`Invalid Solana address: ${address}`, 'INVALID_ADDRESS', false);
        this.name = 'InvalidAddressError';
    }
}

// ============================================================================
// Configuration
// ============================================================================

/**
 * Get environment configuration for LazorKit
 * @returns LazorKitConfig with all environment variables
 */
export function getConfig(): LazorKitConfig {
    return {
        rpcUrl: process.env.NEXT_PUBLIC_RPC_URL || clusterApiUrl('devnet'),
        portalUrl: process.env.NEXT_PUBLIC_PORTAL_URL || 'https://portal.lazor.sh',
        paymasterUrl: process.env.NEXT_PUBLIC_PAYMASTER_URL || 'https://lazorkit-paymaster.onrender.com',
        cluster: (process.env.NEXT_PUBLIC_CLUSTER as 'devnet' | 'mainnet-beta') || 'devnet',
        usdcMint: process.env.NEXT_PUBLIC_USDC_MINT || 'Gh9ZwEmdLJ8DscKNTkTqPbNwLNNBjuSzaG9Vp2KGtKJr',
    };
}

// ============================================================================
// Connection Management
// ============================================================================

/** Singleton connection instance */
let connectionInstance: Connection | null = null;

/**
 * Get or create a Solana connection instance
 * Uses singleton pattern for connection reuse
 * 
 * @param rpcUrl - Optional custom RPC URL, defaults to env config
 * @returns Connection instance
 * 
 * @example
 * ```ts
 * const connection = getConnection();
 * const slot = await connection.getSlot();
 * ```
 */
export function getConnection(rpcUrl?: string): Connection {
    const url = rpcUrl || getConfig().rpcUrl;

    if (!connectionInstance) {
        connectionInstance = new Connection(url, {
            commitment: 'confirmed',
            confirmTransactionInitialTimeout: TIMEOUT_MS,
        });
    }

    return connectionInstance;
}

/**
 * Reset the connection instance
 * Useful for switching networks or after connection errors
 */
export function resetConnection(): void {
    connectionInstance = null;
}

/**
 * Validate Solana address format
 * 
 * @param address - Address string to validate
 * @returns true if valid, false otherwise
 * 
 * @example
 * ```ts
 * if (!isValidAddress(userInput)) {
 *   throw new InvalidAddressError(userInput);
 * }
 * ```
 */
export function isValidAddress(address: string): boolean {
    try {
        new PublicKey(address);
        return true;
    } catch {
        return false;
    }
}

/**
 * Parse address string to PublicKey
 * 
 * @param address - Address string (base58 encoded)
 * @returns PublicKey instance
 * @throws InvalidAddressError if address is invalid
 */
export function parseAddress(address: string): PublicKey {
    if (!isValidAddress(address)) {
        throw new InvalidAddressError(address);
    }
    return new PublicKey(address);
}

// ============================================================================
// Balance Utilities
// ============================================================================

/**
 * Fetch SOL balance for an address with retry logic
 * 
 * @param address - Wallet address (string or PublicKey)
 * @param connection - Optional connection, uses default if not provided
 * @returns Balance in lamports
 * @throws BalanceFetchError if all retries fail
 * 
 * @example
 * ```ts
 * const lamports = await getBalance('ABC123...');
 * const sol = lamportsToSol(lamports);
 * ```
 */
export async function getBalance(
    address: string | PublicKey,
    connection?: Connection
): Promise<number> {
    const conn = connection || getConnection();
    const pubkey = typeof address === 'string' ? parseAddress(address) : address;

    let lastError: unknown;

    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
        try {
            const balance = await conn.getBalance(pubkey);
            return balance;
        } catch (error) {
            lastError = error;

            // Exponential backoff before retry
            if (attempt < MAX_RETRIES - 1) {
                const delay = BASE_DELAY * Math.pow(2, attempt);
                await sleep(delay);
            }
        }
    }

    throw new BalanceFetchError(
        `Failed to fetch balance after ${MAX_RETRIES} attempts`,
        typeof address === 'string' ? address : address.toBase58(),
        lastError
    );
}

/**
 * Convert lamports to SOL
 * 
 * @param lamports - Amount in lamports
 * @returns Amount in SOL (9 decimal places)
 * 
 * @example
 * ```ts
 * const sol = lamportsToSol(1000000000); // 1.0
 * ```
 */
export function lamportsToSol(lamports: number): number {
    return lamports / LAMPORTS_PER_SOL;
}

/**
 * Convert SOL to lamports
 * 
 * @param sol - Amount in SOL
 * @returns Amount in lamports (integer)
 * 
 * @example
 * ```ts
 * const lamports = solToLamports(1.5); // 1500000000
 * ```
 */
export function solToLamports(sol: number): number {
    return Math.floor(sol * LAMPORTS_PER_SOL);
}

/**
 * Format SOL balance for display
 * 
 * @param lamports - Balance in lamports
 * @param decimals - Number of decimal places (default: 4)
 * @returns Formatted string with SOL suffix
 * 
 * @example
 * ```ts
 * formatBalance(1500000000); // "1.5000 SOL"
 * formatBalance(1500000000, 2); // "1.50 SOL"
 * ```
 */
export function formatBalance(lamports: number, decimals: number = 4): string {
    const sol = lamportsToSol(lamports);
    return `${sol.toFixed(decimals)} SOL`;
}

/**
 * Truncate address for display
 * 
 * @param address - Full address string
 * @param chars - Characters to show at start/end (default: 4)
 * @returns Truncated address (e.g., "ABC1...XYZ9")
 * 
 * @example
 * ```ts
 * truncateAddress('ABC123456789XYZ'); // "ABC1...9XYZ"
 * ```
 */
export function truncateAddress(address: string, chars: number = 4): string {
    if (address.length <= chars * 2 + 3) {
        return address;
    }
    return `${address.slice(0, chars)}...${address.slice(-chars)}`;
}

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Sleep for specified duration
 * @param ms - Milliseconds to sleep
 */
function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Check if running in browser environment
 */
export function isBrowser(): boolean {
    return typeof window !== 'undefined';
}

/**
 * Check WebAuthn/Passkey support
 * @returns PasskeySupport object with availability status
 */
export async function checkPasskeySupport(): Promise<{
    available: boolean;
    platformAuthenticator: boolean;
    reason?: string;
}> {
    if (!isBrowser()) {
        return { available: false, platformAuthenticator: false, reason: 'Not in browser environment' };
    }

    if (!window.PublicKeyCredential) {
        return { available: false, platformAuthenticator: false, reason: 'WebAuthn not supported' };
    }

    try {
        const platformAvailable = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
        return {
            available: true,
            platformAuthenticator: platformAvailable,
        };
    } catch (error) {
        return {
            available: false,
            platformAuthenticator: false,
            reason: `Platform authenticator check failed: ${error}`,
        };
    }
}
