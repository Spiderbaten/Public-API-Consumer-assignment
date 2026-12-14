let mealID = new URLSearchParams(window.location.search).get("id");
const saveRecipeButton = document.getElementById("save-recipe-button");

document.getElementById("print-recipe-button").addEventListener("click", () => {
  window.print();
});

async function showRecipe() {
  try {
    if (!mealID && new URLSearchParams(window.location.search).has("daily")) {
      const dailyRecipe = await getDailyRecipe();
      mealID = dailyRecipe.idMeal;
      window.history.replaceState(
        null,
        "",
        `recipe.html?id=${encodeURIComponent(mealID)}`,
      );
    }
    if (!mealID) return;

    setupSaveButton(saveRecipeButton, mealID);

    const response = await fetch(`${RECIPE_API_URL}/lookup.php?i=${mealID}`);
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
