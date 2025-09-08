# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js application for minting Pokemon NFTs on Movement Network. It includes wallet connectivity, network management, and interaction with a deployed Pokemon NFT smart contract.

### Deployed Contract Details
- Contract Address: `0x4ccc6ebb51469ab613df4d7dc35b5e155e9f9068d08070e04e66806465ac67f8`
- Module: `testnft::pokemon_nft_v2`
- Collection Name: "Pokemon Collection"
- Network: Movement Testnet

## Development Commands

```bash
# Development
npm run dev          # Start development server with Turbopack (port 3000)
npm run build        # Build for production
npm run start        # Start production server

# Code Quality
npm run lint         # Run ESLint
npm run lint:fix     # Fix ESLint issues
npm run format       # Format code with Prettier
npm run format:check # Check code formatting
```

## Architecture

### Frontend Stack
- **Framework**: Next.js 15.5 with App Router and Turbopack
- **UI Components**: shadcn/ui with Radix UI primitives
- **Styling**: Tailwind CSS v4
- **Wallet Integration**: @aptos-labs/wallet-adapter-react (AIP-62 compatible)
- **Blockchain SDK**: @aptos-labs/ts-sdk for Movement Network interaction
- **Type Safety**: TypeScript with strict mode

### Key Components

- **`components/wallet-provider.tsx`**: Configures Aptos wallet adapter for Movement Network (mainnet/testnet)
- **`components/wallet-selection-modal.tsx`**: Custom modal for wallet selection
- **`components/switch-network.tsx`**: Network switching between Movement mainnet/testnet
- **`components/sign-message.tsx`**: Message signing functionality
- **`components/send-transaction.tsx`**: MOVE token transfer implementation
- **`components/wallet-demo-content.tsx`**: Main interface for wallet interactions

### Network Configuration

- **Movement Mainnet**: 
  - Chain ID: 126
  - RPC: `https://full.mainnet.movementinfra.xyz/v1`
  
- **Movement Testnet**: 
  - Chain ID: 250
  - RPC: `https://full.testnet.movementinfra.xyz/v1`

### Smart Contract Interface

The Pokemon NFT contract (`testnft::pokemon_nft_v2`) provides:
- `init_module`: Initializes the collection (called on deployment)
- `mint_pokemon(owner: address, pokemon_name: String, token_uri: String)`: Public entry function to mint NFTs
- Collection supports up to 1000 NFTs with full token properties

## Important Notes

- The contract is already deployed - no need to redeploy
- All wallet interactions use the Aptos SDK configured for Movement Network
- The app supports all AIP-62 compatible wallets (Petra, Nightly, Martian, etc.)
- Theme support with light/dark mode via next-themes
- Real-time transaction status tracking with toast notifications