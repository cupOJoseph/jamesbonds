# JamesBonds 🔫

Personal bond tokens backed by multi-asset vaults. Create your own tokenized fund, accept deposits, build reputation through returns.

## Architecture

```
jamesbonds/
├── contracts/        # Foundry - Solidity contracts
│   └── src/
│       ├── BondFactory.sol    # Deploys token+vault pairs
│       ├── BondToken.sol      # ERC20 representing vault shares
│       └── BondVault.sol      # Multi-asset vault with deposits/withdrawals
└── app/              # Next.js 14 - Frontend
    └── src/
        ├── app/              # Pages
        ├── components/       # React components
        └── lib/              # Contracts, Privy config
```

## How It Works

1. **Create a Bond**: Connect with Twitter or wallet, create your personal bond token
2. **Accept Deposits**: Others deposit USDC, WETH, wstETH, etc. and receive your bond tokens
3. **Manage Portfolio**: You control the vault composition and pricing
4. **Build Reputation**: Bond price reflects vault performance — good returns = higher price

## Contracts

- **BondFactory**: Creates BondToken + BondVault pairs per user
- **BondToken**: ERC20 representing pro-rata vault ownership
- **BondVault**: Holds whitelisted assets, handles deposits/withdrawals

### Allowed Tokens (Base Mainnet)
USDC, WETH, wstETH, cbETH, DAI, USDbC, AERO

## Development

### Prerequisites
- Node.js 18+
- Foundry

### Setup

```bash
# Install app dependencies
cd app && npm install

# Run tests
cd contracts && forge test

# Start dev server
npm run dev
```

### Environment Variables

Copy `.env.example` to `.env.local`:
```
NEXT_PUBLIC_PRIVY_APP_ID=your-privy-app-id
NEXT_PUBLIC_FACTORY_ADDRESS=0x...
```

### Deploy Contracts

```bash
cd contracts
forge script script/Deploy.s.sol --rpc-url base --broadcast --private-key $PRIVATE_KEY
```

## Tech Stack

- **Frontend**: Next.js 14, Tailwind, Privy Auth
- **Contracts**: Solidity 0.8.20, Foundry
- **Chain**: Base
- **Auth**: Privy (Twitter + Wallet)

## License

MIT
