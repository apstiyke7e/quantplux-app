const STORAGE_KEY = "quantplux-saved-verses";
const {
  verses,
  filterVerses,
  chooseRandomVerse: chooseVerseFromTheme,
  validSavedVerseIds,
} = window.QuantpluxQuotes;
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

    return validSavedVerseIds(JSON.parse(stored));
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
  return filterVerses(activeTheme);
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
  const choice = chooseVerseFromTheme(activeTheme, currentVerse.id);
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
