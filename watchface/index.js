// Luna Tactical 0.1.0 - firmware-native watchface APIs, no timers or network.
// SPDX-License-Identifier: GPL-3.0-or-later
function images(prefix, count) {
  const result = [];
  for (let i = 0; i < count; i++) result.push("date/" + prefix + i + ".png");
  return result;
}
WatchFace({
  onInit() {},
  build() {
    const normal = hmUI.show_level.ONLY_NORMAL;
    let language = "en";
    try {
      if (hmSetting.getLanguage() === 4) language = "ru";
    } catch (_) { /* firmware fallback: English */ }
    const week = images("week_" + language, 7);
    const month = images("month_" + language, 12);
    const digits = images("digit", 10);
    hmUI.createWidget(hmUI.widget.IMG, {x: 0, y: 0, src: "dial.png", show_level: normal});
    hmUI.createWidget(hmUI.widget.IMG, {x: 0, y: 0, src: "lume.png", show_level: normal});
    hmUI.createWidget(hmUI.widget.IMG_WEEK, {
      x: 172, y: 314, week_en: week, week_sc: week, week_tc: week, show_level: normal
    });
    hmUI.createWidget(hmUI.widget.IMG_DATE, {
      day_startX: 220, day_startY: 314, day_align: hmUI.align.LEFT,
      day_space: 0, day_zero: 1, day_follow: 0,
      day_en_array: digits, day_sc_array: digits, day_tc_array: digits,
      day_is_character: false,
      month_startX: 257, month_startY: 314, month_align: hmUI.align.LEFT,
      month_space: 0, month_follow: 0, month_zero: 0,
      month_en_array: month, month_sc_array: month, month_tc_array: month,
      month_is_character: true, show_level: normal
    });
    hmUI.createWidget(hmUI.widget.TIME_POINTER, {
      hour_centerX: 240, hour_centerY: 240, hour_posX: 21, hour_posY: 132, hour_path: "hour.png",
      minute_centerX: 240, minute_centerY: 240, minute_posX: 19, minute_posY: 172, minute_path: "minute.png",
      second_centerX: 240, second_centerY: 240, second_posX: 10, second_posY: 193, second_path: "second.png",
      show_level: normal
    });
    hmUI.createWidget(hmUI.widget.IMG, {x: 227, y: 227, src: "hub.png", show_level: normal});
  },
  onDestroy() {}
});

