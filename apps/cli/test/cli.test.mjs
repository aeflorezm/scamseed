import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

const cliPath = fileURLToPath(new URL("../dist/index.js", import.meta.url));

describe("scamseed CLI", () => {
  it("prints help without touching the network", async () => {
    const result = await runCli(["--help"]);

    assert.equal(result.code, 0);
    assert.match(result.stdout, /ScamSeed v0\.1/);
    assert.match(result.stdout, /scamseed scan <url-or-domain>/);
    assert.match(result.stdout, /--html report\.html/);
  });

  it("fails fast when scan target is missing", async () => {
    const result = await runCli(["scan"]);

    assert.equal(result.code, 1);
    assert.match(result.stderr, /Missing target/);
  });

  it("fails fast for unknown commands", async () => {
    const result = await runCli(["wat"]);

    assert.equal(result.code, 1);
    assert.match(result.stderr, /Unknown command: wat/);
  });

  it("fails fast when html output path is missing", async () => {
    const result = await runCli(["scan", "nequi-bono.test", "--html"]);

    assert.equal(result.code, 1);
    assert.match(result.stderr, /Missing HTML output path/);
  });
});

function runCli(args) {
  return new Promise((resolve) => {
    execFile(process.execPath, [cliPath, ...args], (error, stdout, stderr) => {
      resolve({
        code: typeof error?.code === "number" ? error.code : 0,
        stdout,
        stderr
      });
    });
  });
}
