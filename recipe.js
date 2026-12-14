const API_URL = "https://www.themealdb.com/api/json/v1/1";
const mealID = new URLSearchParams(window.location.search).get("id");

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
    let ingredCount = 0;

    for (let i = 1; i <= 20; i++) {
      if (recipe[`strIngredient${i}`]?.trim()) {
        ingredCount++;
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

    details.append(tag);
  } catch (error) {
    console.error("Could not load the recipe:", error);
  }
}

showRecipe();
