import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { mkdtempSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(import.meta.dirname, "..");
const observatoryRoot = path.join(root, "observatory");
const suites = [
  "tests/observatory-house-systems.mjs",
  "tests/observatory-aspect-orbs.mjs",
  "tests/observatory-collections.mjs",
  "tests/observatory-chart-transfer.mjs",
  "tests/observatory-profection.mjs",
  "tests/observatory-returns.mjs",
  "tests/observatory-glossary-popover.test.mjs",
  "tests/transits-reference.test.mjs",
];

if (process.argv[2] === "--suite") {
  const suite = process.argv[3];
  if (!suites.includes(suite)) throw new Error(`Unknown Observatory suite: ${suite}`);
  const { build } = createRequire(path.join(observatoryRoot, "package.json"))("esbuild");
  const outputDir = mkdtempSync(path.join(observatoryRoot, ".test-suite-"));
  const bundle = path.join(outputDir, "suite.mjs");
  const externalizeProjectReact = {
    name: "externalize-project-react-cjs",
    setup(builder) {
      builder.onResolve({ filter: /node_modules\/react\/index\.js$/ }, () => ({ path: "react", external: true }));
      builder.onResolve({ filter: /node_modules\/react-dom\/server\.node\.js$/ }, () => ({ path: "react-dom/server", external: true }));
    },
  };
  try {
    await build({
      entryPoints: [path.join(root, suite)],
      bundle: true,
      platform: "node",
      format: "esm",
      packages: "external",
      nodePaths: [path.join(observatoryRoot, "node_modules")],
      outfile: bundle,
      plugins: [externalizeProjectReact],
      ...(suite === "tests/transits-reference.test.mjs"
        ? { define: { "import.meta.url": JSON.stringify(pathToFileURL(path.join(root, suite)).href) } }
        : {}),
    });
    execFileSync(process.execPath, [bundle], { cwd: root, stdio: "inherit" });
  } finally {
    rmSync(outputDir, { recursive: true, force: true });
  }
} else {
  for (const suite of suites) {
    execFileSync(process.execPath, [fileURLToPath(import.meta.url), "--suite", suite], {
      cwd: root,
      stdio: "inherit",
    });
  }
}
