import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const version = process.argv[2];
const build = process.argv[3] ?? "1";

if (!/^\d+\.\d+\.\d+$/.test(version ?? "")) {
  console.error(`Invalid semantic version: ${version ?? "(missing)"}`);
  process.exit(1);
}

const root = process.cwd();

const pkgPath = join(root, "package.json");
const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
pkg.version = version;
writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`);

const pubspecPath = join(root, "mobile", "pubspec.yaml");
const pubspec = readFileSync(pubspecPath, "utf8");
if (!/^version:\s*.*$/m.test(pubspec)) {
  console.error("Could not find the version field in mobile/pubspec.yaml");
  process.exit(1);
}
const updatedPubspec = pubspec.replace(
  /^version:\s*.*$/m,
  `version: ${version}+${build}`,
);
writeFileSync(pubspecPath, updatedPubspec);

console.log(`Set version to ${version} (mobile build ${build})`);
