const fs = require('node:fs');
const assert = require('node:assert/strict');

const html = fs.readFileSync('index.html', 'utf8');
const features = fs.readFileSync('features.js', 'utf8');
const inlineScripts = [...html.matchAll(/<script>([\\s\\S]*?)<\\/script>/g)].map((m) => m[1]);

assert.ok(inlineScripts.length > 0, 'No inline application script found');
for (const source of inlineScripts) new Function(source);
new Function(features);

for (const id of ['mine', 'adminPanel', 'adminStatus', 'adminPlayers', 'adminBan', 'adminPromoCreate', 'lbPublish', 'leaderboard']) {
  assert.ok(html.includes('id="' + id + '"'), 'Missing required DOM element: ' + id);
}
assert.ok(html.includes("$('mine').onclick=mineClick"), 'Clicker handler is not attached');
assert.ok(html.includes("window.ZEDALIT_EVENTS.on('auth'"), 'Admin auth event listener is missing');
assert.ok(!html.includes("events.on('auth'"), 'Found broken unqualified admin event reference');

const adminStart = html.indexOf('function setupAdminPanel()');
const adminEnd = html.indexOf('async function checkCurrentBan()', adminStart);
assert.ok(adminStart >= 0 && adminEnd > adminStart, 'Admin setup function not found');
assert.ok(!html.slice(adminStart, adminEnd).includes('lbEsc'), 'Admin panel uses an undefined escape helper');

const nicknamePattern = html.match(/if\\(!(.+?)\\.test\\(nickname\\)\\)/);
assert.ok(nicknamePattern, 'Nickname validation is missing');
const nicknameRegex = new Function('return ' + nicknamePattern[1])();
assert.ok(nicknameRegex.test('Матвей'), 'Nickname validation rejects Cyrillic names');
assert.ok(nicknameRegex.test('Player_01'), 'Nickname validation rejects valid Latin names');
assert.ok(!nicknameRegex.test('x'), 'Nickname validation accepts names shorter than 2 characters');

console.log('ZEDALIT web checks passed: scripts parse, clicker/admin hooks exist, Cyrillic nickname validation works.');
