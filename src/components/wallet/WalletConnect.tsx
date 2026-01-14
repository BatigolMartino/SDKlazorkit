'use client';

/**
 * WalletConnect Component
 * Passkey-based wallet connection with biometric authentication UI
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLazorKit } from '@/hooks';
import { Button, Card } from '@/components/ui';

// ============================================================================
// Icons
// ============================================================================

function FingerprintIcon({ className = '' }: { className?: string }) {
    return (
        <svg
            className={className}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
        >
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M7.864 4.243A7.5 7.5 0 0119.5 10.5c0 2.92-.556 5.709-1.568 8.268M5.742 6.364A7.465 7.465 0 004.5 10.5a7.464 7.464 0 01-1.15 3.993m1.989 3.559A11.209 11.209 0 008.25 10.5a3.75 3.75 0 117.5 0c0 .527-.021 1.049-.064 1.565M12 10.5a14.94 14.94 0 01-3.6 9.75m6.633-4.596a18.666 18.666 0 01-2.485 5.33"
            />
        </svg>
    );
}

function ShieldIcon({ className = '' }: { className?: string }) {
    return (
        <svg
            className={className}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
        >
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
            />
        </svg>
    );
}

function WalletIcon({ className = '' }: { className?: string }) {
    return (
        <svg
            className={className}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
        >
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 12a2.25 2.25 0 00-2.25-2.25H15a3 3 0 11-6 0H5.25A2.25 2.25 0 003 12m18 0v6a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 18v-6m18 0V9M3 12V9m18 0a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 9m18 0V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 6v3"
            />
        </svg>
    );
}

// ============================================================================
// Component
// ============================================================================

interface WalletConnectProps {
    /** Callback after successful connection */
    onConnect?: (address: string) => void;
    /** Custom className */
    className?: string;
}

/**
 * Wallet connection component with passkey authentication
 * 
 * @example
 * ```tsx
 * <WalletConnect 
 *   onConnect={(address) => console.log('Connected:', address)} 
 * />
 * ```
 */
export function WalletConnect({ onConnect: _onConnect, className = '' }: WalletConnectProps) {
    const { connect, isAuthenticating, passkeySupport, error } = useLazorKit();
    const [showInfo, setShowInfo] = useState(false);

    const handleConnect = async () => {
        await connect();
        // TODO: Call _onConnect when address is available from store
    };

    const isPasskeySupported = passkeySupport?.available ?? false;

    return (
        <Card variant="elevated" className={`max-w-md ${className}`}>
            {/* Header */}
            <div className="text-center mb-8">
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.5 }}
                    className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-primary-500/20 to-accent-500/20 mb-4"
                >
                    <FingerprintIcon className="w-10 h-10 text-primary-400" />
                </motion.div>

                <h2 className="text-2xl font-bold text-white mb-2">
                    Connect with Passkey
                </h2>
                <p className="text-slate-400">
                    Secure, passwordless authentication using your device&apos;s biometrics
                </p>
            </div>

            {/* Features List */}
            <div className="space-y-3 mb-8">
                <FeatureItem
                    icon={<ShieldIcon className="w-5 h-5" />}
                    title="No Seed Phrases"
                    description="Your wallet is secured by your device"
                />
                <FeatureItem
                    icon={<FingerprintIcon className="w-5 h-5" />}
                    title="Biometric Auth"
                    description="Use Face ID, Touch ID, or Windows Hello"
                />
                <FeatureItem
                    icon={<WalletIcon className="w-5 h-5" />}
                    title="Gasless Transactions"
                    description="Send tokens without paying gas fees"
                />
            </div>

            {/* Passkey Support Warning */}
            <AnimatePresence>
                {!isPasskeySupported && passkeySupport !== null && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mb-4 p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20 text-yellow-200 text-sm"
                    >
                        <strong>Note:</strong> Passkeys may not be fully supported on this device.
                        {passkeySupport?.reason && (
                            <span className="block text-yellow-300/70 mt-1">
                                {passkeySupport.reason}
                            </span>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Error Display */}
            <AnimatePresence>
                {error && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-200 text-sm"
                    >
                        {error.message}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Connect Button */}
            <Button
                variant="primary"
                size="lg"
                fullWidth
                isLoading={isAuthenticating}
                onClick={handleConnect}
                leftIcon={!isAuthenticating && <FingerprintIcon className="w-5 h-5" />}
            >
                {isAuthenticating ? 'Authenticating...' : 'Connect Wallet'}
            </Button>

            {/* Info Toggle */}
            <button
                onClick={() => setShowInfo(!showInfo)}
                className="w-full mt-4 text-sm text-slate-500 hover:text-slate-400 transition-colors"
            >
                {showInfo ? 'Hide' : 'Learn more about'} passkey authentication →
            </button>

            {/* Info Panel */}
            <AnimatePresence>
                {showInfo && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-4 pt-4 border-t border-white/10"
                    >
                        <p className="text-sm text-slate-400 leading-relaxed">
                            Passkeys use the WebAuthn standard to provide secure, phishing-resistant
                            authentication. Your private key never leaves your device,
                            and authentication is protected by your device&apos;s secure enclave.
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>
        </Card>
    );
}

// ============================================================================
// Feature Item Sub-component
// ============================================================================

interface FeatureItemProps {
    icon: React.ReactNode;
    title: string;
    description: string;
}

function FeatureItem({ icon, title, description }: FeatureItemProps) {
    return (
        <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-primary-500/10 flex items-center justify-center text-primary-400">
                {icon}
            </div>
            <div>
                <p className="text-sm font-medium text-white">{title}</p>
                <p className="text-xs text-slate-500">{description}</p>
            </div>
        </div>
    );
}

export default WalletConnect;
