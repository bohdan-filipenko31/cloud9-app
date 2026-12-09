# Логотип Cloud 9

Знак — **монограмма C9** в стиле Баухауса: синяя буква C из трёх четвертей кольца, а в её проём заходит девятка из красного кольца и чёрной ножки.

| Вариант | Фон | C | Кольцо 9 | Ножка 9 |
|---|---|---|---|---|
| Светлый (основной) | `#F1EADB` бумага | `#1F4FA8` синий | `#D93A2B` красный | `#151515` чёрный |
| Тёмный | `#151515` | `#3A6FD8` | `#E5483A` | `#F1EADB` |

Есть ещё три варианта для выбора иконки в настройках приложения: синий, красный и жёлтый фон. Они описаны в `generator/mark.mjs`.

На Android выбранная в настройках иконка ставится и на рабочий стол: у каждого варианта есть свой ярлык (`<activity-alias>` в `AndroidManifest.xml`), а `AppIconPlugin.java` включает нужный, когда пользователь выходит из приложения. На iPhone веб-приложение не может поменять свою иконку после «На экран Домой».

## Файлы

```
branding/
├── icons/        готовые файлы для аватарок, сайтов и магазинов
│   ├── cloud9-icon-light-1024.png / .svg
│   └── cloud9-icon-dark-1024.png  / .svg
└── generator/
    ├── mark.mjs             ← единственный исходник знака: геометрия и цвета
    ├── gen.mjs              ← собирает из него все иконки
    └── android-variants.mjs ← иконки Android на выбор (векторные; вызывается из gen.mjs)
```

## Как поменять логотип

1. Правьте **только** `generator/mark.mjs`.
2. Запустите `npm run icons`. Нужны macOS (утилита `sips`) и Google Chrome: он рисует SVG в PNG.
3. Скрипт перезапишет:
   - `app/icons/`: иконки для iPhone, браузера и выбора иконки в настройках;
   - `android/app/src/main/res/mipmap-*`: иконки Android (обычные, круглые, адаптивные, ночные, монохромные);
   - `android/app/src/main/res/drawable/ic_launcher_*_foreground.xml`, `mipmap-anydpi-v26/ic_launcher_<вариант>.xml`, `values/ic_launcher_variants.xml`: иконки Android на выбор в настройках (без Chrome их можно пересобрать командой `node branding/generator/android-variants.mjs`);
   - `branding/icons/`: файлы для аватарок.
4. Заставка при запуске рисуется кодом, а не картинкой. Если менялась геометрия знака, поправьте координаты вручную в разделе *Launch animation* в `app/index.html` и в `android/app/src/main/res/drawable/splash_icon_animated.xml`.

Руками иконки в `app/icons/` и `android/.../mipmap-*` не правьте: следующий `npm run icons` перезапишет их.
