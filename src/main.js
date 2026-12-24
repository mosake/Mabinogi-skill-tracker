import "./styles.css";
import { rankValues, remainingAp, selectableRanks } from "./planner.js";

const app = document.querySelector("#app");
const baseUrl = import.meta.env.BASE_URL;
const races = ["Human", "Elf", "Giant"];
const totalKeys = ["ap", "remainingAp", "hp", "mp", "sp", "str", "int", "dex", "will", "luck", "cp"];
const statGroups = [
  [["hp", "HP"], ["mp", "MP"], ["sp", "SP"]],
  [["str", "STR"], ["int", "INT"], ["dex", "DEX"], ["will", "WILL"], ["luck", "LUCK"]],
];
const categoryIcons = {
  "Alchemy Skills": "alchemy-skills",
  "Battle Astrology": "battle-astrology",
  "Chainblade Skills": "chainblade-skills",
  "Combat Skills": "combat-skills",
  "Crusader Skills": "crusader-skills",
  "Divinity Skills": "divinity-skills",
  "Dual Gun Skills": "dual-gun-skills",
  "Fighter Skills": "fighter-skills",
  "Hidden Skills": "hidden-skills",
  "Life Skills": "life-skills",
  "Magic Skills": "magic-skills",
  "Music Skills": "music-skills",
  "Ninja Skills": "ninja-skills",
  "Puppetry Skills": "puppetry-skills",
};
let workbook;
let training;
let race = "Human";
let query = "";
let category = "All";
let view = "grid";
let openSkill = null;
const stateKey = "mabinogi-skill-planner";
const favoritesKey = `${stateKey}-favorites`;
let saved = loadSaved();
let favorites = loadFavorites();

function emptyProgress() {
  return Object.fromEntries(races.map((raceName) => [raceName, {}]));
}

function emptyFavorites() {
  return Object.fromEntries(races.map((raceName) => [raceName, []]));
}

function loadSaved() {
  try {
    return JSON.parse(localStorage.getItem(stateKey)) || emptyProgress();
  } catch {
    return emptyProgress();
  }
}

function loadFavorites() {
  try {
    const stored = JSON.parse(localStorage.getItem(favoritesKey)) || {};
    return Object.fromEntries(races.map((raceName) => [
      raceName,
      Array.isArray(stored[raceName]) ? stored[raceName].filter((name) => typeof name === "string") : [],
    ]));
  } catch {
    return emptyFavorites();
  }
}

function persist() {
  localStorage.setItem(stateKey, JSON.stringify(saved));
}

function persistFavorites() {
  localStorage.setItem(favoritesKey, JSON.stringify(favorites));
}

function isFavorite(skill) {
  return favorites[race].includes(skill.name);
}

function toggleFavorite(name) {
  const raceFavorites = favorites[race];
  favorites[race] = raceFavorites.includes(name)
    ? raceFavorites.filter((favorite) => favorite !== name)
    : [...raceFavorites, name];
  persistFavorites();
  render();
}

async function init() {
  [workbook, training] = await Promise.all([
    fetch(`${baseUrl}data.json`).then((response) => response.json()),
    fetch(`${baseUrl}training.json`).then((response) => response.json()),
  ]);
  for (const raceName of races) {
    saved[raceName] ??= {};
    for (const skill of workbook.races[raceName]) {
      if (saved[raceName][skill.name] === "N") saved[raceName][skill.name] = null;
      else if (!(skill.name in saved[raceName])) saved[raceName][skill.name] = null;
    }
  }
  persist();
  render();
}

function selectedRank(skill) {
  const rank = saved[race]?.[skill.name] ?? null;
  return rank === "N" ? null : rank;
}

function ranksForSkill(skill) {
  const skillTraining = training[race]?.[skill.name]?.ranks;
  return selectableRanks(skill, workbook.ranks, skillTraining);
}

function setRank(skill, rank) {
  saved[race] ??= {};
  saved[race][skill.name] = !rank || rank === "N" ? null : rank;
  persist();
  render();
}

function totals() {
  const totals = Object.fromEntries(totalKeys.map((key) => [key, 0]));
  let ranked = 0;
  for (const skill of workbook.races[race]) {
    const rank = selectedRank(skill);
    totals.remainingAp += remainingAp(skill, rank);
    if (rank == null || rank === "N") continue;
    ranked++;
    const values = rankValues(skill, rank);
    for (const key of totalKeys) totals[key] += Number(values[key] || 0);
  }
  return { ...totals, ranked };
}

function categoryRemainingAp(skills) {
  return skills.reduce((sum, skill) => sum + remainingAp(skill, selectedRank(skill)), 0);
}

function formatNumber(value) {
  return new Intl.NumberFormat("en-US").format(value || 0);
}

function renderStatRows(total) {
  return statGroups.map((group) => `
    <div class="stat-row">
      ${group.map(([key, label]) => `<span>${label} <b>${formatNumber(total[key])}</b></span>`).join("")}
    </div>
  `).join("");
}

function icon(name) {
  const iconName = categoryIcons[name];
  return iconName ? `<img src="${baseUrl}icons/${iconName}.png" alt="">` : "*";
}

function categoryClass(name) {
  return name.toLowerCase().replaceAll(" ", "-");
}

function render() {
  const previousScrollY = window.scrollY;
  const skills = workbook.races[race];
  const categories = ["All", "Favorites", "Dan Training", ...new Set(skills.map((skill) => skill.category))];
  if (!categories.includes(category)) category = "All";
  const filtered = skills.filter((skill) => {
    const categoryMatch = category === "All"
      || (category === "Favorites" ? isFavorite(skill)
        : category === "Dan Training" ? ranksForSkill(skill).some((rank) => rank.startsWith("Dan "))
          : skill.category === category);
    const queryMatch = skill.name.toLowerCase().includes(query.toLowerCase());
    return categoryMatch && queryMatch;
  });
  const emptyMessage = category === "Favorites" && !query
    ? "No favorite skills yet. Add one with the star on a skill card."
    : "No skills match your search.";
  const total = totals();

  app.innerHTML = `
    <aside class="sidebar">
      <div class="brand">
        <div class="brand-mark"><img src="${baseUrl}icons/mabinogi-skill-planner-logo.png" alt=""></div>
        <div><strong>Mabinogi</strong><span>Skill Planner</span></div>
      </div>
      <nav class="race-nav" aria-label="Race">
        ${races.map((item) => `
          <button class="race-button ${race === item ? "active" : ""}" data-race="${item}">
            <span class="race-avatar ${item.toLowerCase()}"><img src="${baseUrl}icons/${item.toLowerCase()}.png" alt=""></span>
            <span>${item}</span>
          </button>`).join("")}
      </nav>
      <div class="sidebar-footer">
        <button class="reset-button" id="reset">Reset all ranks</button>
      </div>
    </aside>

    <main class="main">
      <header class="topbar">
        <div>
          <p class="eyebrow">CURRENT CHARACTER</p>
          <h1>${race} Skill Planner</h1>
        </div>
        <div class="top-actions">
          <button class="transfer-button" id="export-progress">Export</button>
          <button class="transfer-button" id="import-progress">Import</button>
          <input id="import-file" type="file" accept=".json,application/json" hidden />
          <button class="icon-button" title="Change view" id="view-toggle">${view === "grid" ? "▦" : "☷"}</button>
        </div>
      </header>
      <div id="notice" class="notice" role="status" aria-live="polite" hidden></div>

      <section class="summary-grid">
        <article class="summary-card">
          <span class="summary-label">AP SPENT</span>
          <strong>${formatNumber(total.ap)}</strong>
          <span class="summary-note">${total.ranked} skills ranked</span>
        </article>
        <article class="summary-card">
          <span class="summary-label">AP TO FULL RANK</span>
          <strong>${formatNumber(total.remainingAp)}</strong>
          <span class="summary-note">AP remaining across all skills</span>
        </article>
        <article class="summary-card">
          <span class="summary-label">TALENT STATS</span>
          <div class="stat-pills">${renderStatRows(total)}</div>
        </article>
      </section>

      <section class="skill-section">
        <div class="filter-row">
          <div class="search">
            <span>⌕</span>
            <input id="search" type="search" placeholder="Search skills" value="${escapeHtml(query)}" />
          </div>
          <div class="category-tabs">
            ${categories.map((item) => `<button class="category ${category === item ? "active" : ""}" data-category="${item}">${item}</button>`).join("")}
          </div>
        </div>

        <div class="section-heading">
          <h2>${category === "All" ? "All Skills" : escapeHtml(category)}</h2>
          <span>${filtered.length} skills</span>
          ${category !== "All"
            ? `<span class="category-ap">${formatNumber(categoryRemainingAp(filtered))} AP remaining</span>`
            : ""}
        </div>

        <div class="skills ${view === "list" ? "list-view" : ""}">
          ${category === "All"
            ? renderSkillGroups(filtered)
            : filtered.map((skill) => renderSkill(skill)).join("") || `<div class="empty">${emptyMessage}</div>`}
        </div>
      </section>
      ${openSkill ? renderTrainingDialog(openSkill) : ""}
    </main>
  `;

  document.querySelectorAll("[data-race]").forEach((button) => {
    button.addEventListener("click", () => {
      race = button.dataset.race;
      category = "All";
      render();
    });
  });
  document.querySelectorAll("[data-category]").forEach((button) => {
    button.addEventListener("click", () => {
      category = button.dataset.category;
      render();
    });
  });
  document.querySelectorAll("[data-open-skill]").forEach((card) => {
    const showTraining = (event) => {
      if (event.target.closest("button, select")) return;
      openSkill = card.dataset.openSkill;
      render();
    };
    card.addEventListener("click", showTraining);
    card.addEventListener("keydown", (event) => {
      if (event.target !== card || (event.key !== "Enter" && event.key !== " ")) return;
      event.preventDefault();
      showTraining(event);
    });
  });
  document.querySelectorAll("[data-skill]").forEach((button) => {
    button.addEventListener("click", () => changeRank(button.dataset.skill, Number(button.dataset.direction)));
  });
  document.querySelectorAll("[data-rank-select]").forEach((select) => {
    select.addEventListener("change", () => {
      const skill = findSkill(select.dataset.rankSelect);
      setRank(skill, select.value || null);
    });
  });
  document.querySelectorAll("[data-clear]").forEach((button) => {
    button.addEventListener("click", () => setRank(findSkill(button.dataset.clear), null));
  });
  document.querySelectorAll("[data-favorite]").forEach((button) => {
    button.addEventListener("click", () => toggleFavorite(button.dataset.favorite));
  });
  document.querySelector("#search").addEventListener("input", (event) => {
    query = event.target.value;
    render();
    document.querySelector("#search").focus();
  });
  document.querySelector("#view-toggle").addEventListener("click", () => {
    view = view === "grid" ? "list" : "grid";
    render();
  });
  document.querySelector("#export-progress").addEventListener("click", exportProgress);
  document.querySelector("#import-progress").addEventListener("click", () => {
    document.querySelector("#import-file").click();
  });
  document.querySelector("#import-file").addEventListener("change", importProgress);
  const trainingDialog = document.querySelector("#training-dialog");
  if (trainingDialog) {
    trainingDialog.showModal();
    trainingDialog.querySelector("[data-dialog-close]").addEventListener("click", () => {
      openSkill = null;
      render();
    });
    trainingDialog.addEventListener("cancel", () => {
      openSkill = null;
    });
  }
  document.querySelector("#reset").addEventListener("click", () => {
    saved[race] = {};
    persist();
    render();
  });
  window.scrollTo(0, previousScrollY);
}

function renderTrainingDialog(skillName) {
  const rank = saved[race]?.[skillName] ?? null;
  const displayedRank = rank === "N" || rank == null ? "N" : rank;
  const skillTraining = training[race]?.[skillName];
  const technique = skillTraining?.ranks?.[displayedRank];
  const notes = skillTraining?.notes || [];
  const trainingText = [...notes, technique || "Skill training complete."].join("\n\n");
  return `
    <dialog class="training-dialog" id="training-dialog" aria-labelledby="training-title">
      <button class="dialog-close" type="button" data-dialog-close aria-label="Close">×</button>
      <p class="eyebrow">CURRENT TRAINING TECHNIQUE</p>
      <h2 id="training-title">${escapeHtml(skillName)}</h2>
      <p class="training-rank">Rank ${escapeHtml(displayedRank)}</p>
      <div class="training-technique">${escapeHtml(trainingText)}</div>
    </dialog>
  `;
}

function exportProgress() {
  const skills = Object.fromEntries(
    workbook.races[race].map((skill) => [skill.name, selectedRank(skill) ?? "N"])
  );
  const contents = JSON.stringify({
    format: "mabinogi-skill-planner",
    version: 2,
    exportedAt: new Date().toISOString(),
    race,
    skills,
  }, null, 2);
  const file = new Blob([contents], { type: "application/json" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = `mabinogi-${race.toLowerCase()}-skill-progress.json`;
  link.click();
  URL.revokeObjectURL(url);
  showNotice("Progress exported.");
}

async function importProgress(event) {
  const input = event.currentTarget;
  const file = input.files?.[0];
  if (!file) return;

  try {
    const imported = JSON.parse(await file.text());
    const nextSaved = validateImport(imported);
    if (!window.confirm(`Importing this file will replace saved ranks for ${race} only. Continue?`)) return;
    saved[race] = nextSaved;
    persist();
    render();
    showNotice("Progress imported.");
  } catch (error) {
    showNotice(error instanceof Error ? error.message : "Could not import this file.", true);
  } finally {
    input.value = "";
  }
}

function validateImport(data) {
  if (!data || typeof data !== "object" || Array.isArray(data) ||
      data.format !== "mabinogi-skill-planner" || data.version !== 2 ||
      typeof data.race !== "string" ||
      !data.skills || typeof data.skills !== "object" || Array.isArray(data.skills)) {
    throw new Error("This file is not a supported Mabinogi Skill Planner export.");
  }

  if (data.race !== race) {
    throw new Error(`This file is for ${data.race}; switch to that race before importing.`);
  }

  const skills = new Map(workbook.races[race].map((skill) => [skill.name, skill]));
  const result = Object.fromEntries(workbook.races[race].map((skill) => [skill.name, null]));
  for (const [skillName, rank] of Object.entries(data.skills)) {
    const skill = skills.get(skillName);
    if (!skill) throw new Error(`Unknown ${race} skill in import: ${skillName}.`);
    if (rank == null || rank === "" || rank === "N") continue;
    const availableRanks = ranksForSkill(skill);
    if (availableRanks.includes(rank)) {
      result[skillName] = rank;
      continue;
    }

    if (workbook.ranks.includes(rank)) {
      const standardRanks = availableRanks.filter((availableRank) =>
        workbook.ranks.includes(availableRank)
      );
      result[skillName] = standardRanks[standardRanks.length - 1];
      continue;
    }

    throw new Error(`Invalid rank for ${race} skill "${skillName}".`);
  }

  return result;
}

function showNotice(message, isError = false) {
  const notice = document.querySelector("#notice");
  if (!notice) return;
  notice.textContent = message;
  notice.classList.toggle("error", isError);
  notice.hidden = false;
  clearTimeout(showNotice.timeout);
  showNotice.timeout = setTimeout(() => {
    notice.hidden = true;
  }, 5000);
}

function renderSkillGroups(skills) {
  const groups = new Map();
  for (const skill of skills) {
    if (!groups.has(skill.category)) groups.set(skill.category, []);
    groups.get(skill.category).push(skill);
  }
  if (!groups.size) return `<div class="empty">No skills match your search.</div>`;
  return [...groups].map(([group, groupSkills]) => {
    return `
      <section class="skill-group">
        <div class="skill-group-heading">
          <h3>${escapeHtml(group)}</h3>
          <span>${groupSkills.length} skills</span>
          <span class="category-ap">${formatNumber(categoryRemainingAp(
            workbook.races[race].filter((skill) => skill.category === group)
          ))} AP remaining</span>
        </div>
        <div class="skill-group-skills">
          ${groupSkills.map((skill) => renderSkill(skill)).join("")}
        </div>
      </section>
    `;
  }).join("");
}

function findSkill(name) {
  return workbook.races[race].find((skill) => skill.name === name);
}

function changeRank(name, direction) {
  const skill = findSkill(name);
  const ranks = ranksForSkill(skill);
  const currentIndex = ranks.indexOf(selectedRank(skill) || "N");
  const nextIndex = Math.max(-1, Math.min(ranks.length - 1, currentIndex + direction));
  setRank(skill, nextIndex <= 0 ? null : ranks[nextIndex]);
}

function renderSkill(skill) {
  const rank = selectedRank(skill);
  const favorite = isFavorite(skill);
  const displayedRank = rank || "N";
  const availableRanks = ranksForSkill(skill);
  const rankIndex = availableRanks.indexOf(displayedRank);
  const values = rank ? rankValues(skill, rank) : null;
  const gains = values
    ? Object.entries({ hp: "HP", mp: "MP", sp: "SP", str: "STR", dex: "DEX", int: "INT" })
        .filter(([key]) => Number(values[key] || 0) > 0)
        .map(([key, label]) => `<span>${label} +${formatNumber(values[key])}</span>`)
        .join("")
    : "";

  return `
    <article class="skill-card ${rank ? "ranked" : ""}" data-open-skill="${escapeHtml(skill.name)}" tabindex="0" role="button" aria-label="View training technique for ${escapeHtml(skill.name)}">
      <div class="skill-icon ${categoryClass(skill.category)}">${icon(skill.category)}</div>
      <div class="skill-info">
        <div class="skill-name-row">
          <h3>${escapeHtml(skill.name)}</h3>
          <button class="favorite-toggle ${favorite ? "active" : ""}" type="button" data-favorite="${escapeHtml(skill.name)}" aria-pressed="${favorite}" aria-label="${favorite ? "Remove" : "Add"} ${escapeHtml(skill.name)} ${favorite ? "from" : "to"} favorites" title="${favorite ? "Remove from" : "Add to"} favorites">${favorite ? "★" : "☆"}</button>
          ${rank ? `<button class="clear-rank" data-clear="${escapeHtml(skill.name)}" title="Reset to Rank N">×</button>` : ""}
        </div>
        <p>${skill.category}</p>
        ${gains ? `<div class="skill-gains">${gains}</div>` : `<div class="skill-gains muted">${rank ? "No rank bonuses" : "Rank N baseline"}</div>`}
        <div class="ap-remaining">${formatNumber(remainingAp(skill, rank))} AP to ${escapeHtml(skill.maxRank || "1")}</div>
      </div>
      <div class="rank-control">
        <button data-skill="${escapeHtml(skill.name)}" data-direction="-1" ${rankIndex <= 0 ? "disabled" : ""}>−</button>
        <select data-rank-select="${escapeHtml(skill.name)}" aria-label="Rank for ${escapeHtml(skill.name)}">
          ${availableRanks.map((option) => `<option value="${option}" ${displayedRank === option ? "selected" : ""}>${option.startsWith("Dan ") ? option : `Rank ${option}`}</option>`).join("")}
        </select>
        <button data-skill="${escapeHtml(skill.name)}" data-direction="1" ${rankIndex >= availableRanks.length - 1 ? "disabled" : ""}>+</button>
      </div>
    </article>
  `;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

init();
