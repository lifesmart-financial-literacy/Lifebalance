const { execSync } = require("node:child_process");
const { readFileSync } = require("node:fs");

function readAppVersion(packageJsonPath) {
  const version = JSON.parse(readFileSync(packageJsonPath, "utf8")).version;
  let gitSha = "";
  try {
    gitSha = execSync("git rev-parse --short HEAD", {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    gitSha = "";
  }
  return { version, gitSha };
}

function viteAppVersionDefines(packageJsonPath) {
  const { version, gitSha } = readAppVersion(packageJsonPath);
  return {
    "import.meta.env.VITE_APP_VERSION": JSON.stringify(version),
    "import.meta.env.VITE_APP_GIT_SHA": JSON.stringify(gitSha),
  };
}

module.exports = { readAppVersion, viteAppVersionDefines };
