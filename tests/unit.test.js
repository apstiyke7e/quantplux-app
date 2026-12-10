const test = require("node:test");
const assert = require("node:assert/strict");
const { verses, filterVerses, chooseRandomVerse, validSavedVerseIds } = require("../quotes.js");

test("verse catalogue has unique IDs and complete fields", () => {
  const ids = verses.map((verse) => verse.id);

  assert.equal(new Set(ids).size, verses.length);
  for (const verse of verses) {
    assert.ok(verse.text);
    assert.ok(verse.reference);
    assert.ok(["Peace", "Courage", "Hope", "Wisdom", "Love"].includes(verse.theme));
  }
});

test("theme filtering returns only matching verses", () => {
  const hopeVerses = filterVerses("Hope");

  assert.ok(hopeVerses.length > 0);
  assert.ok(hopeVerses.every((verse) => verse.theme === "Hope"));
  assert.equal(filterVerses("All").length, verses.length);
});

test("random selection avoids repeating the current verse when possible", () => {
  const peaceVerses = filterVerses("Peace");
  const next = chooseRandomVerse("Peace", peaceVerses[0].id, () => 0);

  assert.notEqual(next.id, peaceVerses[0].id);
  assert.equal(next.theme, "Peace");
});

test("random selection reports invalid themes instead of returning an invalid verse", () => {
  assert.throws(() => chooseRandomVerse("Unknown", null), RangeError);
});

test("saved verse IDs discard invalid values and duplicates", () => {
  const validId = verses[0].id;

  assert.deepEqual(validSavedVerseIds([validId, validId, "not-a-verse", 3, null]), [validId]);
  assert.deepEqual(validSavedVerseIds({ id: validId }), []);
});
