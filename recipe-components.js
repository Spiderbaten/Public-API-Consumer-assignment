const RECIPE_API_URL = "https://www.themealdb.com/api/json/v1/1";

function setSaveButtonState(button, isSaved) {
  button.classList.toggle("is-saved", isSaved);
  button.setAttribute("aria-pressed", String(isSaved));
  button.setAttribute(
    "aria-label",
    isSaved ? "Remove saved recipe" : "Save recipe",
  );
}

function setupSaveButton(button, recipeId, stopCardClick = false) {
  const savedRecipes = () =>
    JSON.parse(localStorage.getItem("savedRecipes") || "[]");

  setSaveButtonState(button, savedRecipes().includes(recipeId));

  button.addEventListener("click", (event) => {
    if (stopCardClick) event.stopPropagation();

    const saved = savedRecipes();
    const index = saved.indexOf(recipeId);
    const isSaved = index === -1;

    if (isSaved) saved.push(recipeId);
    else saved.splice(index, 1);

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
  category.textContent = options.categoryLabel || recipe.strCategory || "Recipe";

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
  const tagNames = (recipe.strTags || "")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean)
    .slice(0, 3);

  (tagNames.length ? tagNames : ["Homemade"]).forEach((tagName) => {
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
