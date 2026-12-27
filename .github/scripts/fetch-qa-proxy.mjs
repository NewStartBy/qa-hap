import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const gateway = 'https://stage-api.batumi.win/_platform/test-tunnel/v1';
const oidcAudience = `${gateway}/hap-ci`;
const clientFile = 'hap-qa-proxy.mjs';

const readConfiguration = () => {
  const {
    ACTIONS_ID_TOKEN_REQUEST_URL,
    ACTIONS_ID_TOKEN_REQUEST_TOKEN,
    QA_PROXY_CLIENT_SHA256,
    RUNNER_TEMP,
  } = process.env;
  const requestUrl = URL.canParse(ACTIONS_ID_TOKEN_REQUEST_URL ?? '') ? new URL(ACTIONS_ID_TOKEN_REQUEST_URL) : undefined;
  if (
    !requestUrl || requestUrl.protocol !== 'https:' ||
    !requestUrl.hostname.endsWith('.actions.githubusercontent.com') ||
    requestUrl.username || requestUrl.password || requestUrl.port || requestUrl.hash ||
    !ACTIONS_ID_TOKEN_REQUEST_TOKEN || !RUNNER_TEMP || !/^[a-f0-9]{64}$/.test(QA_PROXY_CLIENT_SHA256 ?? '')
  ) throw new Error('Неверная конфигурация GitHub OIDC или qa-proxy');

  requestUrl.searchParams.set('audience', oidcAudience);
  return { requestUrl, requestToken: ACTIONS_ID_TOKEN_REQUEST_TOKEN, destination: join(RUNNER_TEMP, clientFile), digest: QA_PROXY_CLIENT_SHA256 };
};

const fetchAuthorized = async (url, token) => {
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    redirect: 'error',
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error(`Запрос для qa-proxy отклонён, HTTP ${response.status}`);
  }
  return response;
};

const { requestUrl, requestToken, destination, digest } = readConfiguration();
const { value: token } = await (await fetchAuthorized(requestUrl, requestToken)).json();
if (typeof token !== 'string' || !token) throw new Error('GitHub не вернул OIDC-токен');

const response = await fetchAuthorized(`${gateway}/ci-client`, token);
const client = Buffer.from(await response.arrayBuffer());
if (createHash('sha256').update(client).digest('hex') !== digest) throw new Error('SHA-256 qa-proxy не совпадает с указанной в workflow');
await writeFile(destination, client, { flag: 'wx', mode: 0o600 });
console.log('📦 Клиент qa-proxy скачан и проверен.');
