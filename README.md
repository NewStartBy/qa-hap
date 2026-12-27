# Автотесты HAP

Playwright проверяет HAP Stage в Chromium, Firefox и WebKit. Локальный запуск использует `platform-access qa-proxy`. В GitHub Actions временный доступ выдаётся через GitHub OIDC.

## Подготовка

Понадобятся Git и Platform Access версии 0.4.0 или новее. Для обновления Platform Access выбери аккаунт GitHub с доступом к приватному репозиторию `NewStartBy/platform`. Для входа на стенд нужны роль QA или администратора и доступ к HAP Stage.

```sh
platform-access update
platform-access version
platform-access login
platform-access status
```

Если текущая версия ещё не поддерживает `update`, установи подписанную сборку для своей ОС из [релиза Platform Access 0.4.0](https://github.com/NewStartBy/platform/releases/tag/platform-access-v0.4.0).

## Установка через mise

Установи mise версии 2026.12.19 или новее. На Windows открой PowerShell и выполни команду.

```powershell
winget install --id jdx.mise --exact
```

На macOS с Homebrew выполни команду в терминале.

```sh
brew install mise
```

Для Linux и других способов установки используй [официальную инструкцию mise](https://mise.jdx.dev/installing-mise.html). Открой новый терминал и выполни `mise --version`, чтобы проверить установку.

Склонируй репозиторий и установи Bun, зависимости и браузеры. Если репозиторий уже скачан, обнови `main` и выполни команды `mise` из каталога `qa-hap`.

```sh
git clone https://github.com/NewStartBy/qa-hap.git
cd qa-hap
mise install bun
mise run setup
```

При запуске задач mise использует Bun 1.5.0 из `.mise.toml`.

## Локальный запуск

В первом терминале открой туннель и оставь окно открытым на время тестов.

```sh
platform-access qa-proxy --project hap
```

Во втором терминале из каталога `qa-hap` запусти Playwright через mise.

```sh
mise run test
```

Playwright автоматически получает адрес и временный пароль активного прокси от Platform Access. Запускай оба терминала под одним пользователем в одной ОС. Например, если `platform-access.exe` запущен в Windows, запускай Playwright в Windows тоже. Для остановки туннеля нажми **Ctrl+C** в первом терминале.

Чтобы выполнить одну проверку API в Chromium, укажи проект и номер сценария.

```sh
mise run test -- --project=chromium --grep "TC_029:"
```

### Запуск с установленным Bun

Если Bun 1.5.0 уже установлен, подготовь зависимости и браузеры из каталога `qa-hap`, затем запусти тесты при открытом `qa-proxy`.

```sh
bun install --frozen-lockfile --ignore-scripts
bun run browsers:install
bun run test
```

При изменении зависимостей обновляй `bun.lock`.

## GitHub Actions

GitHub Actions устанавливает Bun из `.mise.toml` и зависимости из `bun.lock`. Push в `main` запускает полный прогон через OIDC и `qa-proxy`. В pull request проверяется конфигурация и обнаружение тестов. Результат доступен в разделе [Actions](https://github.com/NewStartBy/qa-hap/actions/workflows/playwright.yml).
