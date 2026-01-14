'use client';

/**
 * QR Code Component
 * Display wallet address as QR code for easy sharing
 */

import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useLazorKit } from '@/hooks';
import { Card, Button } from '@/components/ui';
import toast from 'react-hot-toast';

// ============================================================================
// Icons
// ============================================================================

function QrCodeIcon({ className = '' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 013.75 9.375v-4.5zM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 01-1.125-1.125v-4.5zM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0113.5 9.375v-4.5z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 6.75h.75v.75h-.75v-.75zM6.75 16.5h.75v.75h-.75v-.75zM16.5 6.75h.75v.75h-.75v-.75zM13.5 13.5h.75v.75h-.75v-.75zM13.5 19.5h.75v.75h-.75v-.75zM19.5 13.5h.75v.75h-.75v-.75zM19.5 19.5h.75v.75h-.75v-.75zM16.5 16.5h.75v.75h-.75v-.75z" />
        </svg>
    );
}

function CopyIcon({ className = '' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" />
        </svg>
    );
}

function ShareIcon({ className = '' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 2.186 2.25 2.25 0 00-3.935-2.186zm0-12.814a2.25 2.25 0 103.933-2.185 2.25 2.25 0 00-3.933 2.185z" />
        </svg>
    );
}

// ============================================================================
// QR Code Generator (Simple implementation)
// ============================================================================

function generateQRMatrix(data: string, size: number = 25): boolean[][] {
    // Simple QR-like pattern generator for demo
    // In production, use a proper QR library like 'qrcode'
    const matrix: boolean[][] = [];
    const hash = simpleHash(data);

    for (let y = 0; y < size; y++) {
        matrix[y] = [];
        for (let x = 0; x < size; x++) {
            // Position detection patterns (corners)
            if (isPositionPattern(x, y, size)) {
                matrix[y][x] = isPositionPatternFilled(x, y, size);
            } else {
                // Data area - use hash to generate pattern
                const idx = y * size + x;
                matrix[y][x] = ((hash >> (idx % 32)) & 1) === 1 || Math.random() > 0.5;
            }
        }
    }
    return matrix;
}

function simpleHash(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return Math.abs(hash);
}

function isPositionPattern(x: number, y: number, size: number): boolean {
    // Top-left, top-right, bottom-left corners
    return (
        (x < 7 && y < 7) ||
        (x >= size - 7 && y < 7) ||
        (x < 7 && y >= size - 7)
    );
}

function isPositionPatternFilled(x: number, y: number, size: number): boolean {
    let localX = x;
    let localY = y;

    if (x >= size - 7) localX = x - (size - 7);
    if (y >= size - 7) localY = y - (size - 7);

    // Classic QR position pattern
    if (localX === 0 || localX === 6 || localY === 0 || localY === 6) return true;
    if (localX >= 2 && localX <= 4 && localY >= 2 && localY <= 4) return true;
    if (localX === 1 || localX === 5 || localY === 1 || localY === 5) return false;
    return false;
}

// ============================================================================
// Component
// ============================================================================

interface QRCodeCardProps {
    className?: string;
}

export function QRCodeCard({ className = '' }: QRCodeCardProps) {
    const { address, isConnected } = useLazorKit();
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        if (!address || !canvasRef.current) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const size = 25;
        const cellSize = canvas.width / size;
        const matrix = generateQRMatrix(address, size);

        // Clear canvas
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw QR code
        ctx.fillStyle = '#f8fafc';
        for (let y = 0; y < size; y++) {
            for (let x = 0; x < size; x++) {
                if (matrix[y][x]) {
                    ctx.fillRect(
                        x * cellSize + 1,
                        y * cellSize + 1,
                        cellSize - 2,
                        cellSize - 2
                    );
                }
            }
        }
    }, [address]);

    const handleCopy = async () => {
        if (!address) return;
        try {
            await navigator.clipboard.writeText(address);
            toast.success('Address copied!');
        } catch {
            toast.error('Failed to copy');
        }
    };

    const handleShare = async () => {
        if (!address) return;
        try {
            if (navigator.share) {
                await navigator.share({
                    title: 'My Solana Wallet',
                    text: `My wallet address: ${address}`,
                });
            } else {
                handleCopy();
            }
        } catch {
            // User cancelled sharing
        }
    };

    if (!isConnected || !address) return null;

    return (
        <Card variant="default" className={className}>
            <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
                    <QrCodeIcon className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                    <h3 className="text-lg font-semibold text-white">Receive</h3>
                    <p className="text-sm text-slate-400">Share your wallet address</p>
                </div>
            </div>

            {/* QR Code Display */}
            <motion.div
                className="flex justify-center mb-4"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2 }}
            >
                <div className="p-4 bg-slate-800 rounded-2xl border border-white/10">
                    <canvas
                        ref={canvasRef}
                        width={200}
                        height={200}
                        className="rounded-xl"
                    />
                </div>
            </motion.div>

            {/* Address */}
            <div className="p-3 rounded-xl bg-white/5 border border-white/10 mb-4">
                <code className="text-xs text-slate-400 break-all font-mono">
                    {address}
                </code>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-2">
                <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleCopy}
                    leftIcon={<CopyIcon className="w-4 h-4" />}
                >
                    Copy
                </Button>
                <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleShare}
                    leftIcon={<ShareIcon className="w-4 h-4" />}
                >
                    Share
                </Button>
            </div>
        </Card>
    );
}

export default QRCodeCard;
