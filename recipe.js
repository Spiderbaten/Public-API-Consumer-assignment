const API_URL = "https://www.themealdb.com/api/json/v1/1";
const mealID = new URLSearchParams(window.location.search).get("id");
const saveRecipeButton = document.getElementById("save-recipe-button");
let savedRecipes = JSON.parse(localStorage.getItem("savedRecipes") || "[]");
let isSaved = savedRecipes.includes(mealID);

saveRecipeButton.classList.toggle("is-saved", isSaved);
saveRecipeButton.setAttribute("aria-pressed", isSaved);
saveRecipeButton.setAttribute(
  "aria-label",
  isSaved ? "Remove saved recipe" : "Save recipe",
);

function toggleSaveRecipe() {
  if (isSaved) {
    savedRecipes.splice(savedRecipes.indexOf(mealID), 1);
  } else {
    savedRecipes.push(mealID);
  }

  isSaved = !isSaved;
  localStorage.setItem("savedRecipes", JSON.stringify(savedRecipes));
  saveRecipeButton.classList.toggle("is-saved", isSaved);
  saveRecipeButton.setAttribute("aria-pressed", isSaved);
  saveRecipeButton.setAttribute(
    "aria-label",
    isSaved ? "Remove saved recipe" : "Save recipe",
  );
}

saveRecipeButton.addEventListener("click", toggleSaveRecipe);

document.getElementById("print-recipe-button").addEventListener("click", () => {
  window.print();
});

async function showRecipe() {
  if (!mealID) return;

  try {
    const response = await fetch(`${API_URL}/lookup.php?i=${mealID}`);
    const data = await response.json();
    const recipe = data.meals?.[0];

    if (!recipe) return;

    const title = document.getElementById("title");
    title.textContent = recipe.strMeal;

    const ingred = document.getElementById("ingred");
    const ingredientList = document.getElementById("ingredient-list");
    let ingredCount = 0;

    for (let i = 1; i <= 20; i++) {
      const ingredient = recipe[`strIngredient${i}`]?.trim();

      if (ingredient) {
        ingredCount++;

        const measure = recipe[`strMeasure${i}`]?.trim();
        const item = document.createElement("li");
        item.textContent = measure ? `${measure} ${ingredient}` : ingredient;
        ingredientList.append(item);
      }
    }
    ingred.textContent = `${ingredCount} ingredients`;

    const details = document.getElementById("recipe-details");

    [recipe.strArea, recipe.strCategory].filter(Boolean).forEach((detail) => {
      const tag = document.createElement("span");
      tag.className = "hero-tag";
      tag.textContent = detail;
      details.append(tag);
    });

    const image = document.getElementById("recipe-intro-img");
    image.src = recipe.strMealThumb;
    image.alt = recipe.strMeal;

    const steps = document.getElementById("recipe-steps");
    recipe.strInstructions
      .split(/\r?\n/)
      .map((step) => step.trim())
      .filter(Boolean)
      .forEach((step) => {
        const item = document.createElement("li");
        item.textContent = step;
        steps.append(item);
      });
  } catch (error) {
    console.error("Could not load the recipe:", error);
  }
}

showRecipe();
