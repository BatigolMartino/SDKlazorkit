'use client';

/**
 * Dashboard Page
 * Protected page showing wallet info, transfers, and all features
 */

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useLazorKit } from '@/hooks';
import { WalletDashboard } from '@/components/wallet';
import { GaslessTransfer } from '@/components/transfer';
import {
    AirdropCard,
    TransactionHistory,
    QRCodeCard,
    SessionInfoCard,
    SwapCard,
    SubscriptionCard,
} from '@/components/features';
import { LoadingOverlay } from '@/components/ui';

// ============================================================================
// Icons
// ============================================================================

function HomeIcon({ className = '' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
        </svg>
    );
}

function DashboardIcon({ className = '' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
        </svg>
    );
}

function SolanaLogo({ className = '' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 397 311" fill="currentColor">
            <path d="M64.6 237.9c2.4-2.4 5.7-3.8 9.2-3.8h317.4c5.8 0 8.7 7 4.6 11.1l-62.7 62.7c-2.4 2.4-5.7 3.8-9.2 3.8H6.5c-5.8 0-8.7-7-4.6-11.1l62.7-62.7z" />
            <path d="M64.6 3.8C67.1 1.4 70.4 0 73.8 0h317.4c5.8 0 8.7 7 4.6 11.1l-62.7 62.7c-2.4 2.4-5.7 3.8-9.2 3.8H6.5c-5.8 0-8.7-7-4.6-11.1L64.6 3.8z" />
            <path d="M333.1 120.1c-2.4-2.4-5.7-3.8-9.2-3.8H6.5c-5.8 0-8.7 7-4.6 11.1l62.7 62.7c2.4 2.4 5.7 3.8 9.2 3.8h317.4c5.8 0 8.7-7 4.6-11.1l-62.7-62.7z" />
        </svg>
    );
}

// ============================================================================
// Tab Icons
// ============================================================================

function SendIcon({ className = '' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
        </svg>
    );
}

function ReceiveIcon({ className = '' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
        </svg>
    );
}

function SwapTabIcon({ className = '' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
        </svg>
    );
}

function HistoryIcon({ className = '' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
    );
}

function CrownIcon({ className = '' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 2L9 8L2 6L5 14H19L22 6L15 8L12 2Z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 14V19C5 19.5304 5.21071 20.0391 5.58579 20.4142C5.96086 20.7893 6.46957 21 7 21H17C17.5304 21 18.0391 20.7893 18.4142 20.4142C18.7893 20.0391 19 19.5304 19 19V14" />
        </svg>
    );
}

// ============================================================================
// Tabs Configuration
// ============================================================================

type TabType = 'overview' | 'send' | 'receive' | 'swap' | 'history' | 'subscribe';

const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <DashboardIcon className="w-4 h-4" /> },
    { id: 'send', label: 'Send', icon: <SendIcon className="w-4 h-4" /> },
    { id: 'receive', label: 'Receive', icon: <ReceiveIcon className="w-4 h-4" /> },
    { id: 'swap', label: 'Swap', icon: <SwapTabIcon className="w-4 h-4" /> },
    { id: 'history', label: 'History', icon: <HistoryIcon className="w-4 h-4" /> },
    { id: 'subscribe', label: 'Pro', icon: <CrownIcon className="w-4 h-4" /> },
];

// ============================================================================
// Component
// ============================================================================

export default function DashboardPage() {
    const router = useRouter();
    const { isConnected, address } = useLazorKit();
    const [mounted, setMounted] = useState(false);
    const [activeTab, setActiveTab] = useState<TabType>('overview');

    // Handle hydration
    useEffect(() => {
        setMounted(true);
    }, []);

    // Redirect to home if not connected
    useEffect(() => {
        if (mounted && !isConnected) {
            router.push('/');
        }
    }, [isConnected, router, mounted]);

    // Show loading during hydration
    if (!mounted) {
        return <LoadingOverlay text="Loading..." />;
    }

    // Show loading if not connected (redirecting)
    if (!isConnected || !address) {
        return <LoadingOverlay text="Redirecting..." />;
    }

    return (
        <main className="min-h-screen pb-20">
            {/* Background Effects */}
            <div className="fixed inset-0 -z-10">
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl" />
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent-500/10 rounded-full blur-3xl" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-solana-purple/5 rounded-full blur-3xl" />
            </div>

            {/* Header */}
            <header className="sticky top-0 z-50 backdrop-blur-xl bg-slate-900/50 border-b border-white/5">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                                <SolanaLogo className="w-5 h-5 text-white" />
                            </div>
                            <span className="font-bold text-white text-lg">LazorKit Demo</span>
                        </Link>
                    </div>

                    <nav className="flex items-center gap-4">
                        <NavItem href="/" icon={<HomeIcon className="w-4 h-4" />} label="Home" />
                        <NavItem href="/dashboard" icon={<DashboardIcon className="w-4 h-4" />} label="Dashboard" active />
                    </nav>
                </div>
            </header>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-6 py-8">
                {/* Page Header */}
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6"
                >
                    <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
                    <p className="text-slate-400">
                        Manage your passkey wallet and perform gasless transactions
                    </p>
                </motion.div>

                {/* Tab Navigation */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="mb-8 overflow-x-auto scrollbar-hide"
                >
                    <div className="flex gap-2 p-1 rounded-xl bg-white/5 border border-white/10 inline-flex min-w-max">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`
                                    flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium
                                    transition-all duration-200 whitespace-nowrap
                                    ${activeTab === tab.id
                                        ? 'bg-gradient-to-r from-primary-500/20 to-primary-600/20 text-primary-400 border border-primary-500/30'
                                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                                    }
                                `}
                            >
                                {tab.icon}
                                <span className="hidden sm:inline">{tab.label}</span>
                            </button>
                        ))}
                    </div>
                </motion.div>

                {/* Tab Content */}
                <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                >
                    {activeTab === 'overview' && (
                        <div className="grid lg:grid-cols-3 gap-6">
                            {/* Main Column */}
                            <div className="lg:col-span-2 space-y-6">
                                <WalletDashboard className="max-w-none" />
                                <div className="grid sm:grid-cols-2 gap-6">
                                    <GaslessTransfer className="max-w-none" />
                                    <AirdropCard />
                                </div>
                            </div>

                            {/* Side Column */}
                            <div className="space-y-6">
                                <SessionInfoCard />
                                <TransactionHistory limit={5} />
                            </div>
                        </div>
                    )}

                    {activeTab === 'send' && (
                        <div className="grid lg:grid-cols-2 gap-6">
                            <GaslessTransfer className="max-w-none" />
                            <div className="space-y-6">
                                <AirdropCard />
                                <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
                                    <h3 className="text-lg font-semibold text-white mb-4">How Gasless Works</h3>
                                    <div className="space-y-3 text-sm text-slate-400">
                                        <div className="flex gap-3">
                                            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary-500/20 text-primary-400 flex items-center justify-center text-xs font-bold">1</span>
                                            <p>You sign the transaction with your passkey</p>
                                        </div>
                                        <div className="flex gap-3">
                                            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary-500/20 text-primary-400 flex items-center justify-center text-xs font-bold">2</span>
                                            <p>LazorKit Paymaster sponsors the gas fee</p>
                                        </div>
                                        <div className="flex gap-3">
                                            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary-500/20 text-primary-400 flex items-center justify-center text-xs font-bold">3</span>
                                            <p>Transaction is submitted to Solana network</p>
                                        </div>
                                        <div className="flex gap-3">
                                            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center text-xs font-bold">✓</span>
                                            <p>Recipient receives tokens instantly!</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'receive' && (
                        <div className="grid lg:grid-cols-2 gap-6">
                            <QRCodeCard className="lg:max-w-md" />
                            <div className="space-y-6">
                                <AirdropCard />
                                <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
                                    <h3 className="text-lg font-semibold text-white mb-4">Receive Tokens</h3>
                                    <ul className="space-y-2 text-sm text-slate-400">
                                        <li className="flex items-start gap-2">
                                            <span className="text-primary-400">•</span>
                                            Share your QR code or wallet address
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <span className="text-primary-400">•</span>
                                            Works with any Solana wallet or exchange
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <span className="text-primary-400">•</span>
                                            Supports SOL, USDC, and all SPL tokens
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <span className="text-primary-400">•</span>
                                            No minimum deposit required
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'swap' && (
                        <div className="grid lg:grid-cols-2 gap-6">
                            <SwapCard className="max-w-none" />
                            <div className="space-y-6">
                                <TransactionHistory limit={5} />
                                <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
                                    <h3 className="text-lg font-semibold text-white mb-4">About Token Swaps</h3>
                                    <ul className="space-y-2 text-sm text-slate-400">
                                        <li className="flex items-start gap-2">
                                            <span className="text-purple-400">•</span>
                                            Instant swaps between SOL, USDC, and BONK
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <span className="text-purple-400">•</span>
                                            Low 0.5% swap fee
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <span className="text-purple-400">•</span>
                                            Gasless transactions with Paymaster
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <span className="text-purple-400">•</span>
                                            This is a demo - no real tokens exchanged
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'history' && (
                        <div className="grid lg:grid-cols-3 gap-6">
                            <div className="lg:col-span-2">
                                <TransactionHistory className="max-w-none" limit={20} />
                            </div>
                            <div>
                                <SessionInfoCard />
                            </div>
                        </div>
                    )}

                    {activeTab === 'subscribe' && (
                        <div className="grid lg:grid-cols-2 gap-6">
                            <SubscriptionCard className="max-w-none" />
                            <div className="space-y-6">
                                <TransactionHistory limit={5} />
                                <div className="p-6 rounded-2xl bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/20">
                                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                                        <CrownIcon className="w-5 h-5 text-amber-400" />
                                        Pro Benefits
                                    </h3>
                                    <ul className="space-y-2 text-sm text-slate-300">
                                        <li className="flex items-start gap-2">
                                            <span className="text-amber-400">✓</span>
                                            Unlimited gasless transactions
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <span className="text-amber-400">✓</span>
                                            50% discount on swap fees
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <span className="text-amber-400">✓</span>
                                            Priority transaction processing
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <span className="text-amber-400">✓</span>
                                            Premium support
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    )}
                </motion.div>

                {/* Info Footer */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="mt-12 p-6 rounded-2xl bg-gradient-to-br from-solana-purple/10 to-solana-green/10 border border-white/10"
                >
                    <div className="flex items-center gap-3 mb-4">
                        <SolanaLogo className="w-6 h-6 text-solana-purple" />
                        <h2 className="text-lg font-semibold text-white">
                            LazorKit SDK Integration
                        </h2>
                    </div>
                    <div className="grid md:grid-cols-3 gap-6 text-sm text-slate-400">
                        <div>
                            <h3 className="font-medium text-white mb-2">🔐 Passkey Security</h3>
                            <p>
                                Your wallet is secured by WebAuthn passkeys. Private keys never leave
                                your device&apos;s secure enclave.
                            </p>
                        </div>
                        <div>
                            <h3 className="font-medium text-white mb-2">⚡ Zero Gas Costs</h3>
                            <p>
                                All transactions are sponsored by the LazorKit Paymaster.
                                Send tokens without paying fees!
                            </p>
                        </div>
                        <div>
                            <h3 className="font-medium text-white mb-2">🌐 Devnet Demo</h3>
                            <p>
                                This demo runs on Solana Devnet. Request free test SOL
                                using the airdrop feature above.
                            </p>
                        </div>
                    </div>
                </motion.div>
            </div>
        </main>
    );
}

// ============================================================================
// Navigation Item Component
// ============================================================================

interface NavItemProps {
    href: string;
    icon: React.ReactNode;
    label: string;
    active?: boolean;
}

function NavItem({ href, icon, label, active = false }: NavItemProps) {
    return (
        <Link
            href={href}
            className={`
                flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium
                transition-colors duration-200
                ${active
                    ? 'bg-white/10 text-white'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }
            `}
        >
            {icon}
            <span className="hidden sm:inline">{label}</span>
        </Link>
    );
}
