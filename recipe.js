let mealID = new URLSearchParams(window.location.search).get("id");
const saveRecipeButton = document.getElementById("save-recipe-button");

document.getElementById("print-recipe-button").addEventListener("click", () => {
  window.print();
});

async function showRecipe() {
  try {
    const searchParams = new URLSearchParams(window.location.search);
    const isDailyRecipe = searchParams.has("daily");

    if (!mealID && isDailyRecipe) {
      const dailyRecipe = await getDailyRecipe();
      mealID = dailyRecipe.idMeal;
      window.history.replaceState(
        null,
        "",
        `recipe.html?id=${encodeURIComponent(mealID)}`,
      );
    }
    if (!mealID) {
      document.getElementById("recipe-error-message").textContent =
        "No recipe was selected.";
      return;
    }

    setupSaveButton(saveRecipeButton, mealID);

    const response = await fetch(`${RECIPE_API_URL}/lookup.php?i=${mealID}`);
    if (!response.ok) {
      throw new Error("Could not load this recipe.");
    }

    const data = await response.json();
    if (!data.meals || data.meals.length === 0) {
      throw new Error("Recipe was not found.");
    }

    const recipe = data.meals[0];

    const title = document.getElementById("title");
    title.textContent = recipe.strMeal;

    const ingred = document.getElementById("ingred");
    const ingredientList = document.getElementById("ingredient-list");
    let ingredCount = 0;

    for (let i = 1; i <= 20; i++) {
      let ingredient = recipe[`strIngredient${i}`];
      if (ingredient) {
        ingredient = ingredient.trim();
      }

      if (ingredient) {
        ingredCount++;

        let measure = recipe[`strMeasure${i}`];
        if (measure) {
          measure = measure.trim();
        }
        const item = document.createElement("li");
        if (measure) {
          item.textContent = `${measure} ${ingredient}`;
        } else {
          item.textContent = ingredient;
        }
        ingredientList.append(item);
      }
    }
    ingred.textContent = `${ingredCount} ingredients`;

    const details = document.getElementById("recipe-details");

    const recipeDetails = [recipe.strArea, recipe.strCategory];
    recipeDetails.forEach((detail) => {
      if (!detail) {
        return;
      }

      const tag = document.createElement("span");
      tag.className = "hero-tag";
      tag.textContent = detail;
      details.append(tag);
    });

    const image = document.getElementById("recipe-intro-img");
    image.src = recipe.strMealThumb;
    image.alt = recipe.strMeal;

    const steps = document.getElementById("recipe-steps");
    const instructions = recipe.strInstructions || "";
    const instructionLines = instructions.split(/\r?\n/);
    instructionLines.forEach((line) => {
      const step = line.trim();
      if (!step) {
        return;
      }

      const item = document.createElement("li");
      item.textContent = step;
      steps.append(item);
    });
  } catch (error) {
    console.error("Could not load the recipe:", error);
    document.getElementById("recipe-error-message").textContent =
      "Could not load this recipe. Check your connection and try again.";
  }
}

showRecipe();
