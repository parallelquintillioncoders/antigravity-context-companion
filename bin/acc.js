#!/usr/bin/env node
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

const packageRoot = path.resolve(__dirname, "..");
const runtimeRoot = path.join(os.homedir(), ".acc", "runtime");
const sourceRoot = path.join(runtimeRoot, "source");
const venvDir = path.join(runtimeRoot, "venv");
const isWin = process.platform === "win32";
const pythonInVenv = isWin ? path.join(venvDir, "Scripts", "python.exe") : path.join(venvDir, "bin", "python");

function run(command, args, options = {}) {
  const result = spawnSync(command, args, { stdio: "inherit", ...options });
  if (result.error) {
    console.error(`ACC: could not run ${command}: ${result.error.message}`);
    process.exit(1);
  }
  if (result.status !== 0) process.exit(result.status || 1);
}
function findPython() {
  const candidates = isWin ? ["py", "python"] : ["python3", "python"];
  for (const candidate of candidates) {
    const args = candidate === "py" ? ["-3", "--version"] : ["--version"];
    const probe = spawnSync(candidate, args, { stdio: "ignore" });
    if (!probe.error && probe.status === 0) return candidate;
  }
  console.error("ACC requires Python 3.10+. Install Python from https://www.python.org/downloads/ and retry.");
  process.exit(1);
}
fs.mkdirSync(runtimeRoot, { recursive: true });
const systemPython = findPython();
if (!fs.existsSync(pythonInVenv)) {
  console.log("ACC: creating isolated Python runtime (one-time setup)...");
  run(systemPython, systemPython === "py" ? ["-3","-m","venv",venvDir] : ["-m","venv",venvDir]);
}
if (!fs.existsSync(path.join(sourceRoot, "acc", "cli.py"))) {
  console.log("ACC: extracting bundled engine...");
  const bundleB64 = path.join(packageRoot, "acc_bundle.zip.b64");
  const extractCode = "import base64,zipfile,pathlib; p=pathlib.Path(r'" + bundleB64.replace(/\\/g,"\\\\") + "'); z=pathlib.Path(r'" + sourceRoot.replace(/\\/g,"\\\\") + "'); z.mkdir(parents=True,exist_ok=True); data=base64.b64decode(p.read_text()); f=z/'engine.zip'; f.write_bytes(data); zipfile.ZipFile(f).extractall(z); f.unlink()";
  run(systemPython, systemPython === "py" ? ["-3","-c",extractCode] : ["-c",extractCode]);
  run(pythonInVenv, ["-m","pip","install","--upgrade","pip"]);
  run(pythonInVenv, ["-m","pip","install","mcp>=1.26,<2","fastapi>=0.115","uvicorn[standard]>=0.30","watchdog>=5.0"]);
}
if (!fs.existsSync(path.join(venvDir, ".acc-engine-installed"))) {
  console.log("ACC: installing engine module into isolated Python environment...");
  const sourceEscaped = sourceRoot.replace(/\\/g,"\\\\");
  const installCode = "import pathlib,sysconfig,shutil; src=pathlib.Path(r'" + sourceEscaped + "')/'acc'; dst=pathlib.Path(sysconfig.get_paths()['purelib'])/'acc'; shutil.copytree(src,dst,dirs_exist_ok=True); pathlib.Path(r'" + path.join(venvDir, ".acc-engine-installed").replace(/\\/g,"\\\\") + "').touch()";
  run(pythonInVenv, ["-c",installCode]);
}
const env = { ...process.env, PYTHONPATH: [sourceRoot, process.env.PYTHONPATH].filter(Boolean).join(path.delimiter) };
const args = ["-m","acc.cli",...(process.argv.slice(2).length ? process.argv.slice(2) : ["--help"])];
const result = spawnSync(pythonInVenv,args,{stdio:"inherit",env});
if (result.error) { console.error(`ACC failed to start: ${result.error.message}`); process.exit(1); }
process.exit(result.status || 0);
