# Luna Tactical 0.1.0
Free Swiss-inspired original analog watchface for Amazfit T-Rex 3 Pro 48 mm (480 × 480). GPL-3.0-or-later.

![Illustrative preview, 10:09](docs/preview.png)

## Русский
**Analog Core:** матовый чёрный циферблат, армейские оттенки, зелёные капсулы и оранжевая отметка 12 часов, крупные цифры, нативные стрелки и дата. Внешняя шкала компаса пока декоративная. День недели и месяц выбираются по языку часов (RU/EN), другие языки используют английский. Приложение не использует сеть, GPS или фоновые таймеры.

### Сборка и установка
1. Установите поддерживаемый Node.js и официальный `npm install -g @zeppos/zeus-cli@1.10.3`.
2. Из корня репозитория: `node --test tests/*.test.cjs`, затем `zeus build`.
3. `zeus login` (если требуется) и `zeus preview -t "480x480-amazfit-t-rex-3-pro-48-mm"`.
4. В Zepp откройте настройки часов → режим разработчика → сканирование QR. Установку выполняет владелец часов. Если нужно, используйте `--local` и одну локальную сеть.
5. Проверьте на часах правильность времени и позиции стрелок, день недели и дату, язык, читаемость при разной яркости и повторное открытие циферблата. Физическая проверка новой версии ожидается.

Сборка .zab — артефакт Zeus, не APK. Для установки через QR нужен авторизованный Zeus/Zepp. Тестовый шаблон с тем же appId 28621 уже устанавливался; обновление 0.1.0 должно быть проверено на самих часах. Код версии 2 (пустой шаблон имел код 1).

Графика создана процедурно в Pillow, исходные PNG включены в Git. Для регенерации: `python -m pip install Pillow==13.0.0` и `python tools/generate_assets.py --font <bold-ttf-with-Cyrillic>`. По умолчанию на Windows используется установленный Arial Bold; файл шрифта не распространяется. Референс используется только для дизайн-ориентира. В предпросмотре демонстрационная дата и 10:09, а на часах только реальные время и дата.

### Дальнейшие версии
0.2.0: заряд, погода, высота, давление. 0.3.0: азимут и живой компас при подтверждённой поддержке. 0.4.0: ночной/красный режим и AOD; 0.5.0: настройка; 1.0.0: стабильная версия.

## English
Native firmware time/date, original field-watch artwork, a static compass scale and RU/EN date display. No timers, fake live data, telemetry or network requests. Build and preview using the commands above. Physical watch QA is pending. Sensor complications, night modes, AOD and customization will follow in later versions, subject to documented firmware support.

## Documentation
- [Zepp JS watchfaces](https://docs.zepp.com/docs/watchface/watchface-quick-start/)
- [TIME_POINTER](https://docs.zepp.com/docs/v2/watchface/api/hmUI/widget/TIME_POINTER/)
- [IMG_DATE](https://docs.zepp.com/docs/v2/watchface/api/hmUI/widget/IMG_DATE/)
- [IMG_WEEK](https://docs.zepp.com/docs/v2/watchface/api/hmUI/widget/IMG_WEEK/)
- [Language mapping](https://docs.zepp.com/docs/reference/related-resources/language-list/)
- [Zeus CLI](https://docs.zepp.com/docs/guides/tools/cli/)

No affiliation with Traser, Luminox, Marathon or Zepp Health.

