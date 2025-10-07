"use client";
import { useState, useEffect } from 'react';

interface IRate {
  _id?: string;
  source: string;
  pair: string;
  rate: number;
  margin: number;
  effectiveRate: number;
  updatedAt: string;
}

export default function RateManager() {
  const [rates, setRates] = useState<IRate[]>([]);
  const [formData, setFormData] = useState<Omit<IRate, '_id' | 'updatedAt'>>({
    source: 'Binance',
    pair: 'USDT/KES',
    rate: 0,
    margin: 0,
    effectiveRate: 0,
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch all rates
  const fetchRates = async () => {
    try {
      const res = await fetch('/api/rates');
      const data = await res.json();
      setRates(data);
    } catch (error) {
      console.error('Error fetching rates:', error);
    }
  };

  useEffect(() => {
    fetchRates();
  }, []);

  // Calculate effective rate when rate or margin changes
  useEffect(() => {
    const effectiveRate = formData.rate + (formData.rate * formData.margin) / 100;
    setFormData(prev => ({
      ...prev,
      effectiveRate: Number(effectiveRate.toFixed(4))
    }));
  }, [formData.rate, formData.margin]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'source' || name === 'pair' ? value : Number(value)
    }));
  };

  const resetForm = () => {
    setFormData({
      source: 'Binance',
      pair: 'USDT/KES',
      rate: 0,
      margin: 0,
      effectiveRate: 0,
    });
    setEditingId(null);
  };

  // Create new rate
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const url = editingId ? `/api/rates/${editingId}` : '/api/rates';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        resetForm();
        fetchRates();
      } else {
        console.error('Failed to save rate');
      }
    } catch (error) {
      console.error('Error saving rate:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Edit rate
  const handleEdit = (rate: IRate) => {
    setFormData({
      source: rate.source,
      pair: rate.pair,
      rate: rate.rate,
      margin: rate.margin,
      effectiveRate: rate.effectiveRate,
    });
    setEditingId(rate._id);
  };

  // Delete rate
  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this rate?')) return;

    try {
      const res = await fetch(`/api/rates/${id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        fetchRates();
      } else {
        console.error('Failed to delete rate');
      }
    } catch (error) {
      console.error('Error deleting rate:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Exchange Rate Manager</h1>
          <p className="text-gray-600 mt-2">Manage cryptocurrency exchange rates and margins</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Form Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-6">
              {editingId ? 'Edit Rate' : 'Add New Rate'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Source Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Source
                </label>
                <select
                  name="source"
                  value={formData.source}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  required
                >
                  <option value="Binance">Binance</option>
                  <option value="Coinbase">Coinbase</option>
                  <option value="Kraken">Kraken</option>
                  <option value="LocalBitcoins">LocalBitcoins</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Trading Pair Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Trading Pair
                </label>
                <select
                  name="pair"
                  value={formData.pair}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  required
                >
                  <option value="USDT/KES">USDT/KES</option>
                  <option value="BTC/USDT">BTC/USDT</option>
                  <option value="ETH/USDT">ETH/USDT</option>
                  <option value="USDC/KES">USDC/KES</option>
                  <option value="BTC/KES">BTC/KES</option>
                </select>
              </div>

              {/* Base Rate Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Base Rate
                </label>
                <input
                  type="number"
                  name="rate"
                  value={formData.rate}
                  onChange={handleInputChange}
                  step="0.0001"
                  min="0"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  placeholder="Enter base exchange rate"
                  required
                />
              </div>

              {/* Margin Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Margin Percentage (%)
                </label>
                <input
                  type="number"
                  name="margin"
                  value={formData.margin}
                  onChange={handleInputChange}
                  step="0.01"
                  min="0"
                  max="100"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  placeholder="Enter margin percentage"
                  required
                />
              </div>

              {/* Effective Rate Display */}
              <div className="bg-gray-50 rounded-lg p-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Effective Rate (Calculated)
                </label>
                <div className="text-2xl font-bold text-green-600">
                  {formData.effectiveRate.toLocaleString(undefined, {
                    minimumFractionDigits: 4,
                    maximumFractionDigits: 4,
                  })}
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  Base rate + margin applied
                </p>
              </div>

              {/* Form Actions */}
              <div className="flex space-x-3 pt-4">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                >
                  {isLoading ? 'Saving...' : editingId ? 'Update Rate' : 'Add Rate'}
                </button>

                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors font-medium"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Rates List Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-6">
              Current Rates ({rates.length})
            </h2>

            {rates.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-gray-400 text-6xl mb-4">💱</div>
                <p className="text-gray-500">No rates found. Add your first rate above.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {rates.map((rate) => (
                  <div
                    key={rate._id}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <span className="text-2xl">💹</span>
                        <div>
                          <h3 className="font-semibold text-gray-900">{rate.pair}</h3>
                          <p className="text-sm text-gray-500">{rate.source}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-green-600">
                          {rate.effectiveRate.toLocaleString(undefined, {
                            minimumFractionDigits: 4,
                            maximumFractionDigits: 4,
                          })}
                        </div>
                        <div className="text-sm text-gray-500">
                          Margin: {rate.margin}%
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-sm text-gray-600">
                      <span>Base: {rate.rate}</span>
                      <span>
                        Updated: {new Date(rate.updatedAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="flex space-x-2 mt-3 pt-3 border-t border-gray-100">
                      <button
                        onClick={() => handleEdit(rate)}
                        className="flex-1 bg-blue-50 text-blue-700 py-2 px-3 rounded text-sm hover:bg-blue-100 transition-colors font-medium"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(rate._id!)}
                        className="flex-1 bg-red-50 text-red-700 py-2 px-3 rounded text-sm hover:bg-red-100 transition-colors font-medium"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}