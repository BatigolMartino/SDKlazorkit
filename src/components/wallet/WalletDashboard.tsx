'use client';

/**
 * WalletDashboard Component
 * Displays wallet information, balance, and quick actions
 */

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useLazorKit } from '@/hooks';
import { truncateAddress } from '@/lib/solana';
import { Button, Card, Spinner } from '@/components/ui';
import toast from 'react-hot-toast';

// ============================================================================
// Icons
// ============================================================================

function CopyIcon({ className = '' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" />
        </svg>
    );
}

function RefreshIcon({ className = '' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
        </svg>
    );
}

function LogoutIcon({ className = '' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
        </svg>
    );
}

function ExternalLinkIcon({ className = '' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
        </svg>
    );
}

// ============================================================================
// Component
// ============================================================================

interface WalletDashboardProps {
    /** Additional class names */
    className?: string;
}

/**
 * Wallet dashboard showing address, balance, and actions
 * 
 * @example
 * ```tsx
 * <WalletDashboard />
 * ```
 */
export function WalletDashboard({ className = '' }: WalletDashboardProps) {
    const {
        address,
        balance,
        isConnected,
        isBalanceLoading,
        disconnect,
        refetchBalance,
    } = useLazorKit();

    const [isRefreshing, setIsRefreshing] = useState(false);

    if (!isConnected || !address) {
        return null;
    }

    const handleCopyAddress = async () => {
        try {
            await navigator.clipboard.writeText(address);
            toast.success('Address copied to clipboard!');
        } catch {
            toast.error('Failed to copy address');
        }
    };

    const handleRefreshBalance = async () => {
        setIsRefreshing(true);
        await refetchBalance();
        setIsRefreshing(false);
        toast.success('Balance refreshed');
    };

    const explorerUrl = `https://explorer.solana.com/address/${address}?cluster=devnet`;

    return (
        <Card variant="elevated" className={`max-w-md ${className}`}>
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                        <span className="text-white font-bold text-lg">
                            {address.slice(0, 1).toUpperCase()}
                        </span>
                    </div>
                    <div>
                        <h2 className="text-lg font-semibold text-white">My Wallet</h2>
                        <div className="flex items-center gap-1">
                            <span className="status-dot connected" />
                            <span className="text-xs text-green-400">Connected</span>
                        </div>
                    </div>
                </div>

                <Button
                    variant="ghost"
                    size="sm"
                    onClick={disconnect}
                    leftIcon={<LogoutIcon className="w-4 h-4" />}
                >
                    Disconnect
                </Button>
            </div>

            {/* Address Section */}
            <div className="mb-6">
                <label className="block text-xs text-slate-500 uppercase tracking-wider mb-2">
                    Wallet Address
                </label>
                <div className="flex items-center gap-2 p-3 rounded-xl bg-white/5 border border-white/10">
                    <code className="flex-1 text-sm font-mono text-slate-300">
                        {truncateAddress(address, 8)}
                    </code>
                    <button
                        onClick={handleCopyAddress}
                        className="p-1.5 rounded-lg hover:bg-white/10 transition-colors text-slate-400 hover:text-white"
                        title="Copy address"
                    >
                        <CopyIcon className="w-4 h-4" />
                    </button>
                    <a
                        href={explorerUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg hover:bg-white/10 transition-colors text-slate-400 hover:text-white"
                        title="View on explorer"
                    >
                        <ExternalLinkIcon className="w-4 h-4" />
                    </a>
                </div>
            </div>

            {/* Balance Section */}
            <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                    <label className="text-xs text-slate-500 uppercase tracking-wider">
                        Balance
                    </label>
                    <button
                        onClick={handleRefreshBalance}
                        disabled={isRefreshing || isBalanceLoading}
                        className="p-1 rounded hover:bg-white/10 transition-colors text-slate-400 hover:text-white disabled:opacity-50"
                        title="Refresh balance"
                    >
                        <motion.div
                            animate={isRefreshing || isBalanceLoading ? { rotate: 360 } : {}}
                            transition={{ duration: 1, repeat: isRefreshing || isBalanceLoading ? Infinity : 0 }}
                        >
                            <RefreshIcon className="w-4 h-4" />
                        </motion.div>
                    </button>
                </div>

                <div className="p-4 rounded-xl bg-gradient-to-br from-solana-purple/10 to-solana-green/10 border border-white/10">
                    {isBalanceLoading ? (
                        <div className="flex items-center gap-2">
                            <Spinner size="sm" variant="primary" />
                            <span className="text-slate-400">Loading...</span>
                        </div>
                    ) : (
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-bold gradient-text-solana">
                                {balance.toFixed(4)}
                            </span>
                            <span className="text-lg text-slate-400">SOL</span>
                        </div>
                    )}

                    {/* USD Value Placeholder */}
                    <p className="text-sm text-slate-500 mt-1">
                        ≈ ${(balance * 150).toFixed(2)} USD
                    </p>
                </div>
            </div>

            {/* Session Info */}
            <div className="pt-4 border-t border-white/10">
                <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Network: Devnet</span>
                    <span className="flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
                        Session Active
                    </span>
                </div>
            </div>
        </Card>
    );
}

export default WalletDashboard;
