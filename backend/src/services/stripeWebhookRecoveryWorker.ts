import { recoverDueStripeWebhookEvents } from "./stripeWebhookEventServices.js";

const DEFAULT_POLL_INTERVAL_MS = 30_000;

let stopActiveWorker: (() => Promise<void>) | null = null;

/** Starts one bounded recovery poller per application process. */
export const startStripeWebhookRecoveryWorker = (pollIntervalMs = DEFAULT_POLL_INTERVAL_MS) => {
  if (stopActiveWorker) return stopActiveWorker;

  let stopped = false;
  let activeCycle: Promise<void> | null = null;
  let timer: NodeJS.Timeout;

  const runCycle = () => {
    if (stopped || activeCycle) return activeCycle;
    activeCycle = recoverDueStripeWebhookEvents()
      .then(() => undefined)
      .catch((error: unknown) => {
        console.error("Stripe webhook recovery poll failed", {
          message: error instanceof Error ? error.message : "Unknown worker error",
        });
      })
      .finally(() => {
        activeCycle = null;
      });
    return activeCycle;
  };

  const stop = async () => {
    if (!stopped) {
      stopped = true;
      clearInterval(timer);
    }
    if (activeCycle) await activeCycle;
    if (stopActiveWorker === stop) stopActiveWorker = null;
  };

  stopActiveWorker = stop;
  timer = setInterval(() => { void runCycle(); }, pollIntervalMs);
  timer.unref();
  void runCycle();
  return stop;
};
