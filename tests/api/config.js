import dotenv from 'dotenv';
dotenv.config();

const clean = (v) => (v || '').replace(/^['"]|['"]$/g, '').replace(/[\r\n]+/g, '').trim();

export const config = {
  baseUrl: 'https://stage-api.batumi.win/hap',
  platformToken: clean(process.env.PLATFORM_TOKEN),

  accessToken: clean(process.env.HAP_USER_ACCESS_TOKEN),
  refreshToken: clean(process.env.HAP_USER_REFRESH_TOKEN),
  expiredRefreshToken: clean(process.env.EXPIRED_REFRESH_TOKEN),
  expiredTurnstileToken: clean(process.env.EXPIRED_TURNSTILE_TOKEN),
  registrationToken: clean(process.env.REGISTRATION_TOKEN)
};
