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
// Read the live native hPa binding when supported; never reinterpret the number without a conversion.
function pressureMmHg(raw) {
  let n;
  if (typeof raw==="number") n=raw;
  else if(typeof raw==="string") {
    const m=raw.trim().match(/^([0-9]+(?:[.,][0-9]+)?)\s*(?:hPa|u)?$/i);
    if(!m) return null;
    n=Number(m[1].replace(",","."));
  } else return null;
  if (!Number.isFinite(n)||n<300||n>1200) return null;
  return Math.round(n*0.750061683);
}
function readNativePressure(widget) {
  if(!widget||typeof widget.getProperty!=="function")return null;
  try {
    if(typeof hmUI.prop.TEXT!=="undefined"){
      const value=pressureMmHg(widget.getProperty(hmUI.prop.TEXT));
      if(value!==null)return value;
    }
  }catch(_){}
  try {
    if(typeof hmUI.prop.MORE!=="undefined"){
      const props=widget.getProperty(hmUI.prop.MORE,{});
      const value=pressureMmHg(props&&props.text);
      if(value!==null)return value;
    }
  }catch(_){}
  return null;
}
function addJump(name,x,y,w,h) {
  const type = dataType(name);
  if (type !== null) normalWidget("IMG_CLICK",{x:x,y:y,w:w,h:h,src:h<40?"outdoor/click-small.png":(name==="WEATHER_CURRENT"?"outdoor/click-weather.png":"outdoor/click-altitude.png"),type:type});
}
WatchFace({
  onInit() { this.pressureSource=null;this.pressureMask=null;this.pressureText=null;this.pressureClock=null;this.pressureEvent=null;this.pressureListener=null; },
  clearPressureOverlay() {
    for (const w of [this.pressureText,this.pressureMask]){
      try{if(w)hmUI.deleteWidget(w);}catch(_){}
    }
    this.pressureText=null;this.pressureMask=null;
  },
  setPressureVisible(visible) {
    try {
      if(this.pressureMask)this.pressureMask.setProperty(hmUI.prop.VISIBLE,visible);
      if(this.pressureText)this.pressureText.setProperty(hmUI.prop.VISIBLE,visible);
    } catch(_) { this.clearPressureOverlay(); }
  },
  initPressureOverlay(language) {
    // If the firmware has no readable widget property or no safe visibility control,
    // keep its original hPa value and label.
    if(!this.pressureSource||typeof this.pressureSource.getProperty!=="function"||
      !hmUI.prop||typeof hmUI.prop.VISIBLE==="undefined"||
      typeof hmUI.prop.TEXT==="undefined"||typeof hmUI.deleteWidget!=="function")return;
    const fonts=[];for(let n=0;n<10;n++)fonts.push("outdoor/small"+n+".png");
    this.pressureMask=normalWidget("IMG",{x:104,y:297,w:102,h:26,src:"outdoor/pressure-mm-"+language+".png"});
    if(!this.pressureMask)return;
    this.pressureText=normalWidget("TEXT_IMG",{x:106,y:297,w:52,h:27,font_array:fonts,text:"",h_space:0,align_h:hmUI.align.CENTER_H});
    if(!this.pressureText){this.clearPressureOverlay();return;}
    this.setPressureVisible(false);
    this.refreshPressure();
  },
  refreshPressure() {
    if(!this.pressureMask||!this.pressureText)return;
    const mm=readNativePressure(this.pressureSource);
    if(mm===null){this.setPressureVisible(false);return;}
    try {
      this.pressureText.setProperty(hmUI.prop.TEXT,String(mm));
      this.setPressureVisible(true);
    } catch(_) {this.clearPressureOverlay();}
  },
  startPressureUpdates() {
    this.refreshPressure();
    if(!this.pressureMask||this.pressureListener)return;
    try {
      const sensor=hmSensor.createSensor(hmSensor.id.TIME);
      const event=sensor.event&&sensor.event.MINUTEEND;
      if(typeof event==="undefined")return;
      const self=this, listener=function(){self.refreshPressure();};
      sensor.addEventListener(event,listener);
      this.pressureClock=sensor;this.pressureEvent=event;this.pressureListener=listener;
    }catch(_){}
  },
  stopPressureUpdates() {
    try{if(this.pressureClock&&this.pressureListener)this.pressureClock.removeEventListener(this.pressureEvent,this.pressureListener);}catch(_){}
    this.pressureClock=null;this.pressureEvent=null;this.pressureListener=null;
  },
  build() {
    normalWidget("FILL_RECT",{x:0,y:0,w:480,h:480,color:0x20271c,radius:240});
    let language="en";
    try { if(hmSetting.getLanguage()===4) language="ru"; } catch(_) {}
    normalWidget("IMG",{x:0,y:0,w:480,h:480,src:"outdoor/dial-"+language+".png"});
    const dateDigits=[];
    for (let n=0;n<10;n++) dateDigits.push("outdoor/date"+n+".png");
    try {
      normalWidget("IMG_DATE",{
        day_startX:387,day_startY:225,day_align:hmUI.align.LEFT,day_space:0,day_zero:1,day_follow:0,
        day_en_array:dateDigits,day_sc_array:dateDigits,day_tc_array:dateDigits,day_is_character:false
      });
    } catch(e) {log("date: "+String(e));}
    // The names below are official firmware types, not estimates. No active GPS/barometer polling.
    try { nativeNumber("ALTITUDE","num",188,342,104,32,"outdoor/meter-"+language+".png"); } catch(e){log(String(e));}
    try { nativeNumber("WEATHER_CURRENT","temp",63,222,74,34,"outdoor/degree.png"); } catch(e){log(String(e));}
    try { this.pressureSource=nativeNumber("ALTIMETER","small",108,297,64,27,false); } catch(e){log(String(e));}
    try { nativeNumber("BATTERY","small",301,297,56,27,false); } catch(e){log(String(e));}
    this.initPressureOverlay(language);
    if(this.pressureMask){
      const self=this;
      normalWidget("WIDGET_DELEGATE",{resume_call:function(){self.startPressureUpdates();},pause_call:function(){self.stopPressureUpdates();}});
      this.startPressureUpdates();
    }
    // Firmware-native shortcuts are capability-dependent; no private app URLs.
    addJump("WEATHER_CURRENT",58,218,84,42);
    addJump("ALTITUDE",188,337,104,42);
    addJump("ALTIMETER",101,294,108,32);
    addJump("BATTERY",271,294,108,32);
    normalWidget("TIME_POINTER",{
      hour_centerX:240,hour_centerY:240,hour_posX:21,hour_posY:132,hour_path:"hour.png",
      minute_centerX:240,minute_centerY:240,minute_posX:19,minute_posY:172,minute_path:"minute.png",
      second_centerX:240,second_centerY:240,second_posX:10,second_posY:193,second_path:"second.png"
    });
    normalWidget("IMG",{x:227,y:227,w:26,h:26,src:"hub.png"});
  },
  onDestroy(){this.stopPressureUpdates();this.pressureSource=null;this.pressureMask=null;this.pressureText=null;}
});


