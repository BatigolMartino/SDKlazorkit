'use client';

/**
 * Card Component
 * Glassmorphism card container with optional hover effects
 */

import { type HTMLAttributes, forwardRef } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';

// ============================================================================
// Types
// ============================================================================

type CardVariant = 'default' | 'elevated' | 'interactive';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
    /** Card style variant */
    variant?: CardVariant;
    /** Enable hover glow effect */
    glow?: boolean;
    /** Glow color (primary, accent, solana) */
    glowColor?: 'primary' | 'accent' | 'solana';
    /** Enable float animation */
    float?: boolean;
    /** Remove padding */
    noPadding?: boolean;
}

// ============================================================================
// Style Mappings
// ============================================================================

const variantStyles: Record<CardVariant, string> = {
    default: `
    bg-white/5 border border-white/10
    backdrop-blur-xl
  `,
    elevated: `
    bg-gradient-to-br from-white/10 to-white/5
    border border-white/20
    backdrop-blur-xl
    shadow-xl shadow-black/20
  `,
    interactive: `
    bg-white/5 border border-white/10
    backdrop-blur-xl
    hover:bg-white/10 hover:border-white/20
    cursor-pointer
    transition-all duration-300
  `,
};

const glowStyles: Record<string, string> = {
    primary: 'hover:shadow-glow-primary',
    accent: 'hover:shadow-glow-accent',
    solana: 'hover:shadow-glow-solana',
};

// ============================================================================
// Component
// ============================================================================

/**
 * Glassmorphism card component
 * 
 * @example
 * ```tsx
 * <Card variant="elevated" glow glowColor="primary">
 *   <h2>Card Title</h2>
 *   <p>Card content goes here...</p>
 * </Card>
 * ```
 */
export const Card = forwardRef<HTMLDivElement, CardProps>(
    (
        {
            variant = 'default',
            glow = false,
            glowColor = 'primary',
            float = false,
            noPadding = false,
            className = '',
            children,
            ...props
        },
        ref
    ) => {
        const motionProps: HTMLMotionProps<'div'> = float
            ? {
                animate: {
                    y: [0, -10, 0],
                },
                transition: {
                    duration: 4,
                    repeat: Infinity,
                    ease: 'easeInOut',
                },
            }
            : {};

        return (
            <motion.div
                ref={ref}
                {...motionProps}
                className={`
          relative overflow-hidden rounded-2xl
          ${variantStyles[variant]}
          ${glow ? glowStyles[glowColor] : ''}
          ${noPadding ? '' : 'p-6'}
          ${className}
        `}
                {...(props as HTMLMotionProps<'div'>)}
            >
                {/* Gradient overlay for glass effect */}
                <div className="pointer-events-none absolute inset-0 rounded-2xl card-glass-overlay" />

                {/* Content */}
                <div className="relative z-10">{children}</div>
            </motion.div>
        );
    }
);

Card.displayName = 'Card';

// ============================================================================
// Card Header
// ============================================================================

interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {
    title: string;
    subtitle?: string;
    action?: React.ReactNode;
}

export function CardHeader({ title, subtitle, action, className = '', ...props }: CardHeaderProps) {
    return (
        <div className={`flex items-start justify-between mb-4 ${className}`} {...props}>
            <div>
                <h3 className="text-lg font-semibold text-white">{title}</h3>
                {subtitle && <p className="text-sm text-slate-400 mt-0.5">{subtitle}</p>}
            </div>
            {action && <div>{action}</div>}
        </div>
    );
}

// ============================================================================
// Card Content
// ============================================================================

type CardContentProps = HTMLAttributes<HTMLDivElement>;

export function CardContent({ className = '', children, ...props }: CardContentProps) {
    return (
        <div className={`${className}`} {...props}>
            {children}
        </div>
    );
}

export default Card;
