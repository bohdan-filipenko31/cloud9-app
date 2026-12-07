# Prometheus — спецификация приложения

> Органайзер задач и проектов для телефона. Вдохновение: структура Things, нижний бар в стиле Liquid Glass.
> Превью в рамке телефона: [`prototype/index.html`](../prototype/index.html) (запуск: `node prototype/serve.mjs` → http://localhost:5173).

---

## 0. Как устроено сейчас (v0.1)

Решено делать **один код для Android и iPhone**: веб-приложение + обёртка.

| Часть | Решение |
|---|---|
| Приложение | `app/index.html` — HTML/CSS/vanilla JS без сборки; данные в `localStorage` (`prometheus.v1`) |
| iPhone / iPad | PWA: `manifest.webmanifest` + `sw.js` (офлайн). Публикуется через GitHub Pages этого же репозитория (`prometheus-app`); ставится через Safari «На экран Домой» |
| Android | Capacitor 9 (`android/`, `appId com.prometheus.organizer`, minSdk 26). Подписанный APK собирает GitHub Actions и кладёт в Releases |
| Тема и иконка | `prefers-color-scheme`; на Android — `mipmap-night-*` / `values-night` (иконка и сплэш меняются с темой телефона) |
| Подпись | Ключ `~/.prometheus-signing/prometheus-release.p12` (резервная копия, **не в git**), в CI — секреты `ANDROID_KEYSTORE_*` / `ANDROID_KEY_*` |

**Выпуск версии:** поднять `APP_VERSION` в `app/index.html`, `VERSION` в `app/sw.js` и `version` в `package.json`, затем `git tag vX.Y.Z && git push --tags`. Workflow `.github/workflows/release.yml` соберёт APK, создаст релиз и обновит веб-версию. Пуш в `main` с изменениями в `app/` обновляет только веб-версию.

Разделы ниже описывают исходный план нативного приложения на Compose — он остаётся вариантом на будущее (если понадобятся виджеты, уведомления и т. п.).

---

## 1. Что утверждаем макетом

| Элемент | Как сделано в макете | Что перенести в Android |
|---|---|---|
| Главный экран «Проекты» | Разделы с цветными иконками (Входящие, Сегодня, Планы, В любое время, Когда-нибудь, Журнал) + области (Семья / Работа / Хобби) со сворачиваемыми списками проектов | `LazyColumn` с карточками-группами |
| Иконка проекта | Кольцо-орбита: дуга = прогресс, коралловая «искра» на конце дуги | `Canvas` + `drawArc` + `drawCircle` |
| Экран проекта | Название + орбита, заметка, чипы-фильтры по тегам, заголовки-секции с «•••», задачи | Как в макете |
| Строка задачи | Чекбокс-скруглённый квадрат, ⭐ (в «Сегодня»), 🌙 (вечер), дата-пилюля, теги, иконки заметки/чек-листа, дедлайн с флажком | `TaskRow` composable |
| Нижний бар | Две стеклянные формы: капсула с 4 табами (Входящие · Сегодня · Проекты · Календарь) + круглая «+» с искрой. «Линза» перетекает между табами с желейным эффектом. При скролле вниз капсула сжимается до активного таба | См. раздел 4 |
| «+» | Тап → лист быстрого добавления; долгое нажатие → меню (Задача / Проект / Заголовок) | `combinedClickable` |
| Листы (bottom sheets) | Быстрое добавление, карточка задачи, настройки, поиск — стеклянные, закрываются свайпом вниз | `ModalBottomSheet` с кастомным фоном |
| Настройки | Язык RU/EN, тема Светлая/Тёмная/Авто, выбор иконки (light/dark/dusk/graphite/sand) | DataStore + per-app language + `activity-alias` для иконок |

## 2. Функции

### MVP (версия 1.0)
- **Входящие** — задачи без проекта и без даты.
- **Сегодня** — задачи на сегодня + блок **Вечер**; просроченные и с дедлайном сегодня (красный бейдж).
- **Календарь** (= «Планы») — лента 7 дней + задачи по дням + «Позже».
- **В любое время**, **Когда-нибудь**, **Журнал** (выполненные).
- **Области → Проекты → Заголовки → Задачи.**
- Задача: название, заметка, чек-лист, «когда» (сегодня / вечер / завтра / дата / когда-нибудь), дедлайн, теги, проект.
- Отметка выполнения с анимацией и «Отменить» в тосте.
- Быстрое добавление, поиск по задачам и проектам.
- Фильтр по тегам в проекте, переключатель «показывать выполненные» (глаз).
- RU / EN с переключателем внутри приложения, светлая / тёмная / системная тема.

### Позже (1.x)
- Напоминания и уведомления (WorkManager + `AlarmManager` для точного времени).
- Повторяющиеся задачи.
- Перетаскивание (сортировка задач, перенос между заголовками/проектами).
- Виджет на рабочем столе (Jetpack Glance) и Quick Settings tile «Новая задача».
- Резервная копия / экспорт (JSON), затем синхронизация между устройствами.
- Свайпы по строке задачи (вправо — выполнено, влево — «когда»).

## 3. Модель данных (Room)

```kotlin
@Entity data class Area(
    @PrimaryKey val id: String, val title: String, val order: Int)

@Entity data class Project(
    @PrimaryKey val id: String, val areaId: String?, val title: String,
    val notes: String = "", val order: Int, val completedAt: Long? = null)

@Entity data class Heading(
    @PrimaryKey val id: String, val projectId: String, val title: String, val order: Int)

@Entity data class Task(
    @PrimaryKey val id: String,
    val projectId: String?, val headingId: String?,
    val title: String, val notes: String = "",
    val whenType: WhenType?,          // TODAY, EVENING, DATE, SOMEDAY
    val whenDate: LocalDate?,         // для DATE
    val deadline: LocalDate?,
    val order: Int,
    val completedAt: Long? = null)    // null = не выполнена

@Entity data class ChecklistItem(
    @PrimaryKey val id: String, val taskId: String, val text: String, val done: Boolean, val order: Int)

@Entity data class Tag(@PrimaryKey val id: String, val title: String, val highlighted: Boolean = false)

@Entity(primaryKeys = ["taskId", "tagId"]) data class TaskTag(val taskId: String, val tagId: String)
```

Правила списков (как в макете, `prototype/index.html` → блок *Queries*):
- **Входящие:** `projectId == null && whenType == null && !done`
- **Сегодня:** `whenType in (TODAY, EVENING) || whenDate <= today || deadline <= today`
- **Планы / Календарь:** `whenType == DATE && whenDate > today`
- **Когда-нибудь:** `whenType == SOMEDAY`
- **В любое время:** всё невыполненное, кроме входящих, «когда-нибудь» и будущих дат
- **Журнал:** `completedAt != null`, по убыванию

## 4. Liquid Glass в Compose

На Android нет системного Liquid Glass, поэтому собираем материал из слоёв:

1. **Размытие контента под баром** — библиотека [Haze](https://github.com/chrisbanes/haze):
   `Modifier.hazeSource(state)` на списке, `Modifier.hazeEffect(state, style)` на капсуле и «+».
   Android 12+ — настоящий blur (`RenderEffect`), ниже — полупрозрачная подложка.
2. **Заливка** — белая 26 % (светлая тема) / navy 34 % (тёмная).
3. **Блик по краю** — `Modifier.border(1.dp, Brush.linearGradient(white 95% → 25% → 25% → 95%), shape)`.
4. **Отблеск сверху** — `drawWithContent { drawRect(Brush.verticalGradient(white 28% → transparent)) }`.
5. **Тень** — `Modifier.shadow(16.dp, shape, ambientColor = navy.copy(.16f))`.
6. **Линза активного таба** — отдельный `Box` под иконками; позиция через `animateDpAsState(spring(dampingRatio = 0.6f, stiffness = 400f))`, желейный эффект — `Animatable` для `scaleX/scaleY` (1 → 1.28/0.84 → 0.94/1.06 → 1).
7. **Сжатие при скролле** — `NestedScrollConnection`: при прокрутке вниз скрываем неактивные табы (`AnimatedVisibility` + `animateContentSize`), вверх — показываем.
8. **Преломление** (опционально, Android 13+) — `RuntimeShader` (AGSL), смещающий пиксели у краёв капсулы.

## 5. Технологии

| Задача | Решение |
|---|---|
| Язык / UI | Kotlin, Jetpack Compose, Material 3 (своя тема Prometheus) |
| Навигация | Navigation Compose (type-safe routes) |
| База данных | Room + Kotlin Flow |
| Настройки | DataStore Preferences (тема, иконка, «показывать выполненные») |
| DI | Hilt |
| Стекло | Haze (`dev.chrisbanes.haze`) |
| Язык RU/EN | `values/strings.xml` + `values-ru/strings.xml`, `AppCompatDelegate.setApplicationLocales(...)`, `locales_config.xml` (переключатель в системных настройках Android 13+) |
| Иконка | Адаптивная из `app icons/orbit-icons.zip` (`*-adaptive-background/foreground.svg` → Vector Drawable) + `monochrome` для тематических иконок Android 13+; ручной выбор варианта — `activity-alias`. По умолчанию следует за темой телефона (см. ниже) |
| Параметры | `applicationId = com.prometheus.organizer`, `minSdk 26`, `targetSdk 36` |

### Тема и иконка «как на телефоне»

По умолчанию (сразу после установки) приложение подстраивается под тему телефона, в настройках у темы и иконки выбрано «Авто».

- **Тема приложения.** `isSystemInDarkTheme()` в `PrometheusTheme`; настройка в DataStore `theme = SYSTEM | LIGHT | DARK`, по умолчанию `SYSTEM`. При смене темы в шторке Android приложение перерисуется само.
- **Иконка на рабочем столе.** Два набора ресурсов с квалификатором ночного режима:
  - `mipmap-anydpi-v26/ic_launcher.xml` → `orbit-light` (кремовый фон, тёмное кольцо);
  - `mipmap-night-anydpi-v26/ic_launcher.xml` → `orbit-dark` (тёмно-синий фон, кремовое кольцо);
  - плюс слой `<monochrome>`: на Android 13+ при включённых «Тематических значках» система сама красит иконку под тему и обои.

  Лаунчер выбирает ресурс по текущему режиму, поэтому иконка меняется вместе с темой телефона без кода. Оговорка: некоторые лаунчеры кешируют иконки и обновляют их с задержкой (иногда только после перезапуска лаунчера), а на Android 7 и ниже адаптивных иконок нет вовсе.
- **Ручной выбор иконки** (Light / Dark / Dusk / Graphite / Sand) — через `activity-alias` и `PackageManager.setComponentEnabledSetting`. Он отключает «Авто»; переключать alias автоматически при каждой смене темы не стоит: на части устройств это закрывает приложение и убирает ярлык с рабочего стола.

**Архитектура:** MVVM, пакеты `data` (Room, репозитории) / `domain` (правила списков, use-cases) / `ui` (экраны: `@Composable` + `ViewModel` с `StateFlow`).

```
app/src/main/java/com/prometheus/organizer/
├── data/        db/, dao/, repository/
├── domain/      model/, ListRules.kt
├── ui/
│   ├── theme/       Color.kt, Type.kt, Theme.kt
│   ├── components/  GlassDock.kt, GlassButton.kt, TaskRow.kt, OrbitIcon.kt, Sheets.kt
│   ├── home/  project/  today/  inbox/  forecast/  settings/
│   └── PrometheusApp.kt   (NavHost + dock)
└── MainActivity.kt
```

## 6. Дизайн-токены

| Токен | Светлая | Тёмная |
|---|---|---|
| Фон | `#FBF8F3` | `#121A2B` |
| Поверхность (карточки) | `#FFFFFF` | `#1A2438` |
| Текст | `#1F2A44` | `#F2E9DC` |
| Акцент («искра») | `#E76F51` | `#F4A261` |
| Опасность / просрочено | `#E5484D` | `#E5484D` |
| Входящие / Сегодня / Планы | `#2F80ED` / `#F5B301` / `#E5484D` | те же |
| В любое время / Когда-нибудь / Журнал | `#14A38B` / `#C3A56B` / `#3DAA5C` | те же |

Скругления: карточки 20 dp, листы 34 dp, кнопки и бар — полностью круглые. Шрифт — Inter (или системный Roboto Flex). Заголовок экрана 28–30 sp ExtraBold, задача 17 sp.

## 7. Что поставить на Mac

1. **Android Studio** (последняя стабильная) — https://developer.android.com/studio → перетащить в «Программы».
2. При первом запуске: *Standard setup* → поставит Android SDK, Platform-Tools, эмулятор.
3. *SDK Manager* → Android 16 (API 36).
4. *Device Manager* → создать эмулятор **Pixel 9** (образ arm64).
5. Java 21 уже установлена; Android Studio использует свою встроенную JDK.

## 8. Порядок работы

1. ✅ Утвердить макет (этот прототип).
2. Каркас проекта Compose: тема Prometheus, навигация, стеклянный бар с линзой, пустые экраны.
3. Room + репозитории + демо-данные; экраны Входящие / Сегодня / Проекты / Проект.
4. Листы: быстрое добавление, карточка задачи, настройки (язык, тема, иконка).
5. Календарь, поиск, Журнал, фильтры.
6. Полировка: анимации отметки, сжатие бара, преломление, тесты правил списков.
7. Сборка APK, установка на телефон.
