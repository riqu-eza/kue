import { startRateUpdater } from "@/lib/cron";

// Start the background updater
startRateUpdater();

export default function init() {
  console.log("🚀 Cron Job Initialized");
}
