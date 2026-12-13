// 純函式自我檢查（不用瀏覽器）：node test/selfcheck.js
const fs = require('fs');
const path = require('path');
global.chrome = {};
eval(fs.readFileSync(path.join(__dirname, '../src/sources.js'), 'utf8') + ';Object.assign(global,{relTime,extractJSON,ytVideos})');
const assert = require('assert');
assert(Math.abs(relTime('3 天前') - (Date.now() - 3 * 864e5)) < 1000);
assert(Math.abs(relTime('2 小時前') - (Date.now() - 2 * 36e5)) < 1000);
assert.strictEqual(extractJSON('var a = {"x":"}{","y":{"z":1}};</script>', 'var a').y.z, 1);
const vids = ytVideos({ a: [{ videoRenderer: { videoId: 'v1', title: { runs: [{ text: 'T' }] }, ownerText: { runs: [{ text: 'C' }] }, lengthText: { simpleText: '1:00' }, publishedTimeText: { simpleText: '1 天前' } } },
  { videoRenderer: { videoId: 'live', title: { simpleText: 'L' } } }] });
assert.deepStrictEqual(vids.map((v) => v.id), ['v1']); // 直播（沒片長）會被濾掉
console.log('selfcheck ok');
