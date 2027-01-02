# Luna Tactical 0.3.0 — Tactical Compass (capability test)
Free Swiss-inspired original analog watchface for Amazfit T-Rex 3 Pro 48 mm (480 × 480). GPL-3.0-or-later.

![Illustrative outdoor preview, 10:09](docs/preview-outdoor.png)

## Русский
**Analog Core:** Матовый чёрный циферблат, стрелки, зелёные и оранжевые метки. 0.2.0 r9: заряд над логотипом, погода на 9, дата с днём недели на 3, высота на 6. Давление убрано. Все показатели нативные, без опроса датчиков.

### Сборка и установка
1. Установите поддерживаемый Node.js и официальный `npm install -g @zeppos/zeus-cli@1.10.3`.
2. Из корня репозитория: `node --test tests/*.test.cjs`, затем `zeus build`.
3. `zeus login` (если требуется) и `zeus preview -t "480x480-amazfit-t-rex-3-pro-48-mm"`.
4. В Zepp откройте настройки часов → режим разработчика → сканирование QR. Установку выполняет владелец часов. Если нужно, используйте `--local` и одну локальную сеть.
5. Check real time, hands, day and weekday, battery, weather and altitude on the watch. The original 0.1.0 and revision 4 sensor widgets were confirmed. Revision 7 showed hPa without conversion; revision 8 was physically confirmed with all three readings and weekday. Revision 9 awaits physical confirmation.

Сборка .zab — артефакт Zeus, не APK. Для установки через QR нужен авторизованный Zeus/Zepp. Тестовый шаблон с тем же appId 28621 уже устанавливался; обновление 0.1.0 должно быть проверено на самих часах. Код версии 9 (предыдущая рабочая версия 0.1.0 имела код 3). Совместимый watchface API 1.x устранил чёрный экран первой тестовой сборки.

Графика создана процедурно в Pillow, исходные PNG включены в Git. Для регенерации: `python -m pip install Pillow==13.0.0` и `python tools/generate_assets.py --font <bold-ttf-with-Cyrillic>`. По умолчанию на Windows используется установленный Arial Bold; файл шрифта не распространяется. Референс используется только для дизайн-ориентира. В предпросмотре демонстрационная дата и 10:09, а на часах только реальные время и дата.

### Дальнейшие версии
0.2.0: заряд, погода, высота (тест). 0.3.0: азимут и живой компас при подтверждённой поддержке. 0.4.0: ночной/красный режим и AOD; 0.5.0: настройка; 1.0.0: стабильная версия.

## English
Native firmware time/date, original field-watch artwork, a static compass scale and RU/EN date display. No timers, fake live data, telemetry or network requests. Build and preview using the commands above. 0.1.0 was confirmed on a physical T-Rex 3 Pro 48 mm; 0.2.0 revision 9 uses three device-native readings: battery above the logo, temperature at 9 and altitude at 6. Date at 3 shows day and two-letter weekday. Pressure was removed because the tested firmware exposes hPa but not a readable value for conversion. Revision 8 was physically confirmed. Revision 9 awaits physical validation. Sensor complications, night modes, AOD and customization will follow in later versions, subject to documented firmware support.

## Documentation
- [Zepp JS watchfaces](https://docs.zepp.com/docs/watchface/watchface-quick-start/)
- [TIME_POINTER](https://docs.zepp.com/docs/v2/watchface/api/hmUI/widget/TIME_POINTER/)
- [IMG_DATE](https://docs.zepp.com/docs/v2/watchface/api/hmUI/widget/IMG_DATE/)
- [IMG_WEEK](https://docs.zepp.com/docs/v2/watchface/api/hmUI/widget/IMG_WEEK/)
- [Language mapping](https://docs.zepp.com/docs/reference/related-resources/language-list/)
- [Zeus CLI](https://docs.zepp.com/docs/guides/tools/cli/)

No affiliation with Traser, Luminox, Marathon or Zepp Health.



[Исходный визуальный референс](docs/reference.png) (изображение концепта, не используется в ресурсах циферблата).
GitHub Actions использует Windows и Node.js 26, как проверенная локальная конфигурация. Публикация автоматических сборок происходит только для явно созданного тега.



Дополнительные API: [data_type](https://docs.zepp.com/docs/watchface/api/hmUI/widget/data_type/), [TEXT_IMG](https://docs.zepp.com/docs/watchface/api/hmUI/widget/TEXT_IMG/), [WEATHER](https://docs.zepp.com/docs/1.0/watchface/api/hmSensor/sensorId/WEATHER/), [IMG_CLICK](https://docs.zepp.com/docs/watchface/api/hmUI/widget/IMG_CLICK/). Высота зависит от поддержки ALTITUDE в прошивке (device API_LEVEL ≥2); версия классического JS API остаётся 1.x. Отображение отсутствующих данных на реальных часах нужно проверить отдельно.







### Revision 8
Three identical 104 x 42 date-style windows for date, temperature and altitude; date is DD followed by a two-letter weekday in Russian or English. Battery percentage above the logo without a frame. Pressure removed after physical revision 7 showed hPa only. No sensor polling. Revision 8 uses app version code 8.

### Revision 9
The compass artwork is wider and its letters/numbers larger, luminous markers enlarged and all three windows moved inward. Version code 9; physical confirmation pending.

## 0.3.0 compass capability test
![Illustrative compass position, not a sensor reading](docs/preview-compass.png)
The original 0.2.0 revision 9 design was accepted on the physical watch. This branch tries only a named native COMPASS binding, through the official [IMG_POINTER](https://docs.zepp.com/docs/watchface/api/hmUI/widget/IMG_POINTER/) API. The [data_type list](https://docs.zepp.com/docs/watchface/api/hmUI/widget/data_type/) does not document compass, so this is NOT a confirmed live compass. Unsupported or invalid data means no triangle; no fixed or simulated bearing in the runtime. No active sensor polling, no mini-app imports. Rotate the calibrated watch horizontally through 90, 180 and 270 degrees and compare to its built-in compass. If absent or static, this method is unsupported.

### Sensor capability test, revision 11
Revision 10 native COMPASS binding did not display on T-Rex 3 Pro. Revision 11 has a temporary CMP: TAP TEST button. It checks the named classic sensor only if present and if calibrated-angle plus start/stop/listener methods are exposed. The 15-second test stops on repeat tap, timeout, navigation or destruction. No mini-app imports or fabricated readings; NO SENSOR / NO API / ERROR means unavailable. The official sensor method contract is documented for mini apps, not confirmed for watchfaces.

The classic property/event shape (direction_angle and calibration_status from CHANGE) is also checked, inspired by the developer's published [Watch Face Editor source](https://github.com/SashaCX75/Watch-face-editor-for-Amazfit-watch-on-ZeppOS/blob/612fb35c31984470a0f60498f8169496aa96aa0a/Watch_Face_Editor/ReadWriteJson.cs#L1397-L1423). This is not a documented Zepp watchface sensor contract; it is only a bounded test on the owner's device.

### Revision 12
The physical watch reported NO TIMER in revision 11. Replaced the timer with the documented TIME.MINUTEEND event; compass events also check a 15-second UTC deadline. The diagnostic stops at the next minute boundary even without compass events, on a repeat tap, pause or destruction. If the clock event cannot be registered, the experiment refuses to start. Physical compass reception and rendering are still unverified.

### Revision 13
Revision 12 physically confirmed changing compass degrees on T-Rex 3 Pro 48 mm, but no visible triangle. Revision 13 uses ordinary IMG with a small pre-rotated triangle and explicit position around the bezel, avoiding IMG_POINTER. Angle is real; sprite orientation is rounded to 5 degrees. The on-demand diagnostic and cutoff are unchanged. Physical marker motion still awaits verification. Generate sprites with python tools/generate_compass_sprites.py.

### Revision 14
The owner confirmed that r13 drew and moved the triangle. The triangle now indicates north relative to the watch, using (360 - heading) % 360, while the diagnostic degrees retain the unmodified heading. Hardware comparison against the native compass is still pending.

### Revision 15
The owner confirmed r14 points correctly toward north. Tap the dial center to turn the compass on and tap again to disable it. The diagnostic button and degrees are removed, preserving the face design. The sensor still stops automatically at the clock cutoff, on pause or destruction; identical indicator positions are not redrawn. No continuous/background compass, no measured battery-life claim. Physical tap verification pending.
