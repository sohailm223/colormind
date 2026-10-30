import assert from "node:assert/strict";
import test from "node:test";

import { assertPublicHttpUrl, isPrivateIp } from "../lib/publicUrlSafety.mjs";

test("isPrivateIp rejects common private, loopback, link-local, and mapped addresses", () => {
  for (const address of [
    "10.0.0.1",
    "127.0.0.1",
    "169.254.1.10",
    "172.20.0.1",
    "192.168.1.10",
    "100.64.0.1",
    "0.1.2.3",
    "::",
    "::1",
    "::ffff:127.0.0.1",
    "fc00::1",
    "fd12::1",
    "fe80::1",
    "ff02::1",
  ]) {
    assert.equal(isPrivateIp(address), true, `${address} should be private`);
  }

  assert.equal(isPrivateIp("8.8.8.8"), false);
  assert.equal(isPrivateIp("2001:4860:4860::8888"), false);
});

test("assertPublicHttpUrl rejects invalid, non-HTTP, credentialed, and private URLs before fetching", async () => {
  await assert.rejects(assertPublicHttpUrl("not a URL"), /Enter a valid URL/);
  await assert.rejects(assertPublicHttpUrl("ftp://example.com"), /Only public http and https/);
  await assert.rejects(assertPublicHttpUrl("https://user:pass@example.com"), /embedded credentials/);
  await assert.rejects(assertPublicHttpUrl("http://127.0.0.1"), /Private network/);
  await assert.rejects(assertPublicHttpUrl("http://[::ffff:7f00:1]"), /Private network/);
});
