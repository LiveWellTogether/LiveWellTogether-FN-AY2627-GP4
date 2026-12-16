import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { copyFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline/promises";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const cwd = fileURLToPath(new URL(".", import.meta.url));
const windows = process.platform === "win32";
function run(command, args, env = {}, capture = false, workDir = cwd) {
  // The Windows Maestro launcher is a batch file. Only fixed CLI flags,
  // filenames and the validated emulator serial can reach cmd.exe.
  const batch = windows && command === "maestro";
  if (batch && args.some(arg => !/^[a-zA-Z0-9_.-]+$/.test(arg))) {
    throw new Error("Unexpected Maestro argument");
  }
  const result = spawnSync(batch ? "cmd.exe" : command,
    batch ? ["/d", "/c", "maestro.bat", ...args] : args, {
    cwd: workDir, env: { ...process.env, ...env }, encoding: "utf8",
    stdio: capture ? "pipe" : "inherit",
    windowsHide: true,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(command + " failed. Check the device and logs.");
  return result.stdout;
}

async function getCode(email) {
  if (process.env.E2E_MAILPIT !== "1") {
    const prompt = createInterface({ input: process.stdin, output: process.stdout });
    try {
      return (await prompt.question("Enter the disposable test account's email code: ")).trim();
    } finally {
      prompt.close();
    }
  }
  // Only the local test SMTP sink. Never query a real mailbox.
  const read = async path => {
    const response = await fetch("http://127.0.0.1:8025/api/v1/" + path, {
      redirect: "error", signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error("Local Mailpit unavailable");
    return response.json();
  };
  for (let i = 0; i < 45; i++) {
    const { messages } = await read("messages");
    const mail = messages.find(m =>
      m.Subject === "Your LiveWellTogether verification code" &&
      m.To.some(t => t.Address.toLowerCase() === email.toLowerCase()));
    if (mail) {
      const { Text } = await read("message/" + encodeURIComponent(mail.ID));
      return /Your verification code is (\d{6})\./.exec(Text)?.[1];
    }
    await delay(2000);
  }
  throw new Error("No verification email for this test account");
}

async function main() {
  run("maestro", ["check-syntax", "register.yaml", "complete.yaml"]);
  if (process.argv.includes("--check")) return;
  const device = process.env.E2E_DEVICE ?? "";
  if (!/^emulator-\d+$/.test(device) || process.env.E2E_SANDBOX !== "1") {
    throw new Error("Set E2E_DEVICE and confirm E2E_SANDBOX=1 for a disposable emulator and isolated test services.");
  }
  const adb = (...args) => run("adb", ["-s", device, ...args], {}, true).trim();
  if (adb("shell", "getprop", "ro.kernel.qemu") !== "1" ||
      !adb("shell", "pm", "path", "com.livewelltogether.app").startsWith("package:")) {
    throw new Error("Expected an emulator with the test APK installed");
  }
  const email = process.env.E2E_MAILPIT === "1"
    ? "dv68-" + randomBytes(8).toString("hex") + "@example.com"
    : process.env.E2E_EMAIL;
  if (!email || !email.includes("@")) throw new Error("Supply an unused E2E_EMAIL");
  const dir = mkdtempSync(join(tmpdir(), "dv68-"));
  console.log("Private results directory:", dir);
  const flow = (name, env) => {
    // Relative filenames keep paths and user input out of the Windows shell.
    copyFileSync(join(cwd, name + ".yaml"), join(dir, name + ".yaml"));
    run("maestro", ["--device", device, "test", "--format", "JUNIT",
      "--output", name + ".xml", "--debug-output", ".", "--test-output-dir", ".",
      name + ".yaml"], env, false, dir);
  };
  flow("register", {
    MAESTRO_SIGNUP_EMAIL: email,
    MAESTRO_SIGNUP_PASSWORD: "Aa9!" + randomBytes(14).toString("hex"),
  });
  const code = await getCode(email);
  if (!/^\d{6}$/.test(code ?? "")) throw new Error("Expected six digits");
  const previous = new Date(Date.now() - 86400000);
  const format = (locale, dateStyle) => previous.toLocaleDateString(locale, {
    timeZone: "Asia/Hong_Kong", dateStyle,
  });
  flow("complete", {
    MAESTRO_VERIFY_CODE: code,
    MAESTRO_PREVIOUS_DAY: format("en-GB", "full").replace(",", ",?"),
    MAESTRO_DAY_ISO: format("sv-SE", "short"),
  });
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
