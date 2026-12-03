import { test } from "node:test";
import assert from "node:assert/strict";
import { getDeviceLocation, locationErrorMessage } from "../src/services/location/device-location.ts";

function browser(t, responses, secure = true, supported = true) {
  const calls = [];
  const descriptors = ["window", "navigator"].map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]);
  Object.defineProperty(globalThis, "window", { configurable: true, value: { isSecureContext: secure } });
  Object.defineProperty(globalThis, "navigator", { configurable: true, value: supported ? {
    geolocation: { getCurrentPosition(resolve, reject, options) {
      calls.push(options);
      const response = responses.shift();
      if (response?.code) reject(response);
      else resolve(response);
    } },
  } : {} });
  t.after(() => {
    for (const [key, descriptor] of descriptors) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  });
  return calls;
}

const position = { coords: { latitude: 26.9, longitude: 75.8, accuracy: 50 } };

test("replaces a coarse city estimate with a more precise fresh reading", async t => {
  const coarse = { coords: { latitude: 26.9, longitude: 75.8, accuracy: 20000 } };
  const precise = { coords: { latitude: 28.3, longitude: 75.6, accuracy: 40 } };
  const calls = browser(t, [coarse, precise]);
  assert.equal(await getDeviceLocation(), precise);
  assert.equal(calls.length, 2);
  assert.ok(calls.every(options => options.maximumAge === 0 && options.enableHighAccuracy));
});

test("does not replace an estimate with a less accurate reading", async t => {
  const first = { coords: { ...position.coords, accuracy: 500 } };
  const worse = { coords: { ...position.coords, accuracy: 5000 } };
  browser(t, [first, worse]);
  assert.equal(await getDeviceLocation(), first);
});

test("retains an available estimate when refinement times out", async t => {
  const first = { coords: { ...position.coords, accuracy: 500 } };
  const calls = browser(t, [first, { code: 3 }]);
  assert.equal(await getDeviceLocation(), first);
  assert.equal(calls.length, 2);
});

test("returns a successful device estimate with its original accuracy", async t => {
  const calls = browser(t, [position]);
  assert.equal(await getDeviceLocation(), position);
  assert.equal(calls.length, 1);
});

for (const code of [2, 3]) {
  test(`recovers from location failure ${code} using the lower-accuracy fallback`, async t => {
    const calls = browser(t, [{ code }, position]);
    assert.equal(await getDeviceLocation(), position);
    assert.equal(calls.length, 2);
    assert.equal(calls[1].enableHighAccuracy, false);
    assert.equal(calls[1].maximumAge, 0);
    assert.ok(calls[1].timeout < Infinity);
  });
}

test("does not retry permission denial", async t => {
  const calls = browser(t, [{ code: 1 }]);
  await assert.rejects(getDeviceLocation(), error => error.code === 1);
  assert.equal(calls.length, 1);
  assert.match(locationErrorMessage({ code: 1 }), /browser settings/);
});

test("reports fallback failure without indefinite retries", async t => {
  const calls = browser(t, [{ code: 3 }, { code: 2 }]);
  await assert.rejects(getDeviceLocation(), error => error.code === 2);
  assert.equal(calls.length, 2);
  assert.match(locationErrorMessage({ code: 2 }), /manually/);
});

test("explains insecure connections before requesting location", async t => {
  const calls = browser(t, [], false);
  await assert.rejects(getDeviceLocation(), /HTTPS or localhost/);
  assert.equal(calls.length, 0);
});

test("offers manual selection for unsupported browsers", async t => {
  browser(t, [], true, false);
  await assert.rejects(getDeviceLocation(), /Search an address/);
});
