const API_URL = "https://www.themealdb.com/api/json/v1/1";
const recipeContainer = document.getElementById("recipe-container");
const showMoreButton = document.getElementById("show-more-button");
let allRecipes = [];
let visibleRecipeCount = 12;

showMoreButton.addEventListener("click", () => {
  visibleRecipeCount += 12;
  displayRecipes(allRecipes);
});

function displayRecipes(recipes) {
  recipeContainer.replaceChildren();

  recipes.slice(0, visibleRecipeCount).forEach((recipe) => {
    const card = document.createElement("article");
    card.className = "recipe-card";
    card.onclick = function () {
      window.location.href = `recipe.html?id=${encodeURIComponent(recipe.idMeal)}`;
    };

    const image = document.createElement("img");
    image.src = recipe.strMealThumb;
    image.alt = recipe.strMeal;

    const imageWrap = document.createElement("div");
    imageWrap.className = "recipe-image-wrap";

    const category = document.createElement("span");
    category.className = "recipe-category";
    category.textContent = recipe.strCategory || "Recipe";

    const saveButton = document.createElement("button");
    saveButton.className = "save-recipe-button";
    saveButton.type = "button";
    saveButton.setAttribute("aria-label", "Save recipe");
    saveButton.setAttribute("aria-pressed", "false");

    const bookmarkIcon = document.createElement("span");
    bookmarkIcon.className = "material-symbols-outlined";
    bookmarkIcon.setAttribute("aria-hidden", "true");
    bookmarkIcon.textContent = "bookmark";
    saveButton.append(bookmarkIcon);

    const savedAtStart = JSON.parse(
      localStorage.getItem("savedRecipes") || "[]",
    );
    if (savedAtStart.includes(recipe.idMeal)) {
      saveButton.classList.add("is-saved");
      saveButton.setAttribute("aria-label", "Remove saved recipe");
      saveButton.setAttribute("aria-pressed", "true");
    }

    saveButton.addEventListener("click", (event) => {
      event.stopPropagation();
      const savedRecipes = JSON.parse(
        localStorage.getItem("savedRecipes") || "[]",
      );
      const recipeIndex = savedRecipes.indexOf(recipe.idMeal);

      if (recipeIndex === -1) {
        savedRecipes.push(recipe.idMeal);
        saveButton.classList.add("is-saved");
        saveButton.setAttribute("aria-label", "Remove saved recipe");
        saveButton.setAttribute("aria-pressed", "true");
      } else {
        savedRecipes.splice(recipeIndex, 1);
        saveButton.classList.remove("is-saved");
        saveButton.setAttribute("aria-label", "Save recipe");
        saveButton.setAttribute("aria-pressed", "false");
      }

      localStorage.setItem("savedRecipes", JSON.stringify(savedRecipes));
    });

    imageWrap.append(image, category, saveButton);

    const info = document.createElement("div");
    info.className = "recipe-info";

    const area = document.createElement("p");
    area.className = "recipe-area";
    area.textContent = recipe.strArea || "World cuisine";

    const title = document.createElement("h3");
    title.textContent = recipe.strMeal;

    const tags = document.createElement("div");
    tags.className = "recipe-tags";
    const tagNames = (recipe.strTags || "")
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean)
      .slice(0, 3);
    const displayedTags = tagNames.length ? tagNames : ["Homemade"];

    displayedTags.forEach((tagName) => {
      const tag = document.createElement("span");
      tag.className = "recipe-tag";
      tag.textContent = tagName;
      tags.append(tag);
    });

    const viewRecipeLabel = document.createElement("span");
    viewRecipeLabel.className = "view-recipe-label";
    viewRecipeLabel.textContent = "View recipe  →";

    info.append(area, title, tags, viewRecipeLabel);
    card.append(imageWrap, info);
    recipeContainer.append(card);
  });

  showMoreButton.hidden = visibleRecipeCount >= recipes.length;
}

async function getRecipes() {
  try {
    const alphabet = "abcdefghijklmnopqrstuvwxyz".split("");
    const results = await Promise.allSettled(
      alphabet.map(async (letter) => {
        const response = await fetch(`${API_URL}/search.php?f=${letter}`);
        if (!response.ok) {
          throw new Error(`Could not load recipes starting with ${letter}`);
        }

        const data = await response.json();
        return data.meals || [];
      }),
    );

    allRecipes = results
      .filter((result) => result.status === "fulfilled")
      .flatMap((result) => result.value)
      .sort((first, second) =>
        first.strMeal.localeCompare(second.strMeal, undefined, {
          sensitivity: "base",
        }),
      );

    if (allRecipes.length === 0) {
      throw new Error("No recipes could be loaded.");
    }

    displayRecipes(allRecipes);
  } catch (error) {
    console.error("Error fetching recipes:", error);
  }
}

async function getRandomRecipe() {
  try {
    const response = await fetch(`${API_URL}/random.php`);
    if (!response.ok) {
      throw new Error("Could not load the random recipe.");
    }

    const data = await response.json();
    const recipe = data.meals?.[0];
    if (!recipe) return;

    const heroText = document.querySelector(".hero-text-content");
    const heroImage = document.querySelector(".hero-section img");
    heroText.querySelector(".hero-recipe-info")?.remove();

    const recipeInfo = document.createElement("div");
    recipeInfo.className = "hero-recipe-info";

    const title = document.createElement("h2");
    title.textContent = recipe.strMeal;

    const details = document.createElement("div");
    details.className = "recipe-tags";

    [recipe.strArea, recipe.strCategory].filter(Boolean).forEach((detail) => {
      const tag = document.createElement("span");
      tag.className = "hero-tag";
      tag.textContent = detail;
      details.append(tag);
    });

    const description = document.createElement("p");
    description.textContent =
      "Discover your next favorite recipe, explore global flavors, and get inspired to make something delicious at home.";

    const buttons = document.createElement("div");
    buttons.className = "hero-buttons";

    const viewButton = document.createElement("button");
    viewButton.type = "button";
    viewButton.className = "hero-button";
    viewButton.textContent = "View recipe";
    viewButton.onclick = function () {
      window.location.href = `recipe.html?id=${encodeURIComponent(recipe.idMeal)}`;
    };

    const anotherButton = document.createElement("button");
    anotherButton.type = "button";
    anotherButton.className = "hero-button hero-button-secondary";
    anotherButton.textContent = "Show another";
    anotherButton.addEventListener("click", () => {
      getRandomRecipe();
    });

    buttons.append(viewButton, anotherButton);
    recipeInfo.append(title, details, description, buttons);
    heroText.append(recipeInfo);
    heroImage.src = recipe.strMealThumb;
    heroImage.alt = recipe.strMeal;
  } catch (error) {
    console.error("Error fetching the random recipe:", error);
  }
}

getRecipes();
getRandomRecipe();
