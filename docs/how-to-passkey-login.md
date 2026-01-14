# How to Passkey Login

This guide explains how to implement passkey-based authentication using the LazorKit SDK in your Solana dApp.

## Overview

Passkeys use the **WebAuthn** standard to provide secure, phishing-resistant authentication. Instead of passwords or seed phrases, users authenticate with biometrics (Face ID, Touch ID, Windows Hello).

## Authentication Flow

```mermaid
sequenceDiagram
    participant User
    participant App
    participant LazorKit
    participant Device
    participant Solana

    User->>App: Click "Connect Wallet"
    App->>LazorKit: connect()
    LazorKit->>Device: Request passkey auth
    Device->>User: Prompt biometric
    User->>Device: Authenticate
    Device->>LazorKit: Return credential
    LazorKit->>Solana: Retrieve/create wallet
    Solana->>LazorKit: Return wallet address
    LazorKit->>App: Connected (address, session)
    App->>User: Show dashboard
```

## Implementation

### 1. Set Up the Provider

Wrap your app with `LazorKitProvider`:

```tsx
// src/app/layout.tsx
import { LazorKitProvider } from '@/providers';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <LazorKitProvider>
          {children}
        </LazorKitProvider>
      </body>
    </html>
  );
}
```

### 2. Use the Hook

Access wallet functions via `useLazorKit`:

```tsx
// src/components/WalletButton.tsx
'use client';

import { useLazorKit } from '@/hooks';

export function WalletButton() {
  const { 
    connect, 
    disconnect, 
    isConnected, 
    isAuthenticating,
    address 
  } = useLazorKit();

  if (isConnected) {
    return (
      <div>
        <p>Connected: {address}</p>
        <button onClick={disconnect}>Disconnect</button>
      </div>
    );
  }

  return (
    <button onClick={connect} disabled={isAuthenticating}>
      {isAuthenticating ? 'Authenticating...' : 'Connect with Passkey'}
    </button>
  );
}
```

### 3. Check Passkey Support

Before showing the connect button, verify passkey support:

```tsx
const { passkeySupport } = useLazorKit();

if (!passkeySupport?.available) {
  return <p>Passkeys not supported on this device</p>;
}
```

## Error Handling

The hook provides structured error information:

```tsx
const { error } = useLazorKit();

if (error) {
  switch (error.code) {
    case 'AUTH_FAILED':
      // Handle authentication failure
      break;
    case 'USER_CANCELLED':
      // User cancelled the flow
      break;
    case 'PASSKEY_UNSUPPORTED':
      // Device doesn't support passkeys
      break;
    case 'NETWORK_ERROR':
      // Network connectivity issue
      break;
  }
}
```

## Security Considerations

1. **Private Key Security** - The private key never leaves the device's secure enclave
2. **Phishing Resistance** - Passkeys are bound to the origin (domain)
3. **No Seed Phrases** - Users don't need to backup or remember anything
4. **Device Binding** - Authentication requires physical access to the device

## Browser Support

| Browser | Support |
|---------|---------|
| Chrome 109+ | ✅ Full |
| Safari 16.4+ | ✅ Full |
| Firefox 122+ | ✅ Full |
| Edge 109+ | ✅ Full |

## Next Steps

- [How to Gasless Transfer](./how-to-gasless-transfer.md)
- [How to Persist Session](./how-to-persist-session.md)
