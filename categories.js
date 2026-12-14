const API_URL = "https://www.themealdb.com/api/json/v1/1";
const categoryContainer = document.getElementById("category-container");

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
    description.textContent =
      fullDescription.length > 150
        ? `${fullDescription.slice(0, 150).trimEnd()}…`
        : fullDescription;

    card.append(image, title, description);
    categoryContainer.append(card);
  });
}

async function getCategories() {
  try {
    const response = await fetch(`${API_URL}/categories.php`);
    if (!response.ok) throw new Error("Could not load categories.");

    const data = await response.json();
    if (!data.categories) throw new Error("No categories were returned.");

    displayCategories(data.categories);
  } catch (error) {
    console.error("Could not load categories:", error);
    categoryContainer.textContent =
      "Could not load categories. Please try again later.";
  }
}

getCategories();
