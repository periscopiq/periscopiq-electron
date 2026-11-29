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

test("analytics methods preserve arguments and client context", async () => {
  const calls = [];
  const client = {
    flush() {
      calls.push(["flush", this === client]);
      return Promise.resolve();
    },
    optOut() {
      calls.push(["optOut", this === client]);
    },
    optIn() {
      calls.push(["optIn", this === client]);
    },
  };
  for (const method of ["view", "feature", "event", "value"]) {
    client[method] = function (...args) {
      calls.push([method, this === client, ...args]);
    };
  }

  const analytics = createElectronAnalytics(client);
  const options = { ts: 60, params: { source: "menu" } };
  analytics.view("home", options);
  analytics.feature("export", options);
  analytics.event("export.complete", options);
  analytics.value("items.exported", 2, options);
  analytics.optOut();
  analytics.optIn();
  await analytics.flush();

  assert.deepEqual(calls, [
    ["view", true, "home", options],
    ["feature", true, "export", options],
    ["event", true, "export.complete", options],
    ["value", true, "items.exported", 2, options],
    ["optOut", true],
    ["optIn", true],
    ["flush", true],
  ]);
});

test("flush forwards rejected promises to its caller", async () => {
  const failure = new Error("flush failed");
  const { client } = fakeClient();
  client.flush = () => Promise.reject(failure);

  await assert.rejects(createElectronAnalytics(client).flush(), failure);
});

test("funnelStep rejects invalid names without sending", () => {
  const { client, calls } = fakeClient();
  const a = createElectronAnalytics(client);
  assert.throws(() => a.funnelStep("Bad Name", "x"), TypeError);
  assert.throws(() => a.funnelStep("a".repeat(60), "step"), TypeError);
  assert.equal(calls.length, 0);
});
