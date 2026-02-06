"use client";

import { useState } from "react";
import { usePrivy } from "@privy-io/react-auth";

export function CreateBond() {
  const { user } = usePrivy();
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [symbol, setSymbol] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  // Pre-fill with Twitter username if available
  const defaultName = user?.twitter?.username
    ? `${user.twitter.username}'s Bond`
    : "My Bond";
  const defaultSymbol = user?.twitter?.username
    ? user.twitter.username.toUpperCase().slice(0, 5)
    : "BOND";

  const handleCreate = async () => {
    setIsCreating(true);
    try {
      // TODO: Call factory contract
      console.log("Creating bond:", { name: name || defaultName, symbol: symbol || defaultSymbol });
      // For now, just close the modal
      setIsOpen(false);
    } catch (error) {
      console.error("Error creating bond:", error);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="px-4 py-2 bg-sky-600 hover:bg-sky-500 rounded-lg font-medium transition"
      >
        Create Bond
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-900 rounded-xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">Create Your Bond</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Bond Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={defaultName}
                  className="w-full px-4 py-2 bg-gray-800 rounded-lg border border-gray-700 focus:border-sky-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-1">Token Symbol</label>
                <input
                  type="text"
                  value={symbol}
                  onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                  placeholder={defaultSymbol}
                  maxLength={5}
                  className="w-full px-4 py-2 bg-gray-800 rounded-lg border border-gray-700 focus:border-sky-500 outline-none"
                />
              </div>

              <div className="bg-gray-800 rounded-lg p-4">
                <p className="text-sm text-gray-400 mb-2">Your vault will accept:</p>
                <div className="flex flex-wrap gap-2">
                  {["USDC", "WETH", "wstETH", "cbETH", "DAI", "AERO"].map((token) => (
                    <span
                      key={token}
                      className="px-2 py-1 bg-gray-700 rounded text-sm"
                    >
                      {token}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setIsOpen(false)}
                className="flex-1 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition"
              >
                Cancel
              </button>
              <button
                onClick={handleCreate}
                disabled={isCreating}
                className="flex-1 px-4 py-2 bg-sky-600 hover:bg-sky-500 rounded-lg font-medium transition disabled:opacity-50"
              >
                {isCreating ? "Creating..." : "Create"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
