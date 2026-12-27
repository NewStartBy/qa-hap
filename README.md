# Автотесты HAP

Playwright проверяет HAP Stage в Chromium, Firefox и WebKit. Локальный запуск использует `platform-access qa-proxy`. В GitHub Actions временный доступ выдаётся через GitHub OIDC.

## Подготовка

Понадобятся Git, Node.js и Platform Access версии 0.4.0 или новее. Для обновления Platform Access выбери аккаунт GitHub с доступом к приватному репозиторию `NewStartBy/platform`. Для входа на стенд нужны роль QA или администратора и доступ к HAP Stage.

```sh
platform-access update
platform-access version
platform-access login
platform-access status
```

Если текущая версия ещё не поддерживает `update`, установи подписанную сборку для своей ОС из [релиза Platform Access 0.4.0](https://github.com/NewStartBy/platform/releases/tag/platform-access-v0.4.0).

Для первого запуска склонируй этот репозиторий и установи зависимости.

```sh
git clone https://github.com/NewStartBy/qa-hap.git
cd qa-hap
npm ci
npx playwright install
```

Если `qa-hap` уже есть на компьютере, обнови `main` и выполни команды установки из каталога репозитория.

## Локальный запуск

В первом терминале открой туннель и оставь окно открытым на время тестов.

```sh
platform-access qa-proxy --project hap
```

Во втором терминале из каталога `qa-hap` запусти Playwright привычной командой.

```sh
npx playwright test
```

Playwright автоматически получает адрес и временный пароль активного прокси от Platform Access. Запускай оба терминала под одним пользователем в одной ОС. Например, если `platform-access.exe` запущен в Windows, запускай Playwright в Windows тоже. Для остановки туннеля нажми **Ctrl+C** в первом терминале.

Чтобы выполнить одну проверку API в Chromium, укажи проект и номер сценария.

```sh
npx playwright test --project=chromium --grep "TC_029:"
```

## Запуск через Bun и mise

Установи [mise](https://mise.jdx.dev/getting-started.html) версии 2026.12.19 или новее. Из каталога `qa-hap` установи закреплённые версии Bun и Node.js, зависимости и браузеры.

```sh
mise install
mise run setup
```

Запусти `platform-access qa-proxy --project hap` в первом терминале. Во втором терминале из каталога `qa-hap` выполни `mise run test`. Если Bun и Node.js уже установлены, доступны команды `bun install --frozen-lockfile`, `bun run browsers:install` и `bun run test`.

При изменении зависимостей обновляй оба lock-файла, `package-lock.json` и `bun.lock`.

## GitHub Actions

GitHub Actions устанавливает версии из `.mise.toml` и зависимости из `bun.lock`. Push в `main` запускает полный прогон через OIDC и `qa-proxy`. В pull request проверяется конфигурация и обнаружение тестов. Результат доступен в разделе [Actions](https://github.com/NewStartBy/qa-hap/actions/workflows/playwright.yml).
