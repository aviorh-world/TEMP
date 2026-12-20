import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const HeNiqqud = createRequire(import.meta.url)('../js/he-niqqud.js');

test('same spelling gets a different niqqud for girl and boy', () => {
  assert.equal(HeNiqqud.say('מצאת את כולם!', false), 'מָצָאת את כולם!');
  assert.equal(HeNiqqud.say('מצאת את כולם!', true), 'מָצָאתָ את כולם!');
  assert.equal(HeNiqqud.say('שומעים אותך! הנה ההקלטה שלך.', false), 'שומעים אוֹתָךְ! הנה ההקלטה שֶׁלָּךְ.');
  assert.equal(HeNiqqud.say('שומעים אותך! הנה ההקלטה שלך.', true), 'שומעים אוֹתְךָ! הנה ההקלטה שֶׁלְּךָ.');
});

test('commands are marked as commands', () => {
  assert.equal(HeNiqqud.say('צייר בשלושה צבעים', true), 'צַיֵּר בשלושה צבעים');
  assert.equal(HeNiqqud.say('ציירי בשלושה צבעים', false), 'צַיְּרִי בשלושה צבעים');
  assert.equal(HeNiqqud.say('חבר את הנקודות לפי המספרים!', true), 'חַבֵּר אֶת הנקודות לפי המספרים!');
});

test('nouns and past tense stay untouched', () => {
  assert.equal(HeNiqqud.say('אתה חבר אמיתי!', true), null);
  assert.equal(HeNiqqud.say('פה זה אותו דבר, נסה במקום אחר', true), 'פה זה אותו דבר, נַסֵּה במקום אחר');
  assert.equal(HeNiqqud.say('החושך בחדר, והדובי שמע רעש מוזר', true), null);
  assert.equal(HeNiqqud.say('כתבתי', true), null);
});

test('lines spoken to Nooni stay feminine for boys too', () => {
  const line = 'הירח חייך ואמר: תודה שהחזרת לנו את הכוכב!';
  assert.equal(HeNiqqud.say(line, true), HeNiqqud.say(line, false));
});

test('past-tense מצא stays matza while imperative מצא את is pointed', () => {
  assert.equal(HeNiqqud.say('הדובי מצא צנצנת דבש מלאה', true), null);
  assert.equal(HeNiqqud.say('מצא את ההבדלים בין שתי התמונות!', true), 'מְצָא את ההבדלים בין שתי התמונות!');
});
