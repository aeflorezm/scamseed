#!/usr/bin/env node

import { writeFile } from "node:fs/promises";
import { formatHtmlReport, formatTerminalReport, scanTarget } from "@scamseed/core";

type CliOptions = {
  command?: string;
  target?: string;
  htmlPath?: string;
  htmlRequested: boolean;
  json: boolean;
  help: boolean;
};

async function main(argv: string[]): Promise<void> {
  const options = parseArgs(argv);

  if (options.help || !options.command) {
    printHelp();
    return;
  }

  if (options.command !== "scan") {
    throw new Error(`Unknown command: ${options.command}`);
  }

  if (!options.target) {
    throw new Error("Missing target. Usage: scamseed scan <url-or-domain>");
  }

  if (options.htmlRequested && !options.htmlPath) {
    throw new Error("Missing HTML output path. Usage: scamseed scan <url-or-domain> --html report.html");
  }

  const report = await scanTarget(options.target);

  if (options.htmlPath) {
    await writeFile(options.htmlPath, formatHtmlReport(report), "utf8");
  }

  if (options.json) {
    console.log(JSON.stringify(report, null, 2));
    return;
  }

  console.log(formatTerminalReport(report));
  if (options.htmlPath) {
    console.log("");
    console.log(`HTML report written to ${options.htmlPath}`);
  }
}

function parseArgs(argv: string[]): CliOptions {
  const options: CliOptions = {
    htmlRequested: false,
    json: false,
    help: false
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];

    if (arg === "--json") {
      options.json = true;
    } else if (arg === "--html") {
      options.htmlRequested = true;
      const next = argv[index + 1];
      if (next && !next.startsWith("-")) {
        options.htmlPath = next;
        index += 1;
      }
    } else if (arg === "-h" || arg === "--help") {
      options.help = true;
    } else if (!options.command) {
      options.command = arg;
    } else if (!options.target) {
      options.target = arg;
    }
  }

  return options;
}

function printHelp(): void {
  console.log(`ScamSeed v0.1

Usage:
  scamseed scan <url-or-domain> [--json] [--html report.html]

Examples:
  scamseed scan nequi-bono-co.example
  scamseed scan https://nequi-bono-co.example --json
  scamseed scan nequi-bono-co.example --html report.html
`);
}

main(process.argv.slice(2)).catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`scamseed: ${message}`);
  process.exitCode = 1;
});
