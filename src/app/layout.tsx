import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { LazorKitProvider } from '@/providers';
import './globals.css';

// ============================================================================
// Fonts
// ============================================================================

const inter = Inter({
    subsets: ['latin'],
    variable: '--font-inter',
    display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
    subsets: ['latin'],
    variable: '--font-jetbrains-mono',
    display: 'swap',
});

// ============================================================================
// Metadata
// ============================================================================

export const metadata: Metadata = {
    title: 'LazorKit Demo | Passkey Wallet for Solana',
    description:
        'Premium LazorKit SDK integration demo showcasing passkey-based authentication, smart wallets, and gasless transactions on Solana.',
    keywords: [
        'LazorKit',
        'Solana',
        'Passkey',
        'WebAuthn',
        'Smart Wallet',
        'Gasless',
        'Crypto',
        'Web3',
    ],
    authors: [{ name: 'LazorKit Demo' }],
    openGraph: {
        title: 'LazorKit Demo | Passkey Wallet for Solana',
        description:
            'Secure, passwordless wallet authentication using biometrics. No seed phrases required.',
        type: 'website',
    },
    twitter: {
        card: 'summary_large_image',
        title: 'LazorKit Demo | Passkey Wallet for Solana',
        description:
            'Secure, passwordless wallet authentication using biometrics. No seed phrases required.',
    },
    robots: {
        index: true,
        follow: true,
    },
};

// ============================================================================
// Root Layout
// ============================================================================

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" className="dark">
            <body
                className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased`}
            >
                <LazorKitProvider>{children}</LazorKitProvider>
            </body>
        </html>
    );
}
