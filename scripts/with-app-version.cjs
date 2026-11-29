const { spawn } = require("node:child_process");
const path = require("node:path");
const { readAppVersion } = require("./app-version.cjs");

const root = path.resolve(__dirname, "..");
const { version, gitSha } = readAppVersion(path.join(root, "package.json"));
const env = {
  ...process.env,
  REACT_APP_VERSION: version,
  REACT_APP_GIT_SHA: gitSha,
  VITE_APP_VERSION: version,
  VITE_APP_GIT_SHA: gitSha,
};
const args = process.argv.slice(2);
if (!args.length) {
  console.error("Usage: node scripts/with-app-version.cjs <command>...");
  process.exit(1);
}
const child = spawn(args[0], args.slice(1), {
  stdio: "inherit",
  env,
  shell: true,
  cwd: root,
});
child.on("exit", (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  process.exit(code ?? 1);
});
