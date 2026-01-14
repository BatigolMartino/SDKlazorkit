'use client';

/**
 * Landing Page
 * Hero section with features and wallet connection
 */

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useLazorKit } from '@/hooks';
import { WalletConnect } from '@/components/wallet';
import { Button } from '@/components/ui';

// ============================================================================
// Icons
// ============================================================================

function SolanaLogo({ className = '' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 397 311" fill="currentColor">
            <path d="M64.6 237.9c2.4-2.4 5.7-3.8 9.2-3.8h317.4c5.8 0 8.7 7 4.6 11.1l-62.7 62.7c-2.4 2.4-5.7 3.8-9.2 3.8H6.5c-5.8 0-8.7-7-4.6-11.1l62.7-62.7z" />
            <path d="M64.6 3.8C67.1 1.4 70.4 0 73.8 0h317.4c5.8 0 8.7 7 4.6 11.1l-62.7 62.7c-2.4 2.4-5.7 3.8-9.2 3.8H6.5c-5.8 0-8.7-7-4.6-11.1L64.6 3.8z" />
            <path d="M333.1 120.1c-2.4-2.4-5.7-3.8-9.2-3.8H6.5c-5.8 0-8.7 7-4.6 11.1l62.7 62.7c2.4 2.4 5.7 3.8 9.2 3.8h317.4c5.8 0 8.7-7 4.6-11.1l-62.7-62.7z" />
        </svg>
    );
}

function ShieldCheckIcon({ className = '' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
        </svg>
    );
}

function BoltIcon({ className = '' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
        </svg>
    );
}

function FingerprintIcon({ className = '' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M7.864 4.243A7.5 7.5 0 0119.5 10.5c0 2.92-.556 5.709-1.568 8.268M5.742 6.364A7.465 7.465 0 004.5 10.5a7.464 7.464 0 01-1.15 3.993m1.989 3.559A11.209 11.209 0 008.25 10.5a3.75 3.75 0 117.5 0c0 .527-.021 1.049-.064 1.565M12 10.5a14.94 14.94 0 01-3.6 9.75m6.633-4.596a18.666 18.666 0 01-2.485 5.33" />
        </svg>
    );
}

function GlobeIcon({ className = '' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
        </svg>
    );
}

// ============================================================================
// Features Data
// ============================================================================

const features = [
    {
        icon: FingerprintIcon,
        title: 'Passkey Authentication',
        description: 'Secure login using Face ID, Touch ID, or Windows Hello. No passwords or seed phrases needed.',
    },
    {
        icon: ShieldCheckIcon,
        title: 'Smart Wallet Security',
        description: 'Your keys are protected by your device\'s secure enclave. Hardware-level security for every transaction.',
    },
    {
        icon: BoltIcon,
        title: 'Gasless Transactions',
        description: 'Send tokens without worrying about gas fees. Transactions are sponsored by our Paymaster.',
    },
    {
        icon: GlobeIcon,
        title: 'Cross-Device Sessions',
        description: 'Access your wallet from any device with passkey sync. Seamless experience everywhere.',
    },
];

// ============================================================================
// Component
// ============================================================================

export default function HomePage() {
    const router = useRouter();
    const { isConnected } = useLazorKit();
    const [showConnect, setShowConnect] = useState(false);
    const [mounted, setMounted] = useState(false);

    // Handle hydration
    useEffect(() => {
        setMounted(true);
    }, []);

    // Redirect to dashboard if connected
    useEffect(() => {
        if (mounted && isConnected) {
            router.push('/dashboard');
        }
    }, [isConnected, router, mounted]);

    if (!mounted) {
        return null;
    }

    return (
        <main className="min-h-screen overflow-hidden">
            {/* Background Effects */}
            <div className="fixed inset-0 -z-10">
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary-500/20 rounded-full blur-3xl" />
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent-500/20 rounded-full blur-3xl" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-solana-purple/10 rounded-full blur-3xl" />
            </div>

            {/* Header */}
            <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-slate-900/50 border-b border-white/5">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                            <SolanaLogo className="w-5 h-5 text-white" />
                        </div>
                        <span className="font-bold text-white text-lg">LazorKit Demo</span>
                    </div>

                    <nav className="hidden md:flex items-center gap-6">
                        <a href="https://github.com/lazor-kit" target="_blank" rel="noopener noreferrer" className="text-sm text-slate-400 hover:text-white transition-colors">
                            GitHub
                        </a>
                        <a href="https://portal.lazor.sh" target="_blank" rel="noopener noreferrer" className="text-sm text-slate-400 hover:text-white transition-colors">
                            Documentation
                        </a>
                        <Button variant="primary" size="sm" onClick={() => setShowConnect(true)}>
                            Connect Wallet
                        </Button>
                    </nav>
                </div>
            </header>

            {/* Hero Section */}
            <section className="pt-32 pb-20 px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        {/* Left: Text Content */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.6 }}
                        >
                            {/* Badge */}
                            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-solana-purple/10 border border-solana-purple/20 mb-6">
                                <SolanaLogo className="w-4 h-4 text-solana-purple" />
                                <span className="text-sm text-solana-purple">Built on Solana</span>
                            </div>

                            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
                                The Future of{' '}
                                <span className="gradient-text">Wallet Authentication</span>
                            </h1>

                            <p className="text-lg text-slate-400 mb-8 leading-relaxed max-w-xl">
                                Experience seamless, secure Web3 interactions with passkey-powered smart wallets.
                                No seed phrases, no extensions, just your biometrics.
                            </p>

                            <div className="flex flex-col sm:flex-row gap-4">
                                <Button
                                    variant="primary"
                                    size="lg"
                                    onClick={() => setShowConnect(true)}
                                    leftIcon={<FingerprintIcon className="w-5 h-5" />}
                                >
                                    Get Started
                                </Button>
                                <Button
                                    variant="secondary"
                                    size="lg"
                                    onClick={() => window.open('https://github.com/lazor-kit', '_blank')}
                                >
                                    View on GitHub
                                </Button>
                            </div>

                            {/* Stats */}
                            <div className="grid grid-cols-3 gap-6 mt-12 pt-8 border-t border-white/10">
                                <StatItem value="< 1s" label="Auth Time" />
                                <StatItem value="100%" label="Gasless" />
                                <StatItem value="0" label="Seed Phrases" />
                            </div>
                        </motion.div>

                        {/* Right: Wallet Connect Card */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.6, delay: 0.2 }}
                            className="lg:justify-self-end"
                        >
                            {showConnect ? (
                                <WalletConnect />
                            ) : (
                                <PreviewCard onConnect={() => setShowConnect(true)} />
                            )}
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-20 px-6">
                <div className="max-w-7xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-center mb-12"
                    >
                        <h2 className="text-3xl font-bold text-white mb-4">
                            Why Choose LazorKit?
                        </h2>
                        <p className="text-slate-400 max-w-2xl mx-auto">
                            Built with the latest WebAuthn standards, LazorKit provides enterprise-grade
                            security with consumer-grade simplicity.
                        </p>
                    </motion.div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {features.map((feature, index) => (
                            <motion.div
                                key={feature.title}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                                className="glass-card p-6"
                            >
                                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500/20 to-accent-500/20 flex items-center justify-center mb-4">
                                    <feature.icon className="w-6 h-6 text-primary-400" />
                                </div>
                                <h3 className="text-lg font-semibold text-white mb-2">
                                    {feature.title}
                                </h3>
                                <p className="text-sm text-slate-400 leading-relaxed">
                                    {feature.description}
                                </p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-8 px-6 border-t border-white/5">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
                    <p className="text-sm text-slate-500">
                        © 2026 LazorKit Demo. Built for the Solana ecosystem.
                    </p>
                    <div className="flex items-center gap-6">
                        <a href="#" className="text-sm text-slate-500 hover:text-white transition-colors">
                            Privacy
                        </a>
                        <a href="#" className="text-sm text-slate-500 hover:text-white transition-colors">
                            Terms
                        </a>
                        <a href="https://github.com/lazor-kit" target="_blank" rel="noopener noreferrer" className="text-sm text-slate-500 hover:text-white transition-colors">
                            GitHub
                        </a>
                    </div>
                </div>
            </footer>
        </main>
    );
}

// ============================================================================
// Sub-components
// ============================================================================

function StatItem({ value, label }: { value: string; label: string }) {
    return (
        <div>
            <p className="text-2xl font-bold gradient-text-solana">{value}</p>
            <p className="text-sm text-slate-500">{label}</p>
        </div>
    );
}

function PreviewCard({ onConnect }: { onConnect: () => void }) {
    return (
        <motion.div
            whileHover={{ scale: 1.02 }}
            className="glass-card p-8 max-w-md cursor-pointer"
            onClick={onConnect}
        >
            <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500/20 to-accent-500/20 mb-6 mx-auto">
                <FingerprintIcon className="w-8 h-8 text-primary-400" />
            </div>

            <h3 className="text-xl font-semibold text-white text-center mb-2">
                Ready to Connect?
            </h3>
            <p className="text-slate-400 text-center mb-6">
                Click to authenticate with your passkey and access your smart wallet.
            </p>

            <div className="flex justify-center">
                <span className="text-primary-400 text-sm font-medium">
                    Click to connect →
                </span>
            </div>
        </motion.div>
    );
}
