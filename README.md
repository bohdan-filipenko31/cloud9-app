# Cloud 9

[**Открыть Cloud 9 в браузере**](https://bohdan-filipenko31.github.io/cloud9-app/) · [**Скачать тестовый APK в ZIP**](https://github.com/bohdan-filipenko31/cloud9-app/actions/runs/52959920303/artifacts/18328625353)

В Cloud 9 можно создать проект из сообщения, отмечать задачи, искать заметки и добавлять в них фрагменты статей со ссылками на Википедию. Попробуйте «Создать проект с задачами» в чате, отправьте пример и перейдите свайпом в «Заметки».

Клауди разбирает команды по шаблонам. Диктовка зависит от браузера. Данные хранятся локально. Корзина и резервные копии доступны через меню чата.

Для [тестовой сборки Android №72](https://github.com/bohdan-filipenko31/cloud9-app/actions/runs/52959920303) войдите в GitHub, скачайте архив и распакуйте его на телефоне. Откройте `Cloud9-1.3.0-test.72.apk`. Ссылка на архив временная. В разделе Releases пока доступна предыдущая стабильная версия.

Один код на все платформы: веб-приложение в `app/`. На Android оно упаковано в APK с помощью [Capacitor](https://capacitorjs.com), на iPhone ставится как PWA прямо из Safari.

## 📱 Установить на телефон

**Android** — откройте [Releases](https://github.com/bohdan-filipenko31/cloud9-app/releases/latest), скачайте `Cloud9-x.y.z.apk`, откройте файл и разрешите установку из этого источника. Новая версия ставится поверх старой, данные сохраняются.

**iPhone / iPad** — откройте в Safari **https://bohdan-filipenko31.github.io/cloud9-app/** → «Поделиться» → **«На экран Домой»**. Работает офлайн, обновляется само.

## 🛠 Быстрый старт для разработчика

Нужны [Git](https://git-scm.com) и [Node.js](https://nodejs.org) 24+.

```bash
git clone https://github.com/bohdan-filipenko31/cloud9-app.git
cd cloud9-app
npm install
npm start
```

Откройте http://localhost:5173 в окне шириной с телефон (или в режиме устройства в DevTools). Правите `app/index.html` → обновляете страницу → видите результат. Сборки нет.

## 📁 Что где лежит

```
app/                  ← само приложение. Почти вся работа — здесь
├── index.html          весь интерфейс: стили, тексты на трёх языках, логика (один файл, разбит на разделы)
├── manifest.webmanifest  описание PWA для iPhone и браузера
├── sw.js               service worker: офлайн-режим и обновления
└── icons/              иконки приложения (генерируются, руками не править)

android/              ← Android-обёртка Capacitor: иконки, заставка, тема, подпись APK
branding/             ← логотип Cloud 9: исходник, генератор иконок, файлы для аватарок
docs/                 ← документация
├── DEVELOPMENT.md      как устроен код и как вносить изменения
├── RELEASING.md        как выпустить новую версию, секреты и ключ подписи
└── native-plan.md      план нативной версии на Kotlin (на будущее, не текущий код)
preview/              ← рамка телефона для просмотра на компьютере (в приложение не входит)
scripts/              ← вспомогательные скрипты (локальный сервер, смена версии)
.github/workflows/    ← GitHub Actions: сборка APK и публикация веб-версии
```

## ⚡ Команды

| Команда | Что делает |
|---|---|
| `npm start` | Локальный сервер на http://localhost:5173 |
| `npm run preview` | То же самое и открывает в браузере приложение в рамке телефона |
| `npm run set-version -- 0.3.0` | Прописывает номер версии во все нужные файлы |
| `npm run icons` | Пересобирает все иконки из `branding/generator/mark.mjs` (нужны macOS и Chrome) |
| `npm run android:sync` | Копирует `app/` в Android-проект (перед сборкой в Android Studio) |
| `npm run android:open` | Открывает Android-проект в Android Studio |

## 🚀 Выпуск версии — коротко

```bash
npm run set-version -- 0.3.0
git commit -am "Release 0.3.0"
git tag v0.3.0
git push && git push --tags
```

GitHub Actions соберёт подписанный APK, опубликует релиз и обновит веб-версию для iPhone. Подробности — в [docs/RELEASING.md](docs/RELEASING.md).

Каждый пуш в `main` с изменениями в `app/` сразу обновляет веб-версию (iPhone), без нового APK.
