import { describe, expect, test, mock } from "bun:test";
import { findExecutable } from "../../index.ts";
import fs from "node:fs/promises";
import path from "node:path";

describe("findExecutable", () => {
  test("returns null when executable not found", async () => {
    const originalPath = process.env.PATH;
    const originalAccess = fs.access;

    process.env.PATH = "/usr/bin:/bin";
    fs.access = mock(() => Promise.reject(new Error("Not found")));

    const result = await findExecutable("nonexistent");
    expect(result).toBeNull();

    process.env.PATH = originalPath;
    fs.access = originalAccess;
  });

  test("finds executable on Windows", async () => {
    const originalPath = process.env.PATH;
    const originalPathExt = process.env.PATHEXT;
    const originalPlatform = process.platform;
    const originalAccess = fs.access;

    process.env.PATH = "C:\\Windows\\System32";
    process.env.PATHEXT = ".exe;.cmd;.bat";
    Object.defineProperty(process, "platform", {
      value: "win32",
      configurable: true,
    });

    fs.access = mock(() => Promise.resolve());

    const result = await findExecutable("test");
    expect(result).toBe(path.join("C:\\Windows\\System32", "test.exe"));

    process.env.PATH = originalPath;
    process.env.PATHEXT = originalPathExt;
    Object.defineProperty(process, "platform", {
      value: originalPlatform,
      configurable: true,
    });
    fs.access = originalAccess;
  });

  test("finds executable on Linux", async () => {
    const originalPath = process.env.PATH;
    const originalPlatform = process.platform;
    const originalAccess = fs.access;

    process.env.PATH = "/usr/bin:/bin";
    Object.defineProperty(process, "platform", {
      value: "linux",
      configurable: true,
    });
    fs.access = mock(() => Promise.resolve());

    const result = await findExecutable("test");
    expect(result).toBe(path.join("/usr/bin", "test"));

    process.env.PATH = originalPath;
    Object.defineProperty(process, "platform", {
      value: originalPlatform,
      configurable: true,
    });
    fs.access = originalAccess;
  });
});
