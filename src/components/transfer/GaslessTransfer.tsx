'use client';

/**
 * GaslessTransfer Component
 * Demo component for gasless token transfers using LazorKit Paymaster
 */

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLazorKit } from '@/hooks';
import { isValidAddress } from '@/lib/solana';
import { Button, Card, Input } from '@/components/ui';
import type { TransferRequest } from '@/types';

// ============================================================================
// Icons
// ============================================================================

function SendIcon({ className = '' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
        </svg>
    );
}

function CheckCircleIcon({ className = '' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
    );
}

function GasIcon({ className = '' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12.75 3.03v.568c0 .334.148.65.405.864l1.068.89c.442.369.535 1.01.216 1.49l-.51.766a2.25 2.25 0 01-1.161.886l-.143.048a1.107 1.107 0 00-.57 1.664c.369.555.169 1.307-.427 1.605L9 13.125l.423 1.059a.956.956 0 01-1.652.928l-.679-.906a1.125 1.125 0 00-1.906.172L4.5 15.75l-.612.153M12.75 3.031a9 9 0 00-8.862 12.872M12.75 3.031a9 9 0 016.69 14.036m0 0l-.177-.529A2.25 2.25 0 0017.128 15H16.5l-.324-.324a1.453 1.453 0 00-2.328.377l-.036.073a1.586 1.586 0 01-.982.816l-.99.282c-.55.157-.894.702-.8 1.267l.073.438c.08.474.49.821.97.821.846 0 1.598.542 1.865 1.345l.215.643m5.276-3.67a9.012 9.012 0 01-5.276 3.67m0 0a9 9 0 01-10.275-4.835M15.75 9c0 .896-.393 1.7-1.016 2.25" />
        </svg>
    );
}

// ============================================================================
// Types
// ============================================================================

type TokenType = 'SOL' | 'USDC';

interface FormState {
    recipient: string;
    amount: string;
    token: TokenType;
}

interface FormErrors {
    recipient?: string;
    amount?: string;
}

// ============================================================================
// Component
// ============================================================================

interface GaslessTransferProps {
    className?: string;
}

/**
 * Gasless transfer demo component
 * 
 * @example
 * ```tsx
 * <GaslessTransfer />
 * ```
 */
export function GaslessTransfer({ className = '' }: GaslessTransferProps) {
    const { balance, isConnected, sendTransfer, isTransferring } = useLazorKit();

    const [form, setForm] = useState<FormState>({
        recipient: '',
        amount: '',
        token: 'SOL',
    });
    const [errors, setErrors] = useState<FormErrors>({});
    const [txSuccess, setTxSuccess] = useState<string | null>(null);

    // Validate form
    const validate = useCallback((): boolean => {
        const newErrors: FormErrors = {};

        if (!form.recipient.trim()) {
            newErrors.recipient = 'Recipient address is required';
        } else if (!isValidAddress(form.recipient)) {
            newErrors.recipient = 'Invalid Solana address';
        }

        const amount = parseFloat(form.amount);
        if (!form.amount || isNaN(amount)) {
            newErrors.amount = 'Amount is required';
        } else if (amount <= 0) {
            newErrors.amount = 'Amount must be greater than 0';
        } else if (form.token === 'SOL' && amount > balance) {
            newErrors.amount = 'Insufficient balance';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }, [form, balance]);

    // Handle form submission
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validate()) return;

        try {
            const request: TransferRequest = {
                recipient: form.recipient,
                amount: parseFloat(form.amount),
                token: form.token,
                gasless: true,
            };

            const result = await sendTransfer(request);
            setTxSuccess(result.signature);

            // Reset form
            setForm({ recipient: '', amount: '', token: 'SOL' });
        } catch {
            // Error is handled by the hook
        }
    };

    // Update form field
    const updateField = (field: keyof FormState, value: string) => {
        setForm((prev) => ({ ...prev, [field]: value }));
        setErrors((prev) => ({ ...prev, [field]: undefined }));
        setTxSuccess(null);
    };

    if (!isConnected) {
        return null;
    }

    return (
        <Card variant="elevated" className={`max-w-md ${className}`}>
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-solana-green/20 to-solana-purple/20 flex items-center justify-center">
                    <SendIcon className="w-5 h-5 text-solana-green" />
                </div>
                <div>
                    <h2 className="text-lg font-semibold text-white">Gasless Transfer</h2>
                    <p className="text-sm text-slate-400">Send tokens without gas fees</p>
                </div>
            </div>

            {/* Gasless Badge */}
            <div className="mb-6 flex items-center gap-2 p-2 rounded-lg bg-solana-green/10 border border-solana-green/20">
                <GasIcon className="w-4 h-4 text-solana-green" />
                <span className="text-xs text-solana-green">
                    Gas fees sponsored by LazorKit Paymaster
                </span>
            </div>

            {/* Success Message */}
            <AnimatePresence>
                {txSuccess && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="mb-6 p-4 rounded-xl bg-green-500/10 border border-green-500/20"
                    >
                        <div className="flex items-center gap-2 text-green-400 mb-2">
                            <CheckCircleIcon className="w-5 h-5" />
                            <span className="font-medium">Transaction Successful!</span>
                        </div>
                        <p className="text-sm text-slate-400">
                            Signature: <code className="text-green-400">{txSuccess.slice(0, 16)}...</code>
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Transfer Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Token Selector */}
                <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                        Token
                    </label>
                    <div className="flex gap-2">
                        <TokenButton
                            token="SOL"
                            selected={form.token === 'SOL'}
                            onClick={() => updateField('token', 'SOL')}
                        />
                        <TokenButton
                            token="USDC"
                            selected={form.token === 'USDC'}
                            onClick={() => updateField('token', 'USDC')}
                        />
                    </div>
                </div>

                {/* Recipient Input */}
                <Input
                    label="Recipient Address"
                    placeholder="Enter Solana wallet address"
                    value={form.recipient}
                    onChange={(e) => updateField('recipient', e.target.value)}
                    error={errors.recipient}
                />

                {/* Amount Input */}
                <Input
                    label="Amount"
                    placeholder="0.00"
                    type="number"
                    step="0.0001"
                    min="0"
                    value={form.amount}
                    onChange={(e) => updateField('amount', e.target.value)}
                    error={errors.amount}
                    rightAdornment={
                        <span className="text-sm font-medium text-slate-400">{form.token}</span>
                    }
                    helperText={`Available: ${balance.toFixed(4)} SOL`}
                />

                {/* Submit Button */}
                <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    fullWidth
                    isLoading={isTransferring}
                    leftIcon={!isTransferring && <SendIcon className="w-5 h-5" />}
                >
                    {isTransferring ? 'Sending...' : 'Send Transfer'}
                </Button>
            </form>

            {/* Info Footer */}
            <p className="mt-4 text-xs text-slate-500 text-center">
                Transactions are processed on Solana Devnet. No real tokens required.
            </p>
        </Card>
    );
}

// ============================================================================
// Token Button Sub-component
// ============================================================================

interface TokenButtonProps {
    token: TokenType;
    selected: boolean;
    onClick: () => void;
}

function TokenButton({ token, selected, onClick }: TokenButtonProps) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`
        flex-1 py-2.5 px-4 rounded-xl font-medium text-sm
        transition-all duration-200
        ${selected
                    ? 'bg-gradient-to-r from-primary-500/20 to-primary-600/20 border border-primary-500/40 text-primary-400'
                    : 'bg-white/5 border border-white/10 text-slate-400 hover:bg-white/10 hover:border-white/20'
                }
      `}
        >
            {token}
        </button>
    );
}

export default GaslessTransfer;
