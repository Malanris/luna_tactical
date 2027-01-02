# Changelog

## 0.4.0 — Night Vision / AOD (2027-01-02)
- Separate low-pixel native AOD with hour and minute hands and normal-sized green/orange lume markers; r18 uses only luminous hand inserts.
- No seconds, compass or sensor values in AOD. Owner-approved r18 on T-Rex 3 Pro 48 mm; 18 automated tests passed. Verified system Night Display, no duplicate custom red theme. Battery life not measured.

## 0.3.0 — Tactical Compass (2027-01-02)
- On-demand real calibrated compass, orange triangle pointing north.
- Tap center to toggle; stop automatically, on navigation or destruction.
- 72 small original indicator sprites; motion confirmed on T-Rex 3 Pro 48 mm.
- Invalid or unsupported sensor data hides the indicator; no fake bearings.
- 16 automated tests passed; owner-approved revision 15. Battery life not measured.

## 0.2.0 — Outdoor Sensors (2027-01-01)
- Battery above logo, weather at 9, DD and two-letter weekday at 3, altitude at 6.
- Three matching windows, enlarged luminous indices and compass scale.
- Pressure removed because firmware exposes hPa only.
- Revision 9 physically accepted on T-Rex 3 Pro 48 mm.

## 0.1.0 — Analog Core (2027-01-01)
- Original matte black analog face, olive compass scale, luminous green/orange markers.
- Device-native hands and date; RU/EN. No network, telemetry or sensor polling.
- Classic watchface API 1.x corrected the initial black screen; revision 3 physically confirmed.
