# Luna Tactical 0.4.0 — Night Vision / AOD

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

Направление компаса и отрисовка подтверждены владельцем T-Rex 3 Pro 48 мм; ревизия 18 одобрена к выпуску. Автономность отдельно не измерялась.

## Установка и сборка
1. Node.js 26, `npm install -g @zeppos/zeus-cli@1.10.3`.
2. Из корня репозитория: `node --test tests/*.test.cjs`, затем `zeus build`.
3. `zeus login` (если требуется), затем `zeus preview -t "480x480-amazfit-t-rex-3-pro-48-mm"`.
4. В Zepp откройте настройки часов → режим разработчика → сканирование QR. При необходимости используйте `--local` в одной сети.

ZAB — пакет Zeus, не APK. AppId 28621, код версии 18, совместимый классический API 1.x. Исходные PNG в Git; графика создана процедурно. `python tools/generate_assets.py --font <bold-ttf-with-Cyrillic>` с Pillow 13.0.0; `python tools/generate_compass_sprites.py` для указателей. Шрифт не распространяется в репозитории. Изображения в docs только иллюстративные, не используются в runtime.

## English
Original analog watchface for Amazfit T-Rex 3 Pro 48 mm. Native time, date, weekday, weather, altitude and battery. Tap the dial center for a bounded, calibrated north indicator; tap again to stop. Invalid data never fabricates a bearing. No periodic timers, fake live values, network access or telemetry. Compass drawing and north direction were physically confirmed; r18 AOD and compass sleep behavior were accepted by the owner on the physical watch. Long-term battery life is not measured. Build using the steps above.

## API notes
- [Zepp watchface quick start](https://docs.zepp.com/docs/watchface/watchface-quick-start/)
- [TIME](https://docs.zepp.com/docs/1.0/watchface/api/hmSensor/sensorId/TIME/), [IMG](https://docs.zepp.com/docs/1.0/watchface/api/hmUI/widget/IMG/), [BUTTON](https://docs.zepp.com/docs/watchface/api/hmUI/widget/BUTTON/), [DELEGATE](https://docs.zepp.com/docs/watchface/api/hmUI/widget/DELEGATE/).
- The classic compass property/event compatibility probe was inspired by the developer's [Watch Face Editor source](https://github.com/SashaCX75/Watch-face-editor-for-Amazfit-watch-on-ZeppOS/blob/612fb35c31984470a0f60498f8169496aa96aa0a/Watch_Face_Editor/ReadWriteJson.cs#L1397-L1423). The classic compass sensor is not a guaranteed public API for all firmware.
- [Zeus CLI](https://docs.zepp.com/docs/guides/tools/cli/)
- [Исходный дизайн-референс](docs/reference.png) (illustration only).

## Roadmap
0.5.0 — customization; 1.0.0 — stable.

No affiliation with Traser, Luminox, Marathon or Zepp Health.

## 0.4.0 — Always-on Display / Ночной режим
![AOD preview, illustrative time](docs/preview-aod.png)

- В AOD светятся только тритиевые вставки стрелок и часовые метки исходного размера: зелёные и две оранжевые на 12. Чёрный фон, без секундной стрелки, компаса и показателей.
- Включите AOD в настройках часов и выберите режим текущего циферблата.
- Штатный Night Display доступен в панели быстрых настроек часов; отдельная красная тема не дублируется. На проверенных часах системный режим перекрашивает циферблат; днём он может выглядеть слишком приглушённо.
- Владелец подтвердил AOD и отсутствие повторного появления компаса после сна на р18. 18 автоматических тестов. Автономность отдельно не измерялась.

The AOD matches the normal dial's luminous inserts and markers only. No seconds, compass, hub, or other data. Native Night Display is used instead of duplicating a red theme. The owner confirmed appearance, AOD/compass transition and system red mode on T-Rex 3 Pro 48 mm. Battery runtime has not been independently measured.

Generate AOD artwork: `python tools/generate_aod.py`. [AOD design guidelines](https://docs.zepp.com/docs/designs/customization/screen-off-mode/).
