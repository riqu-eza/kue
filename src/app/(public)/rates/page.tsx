"use client";

import { useEffect, useState } from "react";
import {
  CurrencyDollarIcon,
  ArrowPathIcon,
  ChartBarIcon,
  InformationCircleIcon,
  ShieldCheckIcon,
  ClockIcon
} from "@heroicons/react/24/outline";

type RateData = {
  pair: string;
  rate: number;
  margin: number;
  effectiveRate: number;
  updatedAt: string;
  change: number; // percentage change
  high24h: number;
  low24h: number;
  volume: number;
};

export default function RatesPage() {
  const [rate, setRate] = useState<RateData | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [history, setHistory] = useState<{ time: string; rate: number }[]>([]);

  const fetchRates = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/rates");
      const data = await res.json();
      setRate(data);
      setLastUpdated(new Date());
      
      // Simulate historical data - in real app, this would come from API
      setHistory(prev => [
        ...prev.slice(-5),
        { time: new Date().toLocaleTimeString(), rate: data.effectiveRate }
      ]);
    } catch (error) {
      console.error("Failed to fetch rates:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRates();
    
    // Set up auto-refresh every 30 seconds
    const interval = setInterval(fetchRates, 30000);
    return () => clearInterval(interval);
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-KE', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  const formatVolume = (volume: number) => {
    if (volume >= 1000000) {
      return `$${(volume / 1000000).toFixed(1)}M`;
    }
    if (volume >= 1000) {
      return `$${(volume / 1000).toFixed(1)}K`;
    }
    return `$${volume}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <CurrencyDollarIcon className="w-8 h-8 text-green-600" />
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
              Live Exchange Rates
            </h1>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Real-time KSH to USDT exchange rates with transparent pricing and zero hidden fees
          </p>
        </div>

        {/* Main Rate Card */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Primary Rate Display */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                  <ChartBarIcon className="w-5 h-5 text-green-600" />
                  Current Exchange Rate
                </h2>
                <p className="text-gray-500 text-sm">Live market rate</p>
              </div>
              <button
                onClick={fetchRates}
                disabled={loading}
                className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg transition-colors"
              >
                <ArrowPathIcon className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
              </div>
            ) : rate ? (
              <div className="space-y-6">
                {/* Main Rate */}
                <div className="text-center">
                  <div className="flex items-center justify-center gap-4 mb-4">
                    <div className="bg-green-100 text-green-800 px-4 py-2 rounded-lg font-semibold">
                      KSH
                    </div>
                    <ArrowPathIcon className="w-6 h-6 text-gray-400" />
                    <div className="bg-blue-100 text-blue-800 px-4 py-2 rounded-lg font-semibold">
                      USDT
                    </div>
                  </div>
                  
                  <div className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">
                    {formatCurrency(rate.effectiveRate)}
                  </div>
                  <p className="text-lg text-gray-600">KSH per 1 USDT</p>

                  {/* Change Indicator */}
                  <div className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium mt-3 ${
                    rate.change >= 0 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {rate.change >= 0 ? '↗' : '↘'} 
                    {Math.abs(rate.change).toFixed(2)}%
                  </div>
                </div>

                {/* Rate Details */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6 border-t border-gray-200">
                  <div className="text-center">
                    <p className="text-sm text-gray-500 mb-1">Base Rate</p>
                    <p className="font-semibold text-gray-900">{formatCurrency(rate.rate)}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-500 mb-1">Service Margin</p>
                    <p className="font-semibold text-gray-900">{rate.margin}%</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-500 mb-1">Effective Rate</p>
                    <p className="font-semibold text-green-600">{formatCurrency(rate.effectiveRate)}</p>
                  </div>
                </div>

                {/* Last Updated */}
                <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
                  <ClockIcon className="w-4 h-4" />
                  Last updated: {lastUpdated?.toLocaleTimeString()}
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <InformationCircleIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Unable to load rate data</p>
                <button
                  onClick={fetchRates}
                  className="mt-4 text-green-600 hover:text-green-700 font-medium"
                >
                  Try again
                </button>
              </div>
            )}
          </div>

          {/* Market Stats */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
              <ShieldCheckIcon className="w-5 h-5 text-blue-600" />
              Market Overview
            </h3>

            {rate ? (
              <div className="space-y-6">
                <div>
                  <p className="text-sm text-gray-500 mb-2">24h High</p>
                  <p className="text-xl font-bold text-green-600">
                    {formatCurrency(rate.high24h)}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500 mb-2">24h Low</p>
                  <p className="text-xl font-bold text-red-600">
                    {formatCurrency(rate.low24h)}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500 mb-2">24h Volume</p>
                  <p className="text-xl font-bold text-blue-600">
                    {formatVolume(rate.volume)}
                  </p>
                </div>

                <div className="pt-4 border-t border-gray-200">
                  <p className="text-sm text-gray-500 mb-2">Price Change (24h)</p>
                  <div className={`text-lg font-bold ${
                    rate.change >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {rate.change >= 0 ? '+' : ''}{rate.change.toFixed(2)}%
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="animate-pulse space-y-4">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mx-auto"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto"></div>
                  <div className="h-4 bg-gray-200 rounded w-2/3 mx-auto"></div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Additional Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Rate History */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Rate History</h3>
            <div className="space-y-3">
              {history.length > 0 ? (
                history.map((entry, index) => (
                  <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                    <span className="text-gray-600">{entry.time}</span>
                    <span className="font-semibold text-gray-900">{formatCurrency(entry.rate)}</span>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-4">No history available</p>
              )}
            </div>
          </div>

          {/* Exchange Calculator */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Calculator</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Amount in USDT
                </label>
                <input
                  type="number"
                  placeholder="0.00"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  onChange={(e) => {
                    const usdt = parseFloat(e.target.value);
                    if (rate && !isNaN(usdt)) {
                      // This would update a calculated KSH value
                    }
                  }}
                />
              </div>
              <div className="text-center">
                <ArrowPathIcon className="w-6 h-6 text-gray-400 mx-auto my-2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Amount in KSH
                </label>
                <input
                  type="number"
                  placeholder="0.00"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
              {rate && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <p className="text-sm text-green-800 text-center">
                    Rate: 1 USDT = {formatCurrency(rate.effectiveRate)} KSH
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Info Section */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-2xl p-6">
          <div className="flex items-start gap-4">
            <InformationCircleIcon className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
            <div>
              <h4 className="font-semibold text-blue-900 mb-2">About Our Rates</h4>
              <p className="text-blue-800 text-sm">
                Our exchange rates are updated in real-time based on market conditions. 
                The effective rate includes a small service margin to maintain our platform 
                and provide 24/7 customer support. There are no hidden fees - the rate you 
                see is the rate you get.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}