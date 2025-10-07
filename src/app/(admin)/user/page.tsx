"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

export default function UsersPage() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetch("/api/admin/users")
      .then(res => res.json())
      .then(data => setUsers(data));
  }, []);

  const handleKycUpdate = async (id: string, status: string) => {
    await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setUsers(users.map(u => u._id === id ? { ...u, kyc: { status } } : u));
  };

  return (
    <div className="p-6">
      <h1 className="text-xl font-semibold mb-4">User Management</h1>
      <table className="w-full border">
        <thead className="bg-gray-100 text-left">
          <tr>
            <th className="p-2">Name</th>
            <th>Email</th>
            <th>KYC</th>
            <th>Role</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u: any) => (
            <tr key={u._id} className="border-t">
              <td className="p-2">{u.name}</td>
              <td>{u.email}</td>
              <td>{u.kyc?.status}</td>
              <td>{u.role}</td>
              <td>
                <Button
                  size="sm"
                  onClick={() =>
                    handleKycUpdate(u._id, u.kyc?.status === "pending" ? "verified" : "pending")
                  }
                >
                  {u.kyc?.status === "pending" ? "Approve" : "Revert"}
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
