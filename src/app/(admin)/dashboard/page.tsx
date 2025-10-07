"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function DashboardPage() {
  const [stats, setStats] = useState({
    users: 0,
    transactions: 0,
    pending: 0,
    revenue: 0,
  });

  const router = useRouter();

  useEffect(() => {
    const fetchStats = async () => {
      const res = await fetch("/api/admin/summary");
      const data = await res.json();
      setStats(data);
    };
    fetchStats();
  }, []);

  const navItems = [
    { id: "users", label: "Users", icon: "👥", path: "/admin/users" },
    { id: "transactions", label: "Transactions", icon: "💳", path: "/admin/transactions" },
    { id: "approvals", label: "Approvals", icon: "⏳", path: "/admin/approvals" },
    { id: "reports", label: "Reports", icon: "📊", path: "/admin/reports" },
    { id: "settings", label: "Settings", icon: "⚙️", path: "/rate" },
  ];

  const statCards = [
    { id: "users", label: "Total Users", value: stats.users, color: "bg-blue-500", icon: "👥" },
    { id: "transactions", label: "Total Transactions", value: stats.transactions, color: "bg-green-500", icon: "💳" },
    { id: "pending", label: "Pending Approvals", value: stats.pending, color: "bg-yellow-500", icon: "⏳" },
    { id: "revenue", label: "Total Revenue", value: `$${stats.revenue}`, color: "bg-purple-500", icon: "💰" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-700">Welcome, Admin</span>
              <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
                👤
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation */}
        <nav className="mb-8">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => router.push(item.path)}
                className="flex flex-col items-center justify-center p-6 bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-200 hover:scale-105 border border-gray-100"
              >
                <span className="text-2xl mb-2">{item.icon}</span>
                <span className="text-sm font-medium text-gray-700">{item.label}</span>
              </button>
            ))}
          </div>
        </nav>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((stat) => (
            <div
              key={stat.id}
              className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow duration-200"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-2">{stat.value}</p>
                </div>
                <div className={`${stat.color} w-12 h-12 rounded-lg flex items-center justify-center`}>
                  <span className="text-white text-xl">{stat.icon}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        {/* <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
              <span className="text-xl mr-3">➕</span>
              <span>Add New User</span>
            </button>
            <button className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
              <span className="text-xl mr-3">📋</span>
              <span>Generate Report</span>
            </button>
            <button className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
              <span className="text-xl mr-3">🔔</span>
              <span>View Notifications</span>
            </button>
          </div>
        </div> */}

        {/* Recent Activity */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mt-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg">
              <div className="flex items-center">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
                <span className="text-sm">New user registration</span>
              </div>
              <span className="text-xs text-gray-500">2 min ago</span>
            </div>
            <div className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg">
              <div className="flex items-center">
                <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
                <span className="text-sm">Transaction completed</span>
              </div>
              <span className="text-xs text-gray-500">5 min ago</span>
            </div>
            <div className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg">
              <div className="flex items-center">
                <span className="w-2 h-2 bg-yellow-500 rounded-full mr-3"></span>
                <span className="text-sm">Pending approval request</span>
              </div>
              <span className="text-xs text-gray-500">10 min ago</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}