import express from "express";
import dotenv from "dotenv"


dotenv.config()


const app = express();
const PORT = process.env.PORT || 3000;

type HealthStatus = "DOWN" | "UP";

interface Services {
  name: string;
  url: string;
}

interface HealthResult {
  status: HealthStatus;
  lastChecked: string;
}


const services: Services[] = [
  { name: "auth-service", url: process.env.AUTH_SERVICE_URL || "" },
  { name: "user-service", url: process.env.USER_SERVICE_URL || "" },
  { name: "payment-service", url: process.env.PAYMENT_SERVICE_URL || "" },
];

const healthStatus: Record<string, HealthResult> = {};

async function checkServices() {
  for (const service of services) {
    try {
      const res = await fetch(service.url, { method: "GET", signal: AbortSignal.timeout(3000) });
      healthStatus[service.name] = {
        status: res.ok ? "UP" : "DOWN",
        lastChecked: new Date().toISOString(),
      };
    } catch {
      healthStatus[service.name] = {
        status: "DOWN",
        lastChecked: new Date().toISOString(),
      };
    }
  }
}

setInterval(checkServices, 20_000);
checkServices();


app.get("/health", (req, res) => {
  const overallStatus =
    Object.values(healthStatus).some((s) => s.status === "DOWN") ? "DEGRADED" : "HEALTHY";

  res.status(200).json({ status: overallStatus, services: healthStatus });
});

app.listen(PORT, () => console.log(`Health check service running on port ${PORT}`));
