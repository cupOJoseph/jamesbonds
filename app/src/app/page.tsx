"use client";

import { usePrivy } from "@privy-io/react-auth";
import { useState } from "react";
import { CreateBond } from "@/components/CreateBond";
import { BondList } from "@/components/BondList";
import { UserDashboard } from "@/components/UserDashboard";

export default function Home() {
  const { ready, authenticated, login, logout, user } = usePrivy();
  const [view, setView] = useState<"explore" | "dashboard">("explore");

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-2xl">Loading...</div>
      </div>
    );
  }

  return (
    <main className="min-h-screen">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🔫</span>
            <h1 className="text-xl font-bold bg-gradient-to-r from-sky-400 to-blue-500 bg-clip-text text-transparent">
              JamesBonds
            </h1>
          </div>

          <nav className="flex items-center gap-4">
            {authenticated && (
              <div className="flex gap-2">
                <button
                  onClick={() => setView("explore")}
                  className={`px-4 py-2 rounded-lg transition ${
                    view === "explore"
                      ? "bg-sky-600 text-white"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  Explore
                </button>
                <button
                  onClick={() => setView("dashboard")}
                  className={`px-4 py-2 rounded-lg transition ${
                    view === "dashboard"
                      ? "bg-sky-600 text-white"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  My Bond
                </button>
              </div>
            )}

            {authenticated ? (
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-400">
                  {user?.twitter?.username
                    ? `@${user.twitter.username}`
                    : user?.wallet?.address?.slice(0, 6) + "..." + user?.wallet?.address?.slice(-4)}
                </span>
                <button
                  onClick={logout}
                  className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition"
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                onClick={login}
                className="px-6 py-2 bg-sky-600 hover:bg-sky-500 rounded-lg font-medium transition"
              >
                Connect
              </button>
            )}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {!authenticated ? (
          // Landing page for non-authenticated users
          <div className="text-center py-20">
            <h2 className="text-5xl font-bold mb-6">
              Your Personal{" "}
              <span className="bg-gradient-to-r from-sky-400 to-blue-500 bg-clip-text text-transparent">
                Bond Token
              </span>
            </h2>
            <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto">
              Create a personal token backed by a multi-asset vault. Accept deposits from anyone,
              manage the portfolio, and let your reputation speak through returns.
            </p>
            <button
              onClick={login}
              className="px-8 py-4 bg-sky-600 hover:bg-sky-500 rounded-xl text-lg font-medium transition"
            >
              Get Started with Twitter or Wallet
            </button>

            <div className="mt-20 grid md:grid-cols-3 gap-8">
              <div className="bg-gray-900 rounded-xl p-6 text-left">
                <div className="text-3xl mb-4">🎫</div>
                <h3 className="text-xl font-semibold mb-2">Create Your Bond</h3>
                <p className="text-gray-400">
                  Launch a personal token with your name. It represents shares in your vault.
                </p>
              </div>
              <div className="bg-gray-900 rounded-xl p-6 text-left">
                <div className="text-3xl mb-4">💰</div>
                <h3 className="text-xl font-semibold mb-2">Accept Deposits</h3>
                <p className="text-gray-400">
                  Others deposit USDC, ETH, wstETH and more. They receive your bond tokens.
                </p>
              </div>
              <div className="bg-gray-900 rounded-xl p-6 text-left">
                <div className="text-3xl mb-4">📈</div>
                <h3 className="text-xl font-semibold mb-2">Build Reputation</h3>
                <p className="text-gray-400">
                  Your bond price reflects your vault performance. Good returns = higher price.
                </p>
              </div>
            </div>
          </div>
        ) : view === "explore" ? (
          // Explore all bonds
          <div>
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold">All Bonds</h2>
              <CreateBond />
            </div>
            <BondList />
          </div>
        ) : (
          // User dashboard
          <UserDashboard />
        )}
      </div>
    </main>
  );
}
