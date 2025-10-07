"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    fetch("/api/admin/transactions")
      .then(res => res.json())
      .then(data => setTransactions(data));
  }, []);

  const handleStatusChange = async (id: string, status: string) => {
    await fetch(`/api/admin/transactions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setTransactions(transactions.map(t => t._id === id ? { ...t, status } : t));
  };

  const exportCSV = () => {
    const csv = [
      ["Date", "User", "Type", "Amount KSH", "Amount USDT", "Status"].join(","),
      ...transactions.map((t: any) =>
        [new Date(t.createdAt).toLocaleString(), t.userId?.name, t.type, t.amountKSH, t.amountUSDT, t.status].join(",")
      ),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "transactions.csv";
    a.click();
  };

  return (
    <div className="p-6">
      <div className="flex justify-between mb-4">
        <h1 className="text-xl font-semibold">Transactions</h1>
        <Button onClick={exportCSV}>Export CSV</Button>
      </div>
      <table className="w-full border">
        <thead className="bg-gray-100">
          <tr>
            <th>Date</th>
            <th>User</th>
            <th>Type</th>
            <th>KSH</th>
            <th>USDT</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((t: any) => (
            <tr key={t._id} className="border-t">
              <td>{new Date(t.createdAt).toLocaleString()}</td>
              <td>{t.userId?.name}</td>
              <td>{t.type}</td>
              <td>{t.amountKSH}</td>
              <td>{t.amountUSDT}</td>
              <td>{t.status}</td>
              <td>
                {t.status === "pending" && (
                  <>
                    <Button
                      size="sm"
                      className="mr-2 bg-green-600"
                      onClick={() => handleStatusChange(t._id, "approved")}
                    >
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      className="bg-red-600"
                      onClick={() => handleStatusChange(t._id, "rejected")}
                    >
                      Reject
                    </Button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
