# naliv-emp-front

React + TypeScript приложение на Vite с авторизацией через Keycloak.

## Быстрый старт

1) Установить зависимости: `npm install`
2) Создать файл окружения (пример ниже) или использовать готовый `.env.local`.
3) Запустить dev-сервер на порту 3006: `npm run dev`
4) Сборка: `npm run build`

## Окружение

Используются переменные с префиксом `VITE_`:

```bash
VITE_KEYCLOAK_URL=https://sec.naliv.kz
VITE_KEYCLOAK_REALM=naliv-prod
VITE_KEYCLOAK_CLIENT_ID=naliv-emp-frontend
VITE_KEYCLOAK_SCOPE=openid profile email
VITE_FRONTEND_ORIGIN=http://localhost:3006
# опционально: VITE_KEYCLOAK_REDIRECT_URI, VITE_KEYCLOAK_SILENT_CHECK_SSO_REDIRECT_URI
VITE_API_URL=http://localhost:3005
```

Файл `.env.example` содержит пример; `.env.local` уже проставлен теми же значениями для локальной разработки.

В Keycloak для клиента `naliv-emp-frontend` добавьте:
- Valid Redirect URIs: `http://localhost:3006/*` (и при необходимости `http://127.0.0.1:3006/*`).
- Web Origins: `http://localhost:3006` (или `*` для теста).
- Убедитесь, что клиент Public, flow Standard, PKCE включен.

Добавлен `public/silent-check-sso.html` для silent SSO.

## Навигация

- Панель — краткое описание.
- Пользователи — список, создание, активация/деактивация, смена роли, назначение team/department/position/tracker, смены (start/stop, список), presence.
- Команды / Отделы / Должности — справочники с созданием и списком.

## Авторизация

- Клиент `keycloak-js` инициализируется при старте (onLoad: `login-required`).
- PKCE включен, iframe-проверка отключена для стабильности локально.
- При истечении срока действия токен обновляется автоматически; есть кнопка ручного обновления.
- Данные сессии выводятся на главном экране; кнопка `Sign out` вызывает logout в Keycloak.

## Скрипты

- `npm run dev` — дев-сервер (порт 3006, strict).
- `npm run build` — типы + прод-сборка.
- `npm run lint` — ESLint.
- `npm run preview` — предпросмотр (порт 3006).

## Стек

- React 19 с React Compiler
- Vite 7
- TypeScript 5.9
- Keycloak JS client
