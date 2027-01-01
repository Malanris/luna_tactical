# Luna Tactical 0.2.0 — Outdoor Sensors (test)
Free Swiss-inspired original analog watchface for Amazfit T-Rex 3 Pro 48 mm (480 × 480). GPL-3.0-or-later.

![Illustrative outdoor preview, 10:09](docs/preview-outdoor.png)

## Русский
**Analog Core:** матовый чёрный циферблат, армейские оттенки, зелёные капсулы и оранжевая отметка 12 часов, крупные цифры, нативные стрелки и дата. Внешняя шкала компаса пока декоративная. В 0.2.0 добавлены нативные показания заряда, текущей температуры, давления и высоты. Температура и дата в рамках на 9 и 3 часах соответственно, высота на 6 часах числом с единицей измерения. Часовые цифры убраны, все метки сохранены. При неподдерживаемом типе данных остаётся прочерк. Датчики не опрашиваются таймером. Системные переходы по нажатию зависят от прошивки. Окошко даты на 3 часах показывает число месяца. Подписи RU/EN выбираются по языку часов; остальные языки используют английский. Приложение не использует сеть, GPS или фоновые таймеры.

### Сборка и установка
1. Установите поддерживаемый Node.js и официальный `npm install -g @zeppos/zeus-cli@1.10.3`.
2. Из корня репозитория: `node --test tests/*.test.cjs`, затем `zeus build`.
3. `zeus login` (если требуется) и `zeus preview -t "480x480-amazfit-t-rex-3-pro-48-mm"`.
4. В Zepp откройте настройки часов → режим разработчика → сканирование QR. Установку выполняет владелец часов. Если нужно, используйте `--local` и одну локальную сеть.
5. Проверьте на часах правильность времени и позиции стрелок, день недели и дату, язык, читаемость при разной яркости и повторное открытие циферблата. Версия 0.1.0 физически проверена 1 января 2027 года; На коде 4 пользователь подтвердил отображение всех четырёх показателей. Ревизия 7: часовые цифры убраны, температура и дата в рамках, высота без подписи, отображение мм рт. ст. только при доступном живом значении hPa. Физическая проверка этой ревизии ожидается.

Сборка .zab — артефакт Zeus, не APK. Для установки через QR нужен авторизованный Zeus/Zepp. Тестовый шаблон с тем же appId 28621 уже устанавливался; обновление 0.1.0 должно быть проверено на самих часах. Код версии 7 (предыдущая рабочая версия 0.1.0 имела код 3). Совместимый watchface API 1.x устранил чёрный экран первой тестовой сборки.

Графика создана процедурно в Pillow, исходные PNG включены в Git. Для регенерации: `python -m pip install Pillow==13.0.0` и `python tools/generate_assets.py --font <bold-ttf-with-Cyrillic>`. По умолчанию на Windows используется установленный Arial Bold; файл шрифта не распространяется. Референс используется только для дизайн-ориентира. В предпросмотре демонстрационная дата и 10:09, а на часах только реальные время и дата.

### Дальнейшие версии
0.2.0: заряд, погода, высота, давление (тест). 0.3.0: азимут и живой компас при подтверждённой поддержке. 0.4.0: ночной/красный режим и AOD; 0.5.0: настройка; 1.0.0: стабильная версия.

## English
Native firmware time/date, original field-watch artwork, a static compass scale and RU/EN date display. No timers, fake live data, telemetry or network requests. Build and preview using the commands above. 0.1.0 was confirmed on a physical T-Rex 3 Pro 48 mm; 0.2.0 includes four device-native data bindings with a day-only date at 3, weather at 9 and altitude at 6. Physical sensor validation is pending. Sensor complications, night modes, AOD and customization will follow in later versions, subject to documented firmware support.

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



Давление: если нативный TEXT_IMG предоставляет читаемое число в гПа через getProperty, преобразуем его в мм рт. ст. (округление hPa × 0,750061683), обновляем при входе и событии смены минуты; при недоступности оставляем оригинальный hPa. Проверка физической поддержки чтения ещё требуется.

