'use client';

/**
 * Input Component
 * Styled input field with validation states and icons
 */

import { type InputHTMLAttributes, forwardRef } from 'react';

// ============================================================================
// Types
// ============================================================================

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    /** Input label */
    label?: string;
    /** Helper text below input */
    helperText?: string;
    /** Error message */
    error?: string;
    /** Left icon/adornment */
    leftAdornment?: React.ReactNode;
    /** Right icon/adornment */
    rightAdornment?: React.ReactNode;
    /** Full width input */
    fullWidth?: boolean;
}

// ============================================================================
// Component
// ============================================================================

/**
 * Styled input component with validation
 * 
 * @example
 * ```tsx
 * <Input
 *   label="Recipient Address"
 *   placeholder="Enter Solana address"
 *   value={address}
 *   onChange={(e) => setAddress(e.target.value)}
 *   error={addressError}
 * />
 * ```
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(
    (
        {
            label,
            helperText,
            error,
            leftAdornment,
            rightAdornment,
            fullWidth = true,
            className = '',
            id,
            ...props
        },
        ref
    ) => {
        const inputId = id || `input-${Math.random().toString(36).slice(2, 9)}`;
        const hasError = !!error;

        return (
            <div className={`${fullWidth ? 'w-full' : ''}`}>
                {/* Label */}
                {label && (
                    <label
                        htmlFor={inputId}
                        className="block text-sm font-medium text-slate-300 mb-2"
                    >
                        {label}
                    </label>
                )}

                {/* Input Container */}
                <div className="relative">
                    {/* Left Adornment */}
                    {leftAdornment && (
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                            {leftAdornment}
                        </div>
                    )}

                    {/* Input Field */}
                    <input
                        ref={ref}
                        id={inputId}
                        className={`
              w-full rounded-xl
              bg-white/5 border
              px-4 py-3
              text-white placeholder-slate-500
              backdrop-blur-sm
              transition-all duration-200
              outline-none
              ${leftAdornment ? 'pl-10' : ''}
              ${rightAdornment ? 'pr-10' : ''}
              ${hasError
                                ? 'border-red-500/50 focus:border-red-500 focus:ring-2 focus:ring-red-500/20'
                                : 'border-white/10 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20'
                            }
              disabled:opacity-50 disabled:cursor-not-allowed
              ${className}
            `}
                        {...props}
                    />

                    {/* Right Adornment */}
                    {rightAdornment && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                            {rightAdornment}
                        </div>
                    )}
                </div>

                {/* Helper/Error Text */}
                {(helperText || error) && (
                    <p
                        className={`mt-2 text-sm ${hasError ? 'text-red-400' : 'text-slate-500'
                            }`}
                    >
                        {error || helperText}
                    </p>
                )}
            </div>
        );
    }
);

Input.displayName = 'Input';

export default Input;
