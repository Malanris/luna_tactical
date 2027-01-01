# Changelog
## 0.3.0 - Tactical Compass (capability test)
- Optional native compass-bound orange triangle on the rim. No fake bearings. Watch firmware support unverified.
- Preserve physically accepted 0.2.0 revision 9.

## 0.2.0 — Outdoor Sensors (test)
- Два минициферблата высоты и погоды, компактные давление и заряд.
- Нативные TEXT_IMG: ALTITUDE, WEATHER_CURRENT, ALTIMETER, BATTERY. Прочерк при неподдерживаемом типе; индикатор погоды по прогнозу на текущий день, обновление только при возврате на циферблат.
- Попытка нативного открытия системных приложений через IMG_CLICK. Совместимость данных и переходов зависит от прошивки. Не добавлены GPS, фоновые таймеры и новые разрешения.

## 0.1.0 — Analog Core (2027-01-01)
- Original matte black field dial, olive engraved compass scale, large Arabic indices, luminous green capsules and two orange capsules at 12.
- Transparent hour, minute and second hand PNGs; native firmware time and date widgets.
- Russian/English date assets and fallback to English.
- No polling, timers, compass sampling, GPS, analytics or network access.
- Printed compass scale only; real sensors and AOD are planned for later releases.


- Ревизия 3: классический API 1.x, объединённый статический фон, независимая диагностика виджетов. Физический тест на T-Rex 3 Pro 48 мм успешно показал стрелки, подсветку и русскую дату. Отладочный журнал оставлен для первой версии; сеть отсутствует.


### Ревизия 6
- Реальные данные code 4 подтверждены на часах: высота, погода, давление, заряд. По обратной связи увеличены показатели, дата теперь только число на 3 часах; температура на 9 и высота на 6, без рамок или погодных иконок. Не опрашивается прогноз, используются только нативные типы. 6 тестов прошли; физический тест ревизии 6 ожидается.

### Ревизия 7
- Все часовые цифры убраны, капсулы и минутные риски сохранены; рамки даты и температуры одинакового стиля, высота только с единицей м. Условное преобразование hPa в мм рт. ст. при доступном чтении нативного значения; иначе нативный hPa. 7 тестов, физическая проверка ожидается.

### Revision 8
- Removed pressure after physical revision 7 confirmed native hPa only.
- Battery above logo, unframed; equal weather, date and altitude apertures. Date DD plus two-letter weekday, RU/EN. Physical revision 8 test pending.

### Revision 9
- Revision 8 physically confirmed: all three live readings, weekday and date work.
- Enlarged hour markers (12 x 30), minute ticks and compass lettering; wider compass ring. Three identical apertures inset by 16–18 px. Revision 9 awaits physical verification.

- Revision 11: native binding absent on physical watch; added a bounded, user-initiated named sensor capability probe, no simulated bearing.
