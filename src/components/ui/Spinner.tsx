'use client';

/**
 * Spinner Component
 * Loading spinner with multiple sizes and variants
 */

import { motion } from 'framer-motion';

// ============================================================================
// Types
// ============================================================================

type SpinnerSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
type SpinnerVariant = 'default' | 'primary' | 'white';

interface SpinnerProps {
    /** Spinner size */
    size?: SpinnerSize;
    /** Spinner color variant */
    variant?: SpinnerVariant;
    /** Additional CSS classes */
    className?: string;
}

// ============================================================================
// Style Mappings
// ============================================================================

const sizeStyles: Record<SpinnerSize, string> = {
    xs: 'w-3 h-3',
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
    xl: 'w-12 h-12',
};

const variantStyles: Record<SpinnerVariant, string> = {
    default: 'text-slate-400',
    primary: 'text-primary-500',
    white: 'text-white',
};

// ============================================================================
// Component
// ============================================================================

/**
 * Animated loading spinner
 * 
 * @example
 * ```tsx
 * <Spinner size="lg" variant="primary" />
 * ```
 */
export function Spinner({ size = 'md', variant = 'default', className = '' }: SpinnerProps) {
    return (
        <motion.div
            className={`${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        >
            <svg
                className="w-full h-full"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
            >
                <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                />
                <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
            </svg>
        </motion.div>
    );
}

// ============================================================================
// Full Screen Loading
// ============================================================================

interface LoadingOverlayProps {
    /** Loading text */
    text?: string;
}

/**
 * Full screen loading overlay
 * 
 * @example
 * ```tsx
 * {isLoading && <LoadingOverlay text="Connecting wallet..." />}
 * ```
 */
export function LoadingOverlay({ text }: LoadingOverlayProps) {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm"
        >
            <div className="flex flex-col items-center gap-4">
                <Spinner size="xl" variant="primary" />
                {text && (
                    <p className="text-sm text-slate-300 animate-pulse">{text}</p>
                )}
            </div>
        </motion.div>
    );
}

export default Spinner;
