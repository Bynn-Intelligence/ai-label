// Builds the package: an ES module for bundlers, a script-tag file, and the type declarations.
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { readFileSync, rmSync } from "node:fs";

const { version } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const banner = `/*! @widar.com/ai-label ${version} | Apache-2.0 | EU icons: European Commission, free to use */`;

rmSync(new URL("../dist", import.meta.url), { recursive: true, force: true });
const common = { bundle: true, target: ["es2020", "safari15"], banner: { js: banner }, legalComments: "none", logLevel: "warning" };
await build({ ...common, entryPoints: ["src/index.ts"], format: "esm", outfile: "dist/ai-label.js", minify: true, sourcemap: true });
await build({ ...common, entryPoints: ["src/script.ts"], format: "iife", outfile: "dist/ai-label.min.js", minify: true, sourcemap: true });
execFileSync("npx", ["tsc", "--emitDeclarationOnly", "--outDir", "dist"], { stdio: "inherit" });
rmSync(new URL("../dist/script.d.ts", import.meta.url), { force: true });
