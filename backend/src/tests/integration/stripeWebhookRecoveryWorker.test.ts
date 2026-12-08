import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ recover: vi.fn() }));

vi.mock("../../services/stripeWebhookEventServices.js", () => ({
  recoverDueStripeWebhookEvents: mocks.recover,
}));

import { startStripeWebhookRecoveryWorker } from "../../services/stripeWebhookRecoveryWorker.js";

describe("Stripe webhook recovery worker lifecycle", () => {
  let stopWorker: (() => Promise<void>) | null = null;

  beforeEach(() => {
    vi.useFakeTimers();
    mocks.recover.mockReset().mockResolvedValue(0);
  });

  afterEach(async () => {
    if (stopWorker) await stopWorker();
    stopWorker = null;
    vi.useRealTimers();
  });

  it("runs an immediate and periodic recovery poll", async () => {
    stopWorker = startStripeWebhookRecoveryWorker(1000);
    await Promise.resolve();
    expect(mocks.recover).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(1000);
    expect(mocks.recover).toHaveBeenCalledTimes(2);
  });

  it("does not overlap polling cycles", async () => {
    let resolveCycle!: () => void;
    mocks.recover.mockImplementationOnce(() => new Promise<void>((resolve) => {
      resolveCycle = resolve;
    }));
    stopWorker = startStripeWebhookRecoveryWorker(100);
    await Promise.resolve();

    await vi.advanceTimersByTimeAsync(500);
    expect(mocks.recover).toHaveBeenCalledTimes(1);

    resolveCycle();
    await Promise.resolve();
    await vi.advanceTimersByTimeAsync(100);
    expect(mocks.recover).toHaveBeenCalledTimes(2);
  });

  it("stops the timer and waits for an active poll to finish", async () => {
    let resolveCycle!: () => void;
    mocks.recover.mockImplementationOnce(() => new Promise<void>((resolve) => {
      resolveCycle = resolve;
    }));
    stopWorker = startStripeWebhookRecoveryWorker(100);
    await Promise.resolve();
    let stopped = false;
    const stopping = stopWorker().then(() => { stopped = true; });

    await vi.advanceTimersByTimeAsync(500);
    expect(mocks.recover).toHaveBeenCalledTimes(1);
    expect(stopped).toBe(false);

    resolveCycle();
    await stopping;
    expect(stopped).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("catches worker errors and continues polling", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.recover.mockRejectedValueOnce(new Error("database down"));
    stopWorker = startStripeWebhookRecoveryWorker(100);
    await Promise.resolve();
    await Promise.resolve();
    expect(log).toHaveBeenCalledWith("Stripe webhook recovery poll failed", {
      message: "database down",
    });

    await vi.advanceTimersByTimeAsync(100);
    expect(mocks.recover).toHaveBeenCalledTimes(2);
    log.mockRestore();
  });
});
