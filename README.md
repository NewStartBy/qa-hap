# Автотесты HAP

Playwright проверяет HAP Stage в Chromium, Firefox и WebKit. Локальный запуск использует `platform-access qa-proxy`. В GitHub Actions временный доступ выдаётся через GitHub OIDC.

## Подготовка

Понадобятся Git, Node.js, Bun и Platform Access версии 0.3.0 или новее. Для обновления Platform Access выбери аккаунт GitHub с доступом к приватному репозиторию `NewStartBy/platform`. Для входа на стенд нужны роль QA или администратора и доступ к HAP Stage.

```sh
platform-access update
platform-access version
platform-access login
platform-access status
```

Если текущая версия ещё не поддерживает `update`, установи сборку для своей ОС из [релиза Platform Access 0.3.0](https://github.com/NewStartBy/platform/releases/tag/platform-access-v0.3.0).

Для первого запуска склонируй оба репозитория в соседние каталоги и установи зависимости.

```sh
git clone https://github.com/NewStartBy/platform.git
git clone https://github.com/NewStartBy/qa-hap.git

cd platform
bun install --filter '@newstartby/platform-access' --frozen-lockfile

cd ../qa-hap
npm ci
npx playwright install
```

Если репозитории уже есть на компьютере, обнови `main` в обоих и выполни команды установки из соответствующих каталогов.

## Локальный запуск

В первом терминале открой туннель и оставь окно открытым на время тестов.

```sh
platform-access qa-proxy --project hap
```

Во втором терминале из каталога `qa-hap` запусти тесты. Замени `62608` на порт, напечатанный в строке «Адрес прокси». Если Platform лежит в другом месте, укажи путь к своей копии вместо `../platform`.

```sh
bun scripts/run-hap-qa.mjs 62608 ../platform
```

Скрипт читает временный пароль прокси из системного хранилища. Запускай оба терминала под одним пользователем в одной ОС. Например, если `platform-access.exe` запущен в Windows, запускай Bun и Playwright в Windows тоже. Для остановки туннеля нажми **Ctrl+C** в первом терминале.

Чтобы выполнить одну проверку API в Chromium, передай параметры Playwright после пути к Platform.

```sh
bun scripts/run-hap-qa.mjs 62608 ../platform --project=chromium --grep "TC_029:"
```

## GitHub Actions

Push в `main` запускает полный прогон через OIDC и `qa-proxy`. В pull request проверяется конфигурация и обнаружение тестов. Результат доступен в разделе [Actions](https://github.com/NewStartBy/qa-hap/actions/workflows/playwright.yml).
