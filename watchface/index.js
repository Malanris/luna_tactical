// Luna Tactical 0.2.0: native Zepp watchface widgets; no periodic timers.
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
function nativeNumber(name, kind, x, y, w, h, withDegree) {
  const type = dataType(name);
  if (type === null) return null; // engraved dash remains, never fake a reading.
  const font = [];
  for (let n = 0; n < 10; n++) font.push("outdoor/" + kind + n + ".png");
  const opts = {x:x, y:y, w:w, h:h, type:type, font_array:font,
    h_space:0, align_h:hmUI.align.CENTER_H, negative_image:"outdoor/" + kind + "-minus.png"};
  if (withDegree) {
    opts.unit_en="outdoor/degree.png"; opts.unit_sc=opts.unit_en; opts.unit_tc=opts.unit_en;
    opts.imperial_unit_en=opts.unit_en;opts.imperial_unit_sc=opts.unit_en;opts.imperial_unit_tc=opts.unit_en;
  }
  // Do NOT set text: the firmware owns this value and refreshes it.
  return normalWidget("TEXT_IMG", opts);
}
function weatherIconFor(value) {
  if (typeof value !== "number" || !Number.isInteger(value)) return "unknown";
  if (value === 3) return "sun";
  if (value === 28 || value === 26) return "moon";
  if ([0,4].indexOf(value) >= 0) return "cloud";
  if ([1,5,7,10,18,21,24,27].indexOf(value) >= 0) return "rain";
  if ([2,6,8,9,16].indexOf(value) >= 0) return "snow";
  if ([12,19].indexOf(value) >= 0) return "mixed";
  if ([15,20].indexOf(value) >= 0) return "storm";
  if ([13,14].indexOf(value) >= 0) return "fog";
  if ([11,17,22,23].indexOf(value) >= 0) return "dust";
  return "unknown";
}
function todayWeather(sensor) {
  try {
    const result = sensor && sensor.getForecastWeather();
    const data = result && result.forecastData && result.forecastData.data;
    return weatherIconFor(data && data[0] && data[0].index);
  } catch (_) { return "unknown"; }
}
function weatherImage(kind) { return "outdoor/weather-" + kind + ".png"; }
function addJump(name,x,y,w,h) {
  const type = dataType(name);
  if (type !== null) normalWidget("IMG_CLICK",{x:x,y:y,w:w,h:h,src:h<40?"outdoor/click-small.png":"outdoor/click.png",type:type});
}
WatchFace({
  onInit() { this.weatherSensor=null; this.weatherWidget=null; this.lastWeather=null; },
  refreshWeather() {
    if (!this.weatherWidget) return;
    const kind=todayWeather(this.weatherSensor);
    if (kind === this.lastWeather) return;
    try {
      this.weatherWidget.setProperty(hmUI.prop.MORE,{src:weatherImage(kind)});
      this.lastWeather=kind;
    } catch(e) { log("weather update failed: "+String(e)); }
  },
  build() {
    normalWidget("FILL_RECT",{x:0,y:0,w:480,h:480,color:0x20271c,radius:240});
    let language="en";
    try { if(hmSetting.getLanguage()===4) language="ru"; } catch(_) {}
    normalWidget("IMG",{x:0,y:0,w:480,h:480,src:"outdoor/dial-"+language+".png"});
    const week=images("week_"+language,7), month=images("month_"+language,12), digits=images("digit",10);
    normalWidget("IMG_WEEK",{x:172,y:314,week_en:week,week_sc:week,week_tc:week});
    try {
      normalWidget("IMG_DATE",{
        day_startX:220,day_startY:314,day_align:hmUI.align.LEFT,day_space:0,day_zero:1,day_follow:0,
        day_en_array:digits,day_sc_array:digits,day_tc_array:digits,day_is_character:false,
        month_startX:257,month_startY:314,month_align:hmUI.align.LEFT,month_space:0,month_follow:0,month_zero:0,
        month_en_array:month,month_sc_array:month,month_tc_array:month,month_is_character:true
      });
    } catch(e) {log("date: "+String(e));}
    // The names below are official firmware types, not estimates. No active GPS/barometer polling.
    try { nativeNumber("ALTITUDE","num",102,228,74,25,false); } catch(e){log(String(e));}
    try { nativeNumber("WEATHER_CURRENT","temp",304,226,74,29,true); } catch(e){log(String(e));}
    try { nativeNumber("ALTIMETER","small",106,286,50,21,false); } catch(e){log(String(e));}
    try { nativeNumber("BATTERY","small",322,286,40,21,false); } catch(e){log(String(e));}
    // Zepp exposes the cached daily forecast condition, not a documented instantaneous condition.
    try { if(hmSensor.id && typeof hmSensor.id.WEATHER!=="undefined") this.weatherSensor=hmSensor.createSensor(hmSensor.id.WEATHER); } catch(_) {}
    this.lastWeather=todayWeather(this.weatherSensor);
    this.weatherWidget=normalWidget("IMG",{x:323,y:195,w:36,h:28,src:weatherImage(this.lastWeather)});
    const self=this;
    normalWidget("WIDGET_DELEGATE",{resume_call:function(){self.refreshWeather();},pause_call:function(){}});
    // Firmware-native shortcuts are capability-dependent; no private app URLs.
    addJump("WEATHER_CURRENT",300,190,82,85);
    addJump("ALTITUDE",98,190,82,85);
    addJump("ALTIMETER",100,283,83,26);
    addJump("BATTERY",297,283,83,26);
    normalWidget("TIME_POINTER",{
      hour_centerX:240,hour_centerY:240,hour_posX:21,hour_posY:132,hour_path:"hour.png",
      minute_centerX:240,minute_centerY:240,minute_posX:19,minute_posY:172,minute_path:"minute.png",
      second_centerX:240,second_centerY:240,second_posX:10,second_posY:193,second_path:"second.png"
    });
    normalWidget("IMG",{x:227,y:227,w:26,h:26,src:"hub.png"});
  },
  onDestroy(){this.weatherSensor=null;this.weatherWidget=null;this.lastWeather=null;}
});


