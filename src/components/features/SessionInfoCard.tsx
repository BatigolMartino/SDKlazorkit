'use client';

/**
 * Session Info Component
 * Display session status and expiry countdown
 */

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useLazorKit } from '@/hooks';
import { Card, Button } from '@/components/ui';

// ============================================================================
// Icons
// ============================================================================

function ShieldCheckIcon({ className = '' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
        </svg>
    );
}

function KeyIcon({ className = '' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z" />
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

// ============================================================================
// Component
// ============================================================================

interface SessionInfoCardProps {
    className?: string;
}

export function SessionInfoCard({ className = '' }: SessionInfoCardProps) {
    const { isConnected, session, passkeySupport, refreshSession } = useLazorKit();
    const [timeRemaining, setTimeRemaining] = useState<string>('');

    // Calculate time remaining
    useEffect(() => {
        if (!session) return;

        const updateTime = () => {
            const remaining = session.expiresAt - Date.now();
            if (remaining <= 0) {
                setTimeRemaining('Expired');
                return;
            }

            const hours = Math.floor(remaining / 3600000);
            const minutes = Math.floor((remaining % 3600000) / 60000);

            if (hours > 0) {
                setTimeRemaining(`${hours}h ${minutes}m`);
            } else {
                setTimeRemaining(`${minutes}m`);
            }
        };

        updateTime();
        const interval = setInterval(updateTime, 60000);
        return () => clearInterval(interval);
    }, [session]);

    if (!isConnected || !session) return null;

    const formatDate = (timestamp: number) => {
        return new Date(timestamp).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <Card variant="default" className={className}>
            <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500/20 to-emerald-500/20 flex items-center justify-center">
                    <ShieldCheckIcon className="w-5 h-5 text-green-400" />
                </div>
                <div>
                    <h3 className="text-lg font-semibold text-white">Session Security</h3>
                    <p className="text-sm text-slate-400">Passkey-protected session</p>
                </div>
            </div>

            {/* Session Status */}
            <div className="space-y-3 mb-4">
                {/* Status Indicator */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-green-500/10 border border-green-500/20">
                    <div className="flex items-center gap-2">
                        <motion.div
                            className="w-2 h-2 rounded-full bg-green-400"
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ duration: 2, repeat: Infinity }}
                        />
                        <span className="text-sm font-medium text-green-400">Active Session</span>
                    </div>
                    <span className="text-sm text-green-400/70">{timeRemaining} remaining</span>
                </div>

                {/* Session Details */}
                <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-2">
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-500">Started</span>
                        <span className="text-slate-300">{formatDate(session.createdAt)}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-500">Last Active</span>
                        <span className="text-slate-300">{formatDate(session.lastActiveAt)}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-500">Expires</span>
                        <span className="text-slate-300">{formatDate(session.expiresAt)}</span>
                    </div>
                </div>
            </div>

            {/* Passkey Info */}
            <div className="p-3 rounded-xl bg-white/5 border border-white/10 mb-4">
                <div className="flex items-center gap-2 mb-2">
                    <FingerprintIcon className="w-4 h-4 text-primary-400" />
                    <span className="text-sm font-medium text-white">Passkey Authentication</span>
                </div>
                <div className="space-y-1.5 text-xs text-slate-400">
                    <div className="flex items-center justify-between">
                        <span>Platform Authenticator</span>
                        <span className={passkeySupport?.platformAuthenticator ? 'text-green-400' : 'text-slate-500'}>
                            {passkeySupport?.platformAuthenticator ? 'Available' : 'Not Available'}
                        </span>
                    </div>
                </div>
            </div>

            {/* Refresh Button */}
            <Button
                variant="ghost"
                size="sm"
                fullWidth
                onClick={refreshSession}
                leftIcon={<KeyIcon className="w-4 h-4" />}
            >
                Refresh Session
            </Button>
        </Card>
    );
}

export default SessionInfoCard;
