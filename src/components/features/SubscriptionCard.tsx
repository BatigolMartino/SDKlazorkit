'use client';

/**
 * SubscriptionCard Component
 * Premium subscription tiers for gasless transaction limits
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLazorKit } from '@/hooks';
import { useActivityStore, createSubscribeActivity } from '@/store/activityStore';
import { Button, Card } from '@/components/ui';
import toast from 'react-hot-toast';

// ============================================================================
// Icons
// ============================================================================

function CrownIcon({ className = '' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 2L9 8L2 6L5 14H19L22 6L15 8L12 2Z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 14V19C5 19.5304 5.21071 20.0391 5.58579 20.4142C5.96086 20.7893 6.46957 21 7 21H17C17.5304 21 18.0391 20.7893 18.4142 20.4142C18.7893 20.0391 19 19.5304 19 19V14" />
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

function StarIcon({ className = '' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
    );
}

// ============================================================================
// Subscription Tiers
// ============================================================================

interface SubscriptionTier {
    id: string;
    name: string;
    price: number;
    priceLabel: string;
    color: string;
    features: string[];
    txLimit: string;
    popular?: boolean;
}

const TIERS: SubscriptionTier[] = [
    {
        id: 'free',
        name: 'Free',
        price: 0,
        priceLabel: 'Free forever',
        color: 'from-slate-500 to-slate-600',
        features: [
            '10 gasless transactions/day',
            'Basic wallet features',
            'Community support',
        ],
        txLimit: '10/day',
    },
    {
        id: 'pro',
        name: 'Pro',
        price: 0.1,
        priceLabel: '0.1 SOL/month',
        color: 'from-primary-500 to-primary-600',
        features: [
            'Unlimited gasless transactions',
            'Priority transaction speed',
            'Swap fee discounts (50%)',
            'Email support',
        ],
        txLimit: 'Unlimited',
        popular: true,
    },
    {
        id: 'enterprise',
        name: 'Enterprise',
        price: 0.5,
        priceLabel: '0.5 SOL/month',
        color: 'from-amber-500 to-orange-500',
        features: [
            'Everything in Pro',
            'Custom branding',
            'API access',
            'Dedicated support',
            'Analytics dashboard',
        ],
        txLimit: 'Unlimited+',
    },
];

// ============================================================================
// Component
// ============================================================================

interface SubscriptionCardProps {
    className?: string;
}

export function SubscriptionCard({ className = '' }: SubscriptionCardProps) {
    const { balance, isConnected, refetchBalance } = useLazorKit();
    const { addActivity } = useActivityStore();

    const [currentTier, setCurrentTier] = useState<string>('free');
    const [isUpgrading, setIsUpgrading] = useState(false);
    const [confirmTier, setConfirmTier] = useState<SubscriptionTier | null>(null);

    const handleUpgrade = async (tier: SubscriptionTier) => {
        if (tier.id === currentTier) {
            toast.error('You are already subscribed to this tier');
            return;
        }

        if (tier.price > 0 && balance < tier.price) {
            toast.error('Insufficient balance for subscription');
            return;
        }

        setConfirmTier(tier);
    };

    const confirmUpgrade = async () => {
        if (!confirmTier) return;

        setIsUpgrading(true);

        try {
            // Simulate subscription transaction
            await new Promise(resolve => setTimeout(resolve, 2000));

            const signature = `subscribe-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

            // Add to activity store
            const activity = createSubscribeActivity(
                confirmTier.name,
                confirmTier.price,
                signature
            );
            addActivity(activity);

            setCurrentTier(confirmTier.id);
            toast.success(`Subscribed to ${confirmTier.name} tier!`);

            refetchBalance();
        } catch (error) {
            console.error('Subscription failed:', error);
            toast.error('Subscription failed. Please try again.');
        } finally {
            setIsUpgrading(false);
            setConfirmTier(null);
        }
    };

    if (!isConnected) return null;

    const currentTierData = TIERS.find(t => t.id === currentTier);

    return (
        <>
            <Card variant="elevated" className={`${className}`}>
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-500/20 to-orange-500/20 flex items-center justify-center">
                        <CrownIcon className="w-5 h-5 text-amber-400" />
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-white">Subscription</h3>
                        <p className="text-sm text-slate-400">Upgrade for more features</p>
                    </div>
                </div>

                {/* Current Plan */}
                <div className="mb-6 p-4 rounded-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-slate-400">Current Plan</span>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium bg-gradient-to-r ${currentTierData?.color} text-white`}>
                            {currentTierData?.name}
                        </span>
                    </div>
                    <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-bold text-white">{currentTierData?.txLimit}</span>
                        <span className="text-sm text-slate-400">gasless transactions</span>
                    </div>
                </div>

                {/* Tier Options */}
                <div className="space-y-3">
                    {TIERS.map((tier) => (
                        <motion.div
                            key={tier.id}
                            whileHover={{ scale: tier.id !== currentTier ? 1.02 : 1 }}
                            className={`relative p-4 rounded-xl border transition-all ${tier.id === currentTier
                                    ? 'bg-white/10 border-white/20'
                                    : 'bg-white/5 border-white/10 hover:border-white/20 cursor-pointer'
                                }`}
                            onClick={() => tier.id !== currentTier && handleUpgrade(tier)}
                        >
                            {tier.popular && (
                                <div className="absolute -top-2 right-4 px-2 py-0.5 rounded-full bg-gradient-to-r from-primary-500 to-primary-600 text-xs font-medium text-white flex items-center gap-1">
                                    <StarIcon className="w-3 h-3" />
                                    Popular
                                </div>
                            )}

                            <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2">
                                    <span className={`w-3 h-3 rounded-full bg-gradient-to-r ${tier.color}`} />
                                    <span className="font-medium text-white">{tier.name}</span>
                                </div>
                                <span className="text-sm text-slate-400">{tier.priceLabel}</span>
                            </div>

                            <ul className="space-y-1">
                                {tier.features.slice(0, 2).map((feature, i) => (
                                    <li key={i} className="flex items-center gap-2 text-xs text-slate-400">
                                        <CheckIcon className="w-3 h-3 text-green-400" />
                                        {feature}
                                    </li>
                                ))}
                                {tier.features.length > 2 && (
                                    <li className="text-xs text-slate-500">
                                        +{tier.features.length - 2} more features
                                    </li>
                                )}
                            </ul>

                            {tier.id === currentTier && (
                                <div className="absolute top-4 right-4">
                                    <span className="text-xs text-green-400 font-medium">Active</span>
                                </div>
                            )}
                        </motion.div>
                    ))}
                </div>

                <p className="mt-4 text-xs text-slate-500 text-center">
                    Subscriptions are for demo purposes only.
                </p>
            </Card>

            {/* Confirmation Modal */}
            <AnimatePresence>
                {confirmTier && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
                        onClick={() => !isUpgrading && setConfirmTier(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="bg-slate-900 border border-white/10 rounded-2xl p-6 max-w-sm w-full"
                            onClick={e => e.stopPropagation()}
                        >
                            <h3 className="text-xl font-bold text-white mb-2">
                                Upgrade to {confirmTier.name}
                            </h3>
                            <p className="text-slate-400 mb-4">
                                You are about to subscribe to the {confirmTier.name} tier for {confirmTier.priceLabel}.
                            </p>

                            <div className="p-3 rounded-xl bg-white/5 border border-white/10 mb-4">
                                <ul className="space-y-1">
                                    {confirmTier.features.map((feature, i) => (
                                        <li key={i} className="flex items-center gap-2 text-sm text-slate-300">
                                            <CheckIcon className="w-4 h-4 text-green-400" />
                                            {feature}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="flex gap-3">
                                <Button
                                    variant="secondary"
                                    fullWidth
                                    onClick={() => setConfirmTier(null)}
                                    disabled={isUpgrading}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    variant="primary"
                                    fullWidth
                                    onClick={confirmUpgrade}
                                    isLoading={isUpgrading}
                                >
                                    {isUpgrading ? 'Processing...' : `Pay ${confirmTier.price} SOL`}
                                </Button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}

export default SubscriptionCard;
