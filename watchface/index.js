// Luna Tactical 0.4.0: native AOD and on-demand compass; no periodic timers.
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
function aodWidget(kind,options) {
  try {
    if(!hmUI.show_level||typeof hmUI.show_level.ONLY_AOD==="undefined"||typeof hmUI.widget[kind]==="undefined")return null;
    options.show_level=hmUI.show_level.ONLY_AOD;
    return hmUI.createWidget(hmUI.widget[kind],options);
  }catch(e){log("AOD "+kind+" failed: "+String(e));return null;}
}
function onAodScreen(){
  try{return !!hmSetting.screen_type&&typeof hmSetting.screen_type.AOD!=="undefined"&&
    typeof hmSetting.getScreenType==="function"&&hmSetting.getScreenType()===hmSetting.screen_type.AOD;}catch(_){return false;}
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
// Experimental classic-watchface sensor capability probe. No numeric sensor IDs,
 // no mini-app imports, and no bearing unless the sensor returns a calibrated angle.
function compassOptions(angle) {
  // The IMG widget can move via MORE; no undocumented native pointer type or
  // rotation pivot outside a sprite. Each small PNG is pre-rotated by 5 degrees.
  const index=Math.round(angle/5)%72;
  const rad=angle*Math.PI/180;
  return {src:"outdoor/compass/tri"+index+".png",
    x:Math.round(240+208*Math.sin(rad)-16),
    y:Math.round(240-208*Math.cos(rad)-16),w:32,h:32};
}
function compassAngle(sensor,legacy,event) {
  try {
    const reading=legacy?(event||sensor):null;
    const status=legacy?reading.calibration_status:sensor.getStatus();
    if(status!==true&&status!==1)return null;
    let a=legacy?reading.direction_angle:sensor.getDirectionAngle();
    // A strict numeric string is valid; placeholders and arbitrary text are not.
    if(typeof a==="string"&&/^\d{1,3}(?:\.\d+)?$/.test(a))a=Number(a);
    return typeof a==="number"&&Number.isFinite(a)&&a>=0&&a<=360?a%360:null;
  }catch(_){return null;}
}
WatchFace({
  onInit() {this.compass=null;this.compassPointer=null;this.compassLast=null;this.compassButton=null;this.compassListener=null;this.compassClock=null;this.compassClockEvent=null;this.compassClockListener=null;this.compassDeadline=null;this.compassDelegate=null;this.compassActive=false;this.compassLegacy=false;this.compassEvent=null;},
  compassLabel(text) {
    log(text);
  },
  clearCompassPointer() {
    this.compassLast=null;
    if(this.compassPointer){try{hmUI.deleteWidget(this.compassPointer);}catch(_){}this.compassPointer=null;}
  },
  updateCompass(event) {
    if(!this.compassActive)return;
    if(onAodScreen()){this.stopCompass("CMP: OFF");return;}
    // The clock's MINUTEEND event is the independent cutoff, including if the
    // compass does not send readings. Moving the watch also checks a 15s deadline.
    const now=this.compassClock&&this.compassClock.utc;
    if(typeof now==="number"&&this.compassDeadline!==null&&now>=this.compassDeadline){this.stopCompass("CMP: OFF");return;}
    const a=compassAngle(this.compass,this.compassLegacy,event);
    if(a===null){this.clearCompassPointer();this.compassLabel("CMP: CALIBRATE");return;}
    // The sensor heading is clockwise from north. North in the watch's
    // coordinate system is the inverse rotation, not the heading itself.
    const opts=compassOptions((360-a)%360);
    const key=opts.src+":"+opts.x+":"+opts.y;
    if(this.compassPointer&&this.compassLast===key)return; // no redundant pixel updates.
    try{
      if(this.compassPointer)this.compassPointer.setProperty(hmUI.prop.MORE,opts);
      else this.compassPointer=normalWidget("IMG",opts);
      if(this.compassPointer)this.compassLast=key;else this.compassLabel("CMP: NO POINTER");
    }catch(_){this.clearCompassPointer();this.compassLabel("CMP: UI ERROR");}
  },
  stopCompass(label) {
    this.compassActive=false;
    const clock=this.compassClock, minute=this.compassClockEvent, stop=this.compassClockListener;
    this.compassClock=null;this.compassClockListener=null;this.compassClockEvent=null;this.compassDeadline=null;
    if(clock&&stop){try{clock.removeEventListener(minute,stop);}catch(_){}}
    if(this.compass){try{if(this.compassListener){if(this.compassLegacy)this.compass.removeEventListener(this.compassEvent,this.compassListener);else this.compass.offChange(this.compassListener);}}catch(_){}try{this.compass.stop();}catch(_){}}
    this.compass=null;this.compassListener=null;this.compassLegacy=false;this.compassEvent=null;this.clearCompassPointer();
    if(label)this.compassLabel(label);
  },
  testCompass() {
    if(onAodScreen()){this.stopCompass();return;}
    if(this.compassActive){this.stopCompass("CMP: OFF");return;}
    try{
      if(typeof hmSensor==="undefined"||!hmSensor.id||typeof hmSensor.id.COMPASS!=="number"){
        this.compassLabel("CMP: NO SENSOR");return;
      }
      if(!this.compassDelegate||typeof hmUI.deleteWidget!=="function"||!hmUI.prop||typeof hmUI.prop.MORE==="undefined"){
        this.compassLabel("CMP: NO LIFECYCLE");return;
      }
      // Both known object shapes are probed, without importing mini-app modules or
      // guessing numeric sensor IDs. The legacy property/event shape is experimental.
      const sensor=hmSensor.createSensor(hmSensor.id.COMPASS);
      if(!sensor||typeof sensor.start!=="function"||typeof sensor.stop!=="function"){
        this.compassLabel("CMP: NO API");return;
      }
      const methods=["getStatus","getDirectionAngle","onChange","offChange"].every(k=>typeof sensor[k]==="function");
      const event=hmSensor.event&&hmSensor.event.CHANGE!==undefined?hmSensor.event.CHANGE:(sensor.event&&sensor.event.CHANGE);
      const legacy=event!==undefined&&event!==null&&typeof sensor.addEventListener==="function"&&typeof sensor.removeEventListener==="function";
      if(!legacy&&!methods){this.compassLabel("CMP: NO API");return;}
      // Revision 11 returned NO TIMER despite the documented fourth argument.
      // Use the native TIME event instead, and never start without a cleanup path.
      if(typeof hmSensor.id.TIME!=="number"){this.compassLabel("CMP: NO CLOCK");return;}
      const clock=hmSensor.createSensor(hmSensor.id.TIME);
      const minute=clock&&clock.event&&clock.event.MINUTEEND!==undefined?clock.event.MINUTEEND:(hmSensor.event&&hmSensor.event.MINUTEEND);
      if(!clock||minute===undefined||minute===null||typeof clock.addEventListener!=="function"||typeof clock.removeEventListener!=="function"){
        this.compassLabel("CMP: NO CLOCK");return;
      }
      this.compass=sensor;this.compassActive=true;this.compassLegacy=legacy;this.compassEvent=event;
      this.compassClock=clock;this.compassClockEvent=minute;
      const now=clock.utc;this.compassDeadline=typeof now==="number"&&Number.isFinite(now)?now+15000:null;
      const stop=()=>{if(this.compassClockListener===stop)this.stopCompass("CMP: OFF");};
      this.compassClockListener=stop;
      clock.addEventListener(minute,stop);
      if(!this.compassActive)return;
      const listener=(reading)=>{if(this.compassListener===listener)this.updateCompass(reading);};
      this.compassListener=listener;
      if(this.compassLegacy)sensor.addEventListener(this.compassEvent,listener);else sensor.onChange(listener);
      if(!this.compassActive)return;
      sensor.start();
      this.updateCompass();
    }catch(_){this.stopCompass("CMP: ERROR");}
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
    normalWidget("TIME_POINTER",{
      hour_centerX:240,hour_centerY:240,hour_posX:21,hour_posY:132,hour_path:"hour.png",
      minute_centerX:240,minute_centerY:240,minute_posX:19,minute_posY:172,minute_path:"minute.png",
      second_centerX:240,second_centerY:240,second_posX:10,second_posY:193,second_path:"second.png"
    });
    normalWidget("IMG",{x:227,y:227,w:26,h:26,src:"hub.png"});
    // AOD gets a separate native hour/minute-only layer, never data/seconds/compass.
    aodWidget("FILL_RECT",{x:0,y:0,w:480,h:480,color:0x000000});
    aodWidget("IMG",{x:0,y:0,w:480,h:480,src:"aod/marks.png"});
    aodWidget("TIME_POINTER",{
      hour_centerX:240,hour_centerY:240,hour_posX:21,hour_posY:132,hour_path:"aod/hour.png",
      minute_centerX:240,minute_centerY:240,minute_posX:19,minute_posY:172,minute_path:"aod/minute.png"
    });
    aodWidget("IMG",{x:227,y:227,w:26,h:26,src:"aod/hub.png"});
    this.compassDelegate=normalWidget("WIDGET_DELEGATE",{resume_call:()=>{if(onAodScreen())this.stopCompass();},pause_call:()=>this.stopCompass("CMP: OFF")});
    // Transparent central tap target, separate from the weather/date/altitude areas.
    this.compassButton=normalWidget("BUTTON",{x:188,y:219,w:104,h:42,text:"",
      normal_src:"outdoor/click-panel.png",press_src:"outdoor/click-panel.png",click_func:()=>this.testCompass()});
  },
  onDestroy() {this.stopCompass();this.compassButton=null;this.compassDelegate=null;}
});


