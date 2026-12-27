import { spawnSync } from 'node:child_process';

const loopback = 'http://127.0.0.1:';

const proxySettings = (server, password) => {
  const match = /^http:\/\/127\.0\.0\.1:([1-9]\d{0,4})$/.exec(server);
  if (!match || Number(match[1]) > 65535 || typeof password !== 'string' || !password) {
    throw new Error('Получены неверные настройки локального qa-proxy.');
  }

  return { server, username: 'qa', password, bypass: 'playwright.dev' };
};

const discoverQaProxy = () => {
  const result = spawnSync('platform-access', ['qa-proxy', 'connection', '--project', 'hap'], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    timeout: 8_000,
    maxBuffer: 8_192,
    windowsHide: true,
  });

  if (result.status === 3) throw new Error('Запусти platform-access qa-proxy --project hap в другом терминале.');
  if (result.status !== 0) {
    throw new Error('Не удалось подключить qa-proxy. Проверь, что platform-access 0.4.0 или новее доступен в PATH в этой ОС.');
  }

  try {
    const { server, username, password } = JSON.parse(result.stdout);
    if (username !== 'qa') throw new Error('Неверная учётная запись прокси');
    return proxySettings(server, password);
  } catch {
    throw new Error('Platform Access вернул неверные настройки qa-proxy.');
  }
};

export const readQaProxy = () => {
  const { CI, QA_PROXY_PORT, QA_PROXY_PASSWORD } = process.env;
  if (QA_PROXY_PORT !== undefined || QA_PROXY_PASSWORD !== undefined) {
    return proxySettings(`${loopback}${QA_PROXY_PORT}`, QA_PROXY_PASSWORD);
  }
  if (CI || process.argv.includes('--list')) return undefined;

  const proxy = discoverQaProxy();
  // Playwright workers reload the config and reuse the same local connection.
  process.env.QA_PROXY_PORT = new URL(proxy.server).port;
  process.env.QA_PROXY_PASSWORD = proxy.password;
  // Existing API scenarios construct the header. The gateway discards it.
  process.env.PLATFORM_TOKEN = 'qa-proxy-transport';
  return proxy;
};
