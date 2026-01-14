# How to Persist Session

This guide explains how wallet sessions work and how to maintain connection across browser sessions.

## Overview

LazorKit uses a session system to keep users connected without requiring re-authentication on every page load. Sessions are stored securely in localStorage with expiration times.

## Session Architecture

```mermaid
flowchart TB
    subgraph Browser["Browser Storage"]
        LS[localStorage]
    end

    subgraph App["Application"]
        ZS[Zustand Store]
        Hook[useLazorKit]
    end

    subgraph Session["Session Data"]
        AD[Wallet Address]
        SE[Session Expiry]
        CI[Credential ID]
    end

    Hook --> ZS
    ZS --> LS
    LS --> Session
    
    Session --> |On Load| ZS
    ZS --> |Validate| Hook
```

## How Sessions Work

### 1. Initial Connection

When a user connects for the first time:

```tsx
const { connect } = useLazorKit();

// This creates a new session
await connect();

// Session is automatically stored:
// - Address
// - Creation time
// - Last activity
// - Expiration (24 hours default)
```

### 2. Automatic Restoration

On page reload, the session is automatically restored:

```tsx
// In your component
const { isConnected, address, session } = useLazorKit();

// These values are hydrated from localStorage
console.log(isConnected); // true (if session valid)
console.log(address);     // "ABC123..."
```

### 3. Session Validation

The hook automatically validates sessions:

```tsx
const { isSessionValid } = useLazorKit();

if (isSessionValid()) {
  // Session is active
} else {
  // Session expired, user needs to reconnect
}
```

## Session Properties

| Property | Description |
|----------|-------------|
| `createdAt` | Timestamp when session was created |
| `lastActiveAt` | Last user activity timestamp |
| `expiresAt` | Session expiration timestamp |
| `credentialId` | WebAuthn credential identifier |

## Implementation

### Check Session on Mount

```tsx
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLazorKit } from '@/hooks';

export function ProtectedPage() {
  const router = useRouter();
  const { isConnected, isSessionValid } = useLazorKit();

  useEffect(() => {
    // Redirect if no valid session
    if (!isConnected || !isSessionValid()) {
      router.push('/');
    }
  }, [isConnected, isSessionValid, router]);

  // ... rest of component
}
```

### Refresh Session Activity

```tsx
const { refreshSession } = useLazorKit();

// Call on user activity to extend session
useEffect(() => {
  const handleActivity = () => refreshSession();
  
  window.addEventListener('click', handleActivity);
  window.addEventListener('keydown', handleActivity);
  
  return () => {
    window.removeEventListener('click', handleActivity);
    window.removeEventListener('keydown', handleActivity);
  };
}, [refreshSession]);
```

### Manual Session Clear

```tsx
const { disconnect } = useLazorKit();

// This clears the session and localStorage
disconnect();
```

## Storage Structure

The session is stored in localStorage under the key `lazorkit-wallet-storage`:

```json
{
  "state": {
    "address": "ABC123...",
    "session": {
      "createdAt": 1704067200000,
      "lastActiveAt": 1704070800000,
      "expiresAt": 1704153600000,
      "credentialId": "credential-id-here"
    }
  },
  "version": 0
}
```

## Security Considerations

1. **Expiration** - Sessions expire after 24 hours of inactivity
2. **Activity Tracking** - Last activity is updated on user interaction
3. **Secure Storage** - Only non-sensitive data is stored
4. **HTTPS Only** - Always use HTTPS in production

## Customizing Session Duration

You can modify the session duration in the store:

```tsx
// src/store/walletStore.ts
const SESSION_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours

// Change to 7 days:
const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;
```

## Next Steps

- [How to Passkey Login](./how-to-passkey-login.md)
- [How to Gasless Transfer](./how-to-gasless-transfer.md)
