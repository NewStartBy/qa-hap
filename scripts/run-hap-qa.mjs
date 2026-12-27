import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const [port, platformDirectory, ...playwrightArguments] = Bun.argv.slice(2);
if (!port || !/^[1-9]\d{0,4}$/.test(port) || Number(port) > 65535 || !platformDirectory) {
  console.error("Использование из qa-hap — bun scripts/run-hap-qa.mjs <порт qa-proxy> ../platform [параметры Playwright]");
  process.exit(2);
}

const platform = pathToFileURL(resolve(platformDirectory, "access/platform-access/test-tunnel/index.ts"));
const { readConnection } = await import(platform.href);
const proxy = await readConnection("hap", port).catch(() => {
  throw new Error("Не удалось прочитать настройки прокси. Проверь порт и оставь qa-proxy открытым в том же профиле ОС.");
});

const playwright = Bun.spawn(["node", "node_modules/@playwright/test/cli.js", "test", ...playwrightArguments], {
  env: {
    ...Bun.env,
    QA_PROXY_PORT: port,
    QA_PROXY_PASSWORD: proxy.password,
    // Existing API scenarios set this header. The gateway strips it.
    PLATFORM_TOKEN: "qa-proxy-transport",
  },
  stdout: "inherit",
  stderr: "inherit",
});
process.exit(await playwright.exited);
