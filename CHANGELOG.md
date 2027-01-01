# Changelog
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
