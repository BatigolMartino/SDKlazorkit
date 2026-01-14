'use client';

/**
 * Button Component
 * Reusable button with multiple variants and states
 */

import { type ButtonHTMLAttributes, forwardRef } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';

// ============================================================================
// Types
// ============================================================================

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
    /** Button variant style */
    variant?: ButtonVariant;
    /** Button size */
    size?: ButtonSize;
    /** Loading state */
    isLoading?: boolean;
    /** Left icon element */
    leftIcon?: React.ReactNode;
    /** Right icon element */
    rightIcon?: React.ReactNode;
    /** Button content */
    children: React.ReactNode;
    /** Full width button */
    fullWidth?: boolean;
}

// ============================================================================
// Style Mappings
// ============================================================================

const variantStyles: Record<ButtonVariant, string> = {
    primary: `
    bg-gradient-to-r from-primary-500 to-primary-600 
    text-white font-medium
    shadow-lg shadow-primary-500/25
    hover:shadow-xl hover:shadow-primary-500/30
    hover:from-primary-400 hover:to-primary-500
  `,
    secondary: `
    bg-white/5 border border-white/10
    text-white font-medium
    backdrop-blur-sm
    hover:bg-white/10 hover:border-white/20
  `,
    ghost: `
    bg-transparent
    text-slate-300
    hover:bg-white/5 hover:text-white
  `,
    danger: `
    bg-gradient-to-r from-red-500 to-red-600
    text-white font-medium
    shadow-lg shadow-red-500/25
    hover:shadow-xl hover:shadow-red-500/30
    hover:from-red-400 hover:to-red-500
  `,
};

const sizeStyles: Record<ButtonSize, string> = {
    sm: 'px-3 py-1.5 text-sm rounded-lg',
    md: 'px-5 py-2.5 text-base rounded-xl',
    lg: 'px-7 py-3.5 text-lg rounded-xl',
};

// ============================================================================
// Component
// ============================================================================

/**
 * Animated button component with variants
 * 
 * @example
 * ```tsx
 * <Button variant="primary" onClick={handleClick}>
 *   Connect Wallet
 * </Button>
 * 
 * <Button variant="secondary" isLoading={isSubmitting}>
 *   Submit
 * </Button>
 * ```
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
    (
        {
            variant = 'primary',
            size = 'md',
            isLoading = false,
            leftIcon,
            rightIcon,
            children,
            fullWidth = false,
            className = '',
            disabled,
            ...props
        },
        ref
    ) => {
        const isDisabled = disabled || isLoading;

        const motionProps: HTMLMotionProps<'button'> = {
            whileHover: isDisabled ? {} : { scale: 1.02 },
            whileTap: isDisabled ? {} : { scale: 0.98 },
            transition: { duration: 0.15 },
        };

        return (
            <motion.button
                ref={ref}
                {...motionProps}
                disabled={isDisabled}
                className={`
          inline-flex items-center justify-center gap-2
          transition-all duration-200
          outline-none focus:ring-2 focus:ring-primary-500/50 focus:ring-offset-2 focus:ring-offset-slate-900
          disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
          ${variantStyles[variant]}
          ${sizeStyles[size]}
          ${fullWidth ? 'w-full' : ''}
          ${className}
        `}
                {...(props as HTMLMotionProps<'button'>)}
            >
                {isLoading ? (
                    <LoadingSpinner size={size} />
                ) : (
                    <>
                        {leftIcon && <span className="flex-shrink-0">{leftIcon}</span>}
                        <span>{children}</span>
                        {rightIcon && <span className="flex-shrink-0">{rightIcon}</span>}
                    </>
                )}
            </motion.button>
        );
    }
);

Button.displayName = 'Button';

// ============================================================================
// Loading Spinner
// ============================================================================

interface LoadingSpinnerProps {
    size: ButtonSize;
}

function LoadingSpinner({ size }: LoadingSpinnerProps) {
    const sizeMap: Record<ButtonSize, string> = {
        sm: 'w-4 h-4',
        md: 'w-5 h-5',
        lg: 'w-6 h-6',
    };

    return (
        <svg
            className={`animate-spin ${sizeMap[size]}`}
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
    );
}

export default Button;
