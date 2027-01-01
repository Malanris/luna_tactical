const test=require("node:test"), assert=require("node:assert/strict"), fs=require("node:fs"), path=require("node:path"), vm=require("node:vm");
const root=path.resolve(__dirname,".."), target="480x480-amazfit-t-rex-3-pro-48-mm";
const assets=path.join(root,"assets",target);
const manifest=JSON.parse(fs.readFileSync(path.join(root,"app.json"),"utf8"));
const source=fs.readFileSync(path.join(root,"watchface","index.js"),"utf8");
function render(lang=4,types={ALTITUDE:41,WEATHER_CURRENT:11,ALTIMETER:24,BATTERY:1},condition=6,options={}){
  let face;const widgets=[],updates=[];let reads=0;
  const ctx={WatchFace:f=>face=f,hmSetting:{getLanguage:()=>lang},hmSensor:{id:{WEATHER:1},createSensor:()=>({getForecastWeather:()=>{reads++;if(options.noWeather)throw Error("offline");return {forecastData:{data:[{index:condition}]}};}})},
    hmUI:{show_level:{ONLY_NORMAL:1},prop:{MORE:99},align:{LEFT:0,CENTER_H:16},
    data_type:types,checkDataType:id=>id!==options.unsupported,widget:Object.fromEntries(["IMG","IMG_WEEK","IMG_DATE","TIME_POINTER","TEXT_IMG","FILL_RECT","WIDGET_DELEGATE","IMG_CLICK"].map(k=>[k,k])),
    createWidget:(type,opts)=>{if(type===options.fail)throw Error("unsupported");widgets.push({type,opts});return {setProperty:(p,v)=>updates.push({type,p,v})};}}};
  vm.runInNewContext(source,ctx);face.onInit();face.build();
  return {widgets,updates,face,reads:()=>reads};
}
test("version, tested runtime and all Rocky target IDs",()=>{
  assert.equal(manifest.app.appId,28621);assert.equal(manifest.app.version.name,"0.2.0");assert.equal(manifest.app.version.code,4);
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
  assert.equal(r.reads(),1);r.widgets.find(x=>x.type==="WIDGET_DELEGATE").opts.resume_call();assert.equal(r.reads(),2);
  assert.equal(r.updates.length,0);r.face.onDestroy();
});
test("missing/unsupported data does not create fake numbers or break time",()=>{
  let r=render(4,{BATTERY:1,ALTIMETER:24},6,{unsupported:24,noWeather:true});
  assert.deepEqual(r.widgets.filter(x=>x.type==="TEXT_IMG").map(x=>x.opts.type),[1]);
  assert.ok(r.widgets.some(x=>x.opts.src==="outdoor/weather-unknown.png"));
  assert.ok(r.widgets.some(x=>x.type==="TIME_POINTER"));
  r=render(4,{BATTERY:1},6,{fail:"TEXT_IMG"});
  assert.ok(r.widgets.some(x=>x.type==="TIME_POINTER"));
});
test("RU/EN and weather icon mapping",()=>{
  assert.ok(render(4).widgets.some(x=>x.opts.src==="outdoor/dial-ru.png"));
  assert.ok(render(2).widgets.some(x=>x.opts.src==="outdoor/dial-en.png"));
  for (const [i,k] of [[3,"sun"],[28,"moon"],[0,"cloud"],[10,"rain"],[6,"snow"],[20,"storm"],[13,"fog"],[22,"dust"],[12,"mixed"],[25,"unknown"],[999,"unknown"]])
    assert.ok(render(4,undefined,i).widgets.some(x=>x.opts.src==="outdoor/weather-"+k+".png"));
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

