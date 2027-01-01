const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");
const target = "480x480-amazfit-t-rex-3-pro-48-mm";
const assets = path.join(root, "assets", target);
const manifest = JSON.parse(fs.readFileSync(path.join(root,"app.json"),"utf8"));
function render(lang) {
  let face;
  let widgets = [];
  const ctx = {WatchFace: f => face=f, hmSetting: {getLanguage:()=>lang}, hmUI:{
    show_level:{ONLY_NORMAL:1}, widget:{FILL_RECT:"FILL_RECT",IMG:"IMG", IMG_WEEK:"IMG_WEEK", IMG_DATE:"IMG_DATE", TIME_POINTER:"TIME_POINTER"},
    align:{LEFT:0}, createWidget:(type,opts)=>widgets.push({type,opts})}};
  vm.runInNewContext(fs.readFileSync(path.join(root,"watchface","index.js"),"utf8"),ctx);
  face.onInit(); face.build(); face.onDestroy();
  return widgets;
}
test("target and app ID match the installed template",()=>{
  assert.equal(manifest.app.appId,28621);
  assert.equal(manifest.app.appType,"watchface");
  assert.equal(manifest.app.version.name,"0.1.0");
  assert.equal(manifest.targets[target].designWidth,480);
  assert.deepEqual(manifest.targets[target].platforms.map(p=>p.deviceSource),[10551552,10551553,10551555]);
});
test("native time and date widgets, live data, English assets",()=>{
  const widgets=render(2); assert.equal(widgets.length,6);
  const t=widgets.find(x=>x.type==="TIME_POINTER").opts;
  for(const hand of ["hour","minute","second"]) {
    assert.equal(t[hand+"_centerX"],240);assert.equal(t[hand+"_centerY"],240);
    const bytes=fs.readFileSync(path.join(assets,t[hand+"_path"]));
    assert.ok(t[hand+"_posX"]<bytes.readUInt32BE(16));assert.ok(t[hand+"_posY"]<bytes.readUInt32BE(20));
    assert.equal(bytes[25],6,"hand must be RGBA");
  }
  const d=widgets.find(x=>x.type==="IMG_DATE").opts;
  assert.equal(d.day_en_array.length,10); assert.equal(d.month_en_array.length,12);
  assert.ok(d.month_en_array.every(n=>n.includes("month_en")));
  for (const {opts} of widgets) for (const value of Object.values(opts)) {
    for(const s of Array.isArray(value)?value:[value]) if(typeof s==="string" && s.endsWith(".png")) assert.ok(fs.existsSync(path.join(assets,s)),s);
  }
});
test("Russian and fallback languages",()=>{
  const ru=render(4), other=render(99);
  assert.ok(ru.find(x=>x.type==="IMG_WEEK").opts.week_en.every(n=>n.includes("week_ru")));
  assert.ok(ru.find(x=>x.type==="IMG_DATE").opts.month_en_array.every(n=>n.includes("month_ru")));
  assert.ok(other.find(x=>x.type==="IMG_WEEK").opts.week_en.every(n=>n.includes("week_en")));
});
test("full size artwork and correct alpha",()=>{
  for(const [name,mode] of [["dial.png",2],["dial-runtime.png",2],["lume.png",6]]) {
    const b=fs.readFileSync(path.join(assets,name));
    assert.equal(b.readUInt32BE(16),480);assert.equal(b.readUInt32BE(20),480);
    assert.equal(b[25],mode);
  }
});


