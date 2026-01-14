# How to Gasless Transfer

This guide explains how to send tokens without paying gas fees using the LazorKit Paymaster.

## Overview

The LazorKit Paymaster sponsors transaction fees, allowing users to send tokens without holding SOL for gas. This dramatically improves UX for new users.

## How It Works

```mermaid
sequenceDiagram
    participant User
    participant App
    participant LazorKit
    participant Paymaster
    participant Solana

    User->>App: Submit transfer
    App->>LazorKit: sendTransfer(request)
    LazorKit->>LazorKit: Build transaction
    LazorKit->>Paymaster: Request sponsorship
    Paymaster->>Paymaster: Sign as fee payer
    Paymaster->>LazorKit: Return sponsored tx
    LazorKit->>User: Request passkey signature
    User->>LazorKit: Sign with passkey
    LazorKit->>Solana: Submit transaction
    Solana->>LazorKit: Confirm (signature)
    LazorKit->>App: Success result
    App->>User: Show confirmation
```

## Implementation

### 1. Create Transfer Form

```tsx
'use client';

import { useState } from 'react';
import { useLazorKit } from '@/hooks';
import { isValidAddress } from '@/lib/solana';

export function TransferForm() {
  const { sendTransfer, isTransferring, balance } = useLazorKit();
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate inputs
    if (!isValidAddress(recipient)) {
      alert('Invalid recipient address');
      return;
    }

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      alert('Invalid amount');
      return;
    }

    try {
      const result = await sendTransfer({
        recipient,
        amount: parsedAmount,
        token: 'SOL',
        gasless: true, // Enable Paymaster sponsorship
      });

      console.log('Transaction confirmed:', result.signature);
    } catch (error) {
      console.error('Transfer failed:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label>Recipient Address</label>
        <input
          type="text"
          value={recipient}
          onChange={(e) => setRecipient(e.target.value)}
          placeholder="Enter Solana address"
        />
      </div>

      <div>
        <label>Amount (SOL)</label>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0.00"
          step="0.0001"
        />
        <small>Available: {balance.toFixed(4)} SOL</small>
      </div>

      <button type="submit" disabled={isTransferring}>
        {isTransferring ? 'Sending...' : 'Send'}
      </button>
    </form>
  );
}
```

### 2. Handle Transfer Results

```tsx
const { sendTransfer } = useLazorKit();

const result = await sendTransfer({
  recipient: 'ABC123...',
  amount: 0.1,
  token: 'SOL',
  gasless: true,
});

// Result structure
console.log({
  signature: result.signature,    // Transaction signature
  status: result.status,          // 'confirmed' | 'finalized' | 'failed'
  blockTime: result.blockTime,    // Unix timestamp
});
```

### 3. Token Options

The transfer supports multiple tokens:

```tsx
// SOL transfer
await sendTransfer({ token: 'SOL', amount: 1.0, ... });

// USDC transfer
await sendTransfer({ token: 'USDC', amount: 10.0, ... });
```

## Error Handling

```tsx
try {
  await sendTransfer(request);
} catch (error) {
  if (error.code === 'INSUFFICIENT_BALANCE') {
    // User doesn't have enough tokens
  } else if (error.code === 'TRANSACTION_FAILED') {
    // Transaction was rejected
  } else if (error.code === 'USER_CANCELLED') {
    // User cancelled the signature
  }
}
```

## Paymaster Limits

The Paymaster has the following limits:

| Limit | Value |
|-------|-------|
| Max transaction size | 1,232 bytes |
| Max per transaction | 100 SOL |
| Daily limit per wallet | 1000 SOL |

## Devnet Testing

On Devnet, you can request free SOL for testing:

```bash
solana airdrop 2 YOUR_ADDRESS --url devnet
```

## Next Steps

- [How to Passkey Login](./how-to-passkey-login.md)
- [How to Persist Session](./how-to-persist-session.md)
