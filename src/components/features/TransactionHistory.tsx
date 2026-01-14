'use client';

/**
 * Transaction History Component
 * Display recent activities from centralized store
 */

import { motion, AnimatePresence } from 'framer-motion';
import { useLazorKit } from '@/hooks';
import { useActivityStore, type Activity, type ActivityType } from '@/store/activityStore';
import { Card } from '@/components/ui';

// ============================================================================
// Icons
// ============================================================================

function ClockIcon({ className = '' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
    );
}

function ArrowUpIcon({ className = '' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 10l7-7m0 0l7 7m-7-7v18" />
        </svg>
    );
}

function ArrowDownIcon({ className = '' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
    );
}

function SwapIcon({ className = '' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
        </svg>
    );
}

function CrownIcon({ className = '' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 2L9 8L2 6L5 14H19L22 6L15 8L12 2Z" />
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

interface TransactionHistoryProps {
    className?: string;
    limit?: number;
}

export function TransactionHistory({ className = '', limit = 10 }: TransactionHistoryProps) {
    const { isConnected } = useLazorKit();
    const { activities, clearActivities } = useActivityStore();

    const recentActivities = activities.slice(0, limit);

    if (!isConnected) return null;

    const formatTime = (timestamp: number) => {
        const diff = Date.now() - timestamp;
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 1) return 'Just now';
        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        return `${days}d ago`;
    };

    const getIcon = (type: ActivityType) => {
        switch (type) {
            case 'send':
                return <ArrowUpIcon className="w-4 h-4 text-red-400" />;
            case 'receive':
            case 'airdrop':
                return <ArrowDownIcon className="w-4 h-4 text-green-400" />;
            case 'swap':
                return <SwapIcon className="w-4 h-4 text-purple-400" />;
            case 'subscribe':
                return <CrownIcon className="w-4 h-4 text-amber-400" />;
            default:
                return <ClockIcon className="w-4 h-4 text-slate-400" />;
        }
    };

    const getAmountColor = (type: ActivityType) => {
        switch (type) {
            case 'send':
                return 'text-red-400';
            case 'receive':
            case 'airdrop':
                return 'text-green-400';
            case 'swap':
                return 'text-purple-400';
            case 'subscribe':
                return 'text-amber-400';
            default:
                return 'text-white';
        }
    };

    const getAmountDisplay = (activity: Activity) => {
        const amount = activity.amount || 0;
        if (activity.type === 'swap') {
            return `${amount} ${activity.fromToken} → ${activity.toToken}`;
        }
        if (activity.type === 'subscribe') {
            return amount > 0 ? `-${amount} SOL` : 'Free';
        }
        if (activity.type === 'send') {
            return `-${amount} ${activity.token}`;
        }
        return `+${amount} ${activity.token}`;
    };

    return (
        <Card variant="default" className={className}>
            <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-500/20 to-slate-400/20 flex items-center justify-center">
                    <ClockIcon className="w-5 h-5 text-slate-400" />
                </div>
                <div>
                    <h3 className="text-lg font-semibold text-white">Recent Activity</h3>
                    <p className="text-sm text-slate-400">All wallet operations</p>
                </div>
            </div>

            {/* Activities List */}
            <div className="space-y-2 max-h-[400px] overflow-y-auto scrollbar-hide">
                {recentActivities.length === 0 ? (
                    <div className="text-center py-8 text-slate-500">
                        <ClockIcon className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p>No activities yet</p>
                        <p className="text-xs mt-1">Request an airdrop to get started!</p>
                    </div>
                ) : (
                    <AnimatePresence>
                        {recentActivities.map((activity, index) => (
                            <motion.div
                                key={activity.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.03 }}
                                className="p-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors group"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center flex-shrink-0">
                                        {getIcon(activity.type)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-medium text-white">
                                                {activity.title}
                                            </span>
                                            <span className="text-xs text-slate-500">
                                                {formatTime(activity.timestamp)}
                                            </span>
                                        </div>
                                        <p className="text-xs text-slate-400 truncate">
                                            {activity.description}
                                        </p>
                                    </div>
                                    <div className="text-right flex-shrink-0">
                                        <span className={`text-sm font-medium ${getAmountColor(activity.type)}`}>
                                            {getAmountDisplay(activity)}
                                        </span>
                                    </div>
                                    {activity.signature && (
                                        <a
                                            href={`https://explorer.solana.com/tx/${activity.signature}?cluster=devnet`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label="View on Solana Explorer"
                                            className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-white/10 rounded flex-shrink-0"
                                        >
                                            <ExternalLinkIcon className="w-3.5 h-3.5 text-slate-400" />
                                        </a>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                )}
            </div>

            {recentActivities.length > 0 && (
                <div className="mt-4 pt-3 border-t border-white/5 flex justify-between items-center">
                    <span className="text-xs text-slate-500">{activities.length} total activities</span>
                    <button
                        onClick={clearActivities}
                        className="text-xs text-slate-500 hover:text-white transition-colors"
                    >
                        Clear all
                    </button>
                </div>
            )}
        </Card>
    );
}

export default TransactionHistory;
