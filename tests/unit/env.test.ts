import { afterEach, describe, expect, it } from "vitest";
import { getAppEnv, getDbEnv, getPaypalEnv, resetEnvCacheForTests } from "@/lib/env";

const touched = [
  "NEXT_PUBLIC_BASE_URL",
  "MONGODB_URI",
  "PAYPAL_CLIENT_ID",
  "PAYPAL_CLIENT_SECRET",
  "PAYPAL_WEBHOOK_ID",
  "PAYPAL_ENV",
] as const;

const saved = new Map<string, string | undefined>();

function setEnv(key: (typeof touched)[number], value: string | undefined) {
  if (!saved.has(key)) saved.set(key, process.env[key]);
  if (value === undefined) {
    delete process.env[key];
  } else {
    process.env[key] = value;
  }
}

afterEach(() => {
  for (const key of touched) {
    const original = saved.get(key);
    if (original === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = original;
    }
  }
  saved.clear();
  resetEnvCacheForTests();
});

describe("env validation", () => {
  it("throws a helpful error when a group is incomplete", () => {
    setEnv("MONGODB_URI", undefined);
    expect(() => getDbEnv()).toThrow(/MONGODB_URI/);
    expect(() => getDbEnv()).toThrow(/\.env\.example/);
  });

  it("returns validated values when set", () => {
    setEnv("MONGODB_URI", "mongodb+srv://user:pass@cluster.example.net/moey");
    expect(getDbEnv().MONGODB_URI).toContain("mongodb+srv://");
  });

  it("validates the base URL format", () => {
    setEnv("NEXT_PUBLIC_BASE_URL", "not-a-url");
    expect(() => getAppEnv()).toThrow(/NEXT_PUBLIC_BASE_URL/);
  });

  it("applies defaults inside a group", () => {
    setEnv("PAYPAL_CLIENT_ID", "id");
    setEnv("PAYPAL_CLIENT_SECRET", "secret");
    setEnv("PAYPAL_WEBHOOK_ID", "wh-id");
    setEnv("PAYPAL_ENV", undefined);
    expect(getPaypalEnv().PAYPAL_ENV).toBe("sandbox");
  });
});
