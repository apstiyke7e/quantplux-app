const verses = [
  { id: "psalm-23-1", text: "The Lord is my shepherd; I shall not want.", reference: "Psalm 23:1", theme: "Peace" },
  { id: "philippians-4-6-7", text: "Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God.", reference: "Philippians 4:6", theme: "Peace" },
  { id: "john-14-27", text: "Peace I leave with you, my peace I give unto you: not as the world giveth, give I unto you.", reference: "John 14:27", theme: "Peace" },
  { id: "psalm-46-10", text: "Be still, and know that I am God.", reference: "Psalm 46:10", theme: "Peace" },
  { id: "isaiah-41-10", text: "Fear thou not; for I am with thee: be not dismayed; for I am thy God.", reference: "Isaiah 41:10", theme: "Courage" },
  { id: "joshua-1-9", text: "Be strong and of a good courage; be not afraid, neither be thou dismayed.", reference: "Joshua 1:9", theme: "Courage" },
  { id: "psalm-27-1", text: "The Lord is my light and my salvation; whom shall I fear?", reference: "Psalm 27:1", theme: "Courage" },
  { id: "2-timothy-1-7", text: "For God hath not given us the spirit of fear; but of power, and of love, and of a sound mind.", reference: "2 Timothy 1:7", theme: "Courage" },
  { id: "lamentations-3-22-23", text: "It is of the Lord's mercies that we are not consumed, because his compassions fail not. They are new every morning.", reference: "Lamentations 3:22–23", theme: "Hope" },
  { id: "romans-8-28", text: "And we know that all things work together for good to them that love God.", reference: "Romans 8:28", theme: "Hope" },
  { id: "john-16-33", text: "In the world ye shall have tribulation: but be of good cheer; I have overcome the world.", reference: "John 16:33", theme: "Hope" },
  { id: "hebrews-11-1", text: "Now faith is the substance of things hoped for, the evidence of things not seen.", reference: "Hebrews 11:1", theme: "Hope" },
  { id: "proverbs-3-5-6", text: "Trust in the Lord with all thine heart; and lean not unto thine own understanding.", reference: "Proverbs 3:5", theme: "Wisdom" },
  { id: "micah-6-8", text: "What doth the Lord require of thee, but to do justly, and to love mercy, and to walk humbly with thy God?", reference: "Micah 6:8", theme: "Wisdom" },
  { id: "psalm-119-105", text: "Thy word is a lamp unto my feet, and a light unto my path.", reference: "Psalm 119:105", theme: "Wisdom" },
  { id: "james-1-5", text: "If any of you lack wisdom, let him ask of God, that giveth to all men liberally.", reference: "James 1:5", theme: "Wisdom" },
  { id: "1-corinthians-13-4", text: "Charity suffereth long, and is kind; charity envieth not; charity vaunteth not itself, is not puffed up.", reference: "1 Corinthians 13:4", theme: "Love" },
  { id: "1-john-4-19", text: "We love him, because he first loved us.", reference: "1 John 4:19", theme: "Love" },
  { id: "john-15-12", text: "This is my commandment, That ye love one another, as I have loved you.", reference: "John 15:12", theme: "Love" },
  { id: "romans-12-10", text: "Be kindly affectioned one to another with brotherly love; in honour preferring one another.", reference: "Romans 12:10", theme: "Love" },
];

function filterVerses(theme) {
  return theme === "All" ? verses : verses.filter((verse) => verse.theme === theme);
}

function chooseRandomVerse(theme, currentId, random = Math.random) {
  const options = filterVerses(theme);
  if (options.length === 0) {
    throw new RangeError(`Unknown verse theme: ${theme}`);
  }

  const alternatives = options.filter((verse) => verse.id !== currentId);
  const pool = alternatives.length > 0 ? alternatives : options;
  return pool[Math.floor(random() * pool.length)];
}

function validSavedVerseIds(ids) {
  if (!Array.isArray(ids)) {
    return [];
  }

  const knownIds = new Set(verses.map((verse) => verse.id));
  return [...new Set(ids.filter((id) => typeof id === "string" && knownIds.has(id)))];
}

const quoteHelpers = { verses, filterVerses, chooseRandomVerse, validSavedVerseIds };

if (typeof module !== "undefined" && module.exports) {
  module.exports = quoteHelpers;
}

if (typeof window !== "undefined") {
  window.QuantpluxQuotes = quoteHelpers;
}
