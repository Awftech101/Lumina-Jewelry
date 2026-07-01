const menus = [
  { buttonId: 'menuButton', menuId: 'mobileMenu' },
  { buttonId: 'menuButtonCollections', menuId: 'mobileMenuCollections' },
  { buttonId: 'menuButtonAbout', menuId: 'mobileMenuAbout' },
  { buttonId: 'menuButtonContact', menuId: 'mobileMenuContact' },
  { buttonId: 'menuButtonAdmin', menuId: 'mobileMenuAdmin' },
  { buttonId: 'menuButtonUser', menuId: 'mobileMenuUser' },
];

menus.forEach(({ buttonId, menuId }) => {
  const button = document.getElementById(buttonId);
  const menu = document.getElementById(menuId);

  if (!button || !menu) return;

  const srText = button.querySelector('.sr-only');

  menu.classList.add('nav-drawer', 'drawer-closed');
  button.setAttribute('aria-expanded', 'false');

  if (srText) {
    srText.textContent = 'Open navigation';
  }

  button.addEventListener('click', () => {
    const isOpen = !menu.classList.contains('drawer-open');
    menu.classList.toggle('drawer-open', isOpen);
    menu.classList.toggle('drawer-closed', !isOpen);
    button.setAttribute('aria-expanded', String(isOpen));
    button.classList.toggle('menu-toggle-open', isOpen);

    if (srText) {
      srText.textContent = isOpen ? 'Close navigation' : 'Open navigation';
    }
  });
});

const contactForm = document.getElementById('contactForm');
const formFeedback = document.getElementById('formFeedback');

if (contactForm && formFeedback) {
  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const formData = new FormData(contactForm);
    const payload = {
      name: formData.get('name'),
      email: formData.get('email'),
      message: formData.get('message'),
    };

    formFeedback.textContent = 'Sending...';
    formFeedback.classList.remove('hidden', 'bg-red-500/15', 'text-red-200');
    formFeedback.classList.add('bg-white/10', 'text-cyan-200');

    try {
      const response = await fetch(contactForm.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Unable to send your message.');
      }

      formFeedback.textContent = result.message || 'Message sent successfully.';
      contactForm.reset();
    } catch (error) {
      formFeedback.textContent = error.message;
      formFeedback.classList.remove('bg-white/10', 'text-cyan-200');
      formFeedback.classList.add('bg-red-500/15', 'text-red-200');
    }
  });
}
const cartToggle = document.getElementById('cartToggle');
const cartCount = document.getElementById('cartCount');
const cartSection = document.getElementById('cartSection');
const cartSummaryCount = document.getElementById('cartSummaryCount');
const cartItemsContainer = document.getElementById('cartItems');
const cartSubtotal = document.getElementById('cartSubtotal');
const cartShipping = document.getElementById('cartShipping');
const cartTotal = document.getElementById('cartTotal');
const wishlistCountBadge = document.getElementById('wishlistCountBadge');
const wishlistBadgeButton = document.getElementById('wishlistBadgeButton');
const filterButtons = Array.from(document.querySelectorAll('.filter-button'));
const productGrid = document.getElementById('productGrid');
const productCount = document.getElementById('productCount');
const checkoutForm = document.getElementById('checkoutForm');
const checkoutFeedback = document.getElementById('checkoutFeedback');

const products = {
  'halo-circuit': { id: 'halo-circuit', name: 'Halo Circuit', category: 'Rings', price: 420, image: 'images/halo-circuit.svg', description: 'A sculpted ring with inset diamonds and a polished tech-inspired band.' },
  'nebula-lattice': { id: 'nebula-lattice', name: 'Nebula Lattice', category: 'Necklaces', price: 560, image: 'images/nebula-lattice.svg', description: 'A floating pendant with layered struts and luminous gemstone accents.' },
  'aurora-threads': { id: 'aurora-threads', name: 'Aurora Threads', category: 'Earrings', price: 380, image: 'images/aurora-threads.svg', description: 'Fine filament earrings with prismatic glints and fluid movement.' },
};

let cart = [];
const shippingCost = 25;

function saveCart() {
  localStorage.setItem('luminaCart', JSON.stringify(cart));
}

function loadCart() {
  const saved = localStorage.getItem('luminaCart');
  cart = saved ? JSON.parse(saved) : [];
}

function formatCurrency(amount) {
  return `$${amount.toFixed(2)}`;
}

function refreshProductCount() {
  if (!productCount || !productGrid) return;
  const visibleItems = Array.from(productGrid.querySelectorAll('article')).filter((card) => !card.classList.contains('hidden')).length;
  productCount.textContent = `Showing ${visibleItems} item${visibleItems !== 1 ? 's' : ''}`;
}

function filterProducts(category) {
  if (!productGrid) return;
  const cards = Array.from(productGrid.querySelectorAll('article'));
  cards.forEach((card) => {
    const cardCategory = card.getAttribute('data-category');
    if (category === 'all' || cardCategory === category) {
      card.classList.remove('hidden');
    } else {
      card.classList.add('hidden');
    }
  });
  refreshProductCount();
}

function setActiveFilter(button) {
  filterButtons.forEach((btn) => {
    btn.classList.toggle('bg-cyan-400', btn === button);
    btn.classList.toggle('border-cyan-300', btn === button);
    btn.classList.toggle('bg-white/5', btn !== button);
    btn.classList.toggle('text-slate-950', btn === button);
    btn.classList.toggle('text-white/70', btn !== button);
  });
}

function updateCartDisplay() {
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.quantity * products[item.productId].price, 0);
  const total = subtotal > 0 ? subtotal + shippingCost : 0;

  if (cartCount) cartCount.textContent = itemCount;
  if (cartSummaryCount) cartSummaryCount.textContent = `${itemCount} item${itemCount !== 1 ? 's' : ''}`;
  if (cartSubtotal) cartSubtotal.textContent = formatCurrency(subtotal);
  if (cartShipping) cartShipping.textContent = subtotal > 0 ? formatCurrency(shippingCost) : '$0.00';
  if (cartTotal) cartTotal.textContent = formatCurrency(total);

  if (cartItemsContainer) {
    cartItemsContainer.innerHTML = '';
    if (cart.length === 0) {
      cartItemsContainer.innerHTML = '<p class="text-white/60">Your cart is empty. Add a product to begin.</p>';
    } else {
      cart.forEach((item) => {
        const product = products[item.productId];
        const itemElement = document.createElement('div');
        itemElement.className = 'rounded-[1.5rem] border border-white/10 bg-[#0b1421] p-4';
        itemElement.innerHTML = `
          <div class="flex items-center gap-4">
            <img src="${product.image}" alt="${product.name}" class="h-16 w-16 rounded-2xl object-cover" />
            <div class="min-w-0 flex-1">
              <p class="text-sm uppercase tracking-[0.25em] text-white/50">${product.name}</p>
              <p class="mt-2 text-lg font-semibold text-white">${formatCurrency(product.price)}</p>
              <div class="mt-3 flex items-center gap-2 text-white/60">
                <button type="button" data-action="decrease" data-product-id="${item.productId}" class="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.25em] transition hover:bg-white/10">-</button>
                <span>Qty ${item.quantity}</span>
                <button type="button" data-action="increase" data-product-id="${item.productId}" class="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.25em] transition hover:bg-white/10">+</button>
              </div>
            </div>
            <button type="button" data-product-id="${item.productId}" class="remove-cart-item inline-flex items-center rounded-full bg-white/5 px-3 py-2 text-xs uppercase tracking-[0.25em] text-white/70 transition hover:bg-white/10">Remove</button>
          </div>
        `;
        cartItemsContainer.appendChild(itemElement);
      });
    }
  }
}

const wishlistContainer = document.createElement('div');
wishlistContainer.id = 'wishlistContainer';
wishlistContainer.className = 'rounded-[2rem] border border-white/10 bg-white/5 p-10 shadow-lg shadow-black/20 backdrop-blur-xl';
wishlistContainer.innerHTML = `
  <div class="flex items-center justify-between gap-4">
    <div>
      <p class="text-sm uppercase tracking-[0.3em] text-cyan-300">Saved for later</p>
      <h3 class="mt-4 text-3xl font-semibold text-white">Wishlist</h3>
    </div>
    <p id="wishlistCount" class="text-sm uppercase tracking-[0.25em] text-white/50">0 items</p>
  </div>
  <div id="wishlistItems" class="mt-8 space-y-4"></div>
`;

const cartSectionParent = cartSection && cartSection.parentNode;
if (cartSectionParent) {
  cartSectionParent.insertBefore(wishlistContainer, cartSection);
}

const wishlistItemsContainer = document.getElementById('wishlistItems');
const wishlistCount = document.getElementById('wishlistCount');

function updateWishlistDisplay() {
  if (!wishlistItemsContainer || !wishlistCount) return;
  wishlistItemsContainer.innerHTML = '';

  if (wishlistCountBadge) {
    wishlistCountBadge.textContent = `${savedProducts.length} item${savedProducts.length !== 1 ? 's' : ''}`;
  }

  if (savedProducts.length === 0) {
    wishlistItemsContainer.innerHTML = '<p class="text-white/60">No saved items yet. Use Save later on a product card.</p>';
  } else {
    savedProducts.forEach((productId) => {
      const product = products[productId];
      if (!product) return;

      const itemElement = document.createElement('div');
      itemElement.className = 'rounded-[1.5rem] border border-white/10 bg-[#0b1421] p-4';
      itemElement.innerHTML = `
        <div class="flex items-center gap-4">
          <img src="${product.image}" alt="${product.name}" class="h-16 w-16 rounded-2xl object-cover" />
          <div class="min-w-0 flex-1">
            <p class="text-sm uppercase tracking-[0.25em] text-white/50">${product.name}</p>
            <p class="mt-2 text-lg font-semibold text-white">${formatCurrency(product.price)}</p>
          </div>
          <button type="button" data-product-id="${product.id}" class="move-to-cart inline-flex items-center rounded-full bg-cyan-400 px-3 py-2 text-xs uppercase tracking-[0.25em] text-slate-950 transition hover:bg-cyan-300">Move to cart</button>
          <button type="button" data-product-id="${product.id}" class="remove-wishlist-item inline-flex items-center rounded-full bg-white/5 px-3 py-2 text-xs uppercase tracking-[0.25em] text-white/70 transition hover:bg-white/10">Remove</button>
        </div>
      `;
      wishlistItemsContainer.appendChild(itemElement);
    });
  }

  wishlistCount.textContent = `${savedProducts.length} item${savedProducts.length !== 1 ? 's' : ''}`;
}

function removeFromWishlist(productId) {
  savedProducts = savedProducts.filter((id) => id !== productId);
  saveWishlist();
  updateWishlistDisplay();
}

function moveToCart(productId) {
  removeFromWishlist(productId);
  addToCart(productId);
}

let savedProducts = [];

function addToCart(productId) {
  const existing = cart.find((item) => item.productId === productId);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ productId, quantity: 1 });
  }
  saveCart();
  updateCartDisplay();
}

function saveForLater(productId) {
  if (!savedProducts.includes(productId)) {
    savedProducts.push(productId);
    saveWishlist();
    updateWishlistDisplay();
  }
}

function removeFromCart(productId) {
  cart = cart.filter((item) => item.productId !== productId);
  saveCart();
  updateCartDisplay();
}

function saveWishlist() {
  localStorage.setItem('luminaWishlist', JSON.stringify(savedProducts));
}

function loadWishlist() {
  const saved = localStorage.getItem('luminaWishlist');
  savedProducts = saved ? JSON.parse(saved) : [];
}

const addToCartButtons = Array.from(document.querySelectorAll('.add-to-cart-button'));
const saveForLaterButtons = Array.from(document.querySelectorAll('.save-for-later-button'));
const quickViewButtons = Array.from(document.querySelectorAll('.quick-view-button'));
const quickViewModal = document.getElementById('quickViewModal');
const quickViewClose = document.getElementById('quickViewClose');
const quickViewCloseButton = document.getElementById('quickViewCloseButton');
const quickViewImage = document.getElementById('quickViewImage');
const quickViewName = document.getElementById('quickViewName');
const quickViewCategory = document.getElementById('quickViewCategory');
const quickViewDescription = document.getElementById('quickViewDescription');
const quickViewPrice = document.getElementById('quickViewPrice');
const quickViewAddToCart = document.getElementById('quickViewAddToCart');
const quickViewSaveButton = document.getElementById('quickViewSaveButton');
let quickViewProductId = null;

addToCartButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const productId = button.getAttribute('data-product-id');
    if (productId) {
      addToCart(productId);
      if (cartToggle) cartToggle.classList.remove('hidden');
      if (cartSection) cartSection.classList.remove('hidden');
    }
  });
});

quickViewButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const productId = button.getAttribute('data-product-id');
    if (!productId || !quickViewModal) return;
    const product = products[productId];
    if (!product) return;

    quickViewProductId = productId;
    quickViewImage.src = product.image;
    quickViewImage.alt = product.name;
    quickViewName.textContent = product.name;
    quickViewCategory.textContent = product.category || 'Jewelry';
    quickViewDescription.textContent = product.description;
    quickViewPrice.textContent = formatCurrency(product.price);
    quickViewModal.classList.remove('hidden');
  });
});

function closeQuickView() {
  if (quickViewModal) quickViewModal.classList.add('hidden');
}

if (quickViewClose) quickViewClose.addEventListener('click', closeQuickView);
if (quickViewCloseButton) quickViewCloseButton.addEventListener('click', closeQuickView);
if (quickViewModal) {
  quickViewModal.addEventListener('click', (event) => {
    if (event.target === quickViewModal) closeQuickView();
  });
}

if (quickViewAddToCart) {
  quickViewAddToCart.addEventListener('click', () => {
    if (!quickViewProductId) return;
    addToCart(quickViewProductId);
    if (cartToggle) cartToggle.classList.remove('hidden');
    if (cartSection) cartSection.classList.remove('hidden');
    closeQuickView();
  });
}

if (quickViewSaveButton) {
  quickViewSaveButton.addEventListener('click', () => {
    if (!quickViewProductId) return;
    saveForLater(quickViewProductId);
    closeQuickView();
  });
}

saveForLaterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const productId = button.getAttribute('data-product-id');
    if (productId) saveForLater(productId);
  });
});

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const category = button.getAttribute('data-filter');
    if (category) {
      setActiveFilter(button);
      filterProducts(category);
    }
  });
});

if (cartToggle) {
  cartToggle.addEventListener('click', () => {
    if (cartSection) {
      cartSection.classList.toggle('hidden');
    }
  });
}

const wishlistActions = (event) => {
  const moveButton = event.target.closest('.move-to-cart');
  const removeButton = event.target.closest('.remove-wishlist-item');

  if (moveButton) {
    const productId = moveButton.getAttribute('data-product-id');
    if (productId) moveToCart(productId);
    return;
  }

  if (removeButton) {
    const productId = removeButton.getAttribute('data-product-id');
    if (productId) removeFromWishlist(productId);
  }
};

if (cartItemsContainer) {
  cartItemsContainer.addEventListener('click', (event) => {
    const removeButton = event.target.closest('.remove-cart-item');
    const actionButton = event.target.closest('[data-action]');
    if (removeButton) {
      const productId = removeButton.getAttribute('data-product-id');
      if (productId) {
        removeFromCart(productId);
      }
      return;
    }

    if (actionButton) {
      const productId = actionButton.getAttribute('data-product-id');
      const action = actionButton.getAttribute('data-action');
      const cartItem = cart.find((item) => item.productId === productId);
      if (!cartItem) return;

      if (action === 'increase') {
        cartItem.quantity += 1;
      } else if (action === 'decrease') {
        cartItem.quantity -= 1;
      }

      if (cartItem.quantity <= 0) {
        cart = cart.filter((item) => item.productId !== productId);
      }

      saveCart();
      updateCartDisplay();
    }
  });
}

const wishlistContainerElement = document.getElementById('wishlistContainer');
if (wishlistContainerElement) {
  wishlistContainerElement.addEventListener('click', wishlistActions);
}

if (wishlistBadgeButton && wishlistContainerElement) {
  wishlistBadgeButton.addEventListener('click', () => {
    wishlistContainerElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

loadCart();
loadWishlist();
updateCartDisplay();
updateWishlistDisplay();

if (filterButtons.length > 0) {
  filterProducts('all');
  setActiveFilter(filterButtons[0]);
}

if (checkoutForm && checkoutFeedback) {
  checkoutForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (cart.length === 0) {
      checkoutFeedback.textContent = 'Your cart is empty. Add something first.';
      checkoutFeedback.className = 'rounded-3xl border border-transparent bg-red-500/15 px-5 py-4 text-sm text-red-200';
      checkoutFeedback.classList.remove('hidden');
      return;
    }

    const formData = new FormData(checkoutForm);
    const payload = {
      name: formData.get('name'),
      email: formData.get('email'),
      cardNumber: formData.get('cardNumber'),
      cardExpiry: formData.get('cardExpiry'),
      cardCvc: formData.get('cardCvc'),
      cart,
    };

    checkoutFeedback.textContent = 'Processing payment...';
    checkoutFeedback.className = 'rounded-3xl border border-transparent bg-white/10 px-5 py-4 text-sm text-cyan-200';
    checkoutFeedback.classList.remove('hidden');

    try {
      const response = await fetch(checkoutForm.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || 'Unable to complete checkout.');
      }

      checkoutFeedback.textContent = result.message || 'Payment successful. Your order is confirmed.';
      checkoutFeedback.className = 'rounded-3xl border border-transparent bg-green-500/15 px-5 py-4 text-sm text-green-200';
      cart = [];
      saveCart();
      updateCartDisplay();
      checkoutForm.reset();
    } catch (error) {
      checkoutFeedback.textContent = error.message;
      checkoutFeedback.className = 'rounded-3xl border border-transparent bg-red-500/15 px-5 py-4 text-sm text-red-200';
    }
  });
}
