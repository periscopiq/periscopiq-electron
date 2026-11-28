import assert from "node:assert/strict";
import test from "node:test";
import { createElectronAnalytics, detectElectronPlatform } from "../dist/index.js";

function fakeClient() {
  const calls = [];
  const client = { flush: async () => {}, optOut() {}, optIn() {} };
  for (const m of ["view", "feature", "event", "value"]) {
    client[m] = (...args) => calls.push([m, ...args]);
  }
  return { client, calls };
}

test("detectElectronPlatform maps Node platforms", () => {
  assert.equal(detectElectronPlatform("darwin"), "macos");
  assert.equal(detectElectronPlatform("win32"), "windows");
  assert.equal(detectElectronPlatform("Linux"), "linux");
  assert.throws(() => detectElectronPlatform("freebsd"), TypeError);
});

test("funnelStep emits a funnel event", () => {
  const { client, calls } = fakeClient();
  createElectronAnalytics(client).funnelStep("onboarding", "complete");
  assert.deepEqual(calls, [["event", "funnel.onboarding.complete"]]);
});

test("funnelStep rejects invalid names without sending", () => {
  const { client, calls } = fakeClient();
  const a = createElectronAnalytics(client);
  assert.throws(() => a.funnelStep("Bad Name", "x"), TypeError);
  assert.throws(() => a.funnelStep("a".repeat(60), "step"), TypeError);
  assert.equal(calls.length, 0);
});
