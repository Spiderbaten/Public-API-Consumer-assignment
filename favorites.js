const favoritesContainer = document.getElementById("favorites-container");

if (favoritesContainer) {
  const savedRecipes = JSON.parse(localStorage.getItem("savedRecipes") || "[]");

  async function showFav() {
    for (const id of savedRecipes) {
      const response = await fetch(`${RECIPE_API_URL}/lookup.php?i=${id}`);
      const data = await response.json();

      if (data.meals) {
        favoritesContainer.append(createRecipeCard(data.meals[0]));
      }
    }
  }
  showFav();
}
