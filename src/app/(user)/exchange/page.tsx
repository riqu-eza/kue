"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import {
  CurrencyDollarIcon,
  ArrowPathIcon,
  InformationCircleIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  // QrCodeIcon,
} from "@heroicons/react/24/outline";

type ExchangeRate = {
  pair: string;
  rate: number;
  margin: number;
  effectiveRate: number;
  expiresAt: string;
};

type ExchangeQuote = {
  fromAmount: number;
  toAmount: number;
  rate: number;
  fees: number;
  totalAmount: number;
  quoteId: string;
  expiresAt: string;
};

type TransactionStatus = {
  status: "pending" | "ksh_received" | "usdt_sent" | "completed" | "failed";
  message: string;
  mpesaRef?: string;
  txHash?: string;
  depositAddress?: string;
  network?: string;
  confirmations?: number;
  requiredConfirmations?: number;
};

export default function ExchangePage() {
  const searchParams = useSearchParams();
  const type = searchParams.get("type") || "buy";

  const [activeTab, setActiveTab] = useState<"KSH_TO_USDT" | "USDT_TO_KSH">(
    type === "buy" ? "KSH_TO_USDT" : "USDT_TO_KSH"
  );
  const [rate, setRate] = useState<ExchangeRate | null>(null);
  const [quote, setQuote] = useState<ExchangeQuote | null>(null);
  const [loading, setLoading] = useState(false);
  const [calculating, setCalculating] = useState(false);
  const [transactionStatus, setTransactionStatus] =
    useState<TransactionStatus | null>(null);
  const [activeTransactionId, setActiveTransactionId] = useState<string | null>(
    null
  );

  // Form states
  const [formData, setFormData] = useState({
    fromAmount: "",
    toAmount: "",
    walletAddress: "",
    mpesaNumber: "",
    network: "TRC20" as "TRC20" | "ERC20" | "BEP20",
  });

  // Fetch current rate
  const fetchRate = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/rates?pair=${activeTab === "KSH_TO_USDT" ? "USDTKSH" : "KSHUSDT"}`
      );
      const data = await res.json();
      setRate(data.find((r: any) => r.source === "Binance"));
      console.log("Fetched rate:", data);
    } catch (error) {
      console.error("Failed to fetch rate:", error);
    }
  }, [activeTab]);

  // Calculate quote (FR-8, FR-9, FR-22)
  const calculateQuote = async (amount: number, isFromAmount: boolean) => {
    if (!amount || amount <= 0) {
      setQuote(null);
      return;
    }

    setCalculating(true);
    try {
      const res = await fetch("/api/exchange/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: activeTab,
          amount,
          isFromAmount,
          rateId: rate?.pair,
        }),
      });
      
      const quoteData = await res.json();
      setQuote(quoteData);
      console.log("Calculated quote:", quoteData);
    } catch (error) {
      console.error("Failed to calculate quote:", error);
    } finally {
      setCalculating(false);
    }
  };

  // Handle amount changes (FR-8)
  const handleFromAmountChange = (value: string) => {
    setFormData((prev) => ({ ...prev, fromAmount: value, toAmount: "" }));
    const numValue = parseFloat(value);
    if (!isNaN(numValue) && numValue > 0) {
      calculateQuote(numValue, true);
    }
  };

  const handleToAmountChange = (value: string) => {
    setFormData((prev) => ({ ...prev, toAmount: value, fromAmount: "" }));
    const numValue = parseFloat(value);
    if (!isNaN(numValue) && numValue > 0) {
      calculateQuote(numValue, false);
    }
  };

  // Poll transaction status
  const pollTransactionStatus = useCallback(async (transactionId: string) => {
    try {
      const res = await fetch(`/api/transactions/${transactionId}/status`);
      const status = await res.json();
      setTransactionStatus(status);

      // Continue polling if not completed or failed
      if (status.status !== "completed" && status.status !== "failed") {
        setTimeout(() => pollTransactionStatus(transactionId), 5000);
      }
    } catch (error) {
      console.error("Failed to fetch transaction status:", error);
    }
  }, []);

  // Handle exchange submission (FR-10, FR-14)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quote) return;

    setLoading(true);
    try {
      const res = await fetch("/api/exchange/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: activeTab,
          quoteId: quote.quoteId,
          amountKSH:
            activeTab === "KSH_TO_USDT"
              ? parseFloat(formData.fromAmount)
              : quote.fromAmount,
          amountUSDT:
            activeTab === "KSH_TO_USDT"
              ? quote.toAmount
              : parseFloat(formData.toAmount),
          walletAddress: formData.walletAddress,
          mpesaNumber: formData.mpesaNumber,
          network: formData.network,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setActiveTransactionId(data.transactionId);

        if (activeTab === "KSH_TO_USDT") {
          // KSH to USDT flow (FR-10)
          setTransactionStatus({
            status: "pending",
            message:
              "STK Push initiated. Please check your phone to complete MPesa payment.",
          });

          // Start polling for status updates
          setTimeout(() => pollTransactionStatus(data.transactionId), 5000);
        } else {
          // USDT to KSH flow (FR-14)
          setTransactionStatus({
            status: "pending",
            message: "Please send USDT to the deposit address below.",
            depositAddress: data.depositAddress,
            network: data.network,
          });

          // Start polling for blockchain confirmations (FR-15, FR-16)
          setTimeout(() => pollTransactionStatus(data.transactionId), 10000);
        }
      } else {
        alert(data.message || "Exchange initiation failed");
      }
    } catch {
      alert("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Initialize
  useEffect(() => {
    fetchRate();
    const interval = setInterval(fetchRate, 30000); // Refresh every 30 seconds (FR-20)
    return () => clearInterval(interval);
  }, [fetchRate]);

  // Reset form when tab changes
  useEffect(() => {
    setFormData({
      fromAmount: "",
      toAmount: "",
      walletAddress: "",
      mpesaNumber: "",
      network: "TRC20",
    });
    setQuote(null);
    setTransactionStatus(null);
    setActiveTransactionId(null);
  }, [activeTab]);

  const renderTransactionStatus = () => {
    if (!transactionStatus) return null;

    const statusConfig = {
      pending: {
        color: "text-yellow-600",
        bgColor: "bg-yellow-50",
        borderColor: "border-yellow-200",
      },
      ksh_received: {
        color: "text-blue-600",
        bgColor: "bg-blue-50",
        borderColor: "border-blue-200",
      },
      usdt_sent: {
        color: "text-green-600",
        bgColor: "bg-green-50",
        borderColor: "border-green-200",
      },
      completed: {
        color: "text-green-600",
        bgColor: "bg-green-50",
        borderColor: "border-green-200",
      },
      failed: {
        color: "text-red-600",
        bgColor: "bg-red-50",
        borderColor: "border-red-200",
      },
    };

    const config = statusConfig[transactionStatus.status];

    return (
      <div
        className={`rounded-xl border-2 ${config.borderColor} ${config.bgColor} p-6 mb-6`}
      >
        <div className="flex items-start gap-4">
          {transactionStatus.status === "completed" ? (
            <CheckCircleIcon
              className={`w-6 h-6 ${config.color} flex-shrink-0 mt-1`}
            />
          ) : transactionStatus.status === "failed" ? (
            <ExclamationTriangleIcon
              className={`w-6 h-6 ${config.color} flex-shrink-0 mt-1`}
            />
          ) : (
            <ClockIcon
              className={`w-6 h-6 ${config.color} flex-shrink-0 mt-1`}
            />
          )}
          <div className="flex-1">
            <h4 className={`font-semibold ${config.color} mb-2`}>
              {transactionStatus.status === "pending" && "Transaction Pending"}
              {transactionStatus.status === "ksh_received" &&
                "KSH Received - Processing USDT"}
              {transactionStatus.status === "usdt_sent" &&
                "USDT Sent - Processing KSH"}
              {transactionStatus.status === "completed" &&
                "Transaction Completed"}
              {transactionStatus.status === "failed" && "Transaction Failed"}
            </h4>
            <p className="text-gray-700 mb-3">{transactionStatus.message}</p>

            {/* Deposit Address for USDT to KSH (FR-14) */}
            {transactionStatus.depositAddress && (
              <div className="bg-white rounded-lg p-4 border border-gray-200">
                <p className="font-semibold text-gray-900 mb-2">
                  Send USDT to:
                </p>
                <div className="flex items-center gap-3 mb-2">
                  <code className="bg-gray-100 px-3 py-2 rounded text-sm font-mono break-all">
                    {transactionStatus.depositAddress}
                  </code>
                  <button
                    onClick={() =>
                      navigator.clipboard.writeText(
                        transactionStatus.depositAddress!
                      )
                    }
                    className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                  >
                    Copy
                  </button>
                </div>
                <p className="text-sm text-gray-600">
                  Network: <strong>{transactionStatus.network}</strong>
                </p>
                <p className="text-xs text-gray-500 mt-2">
                  Please send exactly {quote?.fromAmount.toFixed(2)} USDT
                </p>
              </div>
            )}

            {/* MPesa Reference (FR-11, FR-18) */}
            {transactionStatus.mpesaRef && (
              <div className="mt-3">
                <p className="text-sm text-gray-600">
                  MPesa Reference: <strong>{transactionStatus.mpesaRef}</strong>
                </p>
              </div>
            )}

            {/* Transaction Hash (FR-12) */}
            {transactionStatus.txHash && (
              <div className="mt-3">
                <p className="text-sm text-gray-600">
                  Transaction Hash:{" "}
                  <strong className="font-mono">
                    {transactionStatus.txHash.slice(0, 16)}...
                  </strong>
                </p>
              </div>
            )}

            {/* Confirmations Progress (FR-16) */}
            {transactionStatus.confirmations !== undefined && (
              <div className="mt-4">
                <div className="flex justify-between text-sm text-gray-600 mb-1">
                  <span>Blockchain Confirmations</span>
                  <span>
                    {transactionStatus.confirmations}/
                    {transactionStatus.requiredConfirmations}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-600 h-2 rounded-full transition-all duration-300"
                    style={{
                      width: `${
                        (transactionStatus.confirmations /
                          (transactionStatus.requiredConfirmations || 1)) *
                        100
                      }%`,
                    }}
                  ></div>
                </div>
              </div>
            )}

            {/* Retry information (FR-13, FR-19) */}
            {transactionStatus.status === "failed" && (
              <div className="mt-3">
                <p className="text-sm text-red-600">
                  Our system will automatically retry. If the issue persists,
                  please contact support.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Instant Exchange</h1>
          <p className="text-gray-600 mt-2">
            Fast and secure KSH ↔ USDT exchanges
          </p>
        </div>

        {/* Transaction Status */}
        {renderTransactionStatus()}

        {/* Rate Banner */}
        {rate && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Current Rate</p>
                <p className="text-2xl font-bold text-green-600">
                  1 USDT = {rate.effectiveRate.toFixed(2)} KSH
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">Expires</p>
                <p className="text-sm font-medium text-gray-900">
                  {new Date(rate.expiresAt).toLocaleTimeString()}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Exchange Card - Only show if no active transaction */}
        {!activeTransactionId && (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
            {/* Tab Navigation */}
            <div className="flex border-b border-gray-200">
              <button
                onClick={() => setActiveTab("KSH_TO_USDT")}
                className={`flex-1 py-4 px-6 text-center font-semibold transition-colors ${
                  activeTab === "KSH_TO_USDT"
                    ? "bg-green-600 text-white"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Buy USDT
              </button>
              <button
                onClick={() => setActiveTab("USDT_TO_KSH")}
                className={`flex-1 py-4 px-6 text-center font-semibold transition-colors ${
                  activeTab === "USDT_TO_KSH"
                    ? "bg-blue-600 text-white"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Sell USDT
              </button>
            </div>

            {/* Exchange Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Amount Input */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {activeTab === "KSH_TO_USDT"
                      ? "Amount in KSH"
                      : "Amount in USDT"}
                  </label>
                  <div className="relative">
                    <CurrencyDollarIcon className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    <input
                      type="number"
                      step="0.01"
                      placeholder={
                        activeTab === "KSH_TO_USDT"
                          ? "Enter KSH amount"
                          : "Enter USDT amount"
                      }
                      value={
                        activeTab === "KSH_TO_USDT"
                          ? formData.fromAmount
                          : formData.toAmount
                      }
                      onChange={(e) =>
                        activeTab === "KSH_TO_USDT"
                          ? handleFromAmountChange(e.target.value)
                          : handleToAmountChange(e.target.value)
                      }
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div className="flex justify-center">
                  <ArrowPathIcon className="w-6 h-6 text-gray-400 transform rotate-90" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {activeTab === "KSH_TO_USDT"
                      ? "You receive (USDT)"
                      : "You receive (KSH)"}
                  </label>
                  <div className="relative">
                    <CurrencyDollarIcon className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    <input
                      type="number"
                      readOnly
                      placeholder="0.00"
                      value={
                        activeTab === "KSH_TO_USDT"
                          ? quote?.toAmount?.toFixed(6) || ""
                          : quote?.toAmount?.toFixed(2) || ""
                      }
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 bg-gray-50 rounded-lg focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Network Selection for USDT transactions */}
              {(activeTab === "KSH_TO_USDT" || activeTab === "USDT_TO_KSH") && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    USDT Network
                  </label>
                  <select
                    value={formData.network}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        network: e.target.value as "TRC20" | "ERC20" | "BEP20",
                      }))
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value="TRC20">
                      TRC20 (Recommended - Lower fees)
                    </option>
                    <option value="ERC20">ERC20 (Ethereum)</option>
                    <option value="BEP20">BEP20 (Binance Smart Chain)</option>
                  </select>
                </div>
              )}

              {/* Wallet Address (for KSH_TO_USDT) or MPesa Number (for USDT_TO_KSH) */}
              {activeTab === "KSH_TO_USDT" ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    USDT Wallet Address
                  </label>
                  <input
                    type="text"
                    placeholder="Enter your USDT wallet address to receive funds"
                    value={formData.walletAddress}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        walletAddress: e.target.value,
                      }))
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    required
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    MPesa Number
                  </label>
                  <input
                    type="tel"
                    placeholder="254712345678"
                    value={formData.mpesaNumber}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        mpesaNumber: e.target.value,
                      }))
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Enter your MPesa number without + or spaces to receive KSH
                  </p>
                </div>
              )}

              {/* Quote Details (FR-9, FR-22) */}
              {quote && (
                <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                  <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                    <InformationCircleIcon className="w-5 h-5 text-blue-500" />
                    Exchange Summary
                  </h4>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Exchange Rate:</span>
                      <p className="font-semibold">
                        1 USDT = {quote.rate.toFixed(2)} KSH
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-600">Fees:</span>
                      <p className="font-semibold">
                        KSh {quote.fee.toFixed(2)}
                      </p>
                    </div>
                    <div className="col-span-2">
                      <span className="text-gray-600">
                        Total {activeTab === "KSH_TO_USDT" ? "Cost" : "Payout"}:
                      </span>
                      <p className="font-semibold text-lg">
                        {activeTab === "KSH_TO_USDT"
                          ? `KSh ${quote.toAmount.toFixed(2)}`
                          : `KSh ${quote.fromAmount.toFixed(2)}`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <ClockIcon className="w-4 h-4" />
                    Quote expires at{" "}
                    {new Date(quote.expiresAt).toLocaleTimeString()}
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={!quote || loading || calculating}
                className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white py-4 px-6 rounded-lg transition-colors font-semibold text-lg"
              >
                {calculating ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Calculating...
                  </div>
                ) : loading ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Processing...
                  </div>
                ) : (
                  `Confirm ${activeTab === "KSH_TO_USDT" ? "Buy" : "Sell"}`
                )}
              </button>
            </form>
          </div>
        )}

        {/* Info Section */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <InformationCircleIcon className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-blue-900 mb-1">
                {activeTab === "KSH_TO_USDT" ? "Buying USDT" : "Selling USDT"}
              </h4>
              <p className="text-blue-800 text-sm">
                {activeTab === "KSH_TO_USDT"
                  ? "You will receive USDT in your wallet within 2-5 minutes after MPesa payment confirmation. (FR-10, FR-12)"
                  : "Send USDT to the provided address and receive KSH in your MPesa within 15-30 minutes after blockchain confirmation. (FR-14, FR-16, FR-17)"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
