const fs = require('node:fs');
const assert = require('node:assert/strict');

const html = fs.readFileSync('index.html', 'utf8');
const features = fs.readFileSync('features.js', 'utf8');
const desktopMain = fs.readFileSync('desktop/main.cjs', 'utf8');
const desktopPreload = fs.readFileSync('desktop/preload.cjs', 'utf8');
const inlineScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);

assert.ok(inlineScripts.length > 0, 'No inline application script found');
for (const source of inlineScripts) new Function(source);
new Function(features);
new Function(desktopMain);
new Function(desktopPreload);
for (const token of ['zedalit:toggle-fullscreen', 'zedalit:set-zoom', 'zedalit:notify', 'zedalit:check-updates']) {
  assert.ok(desktopMain.includes(token), 'Missing desktop IPC handler: ' + token);
  assert.ok(desktopPreload.includes(token), 'Missing desktop preload bridge: ' + token);
}
for (const token of ['desktopFullscreen', 'desktopZoom', 'desktopNotify', 'desktopCheckUpdates']) {
  assert.ok(features.includes(token), 'Missing Windows UI control: ' + token);
}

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

const nicknamePattern = html.match(/if\(!(.+?)\.test\(nickname\)\)/);
assert.ok(nicknamePattern, 'Nickname validation is missing');
const nicknameRegex = new Function('return ' + nicknamePattern[1])();
assert.ok(nicknameRegex.test('Матвей'), 'Nickname validation rejects Cyrillic names');
assert.ok(nicknameRegex.test('Player_01'), 'Nickname validation rejects valid Latin names');
assert.ok(!nicknameRegex.test('x'), 'Nickname validation accepts names shorter than 2 characters');

console.log('ZEDALIT checks passed: web scripts, desktop main/preload parse, clicker/admin hooks and Windows controls exist.');
