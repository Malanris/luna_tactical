const test=require("node:test"), assert=require("node:assert/strict"), fs=require("node:fs"), path=require("node:path"), vm=require("node:vm");
const root=path.resolve(__dirname,".."), target="480x480-amazfit-t-rex-3-pro-48-mm";
const assets=path.join(root,"assets",target);
const manifest=JSON.parse(fs.readFileSync(path.join(root,"app.json"),"utf8"));
const source=fs.readFileSync(path.join(root,"watchface","index.js"),"utf8");
function render(lang=4,types={ALTITUDE:41,WEATHER_CURRENT:11,ALTIMETER:24,BATTERY:1},condition=6,options={}){
  let face;const widgets=[],updates=[];let reads=0;
  const ctx={WatchFace:f=>face=f,hmSetting:{getLanguage:()=>lang},hmSensor:{id:{WEATHER:1},createSensor:()=>({getForecastWeather:()=>{reads++;if(options.noWeather)throw Error("offline");return {forecastData:{data:[{index:condition}]}};}})},
    hmUI:{show_level:{ONLY_NORMAL:1},prop:{MORE:99,TEXT:98,VISIBLE:97},deleteWidget:()=>{},align:{LEFT:0,CENTER_H:16},
    data_type:types,checkDataType:id=>id!==options.unsupported,widget:Object.fromEntries(["IMG","IMG_WEEK","IMG_DATE","TIME_POINTER","TEXT_IMG","FILL_RECT","WIDGET_DELEGATE","IMG_CLICK"].map(k=>[k,k])),
    createWidget:(type,opts)=>{if(type===options.fail)throw Error("unsupported");widgets.push({type,opts});return {getProperty:options.pressure!==undefined?((prop)=>opts.type===24?options.pressure:undefined):undefined,setProperty:(p,v)=>updates.push({type,p,v})};}}};
  vm.runInNewContext(source,ctx);face.onInit();face.build();
  return {widgets,updates,face,reads:()=>reads};
}
test("version, tested runtime and all Rocky target IDs",()=>{
  assert.equal(manifest.app.appId,28621);assert.equal(manifest.app.version.name,"0.2.0");assert.equal(manifest.app.version.code,7);
  assert.equal(manifest.runtime.apiVersion.compatible,"1.0.0");
  assert.equal(manifest.targets[target].designWidth,480);assert.deepEqual(manifest.targets[target].platforms.map(p=>p.deviceSource),[10551552,10551553,10551555]);
});
test("four firmware-bound values, no text overrides, no timers or network",()=>{
  const r=render(), n=r.widgets.filter(x=>x.type==="TEXT_IMG");
  assert.equal(n.length,4);assert.deepEqual(n.map(x=>x.opts.type),[41,11,24,1]);
  assert.ok(n.every(x=>!("text" in x.opts)));
  assert.equal(r.widgets.filter(x=>x.type==="TIME_POINTER").length,1);
  assert.equal(r.widgets.filter(x=>x.type==="IMG_DATE").length,1);
  assert.doesNotMatch(source,/setInterval|setTimeout|createTimer|fetch\(|request\(/);
  assert.equal(r.reads(),0); assert.ok(!r.widgets.some(x=>x.type==="WIDGET_DELEGATE"));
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


test("day-only date at three o'clock and enlarged sensor boxes",()=>{
  const widgets=render().widgets;
  assert.equal(widgets.filter(x=>x.type==="IMG_WEEK").length,0);
  const d=widgets.find(x=>x.type==="IMG_DATE").opts;
  assert.equal(d.day_startX,387);assert.equal(d.day_startY,225);
  assert.ok(!Object.keys(d).some(k=>k.startsWith("month_")));
  const boxes=widgets.filter(x=>x.type==="TEXT_IMG").map(x=>x.opts);
  assert.deepEqual(boxes.map(o=>[o.x,o.y,o.w,o.h]),[[188,342,104,32],[63,222,74,34],[108,297,64,27],[301,297,56,27]]);
  for(const o of boxes) assert.ok(o.x+o.w<=381 || o.y>=260,"data must not overlap date window");
});

test("pressure conversion is conditional and uses real hPa data",()=>{
  const ok=render(4,undefined,6,{pressure:"1022"});
  assert.ok(ok.widgets.some(x=>x.opts.src==="outdoor/pressure-mm-ru.png"));
  assert.ok(ok.updates.some(u=>u.p===98&&u.v==="767"));
  const bad=render(4,undefined,6,{pressure:"unavailable"});
  assert.ok(!bad.updates.some(u=>u.p===98&&u.v==="767"));
  assert.ok(bad.widgets.some(x=>x.opts.type===24));
  const no=render();assert.ok(!no.widgets.some(x=>String(x.opts.src).includes("pressure-mm")));
});
