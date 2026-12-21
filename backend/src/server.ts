import app from "./app.js";
import prisma from "./lib/prisma.js";
import { startStripeWebhookRecoveryWorker } from "./services/stripeWebhookRecoveryWorker.js";
import "dotenv/config";

async function startServer() {
  try {
    await prisma.$connect();

    console.log("Database connected successfully");
    const server = app.listen(4000, () => {
      console.log("Server running on http://localhost:4000");
    });
    const stopRecoveryWorker = startStripeWebhookRecoveryWorker();
    let shutdownPromise: Promise<void> | null = null;

    const shutdown = (signal: string) => {
      if (shutdownPromise) return shutdownPromise;
      console.log(
        `Received ${signal}; stopping Stripe recovery and HTTP server`,
      );
      const serverClosed = new Promise<void>((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
      shutdownPromise = (async () => {
        try {
          await Promise.all([stopRecoveryWorker(), serverClosed]);
        } finally {
          await prisma.$disconnect();
        }
      })();
      return shutdownPromise;
    };

    for (const signal of ["SIGINT", "SIGTERM"] as const) {
      process.once(signal, () => {
        void shutdown(signal).catch((error: unknown) => {
          console.error("Graceful shutdown failed", error);
          process.exitCode = 1;
        });
      });
    }
  } catch (error) {
    console.error("Database connection failed:", error);
    process.exit(1);
  }
}

startServer();
