# Pokemon NFT Collection on Movement Network

A Next.js application for building and managing Pokemon NFT collections on Movement Network, featuring comprehensive wallet integration, network switching, message signing, and transaction capabilities.

## 🎥 Built During Livestream

This codebase was built during a livestream session! You can watch the full development process here:

**📺 [Watch the Livestream](https://x.com/Rahatcodes/status/1963981942891909390)**

## 🔗 Related Resources

- **🎮 Pokemon NFT API**: [pokenftapi](https://github.com/Rahat-ch/pokenftapi) - The API used for Pokemon NFT data
- **🛠️ Frontend Template**: [Movement Network Connect Wallet Template](https://github.com/Rahat-ch/Movement-Network-ConnectWallet-Template) - The base template used for this project

## 📝 About This Project

This is a basic setup for building an NFT collection on Movement Network, demonstrating how to:
- Connect wallets to Movement Network
- Mint Pokemon-themed NFTs
- Manage NFT collections
- Handle transactions and interactions


## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- npm, yarn, or pnpm

### Installation

1. **Fork or clone this repository**
   ```bash
   git clone https://github.com/yourusername/movement-connectwallet-template.git
   cd movement-connectwallet-template
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   ```

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🏗️ Project Structure

```
movement-connectwallet-template/
├── app/                          # Next.js App Router
│   ├── globals.css              # Global styles and Tailwind CSS
│   ├── layout.tsx               # Root layout with providers
│   └── page.tsx                 # Main page component
├── components/                   # React components
│   ├── ui/                      # shadcn/ui components
│   ├── header.tsx               # Application header
│   ├── wallet-provider.tsx      # Aptos wallet adapter provider
│   ├── wallet-selection-modal.tsx # Custom wallet selection modal
│   ├── wallet-demo-content.tsx  # Main wallet interaction interface
│   ├── switch-network.tsx       # Network switching component
│   ├── sign-message.tsx         # Message signing functionality
│   ├── send-transaction.tsx     # Token transfer component
│   └── theme-toggle.tsx         # Theme switching component
├── lib/                         # Utility functions
├── types/                       # TypeScript type definitions
├── hooks/                       # Custom React hooks
└── public/                      # Static assets
```

## 🔧 Configuration

### Movement Network Configuration

The template is pre-configured for Movement Network with the following settings:

- **Mainnet**: Chain ID 126, RPC: `https://full.mainnet.movementinfra.xyz/v1`
- **Testnet**: Chain ID 250, RPC: `https://full.testnet.movementinfra.xyz/v1`

Configuration is handled in `components/wallet-provider.tsx`:

```typescript
const aptosConfig = new AptosConfig({
  network: Network.MAINNET,
  fullnode: "https://full.mainnet.movementinfra.xyz/v1",
});
```

### Environment Variables

Create a `.env.local` file in the root directory for custom configurations:

```env
# Optional: Custom RPC endpoints
NEXT_PUBLIC_MAINNET_RPC=https://full.mainnet.movementinfra.xyz/v1
NEXT_PUBLIC_TESTNET_RPC=https://full.testnet.movementinfra.xyz/v1

# Optional: Custom chain IDs
NEXT_PUBLIC_MAINNET_CHAIN_ID=126
NEXT_PUBLIC_TESTNET_CHAIN_ID=250
```

