# Cloud 9

Органайзер задач и проектов для телефона: структура в духе Things, нижняя панель в стиле Liquid Glass, RU/EN, светлая и тёмная тема (по умолчанию — как на телефоне).

## 📱 Установить на телефон

**Android** — откройте раздел [Releases](https://github.com/bohdan-filipenko31/cloud9-app/releases/latest), скачайте `Cloud9-x.y.z.apk`, откройте файл и разрешите установку из этого источника. Новая версия ставится поверх старой, данные сохраняются.

**iPhone / iPad** — откройте в Safari **https://bohdan-filipenko31.github.io/cloud9-app/** → «Поделиться» → **«На экран Домой»**. Работает офлайн, обновляется само.

## Что здесь

- `app/` — само приложение (HTML/CSS/JS, PWA: манифест, service worker, иконки).
- `android/` — Android-обёртка на Capacitor (иконки, тема, подпись из переменных окружения).
- `prototype/` — превью приложения в рамке телефона для компьютера.
- `.github/workflows/release.yml` — сборка APK и публикация веб-версии.
- `docs/SPEC.md` — спецификация: функции, модель данных, дизайн.
- `app icons/` — иконка Cloud 9 (монограмма C9) для аватарок и магазинов: светлая и тёмная, SVG и PNG 1024 px.

## Запуск на компьютере

```bash
node prototype/serve.mjs
```

http://localhost:5173 — в рамке телефона, http://localhost:5173/app/ — на весь экран.

## Выпуск новой версии

1. Поднять номер версии в `app/index.html` (`APP_VERSION`), `app/sw.js` (`VERSION`) и `package.json`.
2. Закоммитить и поставить тег:

```bash
git tag v0.2.0 && git push && git push --tags
```

GitHub Actions соберёт подписанный APK, создаст релиз и обновит веб-версию для iPhone.
