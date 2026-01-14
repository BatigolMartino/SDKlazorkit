'use client';

/**
 * Airdrop Component
 * Request devnet SOL for testing using real Solana airdrop
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLazorKit } from '@/hooks';
import { Button, Card } from '@/components/ui';

// ============================================================================
// Icons
// ============================================================================

function DropletIcon({ className = '' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3.75c-4.97 4.97-7.5 8.47-7.5 11.25a7.5 7.5 0 1015 0c0-2.78-2.53-6.28-7.5-11.25z" />
        </svg>
    );
}

function CheckIcon({ className = '' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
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

interface AirdropCardProps {
    className?: string;
}

export function AirdropCard({ className = '' }: AirdropCardProps) {
    const { isConnected, requestAirdrop, isAirdropping, refetchBalance } = useLazorKit();
    const [lastAirdrop, setLastAirdrop] = useState<string | null>(null);
    const [cooldown, setCooldown] = useState(0);
    const [error, setError] = useState<string | null>(null);

    const AIRDROP_AMOUNT = 1; // 1 SOL

    const handleAirdrop = async () => {
        if (cooldown > 0) return;

        setError(null);
        setLastAirdrop(null);

        try {
            const signature = await requestAirdrop(AIRDROP_AMOUNT);
            setLastAirdrop(signature);

            // Refresh balance after airdrop
            setTimeout(() => refetchBalance(), 1000);

            // Start cooldown (30 seconds - devnet limit)
            setCooldown(30);
            const interval = setInterval(() => {
                setCooldown(prev => {
                    if (prev <= 1) {
                        clearInterval(interval);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);

        } catch (err) {
            console.error('Airdrop failed:', err);
            setError('Airdrop failed. Please try again in a few seconds.');
        }
    };

    if (!isConnected) return null;

    return (
        <Card variant="default" className={`${className}`}>
            <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center">
                    <DropletIcon className="w-5 h-5 text-cyan-400" />
                </div>
                <div>
                    <h3 className="text-lg font-semibold text-white">Devnet Faucet</h3>
                    <p className="text-sm text-slate-400">Request free test SOL</p>
                </div>
            </div>

            {/* Airdrop Info */}
            <div className="mb-4 p-3 rounded-xl bg-white/5 border border-white/10">
                <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-400">Airdrop Amount</span>
                    <span className="text-lg font-bold text-white">{AIRDROP_AMOUNT} SOL</span>
                </div>
            </div>

            {/* Error Message */}
            <AnimatePresence>
                {error && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20"
                    >
                        <p className="text-sm text-red-400">{error}</p>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Success Message */}
            <AnimatePresence>
                {lastAirdrop && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mb-4 p-3 rounded-xl bg-green-500/10 border border-green-500/20"
                    >
                        <div className="flex items-center gap-2 text-green-400 mb-1">
                            <CheckIcon className="w-4 h-4" />
                            <span className="text-sm font-medium">Airdrop received!</span>
                        </div>
                        <a
                            href={`https://explorer.solana.com/tx/${lastAirdrop}?cluster=devnet`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-xs text-green-400/70 hover:text-green-400 transition-colors"
                        >
                            <span>View on Explorer</span>
                            <ExternalLinkIcon className="w-3 h-3" />
                        </a>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Request Button */}
            <Button
                variant="secondary"
                fullWidth
                onClick={handleAirdrop}
                disabled={isAirdropping || cooldown > 0}
                isLoading={isAirdropping}
                leftIcon={!isAirdropping && <DropletIcon className="w-4 h-4" />}
            >
                {cooldown > 0
                    ? `Wait ${cooldown}s`
                    : isAirdropping
                        ? 'Requesting...'
                        : 'Request Airdrop'
                }
            </Button>

            {/* Cooldown Progress */}
            {cooldown > 0 && (
                <motion.div
                    className="mt-3 h-1 bg-white/10 rounded-full overflow-hidden"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                >
                    <motion.div
                        className="h-full bg-gradient-to-r from-cyan-500 to-blue-500"
                        initial={{ width: '100%' }}
                        animate={{ width: '0%' }}
                        transition={{ duration: 30, ease: 'linear' }}
                    />
                </motion.div>
            )}

            <p className="mt-3 text-xs text-slate-500 text-center">
                Devnet SOL has no real value and is for testing only.
            </p>
        </Card>
    );
}

export default AirdropCard;
