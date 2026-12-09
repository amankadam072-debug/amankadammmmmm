// 1. CHECK AUTHENTICATION & GET USERNAME
const userStr = sessionStorage.getItem("currentUser");
if (!userStr) {
  window.location.href = "index.html";
} else {
  const user = JSON.parse(userStr);
  const firstName = user.fullName ? user.fullName.split(' ')[0] : "User";
  document.getElementById("welcomeUser").textContent = `Hi, ${firstName}`;
}

// 2. LOGOUT LOGIC
document.getElementById("logoutBtn").addEventListener("click", () => {
  sessionStorage.removeItem("currentUser");
  window.location.href = "index.html";
});

// 3. PRODUCT DATA
const products = [
  { id: 1, name: "Wireless Headphones", price: 4999.00, img: "headphones.jpeg", category: "audio" },
  { id: 2, name: "Smart Watch", price: 8999.00, img: "watch.jpeg", category: "wearable" },
  { id: 3, name: "Gaming Mouse", price: 2999.00, img: "gaming.jpeg", category: "accessory" },
  { id: 4, name: "Mechanical Keyboard", price: 7999.00, img: "keyboard.jpeg", category: "accessory" },
  { id: 5, name: "Bluetooth Speaker", price: 3999.00, img: "speaker.jpeg", category: "audio" },
  { id: 6, name: "External Hard Drive", price: 5999.00, img: "externalharddrive.jpeg", category: "accessory" }
];

const productGrid = document.getElementById("productGrid");
let cart = [];
let currentFilter = "all";
let searchQuery = "";

// 4. RENDER PRODUCTS
function renderProducts() {
  productGrid.innerHTML = "";
  
  const filtered = products.filter(p => {
    const matchesCategory = currentFilter === "all" || p.category === currentFilter;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  if (filtered.length === 0) {
    productGrid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: #64748b; padding: 40px;">No products found.</p>`;
    return;
  }

  filtered.forEach(product => {
    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `
      <img src="${product.img}" alt="${product.name}">
      <div class="card-content">
        <p class="category-tag">${product.category}</p>
        <h3>${product.name}</h3>
        <p class="price">₹${product.price.toLocaleString('en-IN')}</p>
        <button onclick="addToCart(${product.id})">Add to Cart</button>
      </div>
    `;
    productGrid.appendChild(card);
  });
}

// 5. SEARCH & FILTER LISTENERS
document.getElementById("searchInput").addEventListener("input", (e) => {
  searchQuery = e.target.value;
  renderProducts();
});

document.querySelectorAll(".filter-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.category;
    renderProducts();
  });
});

// 6. CART LOGIC
window.addToCart = function(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;
  
  cart.push(product);
  updateCartUI();
  showToast(`${product.name} added to cart!`);
};

function updateCartUI() {
  document.getElementById("cartCount").textContent = cart.length;
  
  const cartItemsList = document.getElementById("cartItems");
  const cartTotalEl = document.getElementById("cartTotal");
  cartItemsList.innerHTML = "";
  
  let total = 0;
  cart.forEach((item, index) => {
    total += item.price;
    const li = document.createElement("li");
    li.innerHTML = `
      <span>${item.name}</span> 
      <div style="display:flex; align-items:center; gap:15px;">
        <strong>₹${item.price.toLocaleString('en-IN')}</strong>
        <button onclick="removeFromCart(${index})" style="background:none; border:none; color:#ef4444; cursor:pointer; font-size:16px;">✖</button>
      </div>
    `;
    cartItemsList.appendChild(li);
  });
  
  cartTotalEl.textContent = `₹${total.toLocaleString('en-IN')}`;
  
  const checkoutBtn = document.querySelector(".checkout-btn");
  if (checkoutBtn) {
    checkoutBtn.disabled = cart.length === 0;
    checkoutBtn.style.opacity = cart.length === 0 ? "0.5" : "1";
  }
}

window.removeFromCart = function(index) {
  cart.splice(index, 1);
  updateCartUI();
};

// 7. MODAL LOGIC (Cart)
document.getElementById("cartBtn").addEventListener("click", () => {
  document.getElementById("cartModal").classList.remove("hidden");
});
document.getElementById("closeCart").addEventListener("click", () => {
  document.getElementById("cartModal").classList.add("hidden");
});

// 8. CHECKOUT LOGIC
const checkoutBtn = document.querySelector(".checkout-btn");
const successModal = document.getElementById("successModal");
const continueShoppingBtn = document.getElementById("continueShoppingBtn");

if (checkoutBtn) {
  checkoutBtn.addEventListener("click", () => {
    if (cart.length === 0) return;
    document.getElementById("cartModal").classList.add("hidden");
    successModal.classList.remove("hidden");
    cart = [];
    updateCartUI();
  });
}

if (continueShoppingBtn) {
  continueShoppingBtn.addEventListener("click", () => {
    successModal.classList.add("hidden");
  });
}

// 9. TOAST NOTIFICATION
function showToast(message) {
  const toast = document.createElement("div");
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed; bottom: 30px; right: 30px;
    background: #1e293b; color: white; padding: 15px 25px;
    border-radius: 8px; box-shadow: 0 10px 25px rgba(0,0,0,0.2);
    z-index: 2000; font-weight: 500; transition: 0.3s;
    transform: translateY(20px); opacity: 0;
  `;
  document.body.appendChild(toast);
  
  setTimeout(() => { toast.style.transform = "translateY(0)"; toast.style.opacity = "1"; }, 10);
  
  setTimeout(() => {
    toast.style.opacity = "0"; toast.style.transform = "translateY(20px)";
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// Initialize
renderProducts();

// 10. GOOGLE MAPS & GEOCODING LOGIC
function initMap() {
  // New Delhi coordinates
  const storeLocation = { lat: 28.6139, lng: 77.2090 }; 

  const map = new google.maps.Map(document.getElementById("map"), {
    zoom: 14,
    center: storeLocation,
    mapTypeControl: false,
    streetViewControl: false,
  });

  new google.maps.Marker({
    position: storeLocation,
    map: map,
    title: "MyStore Location",
  });

  // GEOCODING LOGIC
  const geocoder = new google.maps.Geocoder();
  
  geocoder.geocode({ location: storeLocation }, (results, status) => {
    if (status === "OK") {
      if (results[0]) {
        // 1. Set the full address text
        document.getElementById("storeAddress").textContent = results[0].formatted_address;
        
        // 2. Extract specific components
        const components = results[0].address_components;
        
        // Helper function to find a specific type in the address components
        const getComponent = (type) => {
          const comp = components.find(c => c.types.includes(type));
          return comp ? comp.long_name : "-";
        };

        // 3. Update the HTML spans
        document.getElementById("cityName").textContent = getComponent("locality") || getComponent("administrative_area_level_2");
        document.getElementById("stateName").textContent = getComponent("administrative_area_level_1");
        document.getElementById("countryName").textContent = getComponent("country");
        document.getElementById("pinCode").textContent = getComponent("postal_code");
        
      } else {
        document.getElementById("storeAddress").textContent = "No address found.";
      }
    } else {
      console.error("Geocoder failed due to: " + status);
      document.getElementById("storeAddress").textContent = "Error loading address. Check API key.";
    }
  });
}

// Make initMap available globally
window.initMap = initMap;