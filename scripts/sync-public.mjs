import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const site = path.join(root, "..", "site");
const pub = path.join(root, "..", "public");

await mkdir(pub, { recursive: true });
for (const generated of ["_legacy", "css", "studio"]) {
  await rm(path.join(pub, generated), { recursive: true, force: true });
}
await cp(site, path.join(pub, "_legacy"), { recursive: true });
await cp(path.join(site, "css"), path.join(pub, "css"), { recursive: true });
await cp(path.join(site, "studio"), path.join(pub, "studio"), {
  recursive: true,
  filter: (source) => path.basename(source) !== "index.html",
});
for (const asset of ["logo.png", "favicon-32.png", "favicon-64.png", "apple-touch-icon.png"]) {
  await cp(path.join(site, asset), path.join(pub, asset));
}

// Editor scripts written in TypeScript (lib/studio) are served as plain browser scripts.
const typed = path.join(root, "..", "lib", "studio");
for (const file of await readdir(typed)) {
  if (!file.endsWith(".ts") || file.endsWith(".d.ts")) continue;
  const code = stripTypeScriptTypes(await readFile(path.join(typed, file), "utf8"));
  await writeFile(path.join(pub, "studio", file.replace(/\.ts$/, ".js")), code);
}
