// api.js - fetches anime metadata and cover art from AniList GraphQL API

const apiSearchBtn = document.getElementById("apiSearchBtn");
const apiQueryInput = document.getElementById("apiQuery");
const apiResultsContainer = document.getElementById("apiResults");

let isSearching = false;

apiSearchBtn.addEventListener("click", searchAnime);
apiQueryInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    searchAnime();
  }
});

async function searchAnime() {
  const query = apiQueryInput.value.trim();
  if (!query || isSearching) return;

  isSearching = true;
  apiSearchBtn.disabled = true;
  apiResultsContainer.innerHTML = `<p style="font-size: 0.85rem; color: #9ca3af;">Searching...</p>`;

  const graphqlQuery = `
    query ($search: String) {
      Page(perPage: 6) {
        media(type: ANIME, search: $search, sort: SEARCH_MATCH) {
          id
          title {
            english
            romaji
          }
          coverImage {
            large
          }
          episodes
        }
      }
    }
  `;

  try {
    const response = await fetch("https://graphql.anilist.co", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({
        query: graphqlQuery,
        variables: { search: query }
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} (${response.statusText || "Request failed"})`);
    }

    const payload = await response.json();
    if (payload.errors && payload.errors.length > 0) {
      throw new Error(payload.errors[0].message);
    }

    const mediaList = payload.data?.Page?.media || [];
    renderApiResults(mediaList);
  } catch (error) {
    console.error("AniList API Error:", error);
    apiResultsContainer.innerHTML = `
      <p style="font-size: 0.85rem; color: #f87171;">
        Search failed: ${error.message}. (Check F12 Console if it persists)
      </p>`;
  } finally {
    isSearching = false;
    apiSearchBtn.disabled = false;
  }
}

function renderApiResults(animeList) {
  apiResultsContainer.innerHTML = "";

  if (!animeList || animeList.length === 0) {
    apiResultsContainer.innerHTML = `<p style="font-size: 0.85rem; color: #9ca3af;">No matches found.</p>`;
    return;
  }

  animeList.forEach((anime) => {
    const title = anime.title?.english || anime.title?.romaji || "Untitled";
    const imageUrl = anime.coverImage?.large || "";

    const item = document.createElement("div");
    item.className = "api-result-item";
    item.title = title;
    item.innerHTML = `
      <img src="${imageUrl}" alt="${title}" />
      <div style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 2px;">
        ${title}
      </div>
    `;

    item.addEventListener("click", () => {
      document.getElementById("titleInput").value = title;
      document.getElementById("selectedImage").value = imageUrl;

      document.querySelectorAll(".api-result-item").forEach((el) => (el.style.outline = "none"));
      item.style.outline = "2px solid #6366f1";
      item.style.borderRadius = "4px";
    });

    apiResultsContainer.appendChild(item);
  });
}