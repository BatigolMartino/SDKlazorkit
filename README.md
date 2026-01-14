# LazorKit SDK Demo

[![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?logo=typescript)](https://typescriptlang.org/)
[![Solana](https://img.shields.io/badge/Solana-Devnet-9945FF?logo=solana)](https://solana.com/)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

Premium LazorKit SDK integration sample demonstrating **passkey-based authentication**, **smart wallets**, and **gasless transactions** on Solana.

![LazorKit Demo Preview](./docs/assets/preview.png)

---

## ✨ Features

- **🔐 Passkey Authentication** - Secure, passwordless login using Face ID, Touch ID, or Windows Hello
- **💳 Smart Wallet** - Seedless wallet creation with WebAuthn-backed security
- **⚡ Gasless Transactions** - Send tokens without paying gas fees (Paymaster sponsored)
- **🌐 Session Persistence** - Stay connected across browser sessions
- **🎨 Premium UI** - Beautiful glassmorphism design with smooth animations

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- A WebAuthn-compatible browser (Chrome, Safari, Firefox, Edge)

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/lazorkit-demo.git
cd lazorkit-demo

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Variables

Create a `.env.local` file with the following:

```env
NEXT_PUBLIC_RPC_URL=https://api.devnet.solana.com
NEXT_PUBLIC_PORTAL_URL=https://portal.lazor.sh
NEXT_PUBLIC_PAYMASTER_URL=https://lazorkit-paymaster.onrender.com
NEXT_PUBLIC_CLUSTER=devnet
NEXT_PUBLIC_USDC_MINT=Gh9ZwEmdLJ8DscKNTkTqPbNwLNNBjuSzaG9Vp2KGtKJr
```

---

## 📁 Project Structure

```plaintext
src/
├── app/                    # Next.js App Router pages
│   ├── layout.tsx          # Root layout with providers
│   ├── page.tsx            # Landing page
│   └── dashboard/
│       └── page.tsx        # Protected dashboard
├── components/
│   ├── ui/                 # Reusable UI primitives
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Input.tsx
│   │   └── Spinner.tsx
│   ├── wallet/             # Wallet-related components
│   │   ├── WalletConnect.tsx
│   │   └── WalletDashboard.tsx
│   └── transfer/           # Transaction components
│       └── GaslessTransfer.tsx
├── hooks/
│   └── useLazorKit.ts      # Main wallet hook
├── lib/
│   └── solana.ts           # Solana utilities
├── providers/
│   └── LazorKitProvider.tsx # Context providers
├── store/
│   └── walletStore.ts      # Zustand state store
└── types/
    └── wallet.ts           # TypeScript definitions
```

---

## 🔧 Architecture

```mermaid
flowchart TB
    subgraph App["Next.js Application"]
        LP[Landing Page] --> WC[WalletConnect]
        WC --> LH[useLazorKit Hook]
        LH --> ZS[Zustand Store]
        
        DB[Dashboard] --> WD[WalletDashboard]
        DB --> GT[GaslessTransfer]
        WD --> LH
        GT --> LH
    end
    
    subgraph Providers["Provider Layer"]
        LKP[LazorKitProvider]
        QCP[QueryClientProvider]
    end
    
    subgraph External["External Services"]
        LK[LazorKit Portal]
        PM[Paymaster]
        SOL[Solana RPC]
    end
    
    LH --> LKP
    LKP --> LK
    LKP --> PM
    LH --> SOL
```

---

## 📚 Documentation

| Guide                                                         | Description                          |
| ------------------------------------------------------------- | ------------------------------------ |
| [How to Passkey Login](./docs/how-to-passkey-login.md)        | Step-by-step passkey authentication  |
| [How to Gasless Transfer](./docs/how-to-gasless-transfer.md)  | Sending tokens without gas           |
| [How to Persist Session](./docs/how-to-persist-session.md)    | Managing wallet sessions             |

---

## 🧪 Testing

```bash
# Run unit tests
npm run test

# Run tests with coverage
npm run test:coverage

# Type check
npm run type-check

# Lint
npm run lint
```

---

## 🛠️ Tech Stack

| Category       | Technology                    |
| -------------- | ----------------------------- |
| Framework      | Next.js 15 (App Router)       |
| Language       | TypeScript (Strict Mode)      |
| Styling        | Tailwind CSS                  |
| State          | Zustand                       |
| Data Fetching  | TanStack React Query          |
| Animations     | Framer Motion                 |
| Notifications  | react-hot-toast               |
| Testing        | Jest + React Testing Library  |

---

## 🌐 Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Environment Variables on Vercel

Add these in your Vercel project settings:

- `NEXT_PUBLIC_RPC_URL`
- `NEXT_PUBLIC_PORTAL_URL`
- `NEXT_PUBLIC_PAYMASTER_URL`
- `NEXT_PUBLIC_CLUSTER`
- `NEXT_PUBLIC_USDC_MINT`

---

## 🔒 Security

- **Passkeys** use the WebAuthn standard (FIDO2) for phishing-resistant authentication
- **Private keys** never leave the device's secure enclave
- **Session tokens** are stored securely in localStorage with expiration
- All network requests use **HTTPS** with proper error handling

---

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.

---

## 🙏 Acknowledgments

- [LazorKit](https://lazor.sh) - Passkey wallet infrastructure
- [Solana](https://solana.com) - Blockchain platform
- [WebAuthn](https://webauthn.io) - Web authentication standard

---

Built with ❤️ for the Solana ecosystem
