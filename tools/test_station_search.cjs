const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ctx = vm.createContext({URLSearchParams, location:{search:''},
  document:{addEventListener(){},documentElement:{classList:{add(){}}}}});
ctx.window=ctx;
for(const file of ['data/stations.js','data/terms.js','assets/core.js']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),ctx);
}
for (const query of ['element store','ELEMENT  STORE','VAST Element Store','element-store']){
  const results=ctx.SS.searchEntries(query);
  assert.equal(results[0].hash,'#element-store');
  assert.equal(results[1].page,'topics/v-datastore/index.html');
}
assert.equal(ctx.SS.searchEntries('rdma')[0].page,'topics/rdma/index.html');
assert.equal(ctx.SS.searchEntries('   ').length,0);
