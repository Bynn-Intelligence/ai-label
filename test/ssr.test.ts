// @vitest-environment node
import { expect, it } from "vitest";

it("loads without a browser, for server rendering, and does nothing", async () => {
  const mod = await import("../src/index");
  expect(() => mod.start()).not.toThrow();
  expect(() => mod.stop()).not.toThrow();
  expect(mod.labels().size).toBe(0);
});
