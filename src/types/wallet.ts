/**
 * LazorKit Wallet Types
 * Type definitions for wallet state, errors, and SDK interactions
 */

/**
 * Wallet error codes for categorized error handling
 */
export type WalletErrorCode =
    | 'AUTH_FAILED'
    | 'NETWORK_ERROR'
    | 'PASSKEY_UNSUPPORTED'
    | 'USER_CANCELLED'
    | 'SESSION_EXPIRED'
    | 'INSUFFICIENT_BALANCE'
    | 'TRANSACTION_FAILED'
    | 'UNKNOWN';

/**
 * Structured wallet error with categorization
 */
export interface WalletError {
    /** Error category code */
    code: WalletErrorCode;
    /** Human-readable error message */
    message: string;
    /** Optional additional error details */
    details?: unknown;
    /** Whether the error is recoverable */
    recoverable: boolean;
}

/**
 * Main wallet state interface
 */
export interface WalletState {
    /** Connected wallet public key address (base58 encoded) */
    address: string | null;
    /** SOL balance in lamports */
    balanceLamports: number;
    /** SOL balance as human-readable number */
    balance: number;
    /** Whether wallet is currently connected */
    isConnected: boolean;
    /** Whether an async operation is in progress */
    isLoading: boolean;
    /** Whether passkey authentication is in progress */
    isAuthenticating: boolean;
    /** Current error state, null if no error */
    error: WalletError | null;
    /** Session metadata */
    session: WalletSession | null;
}

/**
 * Wallet session information
 */
export interface WalletSession {
    /** Session creation timestamp */
    createdAt: number;
    /** Last activity timestamp */
    lastActiveAt: number;
    /** Session expiry timestamp */
    expiresAt: number;
    /** Device/credential identifier */
    credentialId: string;
}

/**
 * Transaction status for tracking
 */
export type TransactionStatus = 'idle' | 'preparing' | 'signing' | 'sending' | 'confirming' | 'success' | 'error';

/**
 * Transaction request parameters
 */
export interface TransferRequest {
    /** Recipient wallet address (base58) */
    recipient: string;
    /** Amount to transfer in base units */
    amount: number;
    /** Token type: 'SOL' or 'USDC' */
    token: 'SOL' | 'USDC';
    /** Whether to use gasless (Paymaster) transaction */
    gasless?: boolean;
}

/**
 * Transaction result
 */
export interface TransactionResult {
    /** Transaction signature */
    signature: string;
    /** Transaction status */
    status: 'confirmed' | 'finalized' | 'failed';
    /** Block time of confirmation */
    blockTime?: number;
    /** Error message if failed */
    error?: string;
}

/**
 * Environment configuration
 */
export interface LazorKitConfig {
    /** Solana RPC URL */
    rpcUrl: string;
    /** LazorKit Portal URL */
    portalUrl: string;
    /** Paymaster URL for gasless transactions */
    paymasterUrl: string;
    /** Solana cluster */
    cluster: 'devnet' | 'mainnet-beta';
    /** USDC token mint address */
    usdcMint: string;
}

/**
 * Passkey support detection result
 */
export interface PasskeySupport {
    /** Whether WebAuthn is available */
    available: boolean;
    /** Whether platform authenticator is available */
    platformAuthenticator: boolean;
    /** Reason if not available */
    reason?: string;
}
