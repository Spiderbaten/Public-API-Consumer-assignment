const API_URL = "https://www.themealdb.com/api/json/v1/1";

async function getRecipes() {
  const response = await fetch(`${API_URL}/search.php?s=pasta`);

  const data = await response.json();

  console.log(data.meals);
}

getRecipes();
