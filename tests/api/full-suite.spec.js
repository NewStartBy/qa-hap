import { test, expect } from '@playwright/test';
import { config } from './config.js';

const getHeaders = () => ({
  'Content-Type': 'application/json',
  'X-Platform-Authorization': `Bearer ${config.platformToken}`
});

// =====================================================================
// БЛОК 1: LOGOUT (Завершение JWT-сессии)
// =====================================================================
test.describe('API: /api/auth/logout/', () => {

  test.skip('TC_004: Дублирующийся заголовок X-AUTH-TOKEN', async ({ request }) => {
    const response = await request.post(`${config.baseUrl}/api/auth/logout/`, {
      headers: { ...getHeaders(), 'X-AUTH-TOKEN': 'token1, token2', 'X-REFRESH-TOKEN': 'refresh' }
    });
    const body = await response.json();
    expect(response.status()).toBe(401);
    expect(body.code).toBe('INVALID_LOGOUT_HEADERS');
  });

  test.skip('TC_006: Невалидный access-токен', async ({ request }) => {
    const response = await request.post(`${config.baseUrl}/api/auth/logout/`, {
      headers: { ...getHeaders(), 'X-AUTH-TOKEN': 'invalid.token.value', 'X-REFRESH-TOKEN': 'real_refresh' }
    });
    expect(response.status()).toBe(401);
    expect((await response.json()).code).toBe('INVALID_TOKEN');
  });

  test.skip('TC_008: Истекший access-токен', async ({ request }) => {
    // TODO: Нужен токен с истекшим сроком.
  });
  
  test.skip('TC_011: Access и refresh от разных юзеров', async ({ request }) => {
    // TODO: Нужны два разных аккаунта.
  });
});

// =====================================================================
// БЛОК 2: REFRESH TOKEN (Обновление токенов)
// =====================================================================
test.describe('API: /api/auth/token/refresh/', () => {

  // ТЕСТ-КЕЙС: TC_025 (Истекший refresh-токен) — приведён к ОР таблицы
  test('TC_025: Истекший refresh-токен (проверка структуры)', async ({ request }) => {
    const response = await request.post(`${config.baseUrl}/api/auth/token/refresh/`, {
      data: { refresh: config.expiredRefreshToken },
      headers: getHeaders()
    });
    const body = await response.json();

    expect(response.status()).toBe(401);
    expect(body.error).toBe('UNAUTHORIZED');
    expect(body.code).toBe('TOKEN_EXPIRED');
  });

  test.skip('TC_013: Успешное обновление пары токенов', async ({ request }) => {
    // TODO: Раскомментировать, когда будет реальный refresh-токен.
    /*
    const response = await request.post(`${config.baseUrl}/api/auth/token/refresh/`, {
      data: { refresh: config.refreshToken }, headers: getHeaders()
    });
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body).toHaveProperty('access');
    expect(body).toHaveProperty('refresh');
    */
  });

  test.skip('TC_015: Ротация: старый refresh отозван', async ({ request }) => {
    // TODO: Ожидаем 401 и код TOKEN_REVOKED.
  });

  test.skip('TC_017: Актуальные данные профиля после изменения', async ({ request }) => {
    // TODO: Требует логина с двух устройств.
  });
});

// =====================================================================
// БЛОК 3: TURNSTILE (Капча)
// =====================================================================
test.describe('API: /api/auth/turnstile/', () => {

  test('TC_029: Успешное получение настроек Turnstile', async ({ request }) => {
    const response = await request.get(`${config.baseUrl}/api/auth/turnstile/`, { headers: getHeaders() });
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body).toHaveProperty('provider');
    expect(body).toHaveProperty('site_key');
  });

  test('TC_030: Значение provider', async ({ request }) => {
    const response = await request.get(`${config.baseUrl}/api/auth/turnstile/`, { headers: getHeaders() });
    const body = await response.json();
    expect(body.provider).toBe('cloudflare_turnstile');
  });

  test('TC_033: Запрос без JWT-токенов (только Platform)', async ({ request }) => {
    const response = await request.get(`${config.baseUrl}/api/auth/turnstile/`, {
      headers: { 'X-Platform-Authorization': `Bearer ${config.platformToken}` }
    });
    expect(response.status()).toBe(200);
  });

  test.skip('TC_035: Превышен лимит запросов (429)', async ({ request }) => {
    // TODO: Нужно узнать лимит.
  });
});

// =====================================================================
// БЛОК 4: OTP REQUEST (Запрос OTP-кода)
// =====================================================================
test.describe('API: /api/auth/otp/request/', () => {

  test.skip('TC_038: OTP-код приходит на почту', async ({ request }) => {
    // TODO: Использовать API Mailpit.
  });

  test.skip('TC_039: Email в верхнем регистре', async ({ request }) => {
    // TODO: Отправить 'STUDENT@EXAMPLE.COM', ожидать 200 и email в нижнем регистре.
  });

  test('TC_047: Истекший turnstile_token', async ({ request }) => {
    const response = await request.post(`${config.baseUrl}/api/auth/otp/request/`, {
      data: { email: 'test@example.com', turnstile_token: config.expiredTurnstileToken },
      headers: getHeaders()
    });
    expect(response.status()).toBe(400);
    expect((await response.json()).code).toBe('EXPIRED_TOKEN');
  });

  test.skip('TC_052: Повторный запрос в пределах cooldown (429)', async ({ request }) => {
    // TODO: Дважды подряд вызвать успешный запрос OTP.
  });

  test.skip('TC_053: Запрос после окончания cooldown', async ({ request }) => {
    // TODO: Пауза 60 секунд.
  });
});

// =====================================================================
// БЛОК 5: OTP VERIFY (Проверка OTP-кода)
// =====================================================================
test.describe('API: /api/auth/otp/verify/', () => {

  test.skip('TC_059: Верификация нового пользователя', async ({ request }) => {
    // TODO: Новый email + OTP из Mailpit.
  });

  test.skip('TC_062: Уменьшение attempts_remaining', async ({ request }) => {
    // TODO: В цикле 4 неверных кода.
  });

  test.skip('TC_063: Исчерпание попыток', async ({ request }) => {
    // TODO: 5 неверных кодов -> 429 OTP_ATTEMPTS_EXCEEDED.
  });

  test.skip('TC_065: Истекший OTP-код', async ({ request }) => {
    // TODO: Подождать 301 секунду.
  });
});

// =====================================================================
// БЛОК 6: REGISTRATION COMPLETE (Завершение регистрации)
// =====================================================================
test.describe('API: /api/auth/registration/complete/', () => {

  test.skip('TC_090: Успешное завершение регистрации', async ({ request }) => {
    // TODO: Нужен валидный registration_token.
  });

  test('TC_097: Отсутствует поле agreement', async ({ request }) => {
    const response = await request.post(`${config.baseUrl}/api/auth/registration/complete/`, {
      data: {}, headers: { ...getHeaders(), 'X-Registration-Token': 'dummy' }
    });
    expect(response.status()).toBe(400);
    expect((await response.json()).code).toBe('VALIDATION_ERROR');
  });

  test('TC_098: Agreement неверного типа', async ({ request }) => {
    const response = await request.post(`${config.baseUrl}/api/auth/registration/complete/`, {
      data: { agreement: 'true' },
      headers: { ...getHeaders(), 'X-Registration-Token': 'dummy' }
    });
    expect(response.status()).toBe(400);
    expect((await response.json()).code).toBe('VALIDATION_ERROR');
  });

  test.skip('TC_104: Истекший registration_token', async ({ request }) => {
    // TODO: Нужен просроченный токен.
  });

  test.skip('TC_105: Повторное использование registration_token', async ({ request }) => {
    // TODO: Сначала TC_090, потом повторно.
  });
});
