const test=require("node:test"), assert=require("node:assert/strict"), fs=require("node:fs"), path=require("node:path"), vm=require("node:vm");
const root=path.resolve(__dirname,".."), target="480x480-amazfit-t-rex-3-pro-48-mm";
const assets=path.join(root,"assets",target);
const manifest=JSON.parse(fs.readFileSync(path.join(root,"app.json"),"utf8"));
const source=fs.readFileSync(path.join(root,"watchface","index.js"),"utf8");
function render(lang=4,types={ALTITUDE:41,WEATHER_CURRENT:11,ALTIMETER:24,BATTERY:1},condition=6,options={}){
  let face;const widgets=[],updates=[],logs=[];let reads=0;
  const clock=options.clock||{event:{MINUTEEND:3},utc:100000,addEventListener(){},removeEventListener(){}};
  const api=options.sensorApi||{id:{WEATHER:1},createSensor:()=>({getForecastWeather:()=>{reads++;if(options.noWeather)throw Error("offline");return {forecastData:{data:[{index:condition}]}};}})};
  const sensorApi=options.noClock?api:{...api,id:{...api.id,TIME:1000},createSensor:id=>id===1000?clock:api.createSensor(id)};
  const ctx={console:{log:(m)=>logs.push(m)},timer:options.timer,WatchFace:f=>face=f,hmSetting:{getLanguage:()=>lang,screen_type:{AOD:3},getScreenType:()=>options.screen?options.screen():2},hmSensor:sensorApi,
    hmUI:{show_level:options.noAod?{ONLY_NORMAL:1}:{ONLY_NORMAL:1,ONLY_AOD:2},prop:{MORE:99,TEXT:98,VISIBLE:97},deleteWidget:w=>updates.push({deleted:w}),align:{LEFT:0,CENTER_H:16},
    data_type:types,checkDataType:id=>id!==options.unsupported,widget:Object.fromEntries(["IMG","IMG_WEEK","IMG_DATE","TIME_POINTER","TEXT_IMG","FILL_RECT","WIDGET_DELEGATE","IMG_CLICK","IMG_POINTER","BUTTON"].map(k=>[k,k])),
    createWidget:(type,opts)=>{if(type===options.fail)throw Error("unsupported");widgets.push({type,opts});return {getProperty:options.pressure!==undefined?((prop)=>opts.type===24?options.pressure:undefined):undefined,setProperty:(p,v)=>updates.push({type,p,v})};}}};
  vm.runInNewContext(source,ctx);face.onInit();face.build();
  return {widgets,updates,logs,face,reads:()=>reads};
}
test("version, tested runtime and all Rocky target IDs",()=>{
  assert.equal(manifest.app.appId,28621);assert.equal(manifest.app.version.name,"0.4.0");assert.equal(manifest.app.version.code,16);
  assert.equal(manifest.runtime.apiVersion.compatible,"1.0.0");
  assert.equal(manifest.targets[target].designWidth,480);assert.deepEqual(manifest.targets[target].platforms.map(p=>p.deviceSource),[10551552,10551553,10551555]);
});
test("three firmware-bound values, no text overrides, no timers or network",()=>{
  const r=render(), n=r.widgets.filter(x=>x.type==="TEXT_IMG");
  assert.equal(n.length,3);assert.deepEqual(n.map(x=>x.opts.type),[41,11,1]);
  assert.ok(n.every(x=>!("text" in x.opts)));
  assert.equal(r.widgets.filter(x=>x.type==="TIME_POINTER").length,2);
  assert.equal(r.widgets.filter(x=>x.type==="IMG_DATE").length,1);
  assert.doesNotMatch(source,/setInterval|setTimeout|fetch\(|request\(/);
  assert.equal(r.reads(),0); assert.equal(r.widgets.filter(x=>x.type==="WIDGET_DELEGATE").length,1);
  assert.equal(r.updates.length,0);r.face.onDestroy();
});
test("missing/unsupported data does not create fake numbers or break time",()=>{
  let r=render(4,{BATTERY:1,ALTIMETER:24},6,{unsupported:24,noWeather:true});
  assert.deepEqual(r.widgets.filter(x=>x.type==="TEXT_IMG").map(x=>x.opts.type),[1]);
  assert.ok(!r.widgets.some(x=>String(x.opts.src).includes("outdoor/weather-")));
  assert.ok(r.widgets.some(x=>x.type==="TIME_POINTER"));
  r=render(4,{BATTERY:1},6,{fail:"TEXT_IMG"});
  assert.ok(r.widgets.some(x=>x.type==="TIME_POINTER"));
});
test("RU/EN dial layouts, no weather icon or forecast reads",()=>{
  for (const [lang,code] of [[4,"ru"],[2,"en"]]){
    const r=render(lang);
    assert.ok(r.widgets.some(x=>x.opts.src==="outdoor/dial-"+code+".png"));
    assert.ok(!r.widgets.some(x=>String(x.opts.src).includes("outdoor/weather-")));
    assert.equal(r.reads(),0);
  }
});
test("all runtime image paths and pivots exist",()=>{
  const all=[...render(4).widgets,...render(2).widgets];
  for(const {opts} of all) for(const value of Object.values(opts)) for(const s of Array.isArray(value)?value:[value])
    if(typeof s==="string"&&s.endsWith(".png"))assert.ok(fs.existsSync(path.join(assets,s)),s);
  const t=all.find(x=>x.type==="TIME_POINTER").opts;
  for(const hand of ["hour","minute","second"]){
    const b=fs.readFileSync(path.join(assets,t[hand+"_path"]));
    assert.equal(t[hand+"_centerX"],240);assert.equal(t[hand+"_centerY"],240);
    assert.ok(t[hand+"_posX"]<b.readUInt32BE(16) && t[hand+"_posY"]<b.readUInt32BE(20));assert.equal(b[25],6);
  }
});


test("equal apertures, date then weekday, top battery, no pressure",()=>{
  const widgets=render().widgets;
  const d=widgets.find(x=>x.type==="IMG_DATE").opts;
  const w=widgets.find(x=>x.type==="IMG_WEEK").opts;
  assert.equal(d.day_startX,321);assert.equal(d.day_startY,225);
  assert.equal(w.x,355);assert.equal(w.y,225);
  assert.equal(w.week_en.length,7);assert.equal(w.week_en[4],"outdoor/week-ru4.png");
  assert.equal(render(2).widgets.find(x=>x.type==="IMG_WEEK").opts.week_en[4],"outdoor/week-en4.png");
  assert.ok(!Object.keys(d).some(k=>k.startsWith("month_")));
  const boxes=widgets.filter(x=>x.type==="TEXT_IMG").map(x=>x.opts);
  assert.deepEqual(boxes.map(o=>[o.x,o.y,o.w,o.h]),[[191,326,98,32],[80,222,94,34],[198,76,84,29]]);
  assert.equal(boxes[2].unit_en,"outdoor/percent.png");
  assert.ok(!widgets.some(x=>x.opts.type===24));
  assert.doesNotMatch(source,/ALTIMETER|pressureMmHg/);
});
test("data and date fit the dial apertures",()=>{
  const widgets=render().widgets;
  const rects=[[188,321,292,363],[75,218,179,260]];
  for(const [i,o] of widgets.filter(x=>x.type==="TEXT_IMG").slice(0,2).map(x=>x.opts).entries()){
    const [l,t,r,b]=rects[i];
    assert.ok(o.x>=l && o.y>=t && o.x+o.w<=r && o.y+o.h<=b);
  }
  for(const lang of ["ru","en"])for(let i=0;i<7;i++){
    const b=fs.readFileSync(path.join(assets,"outdoor","week-"+lang+i+".png"));
    assert.equal(b.readUInt32BE(16),32);assert.equal(b.readUInt32BE(20),29);
  }
});

test("date and week remain inside inset right aperture",()=>{const r=render().widgets;const d=r.find(x=>x.type==="IMG_DATE").opts,w=r.find(x=>x.type==="IMG_WEEK").opts;assert.ok(d.day_startX>=301+3);assert.ok(d.day_startX+30<=w.x);assert.ok(w.x+32<=405-3);assert.ok(w.y+29<=257);});

test("compass probe unavailable does not fabricate a pointer",()=>{
 const r=render();
 assert.equal(r.widgets.filter(x=>x.type==="IMG"&&String(x.opts.src).startsWith("outdoor/compass/tri")).length,0);
 r.face.testCompass();
 assert.ok(r.logs.some(m=>m.includes("CMP: NO SENSOR")));
 assert.ok(r.widgets.some(x=>x.type==="TIME_POINTER"));
});
test("bounded compass session uses calibrated angle and stops on timeout",()=>{
 let angle=137,calibrated=true,change,timeout,starts=0,stops=0,unsubscribes=0,clockStops=0;
 const sensor={getStatus:()=>calibrated,getDirectionAngle:()=>angle,onChange:f=>{change=f;},offChange:()=>{unsubscribes++;},start:()=>{starts++;},stop:()=>{stops++;}};
 const r=render(4,undefined,6,{sensorApi:{id:{COMPASS:7},createSensor:()=>sensor},clock:{event:{MINUTEEND:3},utc:100000,addEventListener:(e,f)=>{assert.equal(e,3);timeout=f;},removeEventListener:(e,f)=>{assert.equal(e,3);assert.equal(f,timeout);clockStops++;}}});
 assert.equal(starts,0);r.face.testCompass();assert.equal(starts,1);
 const pointer=r.widgets.find(x=>x.type==="IMG"&&String(x.opts.src).startsWith("outdoor/compass/tri")).opts;
 assert.equal(pointer.src,"outdoor/compass/tri45.png");assert.equal(pointer.x,82);assert.equal(pointer.y,376);assert.equal(pointer.w,32);assert.equal(pointer.h,32);
 angle=260;change();assert.ok(r.updates.some(u=>u.v&&u.v.src==="outdoor/compass/tri20.png"&&u.v.x===429&&u.v.y===260));
 calibrated=false;change();assert.ok(r.updates.some(u=>u.deleted));
 timeout();assert.equal(stops,1);assert.equal(unsubscribes,1);assert.equal(clockStops,1);
 assert.ok(!r.face.compassActive);assert.equal(r.face.compassPointer,null);
});
test("invalid or uncalibrated sensor never renders an azimuth",()=>{
 let starts=0;const sensor={getStatus:()=>true,getDirectionAngle:()=>"INVALID",onChange:()=>{},offChange:()=>{},start:()=>{starts++;},stop:()=>{}};
 const r=render(4,undefined,6,{sensorApi:{id:{COMPASS:7},createSensor:()=>sensor},timer:{createTimer:()=>1,stopTimer:()=>{}}});
 r.face.testCompass();assert.equal(starts,1);assert.ok(!r.widgets.some(x=>x.type==="IMG"&&String(x.opts.src).startsWith("outdoor/compass/tri")));r.face.onDestroy();
});

test("legacy classic sensor accepts calibrated event angle, rejects invalid, cleans up",()=>{
 let listener,stopped=0,removed=0;
 const sensor={start(){},stop(){stopped++;},addEventListener(e,f){assert.equal(e,4);listener=f;},removeEventListener(e,f){assert.equal(e,4);assert.equal(f,listener);removed++;}};
 const r=render(4,undefined,6,{sensorApi:{id:{COMPASS:13},event:{CHANGE:4},createSensor:()=>sensor},timer:{createTimer:()=>9,stopTimer:()=>{}}});
 r.face.testCompass();assert.ok(!r.widgets.some(x=>x.type==="IMG"&&String(x.opts.src).startsWith("outdoor/compass/tri")));
 listener({direction_angle:"135",calibration_status:1});
 assert.equal(r.widgets.find(x=>x.type==="IMG"&&String(x.opts.src).startsWith("outdoor/compass/tri")).opts.src,"outdoor/compass/tri45.png");
 listener({direction_angle:"INVALID",calibration_status:1});assert.equal(r.face.compassPointer,null);
 r.face.onDestroy();assert.equal(stopped,1);assert.equal(removed,1);
});

test("NO CLOCK refuses to start; no timer is called",()=>{
 let starts=0;const sensor={start(){starts++;},stop(){},addEventListener(){},removeEventListener(){}};
 const r=render(4,undefined,6,{sensorApi:{id:{COMPASS:13},event:{CHANGE:4},createSensor:()=>sensor},noClock:true,timer:{createTimer(){throw Error("not supported");}}});
 r.face.testCompass();assert.equal(starts,0);assert.ok(r.logs.some(m=>m.includes("CMP: NO CLOCK")));
});
test("clock deadline, repeat tap, pause and stale callbacks stop or ignore safely",()=>{
 let change,minute,starts=0,stops=0,removed=0;
 const clock={event:{MINUTEEND:3},utc:100000,addEventListener(e,f){minute=f;},removeEventListener(){removed++;}};
 const sensor={start(){starts++;},stop(){stops++;},getStatus:()=>true,getDirectionAngle:()=>90,onChange(f){change=f;},offChange(){}};
 const r=render(4,undefined,6,{clock,sensorApi:{id:{COMPASS:13},createSensor:()=>sensor}});
 r.face.testCompass();assert.equal(starts,1);
 const stale=change, staleMinute=minute;
 clock.utc=115000;change();assert.equal(stops,1);assert.equal(removed,1);
 r.face.testCompass();assert.equal(starts,2);
 stale();staleMinute();assert.equal(stops,1);
 r.face.testCompass();assert.equal(stops,2);
 r.face.testCompass();r.widgets.find(w=>w.type==="WIDGET_DELEGATE").opts.pause_call();assert.equal(stops,3);
 assert.equal(removed,3);assert.equal(r.face.compassActive,false);
});

test("compass sprite assets and world-north cardinal positions",()=>{
 for(let i=0;i<72;i++){
   const b=fs.readFileSync(path.join(assets,"outdoor","compass","tri"+i+".png"));
   assert.equal(b.readUInt32BE(16),32);assert.equal(b.readUInt32BE(20),32);assert.equal(b[25],6);
 }
 let a=0,change;const sensor={start(){},stop(){},getStatus:()=>true,getDirectionAngle:()=>a,onChange(f){change=f;},offChange(){}};
 const r=render(4,undefined,6,{sensorApi:{id:{COMPASS:13},createSensor:()=>sensor}});
 r.face.testCompass();
 const n=r.widgets.find(x=>x.type==="IMG"&&String(x.opts.src).startsWith("outdoor/compass/tri"));
 assert.deepEqual([n.opts.x,n.opts.y,n.opts.src],[224,16,"outdoor/compass/tri0.png"]);
 for(const [ang,x,y,index] of [[90,16,224,54],[180,224,432,36],[270,432,224,18],[359,228,16,0]]){
  a=ang;change();const u=r.updates.filter(u=>u.type==="IMG"&&u.v&&u.v.src).at(-1).v;
  assert.deepEqual([u.x,u.y,u.src],[x,y,"outdoor/compass/tri"+index+".png"]);
 }
 r.face.onDestroy();
});

test("invisible central tap toggles compass, no diagnostic button text or duplicate redraw",()=>{
 let starts=0,stops=0,change;
 const sensor={start(){starts++;},stop(){stops++;},getStatus:()=>true,getDirectionAngle:()=>90,onChange(f){change=f;},offChange(){}};
 const r=render(4,undefined,6,{sensorApi:{id:{COMPASS:13},createSensor:()=>sensor}});
 const b=r.widgets.find(w=>w.type==="BUTTON").opts;
 assert.deepEqual([b.x,b.y,b.w,b.h],[188,219,104,42]);assert.equal(b.text,"");
 assert.equal(b.normal_src,"outdoor/click-panel.png");assert.equal(b.press_src,b.normal_src);
 assert.equal(starts,0);
 b.click_func();assert.equal(starts,1);assert.ok(r.face.compassPointer);
 const before=r.updates.length;change();assert.equal(r.updates.length,before);
 b.click_func();assert.equal(stops,1);assert.equal(r.face.compassPointer,null);
 r.face.onDestroy();assert.equal(stops,1);
});

test("AOD contains only black background, markers, hour/minute hands and hub",()=>{
 const r=render();assert.equal(manifest.targets[target].module.watchface.lockscreen,1);
 const aod=r.widgets.filter(x=>x.opts.show_level===2);
 assert.deepEqual(aod.map(x=>x.type),["FILL_RECT","IMG","TIME_POINTER","IMG"]);
 assert.equal(aod[0].opts.color,0);
 const hand=aod[2].opts;assert.equal(hand.hour_path,"aod/hour.png");assert.equal(hand.minute_path,"aod/minute.png");assert.ok(!Object.keys(hand).some(k=>k.startsWith("second")));
 for(const k of ["hour","minute"]){
   let a=fs.readFileSync(path.join(assets,hand[k+"_path"])),b=fs.readFileSync(path.join(assets,k+".png"));
   assert.equal(a.readUInt32BE(16),b.readUInt32BE(16));assert.equal(a.readUInt32BE(20),b.readUInt32BE(20));
   const normal=r.widgets.find(w=>w.type==="TIME_POINTER"&&w.opts.show_level===1).opts;
   for(const k2 of ["centerX","centerY","posX","posY"])assert.equal(hand[k+"_"+k2],normal[k+"_"+k2]);
 }
 assert.ok(r.widgets.filter(x=>["BUTTON","TEXT_IMG","IMG_CLICK"].includes(x.type)).every(x=>x.opts.show_level===1));
 assert.equal(render(4,undefined,6,{noAod:true}).widgets.filter(x=>x.type==="TIME_POINTER").length,1);
});
test("AOD never starts compass and stops active compass on entry",()=>{
 let starts=0,stops=0,change,screen=3;
 const sensor={start(){starts++;},stop(){stops++;},getStatus:()=>true,getDirectionAngle:()=>90,onChange(f){change=f;},offChange(){}};
 const r=render(4,undefined,6,{screen:()=>screen,sensorApi:{id:{COMPASS:13},createSensor:()=>sensor}});
 const tap=r.widgets.find(w=>w.type==="BUTTON").opts.click_func;
 tap();assert.equal(starts,0);
 screen=2;tap();assert.equal(starts,1);
 screen=3;change();assert.equal(stops,1);assert.equal(r.face.compassPointer,null);
});
