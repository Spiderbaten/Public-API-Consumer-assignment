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
    card.setAttribute("role", "button");
    card.tabIndex = 0;
    card.addEventListener("click", () => viewRecipe(recipe.idMeal));
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        card.click();
      }
    });

    const image = document.createElement("img");
    image.src = recipe.strMealThumb;
    image.alt = recipe.strMeal;

    const imageWrap = document.createElement("div");
    imageWrap.className = "recipe-image-wrap";

    const category = document.createElement("span");
    category.className = "recipe-category";
    category.textContent = recipe.strCategory || "Recipe";
    imageWrap.append(image, category);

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
      tag.className = tagNames.length
        ? "recipe-tag"
        : "recipe-tag recipe-tag-muted";
      tag.textContent = tagName;
      tags.append(tag);
    });

    const cta = document.createElement("span");
    cta.className = "recipe-cta";
    cta.textContent = "View recipe  →";

    info.append(area, title, tags, cta);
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

    const recipes = results
      .filter((result) => result.status === "fulfilled")
      .flatMap((result) => result.value)
      .sort((first, second) =>
        first.strMeal.localeCompare(second.strMeal, undefined, {
          sensitivity: "base",
        }),
      );

    if (recipes.length === 0) {
      throw new Error("No recipes could be loaded.");
    }

    allRecipes = recipes;
    displayRecipes(allRecipes);
  } catch (error) {
    console.error("Error fetching recipes:", error);
  }
}
getRecipes();

async function getCategories() {
  const response = await fetch(`${API_URL}/categories.php`);
  const data = await response.json();

  console.log(data.categories);
}

async function getRandomRecipe() {
  const response = await fetch(`${API_URL}/random.php`);
  const data = await response.json();

  console.log(data.meals);
}
