const recipeContainer = document.getElementById("recipe-container");
const showMoreButton = document.getElementById("show-more-button");
const recipeErrorMessage = document.getElementById("recipe-error-message");
const categoryFilter = document.getElementById("category-filter");
const cuisineFilter = document.getElementById("cuisine-filter");
const sortFilter = document.getElementById("sort-filter");
const searchParams = new URLSearchParams(window.location.search);
const queryFromUrl = searchParams.get("q");
let searchQuery = "";

if (queryFromUrl) {
  searchQuery = queryFromUrl.trim().toLowerCase();
}
const searchInput = document.querySelector(".search input");
let allRecipes = [];
let matchingRecipes = [];
const updateRecipeCards = setupRecipeList(recipeContainer, showMoreButton);

if (searchInput) {
  searchInput.value = searchQuery;
}

if (categoryFilter) {
  categoryFilter.addEventListener("change", updateRecipeList);
}
if (cuisineFilter) {
  cuisineFilter.addEventListener("change", updateRecipeList);
}
if (sortFilter) {
  sortFilter.addEventListener("change", updateRecipeList);
}

function populateFilterOptions(select, fieldName) {
  if (!select) {
    return;
  }

  const values = [];

  allRecipes.forEach((recipe) => {
    const value = recipe[fieldName];
    if (value && !values.includes(value)) {
      values.push(value);
    }
  });
  values.sort((first, second) => first.localeCompare(second));

  values.forEach((value) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    select.append(option);
  });
}

function updateRecipeList() {
  let selectedCategory = "";
  let selectedCuisine = "";

  if (categoryFilter) {
    selectedCategory = categoryFilter.value;
  }
  if (cuisineFilter) {
    selectedCuisine = cuisineFilter.value;
  }

  matchingRecipes = allRecipes.filter((recipe) => {
    if (selectedCategory && recipe.strCategory !== selectedCategory) {
      return false;
    }
    if (selectedCuisine && recipe.strArea !== selectedCuisine) {
      return false;
    }

    let recipeText = recipe.strMeal || "";
    if (recipe.strCategory) {
      recipeText += ` ${recipe.strCategory}`;
    }
    if (recipe.strArea) {
      recipeText += ` ${recipe.strArea}`;
    }
    if (recipe.strTags) {
      recipeText += ` ${recipe.strTags}`;
    }

    for (let number = 1; number <= 20; number++) {
      const ingredient = recipe[`strIngredient${number}`];
      if (ingredient) {
        recipeText += ` ${ingredient}`;
      }
    }

    return recipeText.toLowerCase().includes(searchQuery);
  });

  matchingRecipes.sort((first, second) => {
    return first.strMeal.localeCompare(second.strMeal, undefined, {
      sensitivity: "base",
    });
  });

  if (sortFilter && sortFilter.value === "za") {
    matchingRecipes.reverse();
  }

  updateRecipeCards(matchingRecipes);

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
        const response = await fetch(
          `${RECIPE_API_URL}/search.php?f=${letter}`,
        );
        if (!response.ok) {
          throw new Error(`Could not load recipes starting with ${letter}`);
        }

        const data = await response.json();
        return data.meals || [];
      }),
    );

    allRecipes = [];
    let someRequestsFailed = false;
    results.forEach((result) => {
      if (result.status === "fulfilled") {
        result.value.forEach((recipe) => allRecipes.push(recipe));
      } else {
        someRequestsFailed = true;
      }
    });

    allRecipes.sort((first, second) => {
      return first.strMeal.localeCompare(second.strMeal, undefined, {
        sensitivity: "base",
      });
    });

    if (allRecipes.length === 0) {
      throw new Error("No recipes could be loaded.");
    }

    populateFilterOptions(categoryFilter, "strCategory");
    populateFilterOptions(cuisineFilter, "strArea");
    updateRecipeList();

    if (someRequestsFailed && recipeErrorMessage) {
      recipeErrorMessage.textContent =
        "Some recipes could not load. Check your connection and try again.";
    }
  } catch (error) {
    console.error("Error fetching recipes:", error);
    if (recipeErrorMessage) {
      recipeErrorMessage.textContent =
        "Could not load recipes. Check your connection and try again.";
    }
  }
}

getRecipes();
