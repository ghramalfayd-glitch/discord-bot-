const assert = require('assert');
const { getInfoCommandResponse } = require('../index');

const cases = [
  { command: 'help!', expectedTitle: '🧭 المساعدة' },
  { command: 'rules!', expectedTitle: '📜 القواعد' },
  { command: 'contact!', expectedTitle: '📞 التواصل' },
  { command: 'github!', expectedTitle: '💻 GitHub' },
  { command: 'about!', expectedTitle: 'ℹ️ عن البوت' },
];

for (const { command, expectedTitle } of cases) {
  const embed = getInfoCommandResponse(command, 'TestUser');
  assert.ok(embed, `Expected embed for ${command}`);
  assert.strictEqual(embed.data.title, expectedTitle, `Unexpected title for ${command}`);
}

const helpEmbed = getInfoCommandResponse('help!', 'TestUser');
assert.match(helpEmbed.data.description, /قائمه الاوامر المتاحه هي:/);
assert.match(helpEmbed.data.description, /help!/);

const rulesEmbed = getInfoCommandResponse('rules!', 'TestUser');
assert.match(rulesEmbed.data.description, /قوانين السيرفر/);

const contactEmbed = getInfoCommandResponse('contact!', 'TestUser');
assert.match(contactEmbed.data.description, /الدعم الفني/);

const githubEmbed = getInfoCommandResponse('github!', 'TestUser');
assert.match(githubEmbed.data.description, /https?:\/\//);

const aboutEmbed = getInfoCommandResponse('about!', 'TestUser');
assert.match(aboutEmbed.data.description, /نبذه|نبذة|عن البوت/);

console.log('All info command tests passed.');
