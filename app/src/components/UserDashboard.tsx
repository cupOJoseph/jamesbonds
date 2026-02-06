"use client";

import { usePrivy } from "@privy-io/react-auth";
import { CreateBond } from "./CreateBond";

// Mock data - will be replaced with contract reads
const MOCK_VAULT = {
  hasVault: true,
  name: "Jimmy's Bond",
  symbol: "JIMMY",
  tvl: 75000,
  price: 1.12,
  totalSupply: 66964,
  depositors: 18,
  assets: [
    { token: "USDC", balance: 25000, value: 25000 },
    { token: "WETH", balance: 8.5, value: 25500 },
    { token: "wstETH", balance: 7.2, value: 24500 },
  ],
};

export function UserDashboard() {
  const { user } = usePrivy();
  const hasVault = MOCK_VAULT.hasVault;

  const formatUSD = (value: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);

  if (!hasVault) {
    return (
      <div className="text-center py-20">
        <h2 className="text-3xl font-bold mb-4">You don&apos;t have a bond yet</h2>
        <p className="text-gray-400 mb-8">
          Create your personal bond token and start accepting deposits.
        </p>
        <CreateBond />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-3xl font-bold mb-2">{MOCK_VAULT.name}</h2>
        <p className="text-gray-400">${MOCK_VAULT.symbol}</p>
      </div>

      {/* Stats */}
      <div className="grid md:grid-cols-4 gap-4 mb-8">
        <div className="bg-gray-900 rounded-xl p-6">
          <p className="text-sm text-gray-400 mb-1">Total Value Locked</p>
          <p className="text-2xl font-bold">{formatUSD(MOCK_VAULT.tvl)}</p>
        </div>
        <div className="bg-gray-900 rounded-xl p-6">
          <p className="text-sm text-gray-400 mb-1">Bond Price</p>
          <p className="text-2xl font-bold text-green-400">{formatUSD(MOCK_VAULT.price)}</p>
        </div>
        <div className="bg-gray-900 rounded-xl p-6">
          <p className="text-sm text-gray-400 mb-1">Bonds Issued</p>
          <p className="text-2xl font-bold">{MOCK_VAULT.totalSupply.toLocaleString()}</p>
        </div>
        <div className="bg-gray-900 rounded-xl p-6">
          <p className="text-sm text-gray-400 mb-1">Depositors</p>
          <p className="text-2xl font-bold">{MOCK_VAULT.depositors}</p>
        </div>
      </div>

      {/* Vault Composition */}
      <div className="bg-gray-900 rounded-xl p-6 mb-8">
        <h3 className="text-xl font-semibold mb-4">Vault Composition</h3>
        <div className="space-y-4">
          {MOCK_VAULT.assets.map((asset) => (
            <div key={asset.token} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center">
                  {asset.token.slice(0, 2)}
                </div>
                <div>
                  <p className="font-medium">{asset.token}</p>
                  <p className="text-sm text-gray-400">{asset.balance.toLocaleString()}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium">{formatUSD(asset.value)}</p>
                <p className="text-sm text-gray-400">
                  {((asset.value / MOCK_VAULT.tvl) * 100).toFixed(1)}%
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="bg-gray-900 rounded-xl p-6">
        <h3 className="text-xl font-semibold mb-4">Manage Vault</h3>
        <div className="grid md:grid-cols-3 gap-4">
          <button className="px-4 py-3 bg-gray-800 hover:bg-gray-700 rounded-lg transition">
            Update Prices
          </button>
          <button className="px-4 py-3 bg-gray-800 hover:bg-gray-700 rounded-lg transition">
            Add Token
          </button>
          <button className="px-4 py-3 bg-gray-800 hover:bg-gray-700 rounded-lg transition">
            Share Link
          </button>
        </div>
      </div>
    </div>
  );
}
