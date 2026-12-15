const categoryContainer = document.getElementById("category-container");
const categoryName = new URLSearchParams(window.location.search).get("name");
const categoryTitle = document.getElementById("category-title");
const categoryImage = document.getElementById("category-image");
const categoryDescription = document.getElementById("category-description");
const categoryRecipes = document.getElementById("category-recipes");
const showMoreButton = document.getElementById("show-more-button");
let categoryRecipeList = [];
let updateCategoryCards = null;

if (categoryRecipes) {
  updateCategoryCards = setupRecipeList(categoryRecipes, showMoreButton, {
    categoryLabel: categoryName,
    showArea: false,
  });
}

function displayCategories(categories) {
  categoryContainer.replaceChildren();

  categories.forEach((category) => {
    const card = document.createElement("a");
    card.className = "category-card";
    card.href = `category.html?name=${encodeURIComponent(category.strCategory)}`;

    const image = document.createElement("img");
    image.src = category.strCategoryThumb;
    image.alt = category.strCategory;

    const title = document.createElement("h3");
    title.textContent = category.strCategory;

    const description = document.createElement("p");
    const fullDescription = category.strCategoryDescription || "";
    if (fullDescription.length > 150) {
      description.textContent = `${fullDescription.slice(0, 150).trimEnd()}…`;
    } else {
      description.textContent = fullDescription;
    }

    card.append(image, title, description);
    categoryContainer.append(card);
  });
}

async function getCategories() {
  try {
    const response = await fetch(`${RECIPE_API_URL}/categories.php`);
    if (!response.ok) {
      throw new Error("Could not load categories.");
    }

    const data = await response.json();
    if (!data.categories) {
      throw new Error("No categories were returned.");
    }

    displayCategories(data.categories);
  } catch (error) {
    console.error("Could not load categories:", error);
    categoryContainer.textContent =
      "Could not load categories. Please try again later.";
  }
}

if (categoryContainer) {
  getCategories();
}

if (categoryRecipes) {
  getCategoryInfo();
  getCategoryRecipes();
}

async function getCategoryInfo() {
  if (!categoryName) {
    return;
  }

  categoryTitle.textContent = categoryName;
  document.title = "The Kitchen Archive";

  try {
    const response = await fetch(`${RECIPE_API_URL}/categories.php`);
    if (!response.ok) {
      throw new Error("Could not load category details.");
    }

    const data = await response.json();
    let category = null;
    if (data.categories) {
      category = data.categories.find((item) => {
        return item.strCategory.toLowerCase() === categoryName.toLowerCase();
      });
    }

    if (!category) {
      throw new Error("Category details were not found.");
    }

    categoryImage.src = category.strCategoryThumb;
    categoryImage.alt = category.strCategory;
    categoryDescription.textContent = category.strCategoryDescription;
  } catch (error) {
    console.error("Could not load category details:", error);
    const categoryErrorMessage = document.getElementById(
      "category-error-message",
    );
    if (categoryErrorMessage) {
      categoryErrorMessage.textContent =
        "Could not load category details. Check your connection and try again.";
    }
  }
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
    if (!response.ok) {
      throw new Error("Could not load recipes for this category.");
    }

    const data = await response.json();
    if (data.meals) {
      categoryRecipeList = data.meals;
    } else {
      categoryRecipeList = [];
    }

    if (categoryRecipeList.length === 0) {
      categoryRecipes.textContent = "No recipes found in this category.";
      return;
    }

    updateCategoryCards(categoryRecipeList);
  } catch (error) {
    console.error("Could not load category recipes:", error);
    categoryRecipes.textContent =
      "Could not load recipes. Please try again later.";
  }
}
