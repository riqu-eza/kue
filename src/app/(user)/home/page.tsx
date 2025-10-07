/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  CurrencyDollarIcon,
  ArrowPathIcon,
  ChartBarIcon,
  UserIcon,
  ShieldCheckIcon,
  ExclamationTriangleIcon
} from "@heroicons/react/24/outline";

type UserData = {
  name: string;
  email: string;
  phone: string;
  kyc: {
    status: 'pending' | 'verified' | 'rejected';
  };
  limits: {
    daily: number;
    monthly: number;
    dailyUsed: number;
    monthlyUsed: number;
  };
  walletAddress?: string;
};

type Transaction = {
  id: string;
  type: 'buy' | 'sell';
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed';
  date: string;
};

export default function DashboardPage() {
  const [user, setUser] = useState<UserData | null>(null);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserData();
    fetchRecentTransactions();
  }, []);

  const fetchUserData = async () => {
    try {
      const res = await fetch("/api/user/profile");
      const data = await res.json();
      setUser(data);
    } catch (error) {
      console.error("Failed to fetch user data:", error);
    }
  };

  const fetchRecentTransactions = async () => {
    try {
      const res = await fetch("/api/transactions/recent");
      const data = await res.json();
      setRecentTransactions(data);
    } catch (error) {
      console.error("Failed to fetch transactions:", error);
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const getLimitPercentage = (used: number, total: number) => {
    return Math.min((used / total) * 100, 100);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-gray-600 mt-2">Manage your exchanges and track your transactions</p>
        </div>

        {/* KYC Alert */}
        {/* {user?.kyc.status !== 'verified' && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6">
            <div className="flex items-center gap-3">
              <ExclamationTriangleIcon className="w-5 h-5 text-yellow-600 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-yellow-800">KYC Verification Required</h3>
                <p className="text-yellow-700 text-sm mt-1">
                  Complete KYC verification to unlock higher exchange limits and full platform access.
                </p>
                <Link
                  href="/kyc"
                  className="inline-block mt-2 bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                  Verify Now
                </Link>
              </div>
            </div>
          </div>
        )} */}

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Link
            href="/exchange?type=buy"
            className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow group"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                <CurrencyDollarIcon className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 text-lg">Buy USDT</h3>
                <p className="text-gray-600 text-sm">Exchange KSH to USDT instantly via MPesa</p>
              </div>
            </div>
          </Link>

          <Link
            href="/exchange?type=sell"
            className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow group"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                <ArrowPathIcon className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 text-lg">Sell USDT</h3>
                <p className="text-gray-600 text-sm">Convert USDT to KSH and receive via MPesa</p>
              </div>
            </div>
          </Link>
        </div>

        {/* Stats Grid */}
        {/* <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">Daily Limit</h3>
              <span className="text-sm text-gray-500">
                KSh {user?.limits.dailyUsed?.toLocaleString()} / {user?.limits.daily?.toLocaleString()}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-green-600 h-2 rounded-full transition-all duration-300"
                style={{
                  width: `${getLimitPercentage(user?.limits.dailyUsed || 0, user?.limits.daily || 1)}%`
                }}
              ></div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">Monthly Limit</h3>
              <span className="text-sm text-gray-500">
                KSh {user?.limits.monthlyUsed?.toLocaleString()} / {user?.limits.monthly?.toLocaleString()}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{
                  width: `${getLimitPercentage(user?.limits.monthlyUsed || 0, user?.limits.monthly || 1)}%`
                }}
              ></div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-2">
              <ShieldCheckIcon className={`w-5 h-5 ${
                user?.kyc.status === 'verified' ? 'text-green-600' : 
                user?.kyc.status === 'pending' ? 'text-yellow-600' : 'text-red-600'
              }`} />
              <h3 className="font-semibold text-gray-900">KYC Status</h3>
            </div>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              user?.kyc.status === 'verified' ? 'bg-green-100 text-green-800' :
              user?.kyc.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
              'bg-red-100 text-red-800'
            }`}>
              {(user?.kyc.status ?? 'pending').charAt(0).toUpperCase() + (user?.kyc.status ?? 'pending').slice(1)}
            </span>
          </div>
        </div> */}

        {/* Recent Transactions */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <ChartBarIcon className="w-5 h-5 text-gray-500" />
              Recent Transactions
            </h2>
          </div>
          <div className="p-6">
            {recentTransactions.length === 0 ? (
              <div className="text-center py-8">
                <CurrencyDollarIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No transactions yet</p>
                <Link
                  href="/exchange"
                  className="inline-block mt-4 text-green-600 hover:text-green-700 font-medium"
                >
                  Make your first exchange
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {recentTransactions.map((transaction) => (
                  <div key={transaction.id} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        transaction.type === 'buy' ? 'bg-green-100' : 'bg-blue-100'
                      }`}>
                        <CurrencyDollarIcon className={`w-4 h-4 ${
                          transaction.type === 'buy' ? 'text-green-600' : 'text-blue-600'
                        }`} />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          {transaction.type === 'buy' ? 'Buy USDT' : 'Sell USDT'}
                        </p>
                        <p className="text-sm text-gray-500">{transaction.date}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">
                        {transaction.amount} {transaction.currency}
                      </p>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        transaction.status === 'completed' ? 'bg-green-100 text-green-800' :
                        transaction.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {transaction.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {recentTransactions.length > 0 && (
              <div className="mt-6 text-center">
                <Link
                  href="/history"
                  className="text-green-600 hover:text-green-700 font-medium"
                >
                  View all transactions
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}