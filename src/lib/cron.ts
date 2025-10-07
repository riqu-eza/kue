import cron from "node-cron";
import { fetchAndStoreRates } from "./rates";

export function startRateUpdater() {
  // Runs every 10 minutes
  cron.schedule("*/10 * * * *", async () => {
    console.log("⏳ Fetching and updating crypto rates...");
    await fetchAndStoreRates();
    console.log("✅ Rates updated at", new Date().toLocaleTimeString());
  });
}
