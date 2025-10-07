"use client";

import Link from "next/link";
import { 
  ArrowPathIcon, 
  ShieldCheckIcon, 
  BoltIcon, 
  CurrencyDollarIcon,
  DevicePhoneMobileIcon,
  ChartBarIcon
} from "@heroicons/react/24/outline";

export default function HomePage() {
  const features = [
    {
      icon: BoltIcon,
      title: "Instant Settlement",
      description: "Get your USDT or KSH within minutes, not days"
    },
    {
      icon: ShieldCheckIcon,
      description: "Bank-level security with encrypted transactions"
    },
    {
      icon: DevicePhoneMobileIcon,
      title: "MPesa Integration",
      description: "Seamlessly exchange with your MPesa wallet"
    },
    {
      icon: ArrowPathIcon,
      title: "24/7 Service",
      description: "Exchange anytime, day or night"
    },
    {
      icon: CurrencyDollarIcon,
      title: "Best Rates",
      description: "Competitive rates with no hidden fees"
    },
    {
      icon: ChartBarIcon,
      title: "Live Tracking",
      description: "Real-time rate updates and transaction status"
    }
  ];

  const stats = [
    { value: "50K+", label: "Transactions" },
    { value: "99.9%", label: "Success Rate" },
    { value: "< 5min", label: "Average Processing" },
    { value: "0", label: "Hidden Fees" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Navigation */}
      <nav className="border-b border-gray-200 bg-white/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0 font-bold text-2xl text-green-600">
                KSH↔USDT
              </div>
            </div>
            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-4">
                <Link href="/rates" className="text-gray-700 hover:text-green-600 px-3 py-2 transition-colors">
                  Live Rates
                </Link>
                <Link href="/about" className="text-gray-700 hover:text-green-600 px-3 py-2 transition-colors">
                  How It Works
                </Link>
                <Link href="/support" className="text-gray-700 hover:text-green-600 px-3 py-2 transition-colors">
                  Support
                </Link>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/login" className="text-gray-700 hover:text-green-600 font-medium transition-colors">
                Sign In
              </Link>
              <Link href="/exchange" className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg transition-colors font-medium">
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
          <div className="text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-green-100 text-green-800 px-4 py-2 rounded-full text-sm font-medium mb-8">
              <ShieldCheckIcon className="w-4 h-4" />
              Trusted by thousands of Kenyans
            </div>

            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
              Exchange <span className="text-green-600">KSH</span> to{" "}
              <span className="text-blue-500">USDT</span> Instantly
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto mb-8 leading-relaxed">
              The fastest and most secure way to convert between Kenyan Shillings and USDT 
              using MPesa. No banks, no delays, just instant crypto access.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row justify-center gap-4 mb-12">
              <Link
                href="/exchange"
                className="bg-green-600 hover:bg-green-700 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center justify-center gap-3"
              >
                <BoltIcon className="w-6 h-6" />
                Start Exchange Now
              </Link>
              <Link
                href="/rates"
                className="border-2 border-green-600 text-green-700 hover:bg-green-600 hover:text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-200 flex items-center justify-center gap-3"
              >
                <CurrencyDollarIcon className="w-6 h-6" />
                View Live Rates
              </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-2xl mx-auto">
              {stats.map((stat, index) => (
                <div key={index} className="text-center">
                  <div className="text-2xl md:text-3xl font-bold text-gray-900">{stat.value}</div>
                  <div className="text-gray-600 text-sm md:text-base">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Background Pattern */}
        <div className="absolute top-0 right-0 -z-10 opacity-10">
          <div className="w-96 h-96 bg-green-500 rounded-full blur-3xl"></div>
        </div>
        <div className="absolute bottom-0 left-0 -z-10 opacity-10">
          <div className="w-96 h-96 bg-blue-500 rounded-full blur-3xl"></div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose Our Exchange?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              We&#39;ve built the most reliable platform for Kenyans to access cryptocurrency
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="bg-gray-50 rounded-2xl p-6 hover:shadow-lg transition-all duration-300 hover:transform hover:-translate-y-2">
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-gradient-to-r from-green-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              How It Works in 3 Simple Steps
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-green-600 text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                1
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Select Amount</h3>
              <p className="text-gray-600">
                Choose how much KSH you want to exchange or how much USDT you need
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-green-600 text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                2
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">MPesa Payment</h3>
              <p className="text-gray-600">
                Send KSH via MPesa to our secure payment number
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-green-600 text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                3
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Receive Instantly</h3>
              <p className="text-gray-600">
                Get your USDT delivered to your wallet within minutes
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-20 bg-green-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Start Exchanging?
          </h2>
          <p className="text-xl text-green-100 mb-8">
            Join thousands of Kenyans who trust our platform for their crypto needs
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              href="/exchange"
              className="bg-white text-green-600 hover:bg-gray-100 px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:scale-105"
            >
              Exchange Now
            </Link>
            <Link
              href="/rates"
              className="border-2 border-white text-white hover:bg-white hover:text-green-600 px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-200"
            >
              Check Rates
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex justify-center items-center gap-3 mb-4">
              <div className="font-bold text-2xl text-green-400">KSH↔USDT</div>
            </div>
            <p className="text-gray-400 mb-6">
              The most trusted KSH to USDT exchange platform in Kenya
            </p>
            <div className="flex justify-center gap-6 mb-6">
              <Link href="/privacy" className="text-gray-400 hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <Link href="/terms" className="text-gray-400 hover:text-white transition-colors">
                Terms of Service
              </Link>
              <Link href="/support" className="text-gray-400 hover:text-white transition-colors">
                Support
              </Link>
            </div>
            <div className="text-gray-500 text-sm">
              &copy; {new Date().getFullYear()} KSH-USDT Exchange. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}