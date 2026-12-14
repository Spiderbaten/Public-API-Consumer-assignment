const categoryName = new URLSearchParams(window.location.search).get("name");
const categoryTitle = document.getElementById("category-title");
const categoryImage = document.getElementById("category-image");
const categoryDescription = document.getElementById("category-description");
const categoryRecipes = document.getElementById("category-recipes");
const showMoreButton = document.getElementById("show-more-button");
let categoryRecipeList = [];
let visibleRecipeCount = 12;

showMoreButton.addEventListener("click", () => {
  visibleRecipeCount += 12;
  displayCategoryRecipes(categoryRecipeList);
});

async function getCategoryInfo() {
  if (!categoryName) {
    return;
  }

  categoryTitle.textContent = `${categoryName} recipes`;
  document.title = `${categoryName} Recipes | The Kitchen Archive`;

  try {
    const response = await fetch(`${RECIPE_API_URL}/categories.php`);
    if (!response.ok) throw new Error("Could not load category details.");

    const data = await response.json();
    const category = data.categories?.find(
      (item) => item.strCategory.toLowerCase() === categoryName.toLowerCase(),
    );

    if (!category) throw new Error("Category details were not found.");

    categoryImage.src = category.strCategoryThumb;
    categoryImage.alt = category.strCategory;
    categoryDescription.textContent = category.strCategoryDescription;
  } catch (error) {
    console.error("Could not load category details:", error);
  }
}

function displayCategoryRecipes(recipes) {
  categoryRecipes.replaceChildren();
  recipes.slice(0, visibleRecipeCount).forEach((recipe) =>
    categoryRecipes.append(
      createRecipeCard(recipe, {
        categoryLabel: categoryName,
        showArea: false,
      }),
    ),
  );

  showMoreButton.hidden = visibleRecipeCount >= recipes.length;
}

async function getCategoryRecipes() {
  if (!categoryName) {
    categoryRecipes.textContent = "No recipe category was selected.";
    return;
  }

  try {
    const response = await fetch(
      `${RECIPE_API_URL}/filter.php?c=${encodeURIComponent(categoryName)}`,
    );
    if (!response.ok)
      throw new Error("Could not load recipes for this category.");

    const data = await response.json();
    categoryRecipeList = data.meals || [];

    if (categoryRecipeList.length === 0) {
      categoryRecipes.textContent = "No recipes found in this category.";
      return;
    }

    displayCategoryRecipes(categoryRecipeList);
  } catch (error) {
    console.error("Could not load category recipes:", error);
    categoryRecipes.textContent =
      "Could not load recipes. Please try again later.";
  }
}

getCategoryInfo();
getCategoryRecipes();
