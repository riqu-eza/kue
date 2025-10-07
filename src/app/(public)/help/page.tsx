"use client";

import { useState } from "react";
import {
  QuestionMarkCircleIcon,
  PhoneIcon,
  EnvelopeIcon,
  ChatBubbleLeftRightIcon,
  ClockIcon,
  ShieldCheckIcon,
  ArrowPathIcon,
  UserGroupIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon
} from "@heroicons/react/24/outline";

export default function HelpPage() {
  const [activeCategory, setActiveCategory] = useState("general");
  const [searchTerm, setSearchTerm] = useState("");

  const faqCategories = {
    general: [
      {
        q: "How do I exchange KSH to USDT?",
        a: "Go to the Exchange page, enter the amount in KSH, confirm the transaction details, and complete the MPesa payment. You'll receive USDT in your wallet within 2-5 minutes after payment confirmation.",
      },
      {
        q: "Is there a minimum or maximum exchange amount?",
        a: "Minimum exchange: 500 KSH. Maximum exchange: 500,000 KSH per transaction. Higher limits available for verified users.",
      },
      {
        q: "How long do transactions take?",
        a: "Most transactions are completed within 2-5 minutes. During high traffic periods, it may take up to 15 minutes.",
      },
    ],
    technical: [
      {
        q: "What networks are supported for USDT?",
        a: "We support TRC20 (Tron), ERC20 (Ethereum), and BEP20 (Binance Smart Chain) networks. TRC20 is recommended for lower fees.",
      },
      {
        q: "What if my transaction fails?",
        a: "Failed transactions are automatically refunded within 24 hours. Contact support if you don't receive your refund.",
      },
      {
        q: "Why is my transaction pending?",
        a: "Pending transactions usually clear within 15 minutes. If it takes longer, check your email for updates or contact our support team.",
      },
    ],
    fees: [
      {
        q: "What are the exchange fees?",
        a: "We charge a transparent 1.5% exchange fee on all transactions. No hidden charges - the rate you see is what you get.",
      },
      {
        q: "Are there any network fees?",
        a: "Standard blockchain network fees apply for USDT transfers. These vary by network and are shown before confirmation.",
      },
      {
        q: "Do you charge for deposits or withdrawals?",
        a: "No deposit fees. Withdrawal fees depend on the network used for USDT transfers.",
      },
    ],
    security: [
      {
        q: "Is KYC verification required?",
        a: "Basic verification is required for all users. Enhanced KYC is required for transactions above 100,000 KSH daily.",
      },
      {
        q: "How is my data protected?",
        a: "We use bank-level encryption, secure cold storage for funds, and comply with Kenyan data protection regulations.",
      },
      {
        q: "What if I enter wrong wallet address?",
        a: "Always double-check your wallet address. Transactions to wrong addresses cannot be reversed. We're not liable for user errors.",
      },
    ],
  };

  const contactMethods = [
    {
      icon: ChatBubbleLeftRightIcon,
      title: "Live Chat",
      description: "24/7 instant support",
      response: "Instant",
      action: "Start Chat",
      color: "green",
    },
    {
      icon: PhoneIcon,
      title: "Phone Support",
      description: "Call our support line",
      response: "Within 2 minutes",
      action: "+254 700 123 456",
      color: "blue",
    },
    {
      icon: EnvelopeIcon,
      title: "Email Support",
      description: "Send us a detailed message",
      response: "Within 4 hours",
      action: "support@kshusdt.com",
      color: "purple",
    },
  ];

  const filteredFAQs = faqCategories[activeCategory].filter(faq =>
    faq.q.toLowerCase().includes(searchTerm.toLowerCase()) ||
    faq.a.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <QuestionMarkCircleIcon className="w-8 h-8 text-green-600" />
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
              Help & Support Center
            </h1>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Get instant help with exchanges, account issues, and more. We're here to support you 24/7.
          </p>
        </div>

        {/* Contact Methods */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {contactMethods.map((method, index) => (
            <div key={index} className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 text-center hover:shadow-xl transition-shadow">
              <div className={`w-12 h-12 ${{
                green: 'bg-green-100 text-green-600',
                blue: 'bg-blue-100 text-blue-600',
                purple: 'bg-purple-100 text-purple-600'
              }[method.color]} rounded-xl flex items-center justify-center mx-auto mb-4`}>
                <method.icon className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{method.title}</h3>
              <p className="text-gray-600 text-sm mb-3">{method.description}</p>
              <div className="flex items-center justify-center gap-1 text-sm text-gray-500 mb-4">
                <ClockIcon className="w-4 h-4" />
                Response: {method.response}
              </div>
              <button className={`w-full ${{
                green: 'bg-green-600 hover:bg-green-700',
                blue: 'bg-blue-600 hover:bg-blue-700',
                purple: 'bg-purple-600 hover:bg-purple-700'
              }[method.color]} text-white py-2 px-4 rounded-lg transition-colors font-medium`}>
                {method.action}
              </button>
            </div>
          ))}
        </div>

        {/* Search */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 mb-8">
          <div className="max-w-2xl mx-auto">
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-2">
              Search for help
            </label>
            <div className="relative">
              <QuestionMarkCircleIcon className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                id="search"
                placeholder="Type your question here..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Categories Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 sticky top-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <UserGroupIcon className="w-5 h-5 text-green-600" />
                Categories
              </h3>
              <nav className="space-y-2">
                {Object.keys(faqCategories).map((category) => (
                  <button
                    key={category}
                    onClick={() => setActiveCategory(category)}
                    className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                      activeCategory === category
                        ? 'bg-green-100 text-green-700 font-medium'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </button>
                ))}
              </nav>

              {/* Quick Stats */}
              <div className="mt-8 pt-6 border-t border-gray-200">
                <h4 className="text-sm font-medium text-gray-900 mb-3">Support Stats</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Avg. Response Time</span>
                    <span className="font-medium text-green-600">2 min</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Success Rate</span>
                    <span className="font-medium text-green-600">99.8%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Available</span>
                    <span className="font-medium text-green-600">24/7</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* FAQ Content */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
              <div className="border-b border-gray-200 px-6 py-4">
                <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                  {activeCategory === 'general' && <QuestionMarkCircleIcon className="w-5 h-5 text-green-600" />}
                  {activeCategory === 'technical' && <ArrowPathIcon className="w-5 h-5 text-blue-600" />}
                  {activeCategory === 'fees' && <CurrencyDollarIcon className="w-5 h-5 text-yellow-600" />}
                  {activeCategory === 'security' && <ShieldCheckIcon className="w-5 h-5 text-red-600" />}
                  {activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1)} Questions
                </h2>
              </div>

              <div className="p-6">
                {filteredFAQs.length === 0 ? (
                  <div className="text-center py-8">
                    <ExclamationTriangleIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No questions found matching your search.</p>
                    <button
                      onClick={() => setSearchTerm('')}
                      className="mt-2 text-green-600 hover:text-green-700 font-medium"
                    >
                      Clear search
                    </button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {filteredFAQs.map((faq, index) => (
                      <div
                        key={index}
                        className="border border-gray-200 rounded-xl hover:border-green-300 transition-colors"
                      >
                        <div className="p-6">
                          <div className="flex items-start gap-4">
                            <div className="flex-shrink-0">
                              <QuestionMarkCircleIcon className="w-5 h-5 text-green-600 mt-1" />
                            </div>
                            <div className="flex-1">
                              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                                {faq.q}
                              </h3>
                              <p className="text-gray-600 leading-relaxed">{faq.a}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Emergency Banner */}
            <div className="mt-6 bg-red-50 border border-red-200 rounded-2xl p-6">
              <div className="flex items-start gap-4">
                <ExclamationTriangleIcon className="w-6 h-6 text-red-600 flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-semibold text-red-900 mb-2">Emergency Support</h4>
                  <p className="text-red-800 text-sm mb-3">
                    If you're experiencing issues with a transaction or suspect fraudulent activity, 
                    contact our emergency support line immediately.
                  </p>
                  <div className="flex items-center gap-4">
                    <span className="font-mono font-semibold text-red-900">+254 711 123 456</span>
                    <span className="text-red-700 text-sm">Available 24/7</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Still Need Help */}
            <div className="mt-6 bg-green-50 border border-green-200 rounded-2xl p-6">
              <div className="flex items-start gap-4">
                <CheckCircleIcon className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-semibold text-green-900 mb-2">Still Need Help?</h4>
                  <p className="text-green-800 text-sm">
                    Can't find what you're looking for? Our support team is ready to help you 
                    with any questions or issues you might have.
                  </p>
                  <div className="flex gap-3 mt-4">
                    <button className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg transition-colors font-medium">
                      Contact Support
                    </button>
                    <button className="border border-green-600 text-green-700 hover:bg-green-600 hover:text-white px-6 py-2 rounded-lg transition-colors font-medium">
                      Schedule Call
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}