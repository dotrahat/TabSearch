const searchInput = document.getElementById("search");
const resultsDiv = document.getElementById("results");

let tabs = [];
let selectedIndex = 0;

async function loadTabs() {
  tabs = await chrome.tabs.query({});
  renderResults(tabs);
}

function renderResults(filteredTabs) {
  resultsDiv.innerHTML = "";

  filteredTabs.forEach((tab, index) => {
    const div = document.createElement("div");
    div.className = "result" + (index === selectedIndex ? " selected" : "");

    div.innerHTML = `
      <div class="title">${tab.title}</div>
      <div class="url">${tab.url}</div>
    `;

    div.onclick = () => switchToTab(tab);
    resultsDiv.appendChild(div);
  });
}

function switchToTab(tab) {
  chrome.tabs.update(tab.id, { active: true });
  chrome.windows.update(tab.windowId, { focused: true });
}

searchInput.addEventListener("input", () => {
  const query = searchInput.value.toLowerCase();

  const filtered = tabs.filter(tab =>
    tab.title.toLowerCase().includes(query) ||
    tab.url.toLowerCase().includes(query)
  );

  selectedIndex = 0;
  renderResults(filtered);
});

searchInput.addEventListener("keydown", (e) => {
  const items = document.querySelectorAll(".result");

  if (e.key === "ArrowDown") {
    selectedIndex = Math.min(selectedIndex + 1, items.length - 1);
  }

  if (e.key === "ArrowUp") {
    selectedIndex = Math.max(selectedIndex - 1, 0);
  }

  if (e.key === "Enter") {
    items[selectedIndex]?.click();
  }

  renderResults([...tabs].filter(tab =>
    tab.title.toLowerCase().includes(searchInput.value.toLowerCase()) ||
    tab.url.toLowerCase().includes(searchInput.value.toLowerCase())
  ));
});

loadTabs();