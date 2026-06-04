/* ============================================
   RECIPEBOOK - Complete JavaScript
   Enhanced with: persistent shopping list,
   recipe detail modal, toast notifications,
   view switching, and improved UX
   ============================================ */

// ── 1. DOM REFERENCES ─────────────────────────────────────
const hamburger = document.getElementById('hamburger');
const nav = document.getElementById('nav');
const recipeGrid = document.getElementById('recipeGrid');
const modalOverlay = document.getElementById('modalOverlay');
const openFormBtn = document.getElementById('openFormBtn');
const modalClose = document.getElementById('modalClose');
const saveRecipeBtn = document.getElementById('saveRecipeBtn');
const searchInput = document.getElementById('searchInput');
const searchClear = document.getElementById('searchClear');
const categoryFilter = document.getElementById('categoryFilter');
const shoppingPanel = document.getElementById('shoppingPanel');
const shoppingItems = document.getElementById('shoppingItems');
const shoppingEmpty = document.getElementById('shoppingEmpty');
const closeShoppingPanel = document.getElementById('closeShoppingPanel');
const clearAllShopping = document.getElementById('clearAllShopping');
const detailOverlay = document.getElementById('detailOverlay');
const detailClose = document.getElementById('detailClose');
const detailContent = document.getElementById('detailContent');
const toastContainer = document.getElementById('toastContainer');
const viewTitle = document.getElementById('viewTitle');
const viewCount = document.getElementById('viewCount');
const heroStats = document.getElementById('heroStats');
const totalRecipesEl = document.getElementById('totalRecipes');
const totalFavoritesEl = document.getElementById('totalFavorites');

// ── 2. DATA ───────────────────────────────────────────────
let recipes = [
  {
    id: 1,
    name: 'Jollof Rice',
    category: 'dinner',
    cuisine: 'Nigerian',
    emoji: '🍚',
    ingredients: ['2 cups rice', 'Tomato paste', 'Onions', 'Seasoning', 'Chicken stock'],
    instructions: 'Fry tomato base with onions and seasoning. Add chicken stock and bring to boil. Add washed rice, cover and cook on low heat until tender. Stir occasionally.',
    isFavorite: false
  },
  {
    id: 2,
    name: 'Avocado Toast',
    category: 'breakfast',
    cuisine: 'International',
    emoji: '🥑',
    ingredients: ['2 slices bread', '1 ripe avocado', 'Salt', 'Pepper', 'Lemon juice'],
    instructions: 'Toast bread until golden. Mash avocado with lemon juice, salt, and pepper. Spread generously on toast. Optional: add chili flakes or poached egg.',
    isFavorite: false
  },
  {
    id: 3,
    name: 'Chicken Pasta',
    category: 'dinner',
    cuisine: 'Italian',
    emoji: '🍝',
    ingredients: ['200g pasta', 'Chicken breast', 'Cream', 'Garlic', 'Parmesan cheese'],
    instructions: 'Cook pasta al dente. Fry diced chicken with minced garlic. Add cream and simmer. Toss pasta in sauce. Top with grated Parmesan.',
    isFavorite: true
  },
  {
    id: 4,
    name: 'Mango Smoothie',
    category: 'snack',
    cuisine: 'Tropical',
    emoji: '🥭',
    ingredients: ['2 mangoes', '1 cup milk', 'Honey', 'Ice cubes'],
    instructions: 'Peel and chop mangoes. Blend with milk, honey, and ice cubes until smooth. Serve immediately in a chilled glass.',
    isFavorite: false
  },
  {
    id: 5,
    name: 'Chocolate Cake',
    category: 'dessert',
    cuisine: 'American',
    emoji: '🎂',
    ingredients: ['Flour', 'Cocoa powder', 'Sugar', 'Eggs', 'Butter', 'Milk', 'Baking powder'],
    instructions: 'Mix dry ingredients. Cream butter and sugar, add eggs one by one. Alternate adding dry mix and milk. Bake at 180°C for 35 minutes. Cool before frosting.',
    isFavorite: false
  }
];

// Shopping list state (persisted separately)
let shoppingList = [];

// Current view: 'all', 'favorites', 'shopping'
let currentView = 'all';

// ── 3. LOCALSTORAGE ──────────────────────────────────────
function saveToStorage() {
  localStorage.setItem('recipebookData', JSON.stringify(recipes));
}

function loadFromStorage() {
  const stored = localStorage.getItem('recipebookData');
  if (stored !== null) {
    recipes = JSON.parse(stored);
  }
  const storedShopping = localStorage.getItem('recipebookShopping');
  if (storedShopping !== null) {
    shoppingList = JSON.parse(storedShopping);
  }
}

function saveShoppingList() {
  localStorage.setItem('recipebookShopping', JSON.stringify(shoppingList));
}

// ── 4. TOAST NOTIFICATIONS ────────────────────────────────
function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;

  const icons = {
    success: '✅',
    error: '❌',
    warning: '⚠️'
  };

  toast.innerHTML = `<span>${icons[type] || '✅'}</span> ${message}`;
  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('removing');
    toast.addEventListener('animationend', () => toast.remove());
  }, 3000);
}

// ── 5. UPDATE STATS ───────────────────────────────────────
function updateStats() {
  totalRecipesEl.textContent = recipes.length;
  totalFavoritesEl.textContent = recipes.filter(r => r.isFavorite).length;
}

// ── 6. RENDER ────────────────────────────────────────────
function renderRecipes(list) {
  updateStats();

  if (list.length === 0) {
    const messages = {
      all: { icon: '🍽', title: 'No recipes found', hint: 'Try adjusting your search or add a new recipe!' },
      favorites: { icon: '🤍', title: 'No favorites yet', hint: 'Click the heart icon on any recipe to add it here.' },
      shopping: { icon: '🛒', title: 'No recipes in shopping list', hint: 'Click "Shop" on any recipe to add ingredients.' }
    };
    const msg = messages[currentView] || messages.all;

    recipeGrid.innerHTML = `
      <div class="empty-state">
        <div class="icon">${msg.icon}</div>
        <p>${msg.title}</p>
        <p class="empty-hint">${msg.hint}</p>
      </div>
    `;
    viewCount.textContent = '0 recipes';
    return;
  }

  viewCount.textContent = `${list.length} recipe${list.length !== 1 ? 's' : ''}`;

  let html = '';
  list.forEach(function(recipe) {
    const preview = recipe.ingredients.slice(0, 3)
      .map(ing => `<span>• ${ing}</span>`)
      .join('');

    const heart = recipe.isFavorite ? '❤' : '🤍';
    const favClass = recipe.isFavorite
      ? 'btn-icon btn-favorite active'
      : 'btn-icon btn-favorite';

    html += `
      <div class="card" data-id="${recipe.id}">
        <div class="card-header">${recipe.emoji || '🍽'}</div>
        <div class="card-body">
          <h3 class="card-title">${recipe.name}</h3>
          <span class="card-badge">${recipe.category}</span>
          <p class="card-cuisine">Cuisine: ${recipe.cuisine}</p>
          <div class="card-ingredients-preview">${preview}${recipe.ingredients.length > 3 ? '<span>• ...</span>' : ''}</div>
        </div>
        <div class="card-actions">
          <button class="btn-icon btn-delete" data-id="${recipe.id}">🗑 Delete</button>
          <button class="btn-icon btn-shopping" data-id="${recipe.id}">🛒 Shop</button>
          <button class="${favClass}" data-id="${recipe.id}">${heart} Fav</button>
        </div>
      </div>
    `;
  });

  recipeGrid.innerHTML = html;
  attachCardEvents();
}

// ── 7. CARD EVENTS ────────────────────────────────────────
function attachCardEvents() {
  // Delete buttons
  document.querySelectorAll('.btn-delete').forEach(function(btn) {
    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      const id = Number(this.dataset.id);
      if (!confirm('Are you sure you want to delete this recipe?')) return;

      recipes = recipes.filter(function(recipe) {
        return recipe.id !== id;
      });
      // Also remove from shopping list if present
      shoppingList = shoppingList.filter(function(item) {
        return item.recipeId !== id;
      });

      saveToStorage();
      saveShoppingList();
      applyFilters();
      renderShoppingList();
      showToast('Recipe deleted successfully', 'success');
    });
  });

  // Favorite buttons
  document.querySelectorAll('.btn-favorite').forEach(function(btn) {
    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      toggleFavorite(Number(this.dataset.id));
    });
  });

  // Shopping buttons
  document.querySelectorAll('.btn-shopping').forEach(function(btn) {
    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      addToShoppingList(Number(this.dataset.id));
    });
  });

  // Card click → open detail
  document.querySelectorAll('.card').forEach(function(card) {
    card.addEventListener('click', function(e) {
      // Don't open if clicking a button
      if (e.target.closest('.btn-icon')) return;
      openRecipeDetail(Number(this.dataset.id));
    });
  });
}

// ── 8. FAVORITE TOGGLE ──────────────────────────────────
function toggleFavorite(id) {
  const recipe = recipes.find(function(r) {
    return r.id === id;
  });
  if (!recipe) return;

  recipe.isFavorite = !recipe.isFavorite;
  saveToStorage();

  if (currentView === 'favorites') {
    applyFilters();
  } else {
    renderRecipes(recipes);
  }

  showToast(recipe.isFavorite ? 'Added to favorites!' : 'Removed from favorites', 'success');
}

// ── 9. SHOPPING LIST ────────────────────────────────────
function addToShoppingList(recipeId) {
  const recipe = recipes.find(function(r) {
    return r.id === recipeId;
  });
  if (!recipe) return;

  // Check if already in shopping list
  const alreadyAdded = shoppingList.some(function(item) {
    return item.recipeId === recipeId;
  });

  if (alreadyAdded) {
    showToast('This recipe is already in your shopping list!', 'warning');
    return;
  }

  shoppingList.push({
    recipeId: recipe.id,
    recipeName: recipe.name,
    recipeEmoji: recipe.emoji,
    ingredients: recipe.ingredients.map(function(ing) {
      return { text: ing, checked: false };
    })
  });

  saveShoppingList();
  renderShoppingList();
  showToast(`"${recipe.name}" added to shopping list!`, 'success');
}

function removeFromShoppingList(recipeId) {
  shoppingList = shoppingList.filter(function(item) {
    return item.recipeId !== recipeId;
  });
  saveShoppingList();
  renderShoppingList();
}

function toggleShoppingItem(recipeId, ingredientIndex) {
  const group = shoppingList.find(function(item) {
    return item.recipeId === recipeId;
  });
  if (!group) return;

  group.ingredients[ingredientIndex].checked = !group.ingredients[ingredientIndex].checked;
  saveShoppingList();
}

function renderShoppingList() {
  if (shoppingList.length === 0) {
    shoppingItems.innerHTML = '';
    shoppingEmpty.style.display = 'block';
    document.getElementById('shoppingTotal').textContent = '';
    return;
  }

  shoppingEmpty.style.display = 'none';

  let html = '';
  let totalItems = 0;

  shoppingList.forEach(function(group) {
    totalItems += group.ingredients.length;

    html += `
      <div class="shopping-recipe-group">
        <div class="shopping-recipe-header">
          <span class="shopping-recipe-title">${group.recipeEmoji || '🍽'} ${group.recipeName}</span>
          <button class="btn-remove-recipe" data-recipe-id="${group.recipeId}">Remove</button>
        </div>
    `;

    group.ingredients.forEach(function(ing, index) {
      html += `
        <div class="shopping-item">
          <input type="checkbox" class="shopping-item-checkbox" 
            ${ing.checked ? 'checked' : ''} 
            data-recipe-id="${group.recipeId}" 
            data-index="${index}">
          <span class="shopping-item-text">${ing.text}</span>
        </div>
      `;
    });

    html += '</div>';
  });

  shoppingItems.innerHTML = html;

  // Update total
  const checkedCount = shoppingList.reduce(function(sum, group) {
    return sum + group.ingredients.filter(function(ing) { return ing.checked; }).length;
  }, 0);

  document.getElementById('shoppingTotal').textContent = 
    `${checkedCount} of ${totalItems} items checked`;

  // Attach events
  document.querySelectorAll('.btn-remove-recipe').forEach(function(btn) {
    btn.addEventListener('click', function() {
      removeFromShoppingList(Number(this.dataset.recipeId));
    });
  });

  document.querySelectorAll('.shopping-item-checkbox').forEach(function(cb) {
    cb.addEventListener('change', function() {
      toggleShoppingItem(Number(this.dataset.recipeId), Number(this.dataset.index));
      renderShoppingList();
    });
  });
}

// ── 10. RECIPE DETAIL MODAL ─────────────────────────────
function openRecipeDetail(id) {
  const recipe = recipes.find(function(r) {
    return r.id === id;
  });
  if (!recipe) return;

  const ingredientsList = recipe.ingredients.map(function(ing) {
    return `<li>${ing}</li>`;
  }).join('');

  const heart = recipe.isFavorite ? '❤' : '🤍';
  const favText = recipe.isFavorite ? 'Unfavorite' : 'Favorite';

  detailContent.innerHTML = `
    <div class="detail-hero">
      <div class="detail-emoji">${recipe.emoji || '🍽'}</div>
      <h2 class="detail-name">${recipe.name}</h2>
      <div class="detail-meta">
        <span class="detail-badge">${recipe.category}</span>
        <span class="detail-badge">${recipe.cuisine}</span>
        <span class="detail-badge">${recipe.ingredients.length} ingredients</span>
      </div>
    </div>
    <div class="detail-body">
      <div class="detail-section">
        <h3>📝 Ingredients</h3>
        <ul class="detail-ingredients-list">
          ${ingredientsList}
        </ul>
      </div>
      <div class="detail-section">
        <h3>👨‍🍳 Instructions</h3>
        <div class="detail-instructions">
          ${recipe.instructions || 'No instructions provided.'}
        </div>
      </div>
      <div class="detail-actions">
        <button class="btn-icon btn-delete" id="detailDelete">🗑 Delete</button>
        <button class="btn-icon btn-shopping" id="detailShop">🛒 Add to Shopping</button>
        <button class="btn-icon btn-favorite ${recipe.isFavorite ? 'active' : ''}" id="detailFav">${heart} ${favText}</button>
      </div>
    </div>
  `;

  detailOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';

  // Detail modal events
  document.getElementById('detailDelete').addEventListener('click', function() {
    if (!confirm('Are you sure you want to delete this recipe?')) return;
    recipes = recipes.filter(function(r) { return r.id !== id; });
    shoppingList = shoppingList.filter(function(item) { return item.recipeId !== id; });
    saveToStorage();
    saveShoppingList();
    closeDetail();
    applyFilters();
    renderShoppingList();
    showToast('Recipe deleted', 'success');
  });

  document.getElementById('detailShop').addEventListener('click', function() {
    addToShoppingList(id);
  });

  document.getElementById('detailFav').addEventListener('click', function() {
    toggleFavorite(id);
    openRecipeDetail(id); // Refresh detail view
  });
}

function closeDetail() {
  detailOverlay.classList.remove('open');
  document.body.style.overflow = '';
}

// ── 11. HAMBURGER ────────────────────────────────────────
hamburger.addEventListener('click', function() {
  nav.classList.toggle('open');
  hamburger.classList.toggle('open');
});

// Close mobile nav when clicking a link
document.querySelectorAll('.nav-link').forEach(function(link) {
  link.addEventListener('click', function(e) {
    e.preventDefault();
    const view = this.dataset.view;

    // Update active nav
    document.querySelectorAll('.nav-link').forEach(function(l) {
      l.classList.remove('active');
    });
    this.classList.add('active');

    // Close mobile menu
    nav.classList.remove('open');
    hamburger.classList.remove('open');

    // Switch view
    switchView(view);
  });
});

function switchView(view) {
  currentView = view;

  if (view === 'shopping') {
    shoppingPanel.classList.add('open');
    viewTitle.textContent = 'All Recipes';
    renderRecipes(recipes);
    return;
  }

  shoppingPanel.classList.remove('open');

  if (view === 'all') {
    viewTitle.textContent = 'All Recipes';
    searchInput.disabled = false;
    categoryFilter.disabled = false;
    applyFilters();
  } else if (view === 'favorites') {
    viewTitle.textContent = 'My Favorites';
    searchInput.disabled = false;
    categoryFilter.disabled = false;
    applyFilters();
  }
}

// ── 12. MODAL ────────────────────────────────────────────
openFormBtn.addEventListener('click', function() {
  modalOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
  document.getElementById('recipeName').focus();
});

function closeModal() {
  modalOverlay.classList.remove('open');
  document.body.style.overflow = '';
  clearForm();
}

modalClose.addEventListener('click', closeModal);

modalOverlay.addEventListener('click', function(event) {
  if (event.target === modalOverlay) {
    closeModal();
  }
});

// Close on Escape key
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') {
    if (detailOverlay.classList.contains('open')) {
      closeDetail();
    } else if (modalOverlay.classList.contains('open')) {
      closeModal();
    } else if (shoppingPanel.classList.contains('open')) {
      shoppingPanel.classList.remove('open');
    }
  }
});

saveRecipeBtn.addEventListener('click', function() {
  const name = document.getElementById('recipeName').value.trim();
  const category = document.getElementById('recipeCategory').value;
  const cuisine = document.getElementById('recipeCuisine').value.trim();
  const emoji = document.getElementById('recipeEmoji').value.trim() || '🍽';
  const instructions = document.getElementById('recipeInstructions').value.trim();

  const ingredients = document.getElementById('recipeIngredients').value
    .split('\n')
    .map(function(line) { return line.trim(); })
    .filter(Boolean);

  if (!name || ingredients.length === 0) {
    showToast('Please enter a recipe name and at least one ingredient.', 'error');
    return;
  }

  const newRecipe = {
    id: Date.now(),
    name: name,
    category: category,
    cuisine: cuisine || 'Not specified',
    emoji: emoji,
    ingredients: ingredients,
    instructions: instructions,
    isFavorite: false
  };

  recipes.push(newRecipe);
  saveToStorage();
  closeModal();
  applyFilters();
  showToast(`"${name}" added successfully!`, 'success');
});

function clearForm() {
  document.getElementById('recipeName').value = '';
  document.getElementById('recipeCuisine').value = '';
  document.getElementById('recipeIngredients').value = '';
  document.getElementById('recipeInstructions').value = '';
  document.getElementById('recipeEmoji').value = '';
  document.getElementById('recipeCategory').value = 'breakfast';
}

// ── 13. SEARCH & FILTER ──────────────────────────────────
function applyFilters() {
  let filtered = recipes;

  // Filter by view (favorites)
  if (currentView === 'favorites') {
    filtered = filtered.filter(function(r) { return r.isFavorite; });
  }

  // Filter by search term
  const searchTerm = searchInput.value.toLowerCase().trim();
  if (searchTerm) {
    filtered = filtered.filter(function(recipe) {
      const nameMatch = recipe.name.toLowerCase().includes(searchTerm);
      const cuisineMatch = recipe.cuisine.toLowerCase().includes(searchTerm);
      const ingredientMatch = recipe.ingredients.some(function(ing) {
        return ing.toLowerCase().includes(searchTerm);
      });
      return nameMatch || cuisineMatch || ingredientMatch;
    });
  }

  // Filter by category
  const selectedCategory = categoryFilter.value;
  if (selectedCategory !== 'all') {
    filtered = filtered.filter(function(recipe) {
      return recipe.category === selectedCategory;
    });
  }

  renderRecipes(filtered);
}

searchInput.addEventListener('input', function() {
  const wrapper = this.closest('.search-wrapper');
  if (this.value) {
    wrapper.classList.add('has-value');
  } else {
    wrapper.classList.remove('has-value');
  }
  applyFilters();
});

searchClear.addEventListener('click', function() {
  searchInput.value = '';
  searchInput.closest('.search-wrapper').classList.remove('has-value');
  searchInput.focus();
  applyFilters();
});

categoryFilter.addEventListener('change', applyFilters);

// ── 14. SHOPPING PANEL EVENTS ───────────────────────────
closeShoppingPanel.addEventListener('click', function() {
  shoppingPanel.classList.remove('open');
});

clearAllShopping.addEventListener('click', function() {
  if (shoppingList.length === 0) return;
  if (!confirm('Clear all items from your shopping list?')) return;
  shoppingList = [];
  saveShoppingList();
  renderShoppingList();
  showToast('Shopping list cleared', 'success');
});

// ── 15. DETAIL OVERLAY EVENTS ───────────────────────────
detailClose.addEventListener('click', closeDetail);

detailOverlay.addEventListener('click', function(e) {
  if (e.target === detailOverlay) {
    closeDetail();
  }
});

// ── 16. INIT ────────────────────────────────────────────
function init() {
  loadFromStorage();
  updateStats();
  applyFilters();
  renderShoppingList();

  // Animate stats on load
  setTimeout(function() {
    heroStats.style.opacity = '1';
  }, 100);
}

init();