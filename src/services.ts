import express from "express";

function createService(name: string, port: number) {
  const app = express();

  app.get("/health", (req, res) => {
    res.status(200).json({ status: "UP", service: name });
  });

  app.listen(port, () => console.log(`${name} running on port ${port}`));
}

createService("auth-service", 4001);
createService("user-service", 4002);
createService("payment-service", 4003);
