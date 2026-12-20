const {strict: assert} = require('node:assert');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const window = {};
const document = {addEventListener(){}, documentElement:{classList:{add(){}}}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../assets/core.js'),'utf8'),
  {window, document, location:{search:''}, URLSearchParams});
const clock = window.SS.beatClock();
const close = (actual, expected) => assert.ok(Math.abs(actual-expected)<1e-7);
for (const T of [0,4]) {
  const cues={T,list:[{s:0,t:1},{s:2,t:3}]};
  clock.reset();
  close(clock.advance(.98,.05,cues),.02);
  close(clock.advance(1,.60,cues),0);
  close(clock.advance(1,.1,cues),.05);
  close(clock.advance(1.05,.05,cues),.05);
  close(clock.advance(T ? 4.98 : 2.98,.05,cues),.02);
  clock.reset();
  close(clock.advance(1,.04,cues),.04);
}
close(clock.advance(2,.15,null),.15);
