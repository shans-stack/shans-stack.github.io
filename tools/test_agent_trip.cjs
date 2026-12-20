const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const window={};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../assets/anim/agent-trip.js'),'utf8'),{window});
for(const far of [true,false])for(const rain of [true,false]){
  const {calls,candidates,itinerary,skies,prefs}=window.SSAnimData.trip.run({far,rain});
  assert.equal(candidates.length,far?2:1);
  const routes=calls.filter(c=>c.tool==='maps.routes');
  const hotels=calls.filter(c=>c.tool==='hotel.search');
  assert.equal(routes.length,hotels.length);
  routes.forEach((call,i)=>assert.equal(call.input.origin,hotels[i].output.address));
  assert.equal(itinerary.hotel,far?'B':'A');
  assert.equal(itinerary.total,far?820:770);
  assert.ok(itinerary.withinBudget&&itinerary.days.every(d=>d.toFirst<=prefs.maxCommute));
  assert.equal(itinerary.days.flatMap(d=>d.stops).length,6);
  const outdoors=itinerary.days.findIndex(d=>d.area==='green');
  assert.equal(outdoors,rain?2:1);assert.equal(skies[outdoors],'dry');
}
