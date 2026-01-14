'use client';

/**
 * SwapCard Component
 * Token swap interface for demo purposes
 */

import { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLazorKit } from '@/hooks';
import { useActivityStore, createSwapActivity } from '@/store/activityStore';
import { Button, Card } from '@/components/ui';
import toast from 'react-hot-toast';

// ============================================================================
// Icons
// ============================================================================

function SwapIcon({ className = '' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
        </svg>
    );
}

function ChevronDownIcon({ className = '' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
    );
}

function ArrowsIcon({ className = '' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
        </svg>
    );
}

// ============================================================================
// Token Data
// ============================================================================

interface Token {
    symbol: string;
    name: string;
    icon: string;
    price: number; // Price in USD
    color: string;
}

const TOKENS: Token[] = [
    { symbol: 'SOL', name: 'Solana', icon: '◎', price: 150, color: 'from-solana-purple to-solana-green' },
    { symbol: 'USDC', name: 'USD Coin', icon: '$', price: 1, color: 'from-blue-500 to-blue-600' },
    { symbol: 'BONK', name: 'Bonk', icon: '🐕', price: 0.00002, color: 'from-orange-500 to-yellow-500' },
];

// ============================================================================
// Component
// ============================================================================

interface SwapCardProps {
    className?: string;
}

export function SwapCard({ className = '' }: SwapCardProps) {
    const { balance, isConnected, refetchBalance } = useLazorKit();
    const { addActivity } = useActivityStore();

    const [fromToken, setFromToken] = useState<Token>(TOKENS[0]); // SOL
    const [toToken, setToToken] = useState<Token>(TOKENS[1]); // USDC
    const [fromAmount, setFromAmount] = useState('');
    const [isSwapping, setIsSwapping] = useState(false);
    const [showFromDropdown, setShowFromDropdown] = useState(false);
    const [showToDropdown, setShowToDropdown] = useState(false);

    // Calculate output amount based on exchange rates
    const toAmount = useMemo(() => {
        if (!fromAmount || isNaN(parseFloat(fromAmount))) return '';
        const amount = parseFloat(fromAmount);
        const rate = fromToken.price / toToken.price;
        return (amount * rate * 0.995).toFixed(toToken.symbol === 'BONK' ? 0 : 4); // 0.5% fee
    }, [fromAmount, fromToken, toToken]);

    // Swap tokens
    const handleSwapTokens = useCallback(() => {
        const temp = fromToken;
        setFromToken(toToken);
        setToToken(temp);
        setFromAmount('');
    }, [fromToken, toToken]);

    // Execute swap
    const handleSwap = useCallback(async () => {
        if (!fromAmount || parseFloat(fromAmount) <= 0) {
            toast.error('Please enter an amount');
            return;
        }

        if (fromToken.symbol === 'SOL' && parseFloat(fromAmount) > balance) {
            toast.error('Insufficient SOL balance');
            return;
        }

        setIsSwapping(true);

        try {
            // Simulate swap transaction
            await new Promise(resolve => setTimeout(resolve, 2000));

            const signature = `swap-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

            // Add to activity store
            const activity = createSwapActivity(
                parseFloat(fromAmount),
                fromToken.symbol,
                parseFloat(toAmount),
                toToken.symbol,
                signature
            );
            addActivity(activity);

            toast.success(`Swapped ${fromAmount} ${fromToken.symbol} → ${toAmount} ${toToken.symbol}`);

            setFromAmount('');
            refetchBalance();
        } catch (error) {
            console.error('Swap failed:', error);
            toast.error('Swap failed. Please try again.');
        } finally {
            setIsSwapping(false);
        }
    }, [fromAmount, fromToken, toToken, toAmount, balance, addActivity, refetchBalance]);

    if (!isConnected) return null;

    const priceImpact = parseFloat(fromAmount) > 10 ? '~0.15%' : '<0.01%';
    const fee = parseFloat(fromAmount) > 0 ? (parseFloat(fromAmount) * 0.005).toFixed(4) : '0';

    return (
        <Card variant="elevated" className={`${className}`}>
            <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
                    <SwapIcon className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                    <h3 className="text-lg font-semibold text-white">Token Swap</h3>
                    <p className="text-sm text-slate-400">Instant token exchange</p>
                </div>
            </div>

            {/* From Token */}
            <div className="mb-2">
                <label className="block text-sm text-slate-400 mb-2">From</label>
                <div className="relative p-4 rounded-xl bg-white/5 border border-white/10">
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <button
                                onClick={() => setShowFromDropdown(!showFromDropdown)}
                                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
                            >
                                <span className={`w-6 h-6 rounded-full bg-gradient-to-br ${fromToken.color} flex items-center justify-center text-xs font-bold text-white`}>
                                    {fromToken.icon}
                                </span>
                                <span className="font-medium text-white">{fromToken.symbol}</span>
                                <ChevronDownIcon className="w-4 h-4 text-slate-400" />
                            </button>

                            <AnimatePresence>
                                {showFromDropdown && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className="absolute top-full left-0 mt-2 w-40 bg-slate-800 border border-white/10 rounded-xl overflow-hidden z-20"
                                    >
                                        {TOKENS.filter(t => t.symbol !== toToken.symbol).map(token => (
                                            <button
                                                key={token.symbol}
                                                onClick={() => {
                                                    setFromToken(token);
                                                    setShowFromDropdown(false);
                                                }}
                                                className="w-full flex items-center gap-2 px-3 py-2 hover:bg-white/10 transition-colors"
                                            >
                                                <span className={`w-6 h-6 rounded-full bg-gradient-to-br ${token.color} flex items-center justify-center text-xs font-bold text-white`}>
                                                    {token.icon}
                                                </span>
                                                <span className="text-white">{token.symbol}</span>
                                            </button>
                                        ))}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        <input
                            type="number"
                            value={fromAmount}
                            onChange={(e) => setFromAmount(e.target.value)}
                            placeholder="0.00"
                            className="flex-1 bg-transparent text-right text-2xl font-bold text-white focus:outline-none"
                        />
                    </div>

                    <div className="flex items-center justify-between mt-2 text-sm">
                        <span className="text-slate-500">
                            Balance: {fromToken.symbol === 'SOL' ? balance.toFixed(4) : '0.00'} {fromToken.symbol}
                        </span>
                        {fromToken.symbol === 'SOL' && (
                            <button
                                onClick={() => setFromAmount(balance.toFixed(4))}
                                className="text-primary-400 hover:text-primary-300"
                            >
                                MAX
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Swap Button */}
            <div className="flex justify-center -my-3 relative z-10">
                <button
                    onClick={handleSwapTokens}
                    aria-label="Swap Tokens"
                    className="w-10 h-10 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center hover:bg-slate-700 transition-colors"
                >
                    <ArrowsIcon className="w-4 h-4 text-slate-400" />
                </button>
            </div>

            {/* To Token */}
            <div className="mb-4">
                <label className="block text-sm text-slate-400 mb-2">To</label>
                <div className="relative p-4 rounded-xl bg-white/5 border border-white/10">
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <button
                                onClick={() => setShowToDropdown(!showToDropdown)}
                                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
                            >
                                <span className={`w-6 h-6 rounded-full bg-gradient-to-br ${toToken.color} flex items-center justify-center text-xs font-bold text-white`}>
                                    {toToken.icon}
                                </span>
                                <span className="font-medium text-white">{toToken.symbol}</span>
                                <ChevronDownIcon className="w-4 h-4 text-slate-400" />
                            </button>

                            <AnimatePresence>
                                {showToDropdown && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className="absolute top-full left-0 mt-2 w-40 bg-slate-800 border border-white/10 rounded-xl overflow-hidden z-20"
                                    >
                                        {TOKENS.filter(t => t.symbol !== fromToken.symbol).map(token => (
                                            <button
                                                key={token.symbol}
                                                onClick={() => {
                                                    setToToken(token);
                                                    setShowToDropdown(false);
                                                }}
                                                className="w-full flex items-center gap-2 px-3 py-2 hover:bg-white/10 transition-colors"
                                            >
                                                <span className={`w-6 h-6 rounded-full bg-gradient-to-br ${token.color} flex items-center justify-center text-xs font-bold text-white`}>
                                                    {token.icon}
                                                </span>
                                                <span className="text-white">{token.symbol}</span>
                                            </button>
                                        ))}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        <div className="flex-1 text-right text-2xl font-bold text-white">
                            {toAmount || '0.00'}
                        </div>
                    </div>

                    <div className="flex items-center justify-between mt-2 text-sm">
                        <span className="text-slate-500">
                            ≈ ${(parseFloat(toAmount || '0') * toToken.price).toFixed(2)} USD
                        </span>
                    </div>
                </div>
            </div>

            {/* Swap Details */}
            {parseFloat(fromAmount) > 0 && (
                <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mb-4 p-3 rounded-xl bg-white/5 border border-white/10 space-y-2 text-sm"
                >
                    <div className="flex justify-between">
                        <span className="text-slate-400">Rate</span>
                        <span className="text-white">
                            1 {fromToken.symbol} = {(fromToken.price / toToken.price).toFixed(toToken.symbol === 'BONK' ? 0 : 4)} {toToken.symbol}
                        </span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-slate-400">Price Impact</span>
                        <span className="text-green-400">{priceImpact}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-slate-400">Fee (0.5%)</span>
                        <span className="text-white">{fee} {fromToken.symbol}</span>
                    </div>
                </motion.div>
            )}

            {/* Swap Button */}
            <Button
                variant="primary"
                fullWidth
                size="lg"
                onClick={handleSwap}
                disabled={isSwapping || !fromAmount || parseFloat(fromAmount) <= 0}
                isLoading={isSwapping}
                leftIcon={!isSwapping && <SwapIcon className="w-5 h-5" />}
            >
                {isSwapping ? 'Swapping...' : 'Swap'}
            </Button>

            <p className="mt-3 text-xs text-slate-500 text-center">
                Simulated swap for demo purposes. No real tokens exchanged.
            </p>
        </Card>
    );
}

export default SwapCard;
