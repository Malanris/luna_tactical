// Luna Tactical 0.3.0 (compass capability test): native Zepp watchface widgets; no periodic timers.
// SPDX-License-Identifier: GPL-3.0-or-later
function images(prefix, count) {
  const result = [];
  for (let i = 0; i < count; i++) result.push("date/" + prefix + i + ".png");
  return result;
}
function log(message) {
  try { console.log("Luna Tactical: " + message); } catch (_) {}
}
function normalWidget(kind, options) {
  try {
    if (hmUI.show_level && typeof hmUI.show_level.ONLY_NORMAL !== "undefined") {
      options.show_level = hmUI.show_level.ONLY_NORMAL;
    }
    if (typeof hmUI.widget[kind] === "undefined") return null;
    return hmUI.createWidget(hmUI.widget[kind], options);
  } catch (e) { log(kind + " failed: " + String(e)); return null; }
}
function dataType(name) {
  try {
    if (!hmUI.data_type) return null;
    const type = hmUI.data_type[name];
    if (typeof type !== "number") return null;
    if (typeof hmUI.checkDataType === "function" && !hmUI.checkDataType(type)) return null;
    return type;
  } catch (_) { return null; }
}
function nativeNumber(name, kind, x, y, w, h, unitPath) {
  const type = dataType(name);
  if (type === null) return null; // engraved dash remains, never fake a reading.
  const font = [];
  for (let n = 0; n < 10; n++) font.push("outdoor/" + kind + n + ".png");
  const opts = {x:x, y:y, w:w, h:h, type:type, font_array:font,
    h_space:0, align_h:hmUI.align.CENTER_H, negative_image:"outdoor/" + kind + "-minus.png"};
  if (unitPath) {
    opts.unit_en=unitPath; opts.unit_sc=opts.unit_en; opts.unit_tc=opts.unit_en;
    opts.imperial_unit_en=opts.unit_en;opts.imperial_unit_sc=opts.unit_en;opts.imperial_unit_tc=opts.unit_en;
  }
  // Do NOT set text: the firmware owns this value and refreshes it.
  return normalWidget("TEXT_IMG", opts);
}
function addJump(name,x,y,w,h) {
  const type = dataType(name);
  if (type !== null) normalWidget("IMG_CLICK",{x:x,y:y,w:w,h:h,src:name==="BATTERY"?"outdoor/click-battery.png":"outdoor/click-panel.png",type:type});
}
// Native pointer binding only. The watchface data-type documentation does not list
// COMPASS; it is a capability probe, not a confirmed sensor or a fabricated bearing.
function addCompass() {
  const type=dataType("COMPASS");
  if(type===null){log("Compass unavailable: no native COMPASS data type");return null;}
  const pointer=normalWidget("IMG_POINTER",{
    src:"outdoor/compass-pointer.png",x:12,y:240,center_x:240,center_y:240,
    start_angle:0,end_angle:360,type:type,invalid_visible:0
  });
  log(pointer?"Native compass pointer created; device validation required":"Native compass pointer unavailable");
  return pointer;
}
WatchFace({
  onInit() {},
  build() {
    normalWidget("FILL_RECT",{x:0,y:0,w:480,h:480,color:0x20271c,radius:240});
    let language="en";
    try { if(hmSetting.getLanguage()===4) language="ru"; } catch(_) {}
    normalWidget("IMG",{x:0,y:0,w:480,h:480,src:"outdoor/dial-"+language+".png"});
    const dateDigits=[];
    for (let n=0;n<10;n++) dateDigits.push("outdoor/date"+n+".png");
    try {
      normalWidget("IMG_DATE",{
        day_startX:321,day_startY:225,day_align:hmUI.align.LEFT,day_space:0,day_zero:1,day_follow:0,
        day_en_array:dateDigits,day_sc_array:dateDigits,day_tc_array:dateDigits,day_is_character:false
      });
    } catch(e) {log("date: "+String(e));}
    const week=[];
    for(let n=0;n<7;n++) week.push("outdoor/week-"+language+n+".png");
    normalWidget("IMG_WEEK",{x:355,y:225,week_en:week,week_sc:week,week_tc:week});
    // The names below are official firmware types, not estimates. No active GPS/barometer polling.
    try { nativeNumber("ALTITUDE","num",191,326,98,32,"outdoor/meter-"+language+".png"); } catch(e){log(String(e));}
    try { nativeNumber("WEATHER_CURRENT","temp",80,222,94,34,"outdoor/degree.png"); } catch(e){log(String(e));}
    try { nativeNumber("BATTERY","battery",198,76,84,29,"outdoor/percent.png"); } catch(e){log(String(e));}
    // Firmware-native shortcuts; all three native readings are independent.
    addJump("WEATHER_CURRENT",75,218,104,42);
    addJump("ALTITUDE",188,321,104,42);
    addJump("BATTERY",198,75,84,32);
    addCompass();
    normalWidget("TIME_POINTER",{
      hour_centerX:240,hour_centerY:240,hour_posX:21,hour_posY:132,hour_path:"hour.png",
      minute_centerX:240,minute_centerY:240,minute_posX:19,minute_posY:172,minute_path:"minute.png",
      second_centerX:240,second_centerY:240,second_posX:10,second_posY:193,second_path:"second.png"
    });
    normalWidget("IMG",{x:227,y:227,w:26,h:26,src:"hub.png"});
  },
  onDestroy() {}
});


