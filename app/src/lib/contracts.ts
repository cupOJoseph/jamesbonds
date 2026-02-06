import { Address } from "viem";

// Contract addresses on Base - to be filled after deployment
export const CONTRACTS = {
  factory: process.env.NEXT_PUBLIC_FACTORY_ADDRESS as Address,
} as const;

// Default allowed tokens on Base mainnet
export const ALLOWED_TOKENS = [
  { address: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913" as Address, symbol: "USDC", decimals: 6 },
  { address: "0x4200000000000000000000000000000000000006" as Address, symbol: "WETH", decimals: 18 },
  { address: "0xc1CBa3fCea344f92D9239c08C0568f6F2F0ee452" as Address, symbol: "wstETH", decimals: 18 },
  { address: "0x2Ae3F1Ec7F1F5012CFEab0185bfc7aa3cf0DEc22" as Address, symbol: "cbETH", decimals: 18 },
  { address: "0x50c5725949A6F0c72E6C4a641F24049A917DB0Cb" as Address, symbol: "DAI", decimals: 18 },
  { address: "0xd9aAEc86B65D86f6A7B5B1b0c42FFA531710b6CA" as Address, symbol: "USDbC", decimals: 6 },
  { address: "0x940181a94A35A4569E4529A3CDfB74e38FD98631" as Address, symbol: "AERO", decimals: 18 },
] as const;

// ABIs
export const FACTORY_ABI = [
  {
    inputs: [
      { name: "name", type: "string" },
      { name: "symbol", type: "string" },
    ],
    name: "createBond",
    outputs: [
      { name: "token", type: "address" },
      { name: "vault", type: "address" },
    ],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [],
    name: "getAllBonds",
    outputs: [
      {
        components: [
          { name: "issuer", type: "address" },
          { name: "token", type: "address" },
          { name: "vault", type: "address" },
          { name: "name", type: "string" },
          { name: "createdAt", type: "uint256" },
        ],
        name: "",
        type: "tuple[]",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "", type: "address" }],
    name: "bondByIssuer",
    outputs: [
      { name: "issuer", type: "address" },
      { name: "token", type: "address" },
      { name: "vault", type: "address" },
      { name: "name", type: "string" },
      { name: "createdAt", type: "uint256" },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "", type: "address" }],
    name: "hasCreatedBond",
    outputs: [{ name: "", type: "bool" }],
    stateMutability: "view",
    type: "function",
  },
] as const;

export const VAULT_ABI = [
  {
    inputs: [
      { name: "token", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    name: "deposit",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ name: "bondAmount", type: "uint256" }],
    name: "withdraw",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [],
    name: "getTotalVaultValueUSD",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "getBondPriceUSD",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "getTokenList",
    outputs: [{ name: "", type: "address[]" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "", type: "address" }],
    name: "tokenBalances",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
] as const;

export const ERC20_ABI = [
  {
    inputs: [{ name: "account", type: "address" }],
    name: "balanceOf",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { name: "spender", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    name: "approve",
    outputs: [{ name: "", type: "bool" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { name: "owner", type: "address" },
      { name: "spender", type: "address" },
    ],
    name: "allowance",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "totalSupply",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "symbol",
    outputs: [{ name: "", type: "string" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "name",
    outputs: [{ name: "", type: "string" }],
    stateMutability: "view",
    type: "function",
  },
] as const;
