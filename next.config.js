/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,

    // Enable experimental features for better performance
    experimental: {
        optimizePackageImports: ['framer-motion', '@tanstack/react-query'],
    },

    // Webpack configuration for Solana packages
    webpack: (config) => {
        config.resolve.fallback = {
            ...config.resolve.fallback,
            fs: false,
            net: false,
            tls: false,
            crypto: false,
        };
        return config;
    },
};

module.exports = nextConfig;
