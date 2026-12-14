const recipeContainer = document.getElementById("recipe-container");
const showMoreButton = document.getElementById("show-more-button");
const categoryFilter = document.getElementById("category-filter");
const cuisineFilter = document.getElementById("cuisine-filter");
const sortFilter = document.getElementById("sort-filter");
const searchQuery =
  new URLSearchParams(window.location.search).get("q")?.trim().toLowerCase() ||
  "";
const searchInput = document.querySelector(".search input");
let allRecipes = [];
let matchingRecipes = [];
let visibleRecipeCount = 12;

if (searchInput) searchInput.value = searchQuery;

showMoreButton.addEventListener("click", () => {
  visibleRecipeCount += 12;
  displayRecipes(matchingRecipes);
});

categoryFilter?.addEventListener("change", updateRecipeList);
cuisineFilter?.addEventListener("change", updateRecipeList);
sortFilter?.addEventListener("change", updateRecipeList);

function displayRecipes(recipes) {
  recipeContainer.replaceChildren();

  recipes
    .slice(0, visibleRecipeCount)
    .forEach((recipe) => recipeContainer.append(createRecipeCard(recipe)));

  showMoreButton.hidden = visibleRecipeCount >= recipes.length;
}

function populateFilterOptions(select, fieldName) {
  if (!select) return;

  const values = [
    ...new Set(allRecipes.map((recipe) => recipe[fieldName]).filter(Boolean)),
  ];
  values.sort((first, second) => first.localeCompare(second));

  values.forEach((value) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    select.append(option);
  });
}

function updateRecipeList() {
  const selectedCategory = categoryFilter?.value || "";
  const selectedCuisine = cuisineFilter?.value || "";

  matchingRecipes = allRecipes.filter((recipe) => {
    if (selectedCategory && recipe.strCategory !== selectedCategory)
      return false;
    if (selectedCuisine && recipe.strArea !== selectedCuisine) return false;

    const ingredients = Array.from(
      { length: 20 },
      (_, index) => recipe[`strIngredient${index + 1}`],
    );
    const recipeText = [
      recipe.strMeal,
      recipe.strCategory,
      recipe.strArea,
      recipe.strTags,
      ...ingredients,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return recipeText.includes(searchQuery);
  });

  matchingRecipes.sort((first, second) => {
    const order = first.strMeal.localeCompare(second.strMeal, undefined, {
      sensitivity: "base",
    });
    return sortFilter?.value === "za" ? -order : order;
  });

  visibleRecipeCount = 12;
  displayRecipes(matchingRecipes);

  if (matchingRecipes.length === 0) {
    const noResults = document.createElement("p");
    noResults.className = "search-no-results";
    noResults.textContent = "No recipes match those filters.";
    recipeContainer.append(noResults);
    showMoreButton.hidden = true;
  }
}

async function getRecipes() {
  try {
    const alphabet = "abcdefghijklmnopqrstuvwxyz".split("");
    const results = await Promise.allSettled(
      alphabet.map(async (letter) => {
        const response = await fetch(`${RECIPE_API_URL}/search.php?f=${letter}`);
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

    populateFilterOptions(categoryFilter, "strCategory");
    populateFilterOptions(cuisineFilter, "strArea");
    updateRecipeList();
  } catch (error) {
    console.error("Error fetching recipes:", error);
  }
}

getRecipes();
