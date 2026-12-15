function getSavedRecipeIds() {
  const savedRecipesText = localStorage.getItem("savedRecipes");
  if (!savedRecipesText) {
    return [];
  }

  return JSON.parse(savedRecipesText);
}

function setSaveButtonState(button, isSaved) {
  button.classList.toggle("is-saved", isSaved);
  button.setAttribute("aria-pressed", String(isSaved));

  if (isSaved) {
    button.setAttribute("aria-label", "Remove saved recipe");
  } else {
    button.setAttribute("aria-label", "Save recipe");
  }
}

function setupSaveButton(button, recipeId, stopCardClick = false) {
  const savedRecipes = getSavedRecipeIds();
  setSaveButtonState(button, savedRecipes.includes(recipeId));

  button.addEventListener("click", (event) => {
    if (stopCardClick) {
      event.stopPropagation();
    }

    const saved = getSavedRecipeIds();
    const index = saved.indexOf(recipeId);
    const isSaved = index === -1;

    if (isSaved) {
      saved.push(recipeId);
    } else {
      saved.splice(index, 1);
    }

    localStorage.setItem("savedRecipes", JSON.stringify(saved));
    setSaveButtonState(button, isSaved);
  });
}

function createRecipeCard(recipe, options = {}) {
  const card = document.createElement("article");
  card.className = "recipe-card";
  card.addEventListener("click", () => {
    window.location.href = `recipe.html?id=${encodeURIComponent(recipe.idMeal)}`;
  });

  const image = document.createElement("img");
  image.src = recipe.strMealThumb;
  image.alt = recipe.strMeal;

  const imageWrap = document.createElement("div");
  imageWrap.className = "recipe-image-wrap";

  const category = document.createElement("span");
  category.className = "recipe-category";
  if (options.categoryLabel) {
    category.textContent = options.categoryLabel;
  } else if (recipe.strCategory) {
    category.textContent = recipe.strCategory;
  } else {
    category.textContent = "Recipe";
  }

  const saveButton = document.createElement("button");
  saveButton.className = "save-recipe-button";
  saveButton.type = "button";

  const bookmarkIcon = document.createElement("span");
  bookmarkIcon.className = "material-symbols-outlined";
  bookmarkIcon.setAttribute("aria-hidden", "true");
  bookmarkIcon.textContent = "bookmark";
  saveButton.append(bookmarkIcon);
  setupSaveButton(saveButton, recipe.idMeal, true);

  imageWrap.append(image, category, saveButton);

  const info = document.createElement("div");
  info.className = "recipe-info";

  if (options.showArea !== false) {
    const area = document.createElement("p");
    area.className = "recipe-area";
    area.textContent = recipe.strArea || "World cuisine";
    info.append(area);
  }

  const title = document.createElement("h3");
  title.textContent = recipe.strMeal;

  const tags = document.createElement("div");
  tags.className = "recipe-tags";
  let tagNames = (recipe.strTags || "")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean)
    .slice(0, 3);

  if (tagNames.length === 0) {
    tagNames = ["Homemade"];
  }

  tagNames.forEach((tagName) => {
    const tag = document.createElement("span");
    tag.className = "recipe-tag";
    tag.textContent = tagName;
    tags.append(tag);
  });

  const viewRecipeLabel = document.createElement("span");
  viewRecipeLabel.className = "view-recipe-label";
  viewRecipeLabel.textContent = "View recipe  →";

  info.append(title, tags, viewRecipeLabel);
  card.append(imageWrap, info);
  return card;
}

function displayRecipeCards(container, recipes, options = {}) {
  container.replaceChildren();
  recipes.forEach((recipe) => {
    container.append(createRecipeCard(recipe, options));
  });
}

function setupRecipeList(container, button, cardOptions = {}) {
  let recipes = [];
  let visibleCount = 12;

  function render() {
    const recipesToShow = recipes.slice(0, visibleCount);
    displayRecipeCards(container, recipesToShow, cardOptions);
    button.hidden = visibleCount >= recipes.length;
  }

  button.hidden = true;
  button.addEventListener("click", () => {
    visibleCount += 12;
    render();
  });

  function updateRecipes(newRecipes) {
    recipes = newRecipes;
    visibleCount = 12;
    render();
  }

  return updateRecipes;
}

const favoritesContainer = document.getElementById("favorites-container");

if (favoritesContainer) {
  const favoritesMessage = document.getElementById("favorites-message");
  const savedRecipes = getSavedRecipeIds();

  if (savedRecipes.length === 0) {
    favoritesMessage.textContent = "You have no saved recipes yet.";
  }

  async function showFavorites() {
    let loadedCount = 0;

    try {
      for (const id of savedRecipes) {
        const response = await fetch(`${RECIPE_API_URL}/lookup.php?i=${id}`);
        if (!response.ok) {
          continue;
        }

        const data = await response.json();
        if (data.meals && data.meals.length > 0) {
          favoritesContainer.append(createRecipeCard(data.meals[0]));
          loadedCount++;
        }
      }

      if (savedRecipes.length > 0 && loadedCount === 0) {
        favoritesMessage.textContent =
          "Could not load your saved recipes. Check your connection and try again.";
      }
    } catch (error) {
      console.error("Could not load favorite recipes:", error);
      favoritesMessage.textContent =
        "Could not load your saved recipes. Check your connection and try again.";
    }
  }

  showFavorites();
}
