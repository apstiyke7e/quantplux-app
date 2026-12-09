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

const STORAGE_KEY = "quantplux-saved-verses";
const quoteText = document.querySelector("#verse-text");
const quoteReference = document.querySelector("#verse-reference");
const quoteTheme = document.querySelector("#verse-theme");
const favoriteButton = document.querySelector("#favorite-button");
const favoriteLabel = document.querySelector("#favorite-label");
const previousButton = document.querySelector("#previous-button");
const nextButton = document.querySelector("#next-button");
const savedCount = document.querySelector("#saved-count");
const savedList = document.querySelector("#saved-list");
const savedDrawer = document.querySelector("#saved-drawer");
const backdrop = document.querySelector("#drawer-backdrop");
const toast = document.querySelector("#toast");

let currentVerse = verses[Math.floor(Math.random() * verses.length)];
let activeTheme = "All";
let history = [currentVerse.id];
let historyIndex = 0;
let toastTimeout;

function getSavedVerses() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];

    const savedIds = JSON.parse(stored);
    if (!Array.isArray(savedIds)) {
      throw new Error("Saved verses data is not a list.");
    }

    return savedIds.filter((id) => verses.some((verse) => verse.id === id));
  } catch (error) {
    showToast("Saved verses could not be loaded from this browser.");
    return [];
  }
}

let savedVerseIds = getSavedVerses();

function persistSavedVerses() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedVerseIds));
    return true;
  } catch (error) {
    showToast("Your browser could not save this verse. Check its storage settings.");
    return false;
  }
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove("is-visible"), 2600);
}

function filteredVerses() {
  return activeTheme === "All"
    ? verses
    : verses.filter((verse) => verse.theme === activeTheme);
}

function renderVerse() {
  quoteText.textContent = currentVerse.text;
  quoteReference.innerHTML = `${currentVerse.reference} <span>·</span> King James Version`;
  quoteTheme.textContent = currentVerse.theme.toUpperCase();

  const isSaved = savedVerseIds.includes(currentVerse.id);
  favoriteButton.setAttribute("aria-pressed", String(isSaved));
  favoriteButton.setAttribute("aria-label", isSaved ? "Remove saved verse" : "Save this verse");
  favoriteLabel.textContent = isSaved ? "Saved" : "Save verse";

  previousButton.disabled = historyIndex <= 0;
  nextButton.disabled = historyIndex >= history.length - 1;
  document.querySelector("#moment-label").textContent =
    historyIndex === 0 ? "YOUR VERSE FOR TODAY" : "A MOMENT TO KEEP";
}

function renderSavedVerses() {
  savedCount.textContent = String(savedVerseIds.length);
  savedCount.setAttribute("aria-label", `${savedVerseIds.length} saved verses`);
  savedList.replaceChildren();

  if (savedVerseIds.length === 0) {
    const emptyState = document.createElement("div");
    emptyState.className = "empty-saved";
    emptyState.innerHTML = "<span aria-hidden=\"true\">♡</span><p>Your saved verses will find a home here.<br>Tap the heart on a verse to keep it close.</p>";
    savedList.append(emptyState);
    return;
  }

  savedVerseIds.forEach((id) => {
    const verse = verses.find((item) => item.id === id);
    if (!verse) return;

    const item = document.createElement("article");
    item.className = "saved-item";
    const text = document.createElement("blockquote");
    text.textContent = `“${verse.text}”`;
    const reference = document.createElement("p");
    reference.className = "saved-item-reference";
    reference.textContent = `${verse.reference} · ${verse.theme}`;
    const actions = document.createElement("div");
    actions.className = "saved-item-actions";
    const removeButton = document.createElement("button");
    removeButton.className = "remove-saved";
    removeButton.type = "button";
    removeButton.dataset.removeId = verse.id;
    removeButton.textContent = "Remove";
    actions.append(removeButton);
    item.append(text, reference, actions);
    savedList.append(item);
  });
}

function setVerse(verse, addToHistory = true) {
  currentVerse = verse;
  if (addToHistory) {
    history = history.slice(0, historyIndex + 1);
    history.push(verse.id);
    historyIndex = history.length - 1;
  }
  renderVerse();
}

function chooseRandomVerse() {
  const options = filteredVerses();
  const otherOptions = options.filter((verse) => verse.id !== currentVerse.id);
  const pool = otherOptions.length > 0 ? otherOptions : options;
  const choice = pool[Math.floor(Math.random() * pool.length)];
  setVerse(choice);
}

function openDrawer() {
  savedDrawer.hidden = false;
  savedDrawer.classList.add("is-open");
  savedDrawer.setAttribute("aria-hidden", "false");
  backdrop.hidden = false;
  requestAnimationFrame(() => backdrop.classList.add("is-open"));
  document.querySelector("#close-saved").focus();
  document.body.classList.add("drawer-visible");
}

function closeDrawer() {
  savedDrawer.classList.remove("is-open");
  savedDrawer.setAttribute("aria-hidden", "true");
  backdrop.classList.remove("is-open");
  document.body.classList.remove("drawer-visible");
  window.setTimeout(() => {
    if (!savedDrawer.classList.contains("is-open")) {
      backdrop.hidden = true;
      savedDrawer.hidden = true;
    }
  }, 240);
  document.querySelector("#open-saved").focus();
}

document.querySelector("#today-date").textContent = new Intl.DateTimeFormat("en", {
  weekday: "long",
  month: "long",
  day: "numeric",
}).format(new Date());

document.querySelector("#theme-list").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-theme]");
  if (!button) return;

  activeTheme = button.dataset.theme;
  document.querySelectorAll(".theme-chip").forEach((chip) => {
    const isSelected = chip === button;
    chip.classList.toggle("is-selected", isSelected);
    chip.setAttribute("aria-pressed", String(isSelected));
  });
  chooseRandomVerse();
});

document.querySelector("#surprise-button").addEventListener("click", chooseRandomVerse);

favoriteButton.addEventListener("click", () => {
  const wasSaved = savedVerseIds.includes(currentVerse.id);
  const updatedIds = wasSaved
    ? savedVerseIds.filter((id) => id !== currentVerse.id)
    : [...savedVerseIds, currentVerse.id];
  const previousIds = savedVerseIds;
  savedVerseIds = updatedIds;

  if (!persistSavedVerses()) {
    savedVerseIds = previousIds;
    renderVerse();
    return;
  }

  renderVerse();
  renderSavedVerses();
  showToast(wasSaved ? "Removed from your saved verses." : "Saved for another moment.");
});

previousButton.addEventListener("click", () => {
  if (historyIndex <= 0) return;
  historyIndex -= 1;
  currentVerse = verses.find((verse) => verse.id === history[historyIndex]);
  renderVerse();
});

nextButton.addEventListener("click", () => {
  if (historyIndex >= history.length - 1) return;
  historyIndex += 1;
  currentVerse = verses.find((verse) => verse.id === history[historyIndex]);
  renderVerse();
});

document.querySelector("#copy-button").addEventListener("click", async () => {
  const text = `“${currentVerse.text}” — ${currentVerse.reference} (KJV)`;
  try {
    await navigator.clipboard.writeText(text);
    showToast("Verse copied to your clipboard.");
  } catch (error) {
    showToast("Copying is unavailable. Check your browser permissions.");
  }
});

document.querySelector("#open-saved").addEventListener("click", openDrawer);
document.querySelector("#close-saved").addEventListener("click", closeDrawer);
backdrop.addEventListener("click", closeDrawer);

savedList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-remove-id]");
  if (!button) return;

  const removedId = button.dataset.removeId;
  const previousIds = savedVerseIds;
  savedVerseIds = savedVerseIds.filter((id) => id !== removedId);
  if (!persistSavedVerses()) {
    savedVerseIds = previousIds;
    return;
  }

  renderSavedVerses();
  renderVerse();
  showToast("Removed from your saved verses.");
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && savedDrawer.classList.contains("is-open")) {
    closeDrawer();
  }
});

renderVerse();
renderSavedVerses();
