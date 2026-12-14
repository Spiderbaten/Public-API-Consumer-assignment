const DAILY_RECIPE_API = "https://www.themealdb.com/api/json/v1/1";
const DAILY_RECIPE_KEY = "recipeOfTheDay";
let dailyRecipeRequest;

async function getDailyRecipe() {
  const today = new Date().toDateString();
  const saved = JSON.parse(localStorage.getItem(DAILY_RECIPE_KEY) || "null");

  if (saved?.date === today && saved.recipe) return saved.recipe;

  if (!dailyRecipeRequest) {
    dailyRecipeRequest = (async () => {
      const recipe = await getRandomRecipe();

      localStorage.setItem(
        DAILY_RECIPE_KEY,
        JSON.stringify({ date: today, recipe }),
      );
      return recipe;
    })().finally(() => {
      dailyRecipeRequest = undefined;
    });
  }

  return dailyRecipeRequest;
}

async function getRandomRecipe() {
  const response = await fetch(`${DAILY_RECIPE_API}/random.php`);
  if (!response.ok) throw new Error("Could not load a random recipe.");

  const data = await response.json();
  if (!data.meals?.[0]) throw new Error("No random recipe was returned.");
  return data.meals[0];
}

async function setRecipeOfTheDayLinks() {
  try {
    const recipe = await getDailyRecipe();
    document.querySelectorAll(".recipe-of-day-link").forEach((link) => {
      link.href = `recipe.html?id=${encodeURIComponent(recipe.idMeal)}`;
    });
  } catch (error) {
    console.error("Could not load the recipe of the day:", error);
  }
}

async function displayRandomHeroRecipe() {
  const heroText = document.querySelector(".hero-text-content");
  const heroImage = document.querySelector(".hero-section img");
  if (!heroText || !heroImage) return;

  try {
    const recipe = await getRandomRecipe();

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
    viewButton.addEventListener("click", () => {
      window.location.href = `recipe.html?id=${encodeURIComponent(recipe.idMeal)}`;
    });

    const anotherButton = document.createElement("button");
    anotherButton.type = "button";
    anotherButton.className = "hero-button hero-button-secondary";
    anotherButton.textContent = "Show another";
    anotherButton.addEventListener("click", displayRandomHeroRecipe);

    buttons.append(viewButton, anotherButton);
    recipeInfo.append(title, details, description, buttons);
    heroText.append(recipeInfo);
    heroImage.src = recipe.strMealThumb;
    heroImage.alt = recipe.strMeal;
  } catch (error) {
    console.error("Could not load the recipe of the day:", error);
  }
}

setRecipeOfTheDayLinks();
displayRandomHeroRecipe();
