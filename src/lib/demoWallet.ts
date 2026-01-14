/**
 * Demo Wallet Utilities
 * Provides ephemeral wallet generation for devnet testing
 */

import { Keypair, PublicKey, Connection, LAMPORTS_PER_SOL, Transaction, SystemProgram, sendAndConfirmTransaction } from '@solana/web3.js';
import { getConnection } from './solana';

// ============================================================================
// Types
// ============================================================================

export interface DemoWallet {
    publicKey: string;
    keypair: Keypair;
}

// ============================================================================
// Storage Keys
// ============================================================================

const DEMO_WALLET_KEY = 'lazorkit-demo-wallet';

// ============================================================================
// Wallet Management
// ============================================================================

/**
 * Get or create a demo wallet for testing
 * The wallet is stored in localStorage for persistence across sessions
 */
export function getOrCreateDemoWallet(): DemoWallet {
    if (typeof window === 'undefined') {
        // Server-side: generate a new keypair (won't persist)
        const keypair = Keypair.generate();
        return {
            publicKey: keypair.publicKey.toBase58(),
            keypair,
        };
    }

    // Try to load existing wallet from localStorage
    const stored = localStorage.getItem(DEMO_WALLET_KEY);
    if (stored) {
        try {
            const secretKey = Uint8Array.from(JSON.parse(stored));
            const keypair = Keypair.fromSecretKey(secretKey);
            return {
                publicKey: keypair.publicKey.toBase58(),
                keypair,
            };
        } catch (e) {
            console.warn('Failed to load stored wallet, creating new one:', e);
        }
    }

    // Create new wallet
    const keypair = Keypair.generate();

    // Store secret key for persistence
    localStorage.setItem(DEMO_WALLET_KEY, JSON.stringify(Array.from(keypair.secretKey)));

    return {
        publicKey: keypair.publicKey.toBase58(),
        keypair,
    };
}

/**
 * Clear the demo wallet from storage
 */
export function clearDemoWallet(): void {
    if (typeof window !== 'undefined') {
        localStorage.removeItem(DEMO_WALLET_KEY);
    }
}

/**
 * Get the demo wallet keypair (if exists)
 */
export function getDemoWalletKeypair(): Keypair | null {
    if (typeof window === 'undefined') return null;

    const stored = localStorage.getItem(DEMO_WALLET_KEY);
    if (!stored) return null;

    try {
        const secretKey = Uint8Array.from(JSON.parse(stored));
        return Keypair.fromSecretKey(secretKey);
    } catch {
        return null;
    }
}

// ============================================================================
// Airdrop Functions
// ============================================================================

/**
 * Request airdrop for a demo wallet
 * @param address - Wallet address to airdrop to
 * @param amountSol - Amount in SOL (default: 1)
 * @returns Transaction signature
 */
export async function requestDevnetAirdrop(
    address: string,
    amountSol: number = 1
): Promise<string> {
    const connection = new Connection('https://api.devnet.solana.com', 'confirmed');
    const pubkey = new PublicKey(address);

    const signature = await connection.requestAirdrop(
        pubkey,
        amountSol * LAMPORTS_PER_SOL
    );

    // Wait for confirmation
    const latestBlockhash = await connection.getLatestBlockhash();
    await connection.confirmTransaction({
        signature,
        blockhash: latestBlockhash.blockhash,
        lastValidBlockHeight: latestBlockhash.lastValidBlockHeight,
    });

    return signature;
}

// ============================================================================
// Transfer Functions
// ============================================================================

/**
 * Send SOL from demo wallet to another address
 * @param toAddress - Destination address
 * @param amountSol - Amount in SOL
 * @returns Transaction signature
 */
export async function sendSolFromDemoWallet(
    toAddress: string,
    amountSol: number
): Promise<string> {
    const keypair = getDemoWalletKeypair();
    if (!keypair) {
        throw new Error('Demo wallet not found');
    }

    const connection = getConnection();
    const toPubkey = new PublicKey(toAddress);

    const transaction = new Transaction().add(
        SystemProgram.transfer({
            fromPubkey: keypair.publicKey,
            toPubkey,
            lamports: Math.floor(amountSol * LAMPORTS_PER_SOL),
        })
    );

    const signature = await sendAndConfirmTransaction(connection, transaction, [keypair]);
    return signature;
}

// ============================================================================
// Balance Functions
// ============================================================================

/**
 * Get balance for demo wallet
 * @returns Balance in lamports
 */
export async function getDemoWalletBalance(): Promise<number> {
    const keypair = getDemoWalletKeypair();
    if (!keypair) {
        return 0;
    }

    const connection = getConnection();
    return await connection.getBalance(keypair.publicKey);
}
