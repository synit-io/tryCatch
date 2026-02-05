import { assert, assertEquals } from "@std/assert";
import { tryCatch } from "./mod.ts";

Deno.test("tryCatch sync success", () => {
  const [value, error] = tryCatch(() => 42);
  assertEquals(value, 42);
  assertEquals(error, null);
});

Deno.test("tryCatch sync error", () => {
  const [value, error] = tryCatch(() => {
    throw new Error("boom");
  });

  assertEquals(value, null);
  assert(error instanceof Error);
  assertEquals(error.message, "boom");
});

Deno.test("tryCatch async success", async () => {
  const [value, error] = await tryCatch(Promise.resolve("ok"));
  assertEquals(value, "ok");
  assertEquals(error, null);
});

Deno.test("tryCatch async non-error rejection", async () => {
  const [value, error] = await tryCatch(Promise.reject("nope"));
  assertEquals(value, null);
  assert(error instanceof Error);
  assertEquals(error.message, "Operation failed with a non-error value.");
  assertEquals(error.cause, "nope");
});
