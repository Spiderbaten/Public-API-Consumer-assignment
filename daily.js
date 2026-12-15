const RECIPE_API_URL = "https://www.themealdb.com/api/json/v1/1";
const DAILY_RECIPE_STORAGE_KEY = "recipeOfTheDay";
let dailyRecipeRequest = null;

async function getDailyRecipe() {
  const today = new Date().toDateString();
  const savedText = localStorage.getItem(DAILY_RECIPE_STORAGE_KEY);
  let saved = null;

  if (savedText) {
    saved = JSON.parse(savedText);
  }

  if (saved && saved.date === today && saved.recipe) {
    return saved.recipe;
  }

  if (dailyRecipeRequest === null) {
    dailyRecipeRequest = loadAndSaveDailyRecipe(today);
  }

  return dailyRecipeRequest;
}

async function getRandomRecipe() {
  const response = await fetch(`${RECIPE_API_URL}/random.php`);
  if (!response.ok) {
    throw new Error("Could not load a random recipe.");
  }

  const data = await response.json();
  if (!data.meals || data.meals.length === 0) {
    throw new Error("No random recipe was returned.");
  }
  return data.meals[0];
}

async function loadAndSaveDailyRecipe(today) {
  try {
    const recipe = await getRandomRecipe();
    const savedRecipe = {
      date: today,
      recipe: recipe,
    };

    localStorage.setItem(DAILY_RECIPE_STORAGE_KEY, JSON.stringify(savedRecipe));
    return recipe;
  } finally {
    dailyRecipeRequest = null;
  }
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
  if (!heroText || !heroImage) {
    return;
  }

  try {
    const recipe = await getRandomRecipe();

    const oldRecipeInfo = heroText.querySelector(".hero-recipe-info");
    if (oldRecipeInfo) {
      oldRecipeInfo.remove();
    }

    const recipeInfo = document.createElement("div");
    recipeInfo.className = "hero-recipe-info";

    const title = document.createElement("h2");
    title.textContent = recipe.strMeal;

    const details = document.createElement("div");
    details.className = "recipe-tags";
    const detailsToShow = [recipe.strArea, recipe.strCategory];
    detailsToShow.forEach((detail) => {
      if (!detail) {
        return;
      }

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
    console.error("Could not load a random hero recipe:", error);
    const errorMessage = document.createElement("p");
    errorMessage.className = "page-error";
    errorMessage.textContent =
      "Could not load a random recipe. Check your connection and try again.";
    heroText.append(errorMessage);
  }
}

setRecipeOfTheDayLinks();
displayRandomHeroRecipe();
