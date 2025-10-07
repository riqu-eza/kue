"use client";
import { useEffect, useState } from "react";
import { Button, Input } from "@/components/ui";

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    exchangeRate: 0,
    feePercent: 0,
    mpesaTill: "",
    usdtWallet: "",
  });

  useEffect(() => {
    fetch("/api/admin/settings")
      .then(res => res.json())
      .then(data => setSettings(data));
  }, []);

  const handleSave = async () => {
    await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    alert("Settings saved!");
  };

  return (
    <div className="p-6 max-w-lg space-y-4">
      <h1 className="text-xl font-semibold mb-2">System Settings</h1>

      <label>Exchange Rate</label>
      <Input
        value={settings.exchangeRate}
        onChange={e => setSettings({ ...settings, exchangeRate: +e.target.value })}
      />

      <label>Fee Percent (%)</label>
      <Input
        value={settings.feePercent}
        onChange={e => setSettings({ ...settings, feePercent: +e.target.value })}
      />

      <label>M-Pesa Till</label>
      <Input
        value={settings.mpesaTill}
        onChange={e => setSettings({ ...settings, mpesaTill: e.target.value })}
      />

      <label>USDT Wallet</label>
      <Input
        value={settings.usdtWallet}
        onChange={e => setSettings({ ...settings, usdtWallet: e.target.value })}
      />

      <Button onClick={handleSave} className="w-full bg-blue-600">
        Save Changes
      </Button>
    </div>
  );
}
