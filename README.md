# Luna Tactical 0.4.0 — Night Vision / AOD (test)

Авторский аналоговый циферблат для Amazfit T-Rex 3 Pro 48 мм (480×480), GPL-3.0-or-later.

![Предпросмотр циферблата](docs/preview-outdoor.png)
![Иллюстрация компаса](docs/preview-compass.png)

## Возможности
- Матовый чёрно-оливковый дизайн, зелёные и оранжевые метки, аналоговые стрелки.
- Заряд над логотипом, температура на 9 часах, дата и день недели на 3, высота на 6. Русский и английский.
- Коснитесь центра циферблата для включения оранжевого указателя на север; повторное касание выключает компас.
- Компас автоматически гаснет по истечении 15 секунд при поступлении событий датчика либо на ближайшей минутной границе. Отключается при уходе с циферблата. Нет постоянного фонового опроса.
- Если датчик недоступен или не откалиброван, указатель не отображается. Это не замена профессиональному навигационному прибору.
- Без аккаунтов внутри циферблата, рекламы, аналитики и сетевых запросов.

Направление компаса и отрисовка подтверждены владельцем T-Rex 3 Pro 48 мм; последняя ревизия 15 одобрена к выпуску. Автономность отдельно не измерялась.

## Установка и сборка
1. Node.js 26, `npm install -g @zeppos/zeus-cli@1.10.3`.
2. Из корня репозитория: `node --test tests/*.test.cjs`, затем `zeus build`.
3. `zeus login` (если требуется), затем `zeus preview -t "480x480-amazfit-t-rex-3-pro-48-mm"`.
4. В Zepp откройте настройки часов → режим разработчика → сканирование QR. При необходимости используйте `--local` в одной сети.

ZAB — пакет Zeus, не APK. AppId 28621, код версии 18 (test), совместимый классический API 1.x. Исходные PNG в Git; графика создана процедурно. `python tools/generate_assets.py --font <bold-ttf-with-Cyrillic>` с Pillow 13.0.0; `python tools/generate_compass_sprites.py` для указателей. Шрифт не распространяется в репозитории. Изображения в docs только иллюстративные, не используются в runtime.

## English
Original analog watchface for Amazfit T-Rex 3 Pro 48 mm. Native time, date, weekday, weather, altitude and battery. Tap the dial center for a bounded, calibrated north indicator; tap again to stop. Invalid data never fabricates a bearing. No periodic timers, fake live values, network access or telemetry. Compass drawing and north direction were physically confirmed; r15 is owner-approved for release; r16 introduces AOD on the test branch. Long-term battery life is not measured. Build using the steps above.

## API notes
- [Zepp watchface quick start](https://docs.zepp.com/docs/watchface/watchface-quick-start/)
- [TIME](https://docs.zepp.com/docs/1.0/watchface/api/hmSensor/sensorId/TIME/), [IMG](https://docs.zepp.com/docs/1.0/watchface/api/hmUI/widget/IMG/), [BUTTON](https://docs.zepp.com/docs/watchface/api/hmUI/widget/BUTTON/), [DELEGATE](https://docs.zepp.com/docs/watchface/api/hmUI/widget/DELEGATE/).
- The classic compass property/event compatibility probe was inspired by the developer's [Watch Face Editor source](https://github.com/SashaCX75/Watch-face-editor-for-Amazfit-watch-on-ZeppOS/blob/612fb35c31984470a0f60498f8169496aa96aa0a/Watch_Face_Editor/ReadWriteJson.cs#L1397-L1423). The classic compass sensor is not a guaranteed public API for all firmware.
- [Zeus CLI](https://docs.zepp.com/docs/guides/tools/cli/)
- [Исходный дизайн-референс](docs/reference.png) (illustration only).

## Roadmap
0.4.0 — Night Vision/AOD; 0.5.0 — customization; 1.0.0 — stable.

No affiliation with Traser, Luminox, Marathon or Zepp Health.

## 0.4.0 AOD — revision 16
![AOD preview, illustrative time](docs/preview-aod.png)
Black background, narrow hour markers and native tritium-green hour/minute hands at the identical pivots; no seconds, sensor indicators or compass in AOD. Enable Always-On Display and choose the current watch face in the watch's settings. Physical AOD transition and battery life are unverified; red night mode will follow after this hardware test. Generate AOD PNGs with python tools/generate_aod.py.

### Revision 17
AOD hands now use a tritium-style green edge and pale green core; the white hour marks and black background remain. No expanded glow, no seconds, no extra data.

### Revision 18
AOD now reproduces only the ordinary dial's luminous capsules and the actual green inserts inside its hour/minute hands. Same capsule widths, lengths, colors and positioning, including the double orange 12 o'clock marker. No hand bodies, tips, hub, glow halo, seconds or complications. Physical check pending.
