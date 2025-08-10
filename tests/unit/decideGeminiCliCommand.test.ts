import { describe, expect, test, mock, beforeEach, afterEach } from "bun:test";
import { decideGeminiCliCommand } from "../../index.ts";
import fs from "node:fs/promises";
import path from "node:path";

describe("decideGeminiCliCommand", () => {
  let originalPath: string | undefined;
  let originalPlatform: string;
  let originalAccess: typeof fs.access;

  beforeEach(() => {
    originalPath = process.env.PATH;
    originalPlatform = process.platform;
    originalAccess = fs.access;

    // Tests are based on a Linux environment (for Windows)
    process.env.PATH = "/usr/bin:/bin";
    Object.defineProperty(process, "platform", {
      value: "linux",
      configurable: true,
    });
  });

  afterEach(() => {
    process.env.PATH = originalPath;
    Object.defineProperty(process, "platform", {
      value: originalPlatform,
      configurable: true,
    });
    fs.access = originalAccess;
  });

  test("throws error when gemini not found and allowNpx is false", async () => {
    fs.access = mock(() => Promise.reject(new Error("Not found")));

    await expect(decideGeminiCliCommand(false)).rejects.toThrow(
      "gemini not found globally and --allow-npx option not specified.",
    );
  });

  test("returns npx command when gemini not found and allowNpx is true", async () => {
    fs.access = mock(() => Promise.reject(new Error("Not found")));

    const result = await decideGeminiCliCommand(true);

    expect(result.command).toBe("npx");
    expect(result.initialArgs).toEqual([
      "https://github.com/google-gemini/gemini-cli",
    ]);
  });

  test("returns gemini command when gemini is found", async () => {
    fs.access = mock(() => Promise.resolve());

    const result = await decideGeminiCliCommand(false);

    expect(result.command).toBe(path.join("/usr/bin", "gemini"));
    expect(result.initialArgs).toEqual([]);
  });
});
