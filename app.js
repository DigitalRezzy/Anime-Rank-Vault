// app.js - core application logic, high-precision scoring, S-F grades, and LocalStorage

// customizable weights
const WEIGHTS = {
  story: 0.35,
  visuals: 0.20,
  sound: 0.15,
  enjoyment: 0.30
};

const FALLBACK_POSTER = "https://via.placeholder.com/220x300/1a1d27/9ca3af?text=No+Cover";

// load saved rankings from browser storage or initialize an empty array
let rankings = JSON.parse(localStorage.getItem("rankVaultData")) || [];

// DOM Elements
const rankingGrid = document.getElementById("rankingGrid");
const addModal = document.getElementById("addModal");
const openModalBtn = document.getElementById("openModalBtn");
const closeModalBtn = document.getElementById("closeModalBtn");
const rankForm = document.getElementById("rankForm");
const searchInput = document.getElementById("searchInput");
const tierFilter = document.getElementById("tierFilter");

// precision and bounds helpers
function clampScore(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return 0;
  return Math.min(10, Math.max(0, num));
}

function roundPrecision(value, decimals = 6) {
  const factor = Math.pow(10, decimals);
  return Math.round(clampScore(value) * factor) / factor;
}

// modal controls
openModalBtn.addEventListener("click", () => {
  rankForm.reset();
  document.getElementById("selectedImage").value = "";
  document.getElementById("exactScoreInput").value = "";
  document.getElementById("apiResults").innerHTML = "";
  document.getElementById("apiQuery").value = "";
  addModal.classList.remove("hidden");
});

closeModalBtn.addEventListener("click", () => {
  addModal.classList.add("hidden");
});

addModal.addEventListener("click", (e) => {
  if (e.target === addModal) {
    addModal.classList.add("hidden");
  }
});

// scoring and grading functions
function calculateWeightedScore(story, visuals, sound, enjoyment) {
  const raw =
    clampScore(story) * WEIGHTS.story +
    clampScore(visuals) * WEIGHTS.visuals +
    clampScore(sound) * WEIGHTS.sound +
    clampScore(enjoyment) * WEIGHTS.enjoyment;
  return roundPrecision(raw, 6);
}

function assignGrade(score) {
  const s = clampScore(score);
  if (s >= 9.0) return "S";
  if (s >= 8.0) return "A";
  if (s >= 7.0) return "B";
  if (s >= 5.0) return "C";
  if (s >= 4.0) return "D";
  return "F";
}

function getGradeColor(grade) {
  const colors = {
    S: "#ec4899", // pink
    A: "#6366f1", // indigo
    B: "#10b981", // emerald
    C: "#f59e0b", // amber
    D: "#f97316", // orange
    F: "#ef4444"  // red
  };
  return colors[grade] || "#6366f1";
}

// add a new entry to the rankings
rankForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const title = document.getElementById("titleInput").value.trim();
  const imageUrl = document.getElementById("selectedImage").value || FALLBACK_POSTER;
  const story = clampScore(document.getElementById("storyScore").value);
  const visuals = clampScore(document.getElementById("visualScore").value);
  const sound = clampScore(document.getElementById("soundScore").value);
  const enjoyment = clampScore(document.getElementById("enjoymentScore").value);
  const exactRaw = document.getElementById("exactScoreInput").value.trim();
  const notes = document.getElementById("notesInput").value.trim();

  const totalScore =
    exactRaw !== ""
      ? roundPrecision(exactRaw, 6)
      : calculateWeightedScore(story, visuals, sound, enjoyment);

  const grade = assignGrade(totalScore);

  const newEntry = {
    id: Date.now(),
    title,
    imageUrl,
    scores: { story, visuals, sound, enjoyment },
    totalScore,
    grade,
    notes
  };

  rankings.push(newEntry);
  saveAndRender();
  addModal.classList.add("hidden");
});

// delete an entry from the rankings
function deleteEntry(id) {
  rankings = rankings.filter((item) => item.id !== id);
  saveAndRender();
}

// save the rankings to LocalStorage and re-render the grid
function saveAndRender() {
  rankings.sort((a, b) => b.totalScore - a.totalScore);
  localStorage.setItem("rankVaultData", JSON.stringify(rankings));
  renderGrid();
}

// render the ranking grid based on current rankings, search query, and grade filter
function renderGrid() {
  const query = searchInput.value.toLowerCase();
  const selectedGrade = tierFilter.value;

  rankingGrid.innerHTML = "";

  const rankedList = rankings.map((item, index) => {
    const normalizedScore = roundPrecision(item.totalScore, 6);
    const normalizedGrade = item.grade || assignGrade(normalizedScore);
    return {
      ...item,
      totalScore: normalizedScore,
      grade: normalizedGrade,
      overallRank: index + 1
    };
  });

  const filtered = rankedList.filter((item) => {
    const matchesSearch = item.title.toLowerCase().includes(query);
    const matchesGrade = selectedGrade === "ALL" || item.grade === selectedGrade;
    return matchesSearch && matchesGrade;
  });

  if (filtered.length === 0) {
    rankingGrid.innerHTML = `
      <p style="color: #9ca3af; grid-column: 1 / -1; text-align: center; padding: 3rem 0;">
        No titles found. Click <strong>+ Add Title</strong> to start building your ranking!
      </p>
    `;
    return;
  }

  filtered.forEach((item) => {
    const card = document.createElement("article");
    card.className = "anime-card";

    card.innerHTML = `
      <span class="rank-badge">#${item.overallRank}</span>
      <span class="tier-badge" style="background: ${getGradeColor(item.grade)}">${item.grade}</span>
      <img src="${item.imageUrl}" alt="${item.title}" onerror="this.src='${FALLBACK_POSTER}'" />
      <div class="card-info">
        <h3>${item.title}</h3>
        <div class="card-score">&#9733; ${item.totalScore} / 10</div>
        <p class="card-notes">${item.notes || "No notes added."}</p>
        <button 
          onclick="deleteEntry(${item.id})" 
          style="margin-top: 0.75rem; background: transparent; border: 1px solid #374151; color: #9ca3af; padding: 3px 8px; border-radius: 4px; font-size: 0.75rem; cursor: pointer;">
          Remove
        </button>
      </div>
    `;

    rankingGrid.appendChild(card);
  });
}

// live search and filter event listeners
searchInput.addEventListener("input", renderGrid);
tierFilter.addEventListener("change", renderGrid);

saveAndRender();    