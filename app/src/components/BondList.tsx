"use client";

import { useState } from "react";

// Mock data for now - will be replaced with contract reads
const MOCK_BONDS = [
  {
    issuer: "0x1234...5678",
    name: "Alice's Bond",
    symbol: "ALICE",
    tvl: 50000,
    price: 1.05,
    depositors: 12,
  },
  {
    issuer: "0x9876...5432",
    name: "Bob's Bond",
    symbol: "BOB",
    tvl: 125000,
    price: 1.23,
    depositors: 34,
  },
  {
    issuer: "0xabcd...efgh",
    name: "Charlie's Bond",
    symbol: "CHARL",
    tvl: 8500,
    price: 0.98,
    depositors: 5,
  },
];

export function BondList() {
  const [selectedBond, setSelectedBond] = useState<typeof MOCK_BONDS[0] | null>(null);
  const [depositAmount, setDepositAmount] = useState("");
  const [selectedToken, setSelectedToken] = useState("USDC");

  const formatUSD = (value: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);

  return (
    <>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {MOCK_BONDS.map((bond, i) => (
          <div
            key={i}
            className="bg-gray-900 rounded-xl p-6 hover:bg-gray-800/50 transition cursor-pointer"
            onClick={() => setSelectedBond(bond)}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">{bond.name}</h3>
              <span className="text-sm text-gray-400">${bond.symbol}</span>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">TVL</span>
                <span>{formatUSD(bond.tvl)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Bond Price</span>
                <span
                  className={bond.price >= 1 ? "text-green-400" : "text-red-400"}
                >
                  {formatUSD(bond.price)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Depositors</span>
                <span>{bond.depositors}</span>
              </div>
            </div>

            <button className="w-full mt-4 px-4 py-2 bg-sky-600/20 hover:bg-sky-600/30 text-sky-400 rounded-lg transition">
              Deposit
            </button>
          </div>
        ))}
      </div>

      {/* Deposit Modal */}
      {selectedBond && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-900 rounded-xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">Deposit to {selectedBond.name}</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Token</label>
                <select
                  value={selectedToken}
                  onChange={(e) => setSelectedToken(e.target.value)}
                  className="w-full px-4 py-2 bg-gray-800 rounded-lg border border-gray-700 focus:border-sky-500 outline-none"
                >
                  <option value="USDC">USDC</option>
                  <option value="WETH">WETH</option>
                  <option value="wstETH">wstETH</option>
                  <option value="DAI">DAI</option>
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-1">Amount</label>
                <input
                  type="number"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full px-4 py-2 bg-gray-800 rounded-lg border border-gray-700 focus:border-sky-500 outline-none"
                />
              </div>

              <div className="bg-gray-800 rounded-lg p-4">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-400">You will receive</span>
                  <span>
                    ~{((parseFloat(depositAmount) || 0) / selectedBond.price).toFixed(2)} $
                    {selectedBond.symbol}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Current bond price</span>
                  <span>{formatUSD(selectedBond.price)}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setSelectedBond(null)}
                className="flex-1 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  console.log("Depositing:", { token: selectedToken, amount: depositAmount });
                  setSelectedBond(null);
                }}
                className="flex-1 px-4 py-2 bg-sky-600 hover:bg-sky-500 rounded-lg font-medium transition"
              >
                Deposit
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
