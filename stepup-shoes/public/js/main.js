document.addEventListener('DOMContentLoaded', function () {

    // --- Shared Variables ---
    let autoPlayInterval;
    let favorites = JSON.parse(localStorage.getItem('favorites')) || [];

    // --- Helper Functions ---
    function createProductCard(product) {
        const productCard = document.createElement('div');
        productCard.classList.add('product-card');

        let ratingHtml = '';
        const fullStars = Math.floor(product.rating);
        const hasHalfStar = product.rating % 1 !== 0;

        for (let i = 0; i < fullStars; i++) {
            ratingHtml += '<span class="material-icons">star</span>';
        }
        if (hasHalfStar) {
            ratingHtml += '<span class="material-icons">star_half</span>';
        }
        const emptyStars = 5 - Math.ceil(product.rating);
        for (let i = 0; i < emptyStars; i++) {
            ratingHtml += '<span class="material-icons">star_border</span>';
        }

        // Check if favorite
        const isFavorite = favorites.some(fav => fav._id === product._id);
        const heartClass = isFavorite ? 'active' : '';
        const heartIcon = isFavorite ? 'favorite' : 'favorite_border';

        productCard.innerHTML = `
            <div class="favorite-btn ${heartClass}" data-id="${product._id}">
                <span class="material-icons">${heartIcon}</span>
            </div>
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}">
            </div>
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <div class="product-price">$${product.price.toFixed(2)}</div>
                <div class="product-rating">
                    ${ratingHtml}
                    <span class="rating-text">(${product.reviewCount})</span>
                </div>
                <button class="product-btn add-to-cart-btn" 
                    data-id="${product._id}" 
                    data-name="${product.name}" 
                    data-price="${product.price}" 
                    data-image="${product.image}">
                    Buy Now
                </button>
            </div>
        `;

        // Add event listener for favorite button
        const favBtn = productCard.querySelector('.favorite-btn');
        favBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent card click
            toggleFavorite(product, favBtn);
        });

        return productCard;
    }

    function toggleFavorite(product, btn) {
        const index = favorites.findIndex(fav => fav._id === product._id);
        const icon = btn.querySelector('.material-icons');

        if (index === -1) {
            // Add to favorites
            favorites.push(product);
            btn.classList.add('active');
            icon.textContent = 'favorite';
        } else {
            // Remove from favorites
            favorites.splice(index, 1);
            btn.classList.remove('active');
            icon.textContent = 'favorite_border';
        }
        localStorage.setItem('favorites', JSON.stringify(favorites));
    }

    function renderProductGrid(products) {
        const productGrid = document.querySelector('.product-grid');
        if (!productGrid) return;

        productGrid.innerHTML = '';

        if (products.length === 0) {
            productGrid.innerHTML = '<p class="no-products">No products found.</p>';
            return;
        }

        products.forEach(product => {
            const productCard = createProductCard(product);
            productGrid.appendChild(productCard);
        });
    }

    // --- Carousel Logic ---
    function setupCarousel(products) {
        try {
            const carouselContainer = document.querySelector('.carousel-container');
            const indicatorsContainer = document.querySelector('.carousel-indicators');
            const prevBtn = document.querySelector('.prev-btn');
            const nextBtn = document.querySelector('.next-btn');

            if (!carouselContainer || !indicatorsContainer || !prevBtn || !nextBtn) return;

            carouselContainer.innerHTML = '';
            indicatorsContainer.innerHTML = '';

            if (products.length === 0) return;

            products.forEach((product, index) => {
                const slide = document.createElement('div');
                slide.className = 'carousel-item';
                slide.innerHTML = `<img src="${product.image}" class="carousel-product-image" alt="${product.name}">`;
                carouselContainer.appendChild(slide);

                const indicator = document.createElement('div');
                indicator.className = `indicator ${index === 0 ? 'active' : ''}`;
                indicator.dataset.index = index;
                indicatorsContainer.appendChild(indicator);
            });

            const indicators = document.querySelectorAll('.indicator');
            let currentIndex = 0;
            const totalItems = products.length;

            function updateCarousel() {
                carouselContainer.style.transform = `translateX(-${currentIndex * 100}%)`;
                indicators.forEach((indicator, index) => {
                    if (indicator) {
                        if (index === currentIndex) indicator.classList.add('active');
                        else indicator.classList.remove('active');
                    }
                });
            }

            function goToNextSlide() {
                currentIndex = (currentIndex + 1) % totalItems;
                updateCarousel();
            }

            function goToPrevSlide() {
                currentIndex = (currentIndex - 1 + totalItems) % totalItems;
                updateCarousel();
            }

            function goToSlide(index) {
                currentIndex = index;
                updateCarousel();
            }

            prevBtn.onclick = () => {
                goToPrevSlide();
                resetAutoPlay();
            };

            nextBtn.onclick = () => {
                goToNextSlide();
                resetAutoPlay();
            };

            indicators.forEach((indicator, index) => {
                indicator.onclick = () => {
                    goToSlide(index);
                    resetAutoPlay();
                };
            });

            function startAutoPlay() {
                if (autoPlayInterval) clearInterval(autoPlayInterval);
                autoPlayInterval = setInterval(goToNextSlide, 3000);
            }

            function resetAutoPlay() {
                clearInterval(autoPlayInterval);
                startAutoPlay();
            }

            startAutoPlay();

            window.resetCarouselAutoPlay = resetAutoPlay;

        } catch (e) { console.error('Carousel Setup Error:', e); }
    }

    async function fetchProducts() {
        try {
            const response = await fetch('/api/products');
            const products = await response.json();
            renderProductGrid(products);
            setupCarousel(products);
        } catch (error) {
            console.error('Error fetching products:', error);
        }
    }

    try {
        fetchProducts();
    } catch (e) { console.error('Product Fetch Error:', e); }

    // --- Anti-Gravity Bubbles ---
    function createBubbles() {
        const bubbleContainer = document.getElementById('heroBubbles');
        if (!bubbleContainer) return;

        const bubbleCount = 20;

        for (let i = 0; i < bubbleCount; i++) {
            const bubble = document.createElement('div');
            bubble.classList.add('bubble');

            // Random Size
            const size = Math.random() * 60 + 20; // 20px to 80px
            bubble.style.width = `${size}px`;
            bubble.style.height = `${size}px`;

            // Random Position
            bubble.style.left = `${Math.random() * 100}%`;

            // Random Speed
            const duration = Math.random() * 10 + 10; // 10s to 20s
            bubble.style.animationDuration = `${duration}s, ${Math.random() * 3 + 2}s`; // float, wobble

            // Random Delay
            bubble.style.animationDelay = `${Math.random() * 10}s`;

            bubbleContainer.appendChild(bubble);
        }
    }

    try {
        createBubbles();
    } catch (e) { console.error('Bubble Error:', e); }

    // --- Dark Mode Logic ---
    try {
        const darkModeBtn = document.getElementById('darkModeBtn');
        const body = document.body;
        const icon = darkModeBtn.querySelector('.material-icons');

        // Check local storage
        if (localStorage.getItem('darkMode') === 'enabled') {
            body.classList.add('dark-mode');
            icon.textContent = 'light_mode';
        }

        darkModeBtn.addEventListener('click', () => {
            body.classList.toggle('dark-mode');
            const isDarkMode = body.classList.contains('dark-mode');

            // Update icon
            icon.textContent = isDarkMode ? 'light_mode' : 'dark_mode';

            // Save preference
            localStorage.setItem('darkMode', isDarkMode ? 'enabled' : 'disabled');
        });
    } catch (e) { console.error('Dark Mode Error:', e); }


    // --- Help Menu Logic ---
    try {
        const helpIcon = document.getElementById('helpIcon');
        const helpPanel = document.getElementById('helpSidePanel');
        const closeHelpPanel = document.getElementById('closeHelpPanel');

        // --- Favorites Panel Logic ---
        const favoritesIcon = document.getElementById('favoritesIcon');
        const favoritesPanel = document.getElementById('favoritesPanel');
        const closeFavoritesPanel = document.getElementById('closeFavoritesPanel');
        const favoritesList = document.getElementById('favoritesList');

        function renderFavorites() {
            if (!favoritesList) return;
            favoritesList.innerHTML = '';

            if (favorites.length === 0) {
                favoritesList.innerHTML = `
                    <div style="padding: 24px; text-align: center; color: var(--text-muted);">
                        <span class="material-icons" style="font-size: 48px; color: #CBD5E1; margin-bottom: 8px;">favorite_border</span>
                        <p>No favorites yet.</p>
                    </div>`;
                return;
            }

            favorites.forEach(product => {
                const item = document.createElement('div');
                item.className = 'favorite-item';
                item.innerHTML = `
                    <img src="${product.image}" alt="${product.name}" class="fav-item-image">
                    <div class="fav-item-info">
                        <div class="fav-item-name">${product.name}</div>
                        <div class="fav-item-price">$${product.price.toFixed(2)}</div>
                    </div>
                    <div class="remove-fav-btn" data-id="${product._id}">
                        <span class="material-icons">delete_outline</span>
                    </div>
                `;
                favoritesList.appendChild(item);

                // Remove Logic
                const removeBtn = item.querySelector('.remove-fav-btn');
                removeBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    toggleFavorite(product, null);
                    renderFavorites();

                    // Update grid icon if visible
                    const gridBtn = document.querySelector(`.favorite-btn[data-id="${product._id}"]`);
                    if (gridBtn) {
                        gridBtn.classList.remove('active');
                        gridBtn.querySelector('.material-icons').textContent = 'favorite_border';
                    }
                });
            });
        }

        // Favorites Icon Click
        if (favoritesIcon && favoritesPanel) {
            favoritesIcon.addEventListener('click', (e) => {
                e.stopPropagation();
                favoritesPanel.classList.toggle('active');
                if (helpPanel) helpPanel.classList.remove('active'); // Close help
                if (favoritesPanel.classList.contains('active')) renderFavorites();
            });
        }

        // Close Favorites
        if (closeFavoritesPanel) {
            closeFavoritesPanel.addEventListener('click', () => {
                favoritesPanel.classList.remove('active');
            });
        }


        // Help Icon Click
        if (helpIcon && helpPanel) {
            helpIcon.addEventListener('click', (e) => {
                e.stopPropagation();
                helpPanel.classList.toggle('active');
                if (favoritesPanel) favoritesPanel.classList.remove('active'); // Close favorites
            });
        }

        // Close Help
        if (closeHelpPanel) {
            closeHelpPanel.addEventListener('click', () => {
                helpPanel.classList.remove('active');
            });
        }

        // Global Click to close both
        document.addEventListener('click', (e) => {
            if (helpPanel && helpPanel.classList.contains('active') &&
                !helpPanel.contains(e.target) && !helpIcon.contains(e.target)) {
                helpPanel.classList.remove('active');
            }
            if (favoritesPanel && favoritesPanel.classList.contains('active') &&
                !favoritesPanel.contains(e.target) && !favoritesIcon.contains(e.target)) {
                favoritesPanel.classList.remove('active');
            }
        });
        if (closeHelpPanel) {
            closeHelpPanel.addEventListener('click', () => {
                helpPanel.classList.remove('active');
            });
        }

        // Close when clicking outside
        document.addEventListener('click', (e) => {
            if (!helpPanel.contains(e.target) && !helpIcon.contains(e.target)) {
                helpPanel.classList.remove('active');
            }
        });

        // Help Menu Actions
        const callSupportBtn = document.getElementById('callSupportBtn');
        const openChatBtn = document.getElementById('openChatBtn');
        const chatWidget = document.getElementById('chatWidget');

        if (callSupportBtn) {
            callSupportBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                alert('📞 Calling Customer Support at 1-800-STEPUP...');
                helpPanel.classList.remove('active');
            });
        }

        if (openChatBtn && chatWidget) {
            openChatBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                chatWidget.classList.add('active');
                helpPanel.classList.remove('active');

                // Focus input
                const chatInput = document.getElementById('chatInput');
                if (chatInput) setTimeout(() => chatInput.focus(), 300);
            });
        }
    } catch (e) { console.error('Help/Favorites Error:', e); }

    // --- Menu & Profile Dropdown ---
    try {
        const menuBtn = document.getElementById('menuBtn');
        const dropdownMenu = document.getElementById('dropdownMenu');

        // Menu Toggle
        if (menuBtn && dropdownMenu) {
            menuBtn.addEventListener('click', function (e) {
                e.stopPropagation();
                dropdownMenu.classList.toggle('active');
            });
            document.addEventListener('click', function () {
                dropdownMenu.classList.remove('active');
            });
            dropdownMenu.addEventListener('click', function (e) {
                e.stopPropagation();
            });
        }

        // --- Category Filtering Logic ---
        const categoryItems = document.querySelectorAll('[data-category]');

        categoryItems.forEach(item => {
            item.addEventListener('click', async (e) => {
                e.preventDefault(); // Prevent default link behavior
                const category = item.dataset.category;
                const dropdownMenu = document.getElementById('dropdownMenu');

                // Close menu
                if (dropdownMenu) dropdownMenu.classList.remove('active');

                // Smooth scroll to products
                const productSection = document.querySelector('.products-section');
                if (productSection) productSection.scrollIntoView({ behavior: 'smooth' });

                try {
                    // Show loading state (optional)
                    const grid = document.querySelector('.product-grid');
                    if (grid) grid.innerHTML = '<div style="width:100%; text-align:center; padding:40px;">Loading...</div>';

                    // Fetch all products (or use a specific API endpoint if you have one)
                    const response = await fetch('/api/products');
                    const allProducts = await response.json();

                    let filteredProducts = [];

                    if (category === 'all') {
                        filteredProducts = allProducts;
                    } else if (category === 'sale') {
                        // Assuming 'onSale' property or similar, if not filtering by price or showing all for now
                        filteredProducts = allProducts.filter(p => p.onSale === true || (p.price < 100)); // Example sale logic
                        if (filteredProducts.length === 0) filteredProducts = allProducts.slice(0, 4); // Fallback debug
                    } else {
                        // Filter by category properties
                        filteredProducts = allProducts.filter(p =>
                            (p.category && p.category.toLowerCase().includes(category)) ||
                            (p.name && p.name.toLowerCase().includes(category)) ||
                            (p.description && p.description.toLowerCase().includes(category))
                        );
                    }

                    // Render
                    if (typeof renderProductGrid === 'function') {
                        renderProductGrid(filteredProducts);
                    } else {
                        // Fallback if renderProductGrid isn't global (it should be defined above)
                        console.error('renderProductGrid not found');
                        // Quick re-implementation if needed or better to ensure scope
                        // Assuming renderProductGrid is defined in the main scope as seen in previous steps
                    }

                    // Update Section Title
                    const sectionTitle = document.querySelector('.section-title');
                    if (sectionTitle) {
                        sectionTitle.textContent = category === 'all' ? 'All Products' :
                            category.charAt(0).toUpperCase() + category.slice(1);
                    }

                } catch (error) {
                    console.error('Filtering Error:', error);
                    const grid = document.querySelector('.product-grid');
                    if (grid) grid.innerHTML = '<p class="error">Failed to load products.</p>';
                }
            });
        });

        const profileIcon = document.getElementById('profileIcon');
        const userIcon = document.getElementById('userIcon');
        const profileDropdown = document.getElementById('profileDropdown');
        const targetIcon = userIcon || profileIcon;

        if (targetIcon && profileDropdown) {
            targetIcon.addEventListener('click', function (e) {
                e.stopPropagation();
                profileDropdown.classList.toggle('active');
            });
            document.addEventListener('click', function () {
                profileDropdown.classList.remove('active');
            });
            profileDropdown.addEventListener('click', function (e) {
                e.stopPropagation();
            });
        }
    } catch (e) { console.error('Menu Error:', e); }

    // --- Antigravity ---
    try {
        const antigravityTrigger = document.getElementById('antigravityBtn');
        const heroSection = document.querySelector('.hero');

        if (antigravityTrigger && heroSection && typeof Matter !== 'undefined') {
            const heroTitle = document.querySelector('.hero-title');
            const heroSubtitle = document.querySelector('.hero-subtitle');
            const heroButtons = document.querySelector('.hero-buttons');
            const floatingShapes = document.querySelectorAll('.floating-shape');

            let antigravityActive = false;
            let engine, render, bodies = [];
            let animationFrameId;

            antigravityTrigger.addEventListener('click', function () {
                if (!antigravityActive) {
                    activateAntigravity();
                } else {
                    deactivateAntigravity();
                }
            });

            function activateAntigravity() {
                antigravityActive = true;
                heroSection.classList.add('antigravity-active');
                antigravityTrigger.innerHTML = '<span class="material-icons">flight_land</span> Disable Antigravity';

                if (autoPlayInterval) clearInterval(autoPlayInterval);

                engine = Matter.Engine.create();
                render = Matter.Render.create({
                    element: heroSection,
                    engine: engine,
                    options: {
                        width: heroSection.offsetWidth,
                        height: heroSection.offsetHeight,
                        wireframes: false,
                        background: 'transparent'
                    }
                });

                const gravityScale = -0.001;
                engine.world.gravity.scale = gravityScale;

                const ground = Matter.Bodies.rectangle(heroSection.offsetWidth / 2, heroSection.offsetHeight, heroSection.offsetWidth, 50, { isStatic: true, render: { fillStyle: 'transparent' } });
                const leftWall = Matter.Bodies.rectangle(0, heroSection.offsetHeight / 2, 50, heroSection.offsetHeight, { isStatic: true, render: { fillStyle: 'transparent' } });
                const rightWall = Matter.Bodies.rectangle(heroSection.offsetWidth, heroSection.offsetHeight / 2, 50, heroSection.offsetHeight, { isStatic: true, render: { fillStyle: 'transparent' } });
                const ceiling = Matter.Bodies.rectangle(heroSection.offsetWidth / 2, 0, heroSection.offsetWidth, 50, { isStatic: true, render: { fillStyle: 'transparent' } });

                Matter.World.add(engine.world, [ground, leftWall, rightWall, ceiling]);

                if (heroTitle) createPhysicsBody(heroTitle, { restitution: 0.7, friction: 0.05 });
                if (heroSubtitle) createPhysicsBody(heroSubtitle, { restitution: 0.7, friction: 0.05 });
                if (heroButtons) createPhysicsBody(heroButtons, { restitution: 0.7, friction: 0.05 });

                const productImages = document.querySelectorAll('.carousel-product-image');
                productImages.forEach(img => createPhysicsBody(img, { restitution: 0.9, friction: 0.05 }));

                floatingShapes.forEach(shape => createPhysicsBody(shape, { restitution: 0.8, friction: 0.02 }));

                const mouse = Matter.Mouse.create(render.canvas);
                const mouseConstraint = Matter.MouseConstraint.create(engine, {
                    mouse: mouse, constraint: { stiffness: 0.2, render: { visible: false } }
                });

                Matter.World.add(engine.world, mouseConstraint);
                render.mouse = mouse;

                Matter.Engine.run(engine);
                Matter.Render.run(render);
                startFloatingAnimation();
            }

            function createPhysicsBody(element, options = {}) {
                const rect = element.getBoundingClientRect();
                const heroRect = heroSection.getBoundingClientRect();
                const body = Matter.Bodies.rectangle(
                    rect.left - heroRect.left + rect.width / 2,
                    rect.top - heroRect.top + rect.height / 2,
                    rect.width, rect.height,
                    { ...options, render: { fillStyle: 'transparent' } }
                );
                Matter.World.add(engine.world, body);
                bodies.push({ element, body });
                Matter.Events.on(engine, 'afterUpdate', function () {
                    const position = body.position;
                    const angle = body.angle;
                    element.style.position = 'absolute';
                    element.style.left = `${position.x - rect.width / 2}px`;
                    element.style.top = `${position.y - rect.height / 2}px`;
                    element.style.transform = `rotate(${angle}rad)`;
                });
            }

            function startFloatingAnimation() {
                function applyRandomForce() {
                    if (!antigravityActive) return;
                    bodies.forEach(({ body }) => {
                        const forceMagnitude = 0.0005;
                        const angle = Math.random() * Math.PI * 2;
                        Matter.Body.applyForce(body, {
                            x: Math.cos(angle) * forceMagnitude,
                            y: Math.sin(angle) * forceMagnitude
                        });
                    });
                    animationFrameId = requestAnimationFrame(applyRandomForce);
                }
                applyRandomForce();
            }

            function deactivateAntigravity() {
                antigravityActive = false;
                heroSection.classList.remove('antigravity-active');
                antigravityTrigger.innerHTML = '<span class="material-icons">rocket_launch</span> Antigravity';
                if (animationFrameId) cancelAnimationFrame(animationFrameId);
                if (render) {
                    Matter.Render.stop(render);
                    Matter.Render.clear(render);
                    render.canvas.remove();
                    render = null;
                }
                if (engine) {
                    Matter.Engine.clear(engine);
                    engine = null;
                }
                bodies.forEach(({ element }) => {
                    element.style.position = '';
                    element.style.left = '';
                    element.style.top = '';
                    element.style.transform = '';
                });
                bodies = [];

                if (window.resetCarouselAutoPlay) {
                    window.resetCarouselAutoPlay();
                } else {
                    const nextBtn = document.querySelector('.next-btn');
                    autoPlayInterval = setInterval(() => {
                        if (nextBtn) nextBtn.click();
                    }, 3000);
                }
            }
        }
    } catch (e) { console.error('Antigravity Error:', e); }

    // --- Authentication & Profile ---
    try {
        const authModal = document.getElementById('authModal');
        const loginFormContainer = document.getElementById('loginForm');
        const signupFormContainer = document.getElementById('signupForm');
        const profileDropdown = document.getElementById('profileDropdown');
        const addressModal = document.getElementById('addressModal');
        const profileModal = document.getElementById('profileModal');

        if (profileDropdown && !localStorage.getItem('token')) {
            profileDropdown.innerHTML = `
                <div class="profile-option" id="openLoginBtn">
                    <span class="material-icons">login</span>
                    Login
                </div>
                <div class="profile-option" id="openSignupBtn">
                    <span class="material-icons">person_add</span>
                    Sign Up
                </div>
            `;
        }

        if (profileDropdown) {
            profileDropdown.addEventListener('click', (e) => {
                const target = e.target.closest('.profile-option');
                if (!target) return;

                if (target.id === 'openLoginBtn') {
                    openLoginModal();
                    profileDropdown.classList.remove('active');
                } else if (target.id === 'openSignupBtn') {
                    openSignupModal();
                    profileDropdown.classList.remove('active');
                } else if (target.id === 'logoutBtn') {
                    e.stopPropagation();
                    localStorage.removeItem('token');
                    localStorage.removeItem('username');
                    localStorage.removeItem('userId');
                    localStorage.removeItem('userAddress');
                    window.location.reload();
                } else if (target.id === 'myProfileBtn') {
                    openProfileModal();
                    profileDropdown.classList.remove('active');
                }
            });
        }

        function openLoginModal() {
            if (authModal) {
                authModal.classList.add('active');
                loginFormContainer.style.display = 'block';
                signupFormContainer.style.display = 'none';
            }
        }

        function openSignupModal() {
            if (authModal) {
                authModal.classList.add('active');
                loginFormContainer.style.display = 'none';
                signupFormContainer.style.display = 'block';
            }
        }

        function openProfileModal() {
            if (profileModal) {
                const username = localStorage.getItem('username');
                const email = localStorage.getItem('userEmail') || 'N/A';
                const addressData = JSON.parse(localStorage.getItem('userAddress') || '{}');

                document.getElementById('profileName').innerText = username;
                document.getElementById('profileEmail').innerText = email;

                const addressBlock = document.getElementById('profileAddressBlock');
                if (addressData.address) {
                    addressBlock.innerHTML = `
                        ${addressData.address}<br>
                        ${addressData.city}, ${addressData.zipCode}<br>
                        ${addressData.country}
                    `;
                } else {
                    addressBlock.innerHTML = '<em>No address saved. Add one at checkout!</em>';
                }

                profileModal.classList.add('active');
            }
        }

        const openSignupLink = document.getElementById('showSignup');
        const openLoginLink = document.getElementById('showLogin');
        const loginFormElement = document.getElementById('loginFormElement');
        const signupFormElement = document.getElementById('signupFormElement');
        const addressForm = document.getElementById('addressForm');

        if (authModal) {
            window.addEventListener('click', (e) => {
                if (e.target === authModal) authModal.classList.remove('active');
                if (e.target === addressModal) addressModal.classList.remove('active');
                if (e.target === profileModal) profileModal.classList.remove('active');
            });

            if (openSignupLink) openSignupLink.addEventListener('click', (e) => { e.preventDefault(); openSignupModal(); });
            if (openLoginLink) openLoginLink.addEventListener('click', (e) => { e.preventDefault(); openLoginModal(); });

            if (loginFormElement) {
                loginFormElement.addEventListener('submit', async (e) => {
                    e.preventDefault();
                    const email = document.getElementById('loginEmail').value;
                    const password = document.getElementById('loginPassword').value;
                    try {
                        const res = await fetch('/api/auth/login', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ email, password })
                        });
                        const data = await res.json();
                        if (res.ok) {
                            localStorage.setItem('token', data.token);
                            localStorage.setItem('username', data.username);
                            localStorage.setItem('userId', data._id);
                            localStorage.setItem('userEmail', data.email);
                            localStorage.setItem('userAddress', JSON.stringify({
                                address: data.address,
                                city: data.city,
                                zipCode: data.zipCode,
                                country: data.country
                            }));
                            updateUIForLoggedInUser(data.username);
                            authModal.classList.remove('active');
                            alert('Login Successful!');
                        } else {
                            alert(data.message || 'Login failed');
                        }
                    } catch (err) { console.error(err); alert('An error occurred'); }
                });
            }

            if (signupFormElement) {
                signupFormElement.addEventListener('submit', async (e) => {
                    e.preventDefault();
                    const username = document.getElementById('signupName').value;
                    const email = document.getElementById('signupEmail').value;
                    const password = document.getElementById('signupPassword').value;
                    try {
                        const res = await fetch('/api/auth/signup', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ username, email, password })
                        });
                        const data = await res.json();
                        if (res.ok) {
                            localStorage.setItem('token', data.token);
                            localStorage.setItem('username', data.username);
                            localStorage.setItem('userId', data._id);
                            localStorage.setItem('userEmail', data.email);
                            localStorage.setItem('userAddress', JSON.stringify({
                                address: data.address,
                                city: data.city,
                                zipCode: data.zipCode,
                                country: data.country
                            }));
                            updateUIForLoggedInUser(data.username);
                            authModal.classList.remove('active');
                            alert('Registration Successful!');
                        } else {
                            alert(data.message || 'Registration failed');
                        }
                    } catch (err) { console.error(err); alert('An error occurred'); }
                });
            }
        }

        if (addressForm) {
            addressForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const address = document.getElementById('address').value;
                const city = document.getElementById('city').value;
                const zipCode = document.getElementById('zipCode').value;
                const country = document.getElementById('country').value;
                const userId = localStorage.getItem('userId');

                try {
                    const res = await fetch('/api/auth/profile', {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ _id: userId, address, city, zipCode, country })
                    });
                    const data = await res.json();
                    if (res.ok) {
                        localStorage.setItem('userAddress', JSON.stringify({
                            address: data.address,
                            city: data.city,
                            zipCode: data.zipCode,
                            country: data.country
                        }));
                        addressModal.classList.remove('active');
                        alert('Address Saved! Order Placed Successfully!');
                        localStorage.removeItem('cart');
                        window.location.reload();
                    } else {
                        alert('Failed to save address');
                    }
                } catch (err) { console.error(err); alert('An error occurred'); }
            });
        }

    } catch (e) { console.error('Auth Error:', e); }

    function updateUIForLoggedInUser(username) {
        const userIcon = document.getElementById('userIcon');
        const profileDropdown = document.getElementById('profileDropdown');
        if (!userIcon) return;

        const iconSpan = userIcon.querySelector('.material-icons');
        if (iconSpan) iconSpan.textContent = 'account_circle';

        let userText = userIcon.querySelector('.user-name-text');
        if (!userText) {
            userText = document.createElement('span');
            userText.className = 'user-name-text';
            userText.style.marginLeft = '8px';
            userText.style.fontSize = '14px';
            userText.style.fontWeight = '500';
            userIcon.insertBefore(userText, profileDropdown);
        }
        userText.textContent = username;

        if (profileDropdown) {
            profileDropdown.innerHTML = `
                <div class="profile-option" id="myProfileBtn">
                    <span class="material-icons">person</span>
                    My Profile
                </div>
                <div class="profile-option" id="logoutBtn">
                    <span class="material-icons">logout</span>
                    Log Out
                </div>
            `;
        }
    }

    const token = localStorage.getItem('token');
    const username = localStorage.getItem('username');
    if (token && username) {
        updateUIForLoggedInUser(username);
    }

    // --- Shopping Cart ---
    try {
        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        const cartModal = document.getElementById('cartModal');
        const cartIcon = document.getElementById('cartIcon');
        const cartItemsContainer = document.getElementById('cartItems');
        const cartTotalElement = document.getElementById('cartTotal');
        const checkoutBtn = document.getElementById('checkoutBtn');
        const cartCountBadge = document.querySelector('.cart-count');

        function updateCartCount() {
            if (cartCountBadge) cartCountBadge.innerText = cart.length;
        }

        function saveCart() {
            localStorage.setItem('cart', JSON.stringify(cart));
        }

        function renderCart() {
            if (!cartItemsContainer) return;
            cartItemsContainer.innerHTML = '';
            let total = 0;
            if (cart.length === 0) {
                cartItemsContainer.innerHTML = '<div class="empty-cart-msg">Your cart is empty</div>';
                if (cartTotalElement) cartTotalElement.innerText = '$0.00';
                return;
            }
            cart.forEach(item => {
                total += item.price;
                const cartItem = document.createElement('div');
                cartItem.className = 'cart-item';
                cartItem.innerHTML = `
                    <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                    <div class="cart-item-details">
                        <div class="cart-item-name">${item.name}</div>
                        <div class="cart-item-price">$${item.price.toFixed(2)}</div>
                    </div>
                    <div class="cart-item-remove" data-id="${item.id}">
                        <span class="material-icons">delete</span>
                    </div>
                `;
                cartItemsContainer.appendChild(cartItem);
            });
            if (cartTotalElement) cartTotalElement.innerText = '$' + total.toFixed(2);
        }

        updateCartCount();

        if (cartIcon && cartModal) {
            cartIcon.addEventListener('click', () => {
                renderCart();
                cartModal.classList.add('active');
            });
        }

        window.addEventListener('click', (e) => {
            if (e.target === cartModal) cartModal.classList.remove('active');
        });

        if (cartItemsContainer) {
            cartItemsContainer.addEventListener('click', (e) => {
                if (e.target.classList.contains('cart-item-remove') || e.target.parentElement.classList.contains('cart-item-remove')) {
                    const btn = e.target.classList.contains('cart-item-remove') ? e.target : e.target.parentElement;
                    const id = btn.dataset.id;
                    cart = cart.filter(item => item.id !== id);
                    saveCart();
                    renderCart();
                    updateCartCount();
                }
            });
        }

        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', () => {
                if (cart.length === 0) {
                    alert('Your cart is empty!');
                    return;
                }

                const token = localStorage.getItem('token');
                if (!token) {
                    alert('Please login to continue.');
                    cartModal.classList.remove('active');
                    document.getElementById('authModal').classList.add('active');
                    return;
                }

                const addressData = JSON.parse(localStorage.getItem('userAddress') || '{}');
                if (!addressData.address) {
                    cartModal.classList.remove('active');
                    document.getElementById('addressModal').classList.add('active');
                } else {
                    alert('Order Placed Successfully using your saved address!');
                    cart = [];
                    saveCart();
                    renderCart();
                    updateCartCount();
                    cartModal.classList.remove('active');
                }
            });
        }

        window.addToCart = function (product) {
            const existingItem = cart.find(item => item.id === product.id);
            if (existingItem) {
                alert('Item already in cart!');
                return;
            }
            cart.push(product);
            saveCart();
            updateCartCount();

            const btn = document.querySelector(`button[data-id="${product.id}"]`);
            if (btn) {
                const originalText = btn.innerText;
                btn.innerText = 'Added!';
                setTimeout(() => { btn.innerText = originalText; }, 1000);
            }
        };

        window.openCart = function () {
            renderCart();
            cartModal.classList.add('active');
        }

    } catch (e) { console.error('Cart Error:', e); }


    // --- Product Modal ---
    try {
        const productModal = document.getElementById('productModal');
        const modalAddToCartBtn = document.getElementById('modalAddToCartBtn');
        const modalBuyNowBtn = document.getElementById('modalBuyNowBtn');
        let currentProduct = null;

        if (productModal) {
            window.addEventListener('click', (e) => {
                if (e.target === productModal) productModal.classList.remove('active');
            });

            document.addEventListener('click', (e) => {
                if (e.target.classList.contains('add-to-cart-btn')) {
                    const btn = e.target;
                    currentProduct = {
                        id: btn.dataset.id,
                        name: btn.dataset.name,
                        price: parseFloat(btn.dataset.price),
                        image: btn.dataset.image,
                        rating: 4.5
                    };
                    openProductModal(currentProduct);
                }
            });

            function openProductModal(product) {
                document.getElementById('modalProductImage').src = product.image;
                document.getElementById('modalProductName').innerText = product.name;
                document.getElementById('modalProductPrice').innerText = '$' + product.price.toFixed(2);
                document.getElementById('modalProductRating').innerHTML = ''; // Simplified
                productModal.classList.add('active');
            }

            if (modalAddToCartBtn) {
                modalAddToCartBtn.addEventListener('click', () => {
                    if (currentProduct && window.addToCart) {
                        window.addToCart(currentProduct);
                        productModal.classList.remove('active');
                    }
                });
            }

            if (modalBuyNowBtn) {
                modalBuyNowBtn.addEventListener('click', () => {
                    if (currentProduct && window.addToCart && window.openCart) {
                        window.addToCart(currentProduct);
                        productModal.classList.remove('active');
                        window.openCart();
                    }
                });
            }
        }
    } catch (e) { console.error('Product Modal Error:', e); }

    // --- Dark Mode ---
    try {
        const darkModeIcon = document.getElementById('darkModeIcon');
        const body = document.body;
        const isDarkMode = localStorage.getItem('darkMode') === 'true';

        function updateDarkModeIcon(isDark) {
            const icon = darkModeIcon.querySelector('.material-icons');
            if (icon) icon.textContent = isDark ? 'light_mode' : 'dark_mode';
        }

        if (isDarkMode) {
            body.classList.add('dark-mode');
            if (darkModeIcon) updateDarkModeIcon(true);
        }

        if (darkModeIcon) {
            darkModeIcon.addEventListener('click', () => {
                body.classList.toggle('dark-mode');
                const isDark = body.classList.contains('dark-mode');
                localStorage.setItem('darkMode', isDark);
                updateDarkModeIcon(isDark);
            });
        }
    } catch (e) { console.error('Dark Mode Error:', e); }

    // --- Category Filtering ---
    try {
        const dropdownCategories = document.querySelectorAll('.dropdown-category');
        const dropdownMenu = document.getElementById('dropdownMenu');

        async function filterProducts(category) {
            try {
                const response = await fetch('/api/products');
                const products = await response.json();
                const filteredProducts = products.filter(product => {
                    return product.category.toLowerCase().includes(category.toLowerCase()) ||
                        product.name.toLowerCase().includes(category.toLowerCase());
                });
                renderProductGrid(filteredProducts);
            } catch (error) {
                console.error('Error filtering products:', error);
            }
        }

        dropdownCategories.forEach(category => {
            category.addEventListener('click', (e) => {
                const selectedCategory = e.currentTarget.dataset.category;
                if (selectedCategory) {
                    filterProducts(selectedCategory);
                    if (dropdownMenu) dropdownMenu.classList.remove('active');
                }
            });
        });
    } catch (e) { console.error('Filtering Error:', e); }

    // --- Search Functionality ---
    try {
        const searchInput = document.querySelector('.search-bar');

        if (searchInput) {
            searchInput.addEventListener('input', async (e) => {
                const query = e.target.value.toLowerCase();
                if (query.length === 0) {
                    fetchProducts();
                    return;
                }

                try {
                    const response = await fetch('/api/products');
                    const products = await response.json();
                    const filteredProducts = products.filter(product =>
                        product.name.toLowerCase().includes(query) ||
                        product.category.toLowerCase().includes(query)
                    );
                    renderProductGrid(filteredProducts);
                } catch (error) {
                    console.error('Search Error:', error);
                }
            });
        }
    } catch (e) { console.error('Search Setup Error:', e); }

    // --- Chatbot Logic ---
    try {
        const helpIcon = document.getElementById('helpIcon');
        const chatWidget = document.getElementById('chatWidget');
        const closeChat = document.getElementById('closeChatBtn');
        const chatInput = document.getElementById('chatInput');
        const sendMessageBtn = document.getElementById('sendMessageBtn');
        const chatMessages = document.getElementById('chatMessages');

        const helpOptions = document.getElementById('helpOptions');
        const callSupportBtn = document.getElementById('callSupportBtn');
        const openChatBtn = document.getElementById('openChatBtn');
        const clearChatBtn = document.getElementById('clearChatBtn');

        if (helpIcon && helpOptions) {
            helpIcon.addEventListener('click', () => {
                helpOptions.classList.toggle('active');
                if (chatWidget.classList.contains('active')) {
                    chatWidget.classList.remove('active');
                }
            });
        }

        if (callSupportBtn) {
            callSupportBtn.addEventListener('click', () => {
                alert('Calling Customer Care: 1-800-STEPUP');
                helpOptions.classList.remove('active');
            });
        }

        if (openChatBtn) {
            openChatBtn.addEventListener('click', () => {
                helpOptions.classList.remove('active');
                chatWidget.classList.add('active');
                chatInput.focus();
            });
        }

        if (clearChatBtn) {
            clearChatBtn.addEventListener('click', () => {
                chatMessages.innerHTML = '';
                const greeting = document.createElement('div');
                greeting.className = 'message bot-message';
                greeting.textContent = "Hi there! 👋 I'm your StepUp virtual assistant. How can I help you today?";
                chatMessages.appendChild(greeting);
            });
        }

        if (closeChat) {
            closeChat.addEventListener('click', () => {
                chatWidget.classList.remove('active');
            });
        }

        function addMessage(text, sender) {
            const messageDiv = document.createElement('div');
            messageDiv.classList.add('message', sender === 'user' ? 'user-message' : 'bot-message');
            messageDiv.textContent = text;
            chatMessages.appendChild(messageDiv);
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }

        function getBotResponse(input) {
            const original = input;
            input = input.toLowerCase();

            // === ADVANCED AI ENHANCEMENTS ===

            // 1. MATHEMATICAL CALCULATIONS
            if (input.match(/(\d+[\+\-\*\/\%]\d+)|calculate|math|solve/)) {
                try {
                    const mathMatch = input.match(/(\d+\.?\d*)\s*([\+\-\*\/\%])\s*(\d+\.?\d*)/);
                    if (mathMatch) {
                        const num1 = parseFloat(mathMatch[1]);
                        const operator = mathMatch[2];
                        const num2 = parseFloat(mathMatch[3]);
                        let result;
                        switch (operator) {
                            case '+': result = num1 + num2; break;
                            case '-': result = num1 - num2; break;
                            case '*': result = num1 * num2; break;
                            case '/': result = num2 !== 0 ? num1 / num2 : 'Cannot divide by zero'; break;
                            case '%': result = num1 % num2; break;
                        }
                        return `🧮 The answer is: ${result}`;
                    }
                } catch (e) { }
            }

            // 2. TIME & DATE QUERIES
            if (input.match(/time|date|today|now|what day|current/)) {
                const now = new Date();
                const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
                const dateStr = now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

                if (input.includes('time')) return `🕐 Current time: ${timeStr}`;
                if (input.includes('date') || input.includes('today') || input.includes('day'))
                    return `📅 Today is ${dateStr}`;
                return `📅 ${dateStr} at ${timeStr}`;
            }

            // 3. GENERAL KNOWLEDGE DATABASE
            const knowledge = {
                'capital of india': '🇮🇳 The capital of India is New Delhi.',
                'capital of usa': '🇺🇸 The capital of the USA is Washington, D.C.',
                'capital of france': '🇫🇷 The capital of France is Paris.',
                'capital of japan': '🇯🇵 The capital of Japan is Tokyo.',
                'capital of uk': '🇬🇧 The capital of the UK is London.',
                'who is einstein': '🧑‍🔬 Albert Einstein was a theoretical physicist who developed the theory of relativity.',
                'what is ai': '🤖 AI (Artificial Intelligence) is the simulation of human intelligence by machines.',
                'speed of light': '⚡ The speed of light is approximately 299,792,458 meters per second.',
                'largest planet': '🪐 Jupiter is the largest planet in our solar system.',
                'tallest mountain': '🏔️ Mount Everest is the tallest mountain at 8,849 meters.',
                'who invented computer': '💻 Charles Babbage is considered the father of the computer.',
                'what is python': '🐍 Python is a high-level programming language known for its simplicity.',
                'who is newton': '🍎 Isaac Newton was a physicist who discovered gravity and laws of motion.',
                'largest ocean': '🌊 The Pacific Ocean is the largest ocean on Earth.',
                'smallest country': '🏛️ Vatican City is the smallest country in the world.',
            };

            for (let [key, value] of Object.entries(knowledge)) {
                if (input.includes(key)) return value;
            }

            // 4. Personalization: Storing Name
            if (input.includes('my name is') || input.includes('i am') || input.includes('call me')) {
                const nameMatch = input.match(/(?:my name is|i am|call me)\s+([a-zA-Z]+)/i);
                if (nameMatch && nameMatch[1]) {
                    const name = nameMatch[1];
                    localStorage.setItem('chatUserName', name);
                    return `Nice to meet you, ${name.charAt(0).toUpperCase() + name.slice(1)}! I'll remember that. 😊`;
                }
            }

            // 5. Personalization: Retrieving Name
            if (input.includes('what is my name') || input.includes('who am i') || input.includes('do you know my name')) {
                const storedName = localStorage.getItem('chatUserName');
                if (storedName) {
                    return `Your name is ${storedName.charAt(0).toUpperCase() + storedName.slice(1)}! 👋`;
                } else {
                    return "I don't know your name yet. You can tell me by saying 'My name is [Your Name]'.";
                }
            }

            // 6. Greetings
            if (input.includes('hello') || input.includes('hi') || input.includes('hey') || input.includes('greetings')) {
                const storedName = localStorage.getItem('chatUserName');
                if (storedName) {
                    return `Hello ${storedName.charAt(0).toUpperCase() + storedName.slice(1)}! 👋 Welcome back to StepUp. How can I help you today?`;
                }
                return "Hello! 👋 Welcome to StepUp Shoes. I can answer questions about shoes, do math, share facts, and more! How can I help?";
            }

            // 7. Small Talk
            if (input.includes('how are you') || input.includes('how are things')) {
                return "I'm doing great, thank you for asking! 😊 I'm here to help you with anything. What would you like to know?";
            }
            if (input.includes('who are you') || input.includes('what are you')) {
                return "I'm StepUp AI, your intelligent virtual assistant! 🤖 I can help with shoes, answer general questions, do calculations, tell time, and much more!";
            }
            if (input.includes('thank') || input.includes('thanks')) {
                return "You're very welcome! 🙏 Happy to help anytime.";
            }
            if (input.includes('bye') || input.includes('goodbye') || input.includes('see ya')) {
                return "Goodbye! 👋 Have a great day and happy stepping!";
            }

            // 8. Store Info
            if (input.includes('location') || input.includes('address') || input.includes('where')) {
                return "We are an online-first store, but our headquarters are in San Francisco, CA. 📍";
            }
            if (input.includes('hours') || input.includes('open')) {
                return "Our website is open 24/7! 🌐 Our support team is available Mon-Fri 9am-5pm EST.";
            }
            if (input.includes('payment') || input.includes('pay') || input.includes('card')) {
                return "We accept all major credit cards (Visa, MasterCard, Amex), PayPal, and Apple Pay. 💳";
            }

            // 9. Product related
            if (input.includes('product') || input.includes('shoe') || input.includes('collection') || input.includes('sneaker') || input.includes('boot')) {
                if (input.includes('recommend') || input.includes('suggest') || input.includes('best')) {
                    return "👟 Check out our New Arrivals! We have amazing options for Men, Women, and Kids. What style interests you?";
                }
                if (input.includes('price') || input.includes('cost')) {
                    return "💰 Our shoes range from $50 to $200. Browse by category to find your perfect pair!";
                }
                return "We have premium footwear including Running, Casual, and Formal shoes. Browse our homepage! 👟";
            }

            // 10. Shipping
            if (input.includes('shipping') || input.includes('delivery') || input.includes('ship') || input.includes('track')) {
                return "🚚 Free shipping on orders over $50! Standard delivery: 3-5 business days. You'll get a tracking number via email.";
            }

            // 11. Returns
            if (input.includes('return') || input.includes('refund') || input.includes('exchange')) {
                return "↩️ 30-day return policy! Return unworn shoes in original condition for a full refund.";
            }

            // 12. Sizing
            if (input.includes('size') || input.includes('fit') || input.includes('chart')) {
                return "📏 Our shoes run true to size. Check the size guide on each product page for details!";
            }

            // 13. Contact
            if (input.includes('contact') || input.includes('support') || input.includes('email') || input.includes('phone')) {
                return "📞 Reach us at support@stepupshoes.com or call 1-800-STEPUP!";
            }

            // 14. Fun/Jokes
            if (input.includes('joke') || input.includes('funny')) {
                const jokes = [
                    "😄 Why did the shoe go to therapy? It had too many issues with its sole!",
                    "😂 What do you call a shoe made from a banana? A slipper!",
                    "🤣 Why don't shoes ever get lost? They always follow the sole path!",
                ];
                return jokes[Math.floor(Math.random() * jokes.length)];
            }

            // 15. Weather
            if (input.includes('weather')) {
                return "🌤️ I can't check live weather, but it's always perfect weather for new shoes!";
            }

            // 16. Help & Capabilities
            if (input.includes('help') || input.includes('can you') || input.includes('what can')) {
                return "💡 I can help with:\n• Shoe info & recommendations\n• Math calculations\n• General knowledge & facts\n• Time & date\n• Jokes & fun\n• And much more! Just ask!";
            }

            // 17. INTELLIGENT FALLBACK
            const fallbacks = [
                "🤔 Interesting question! While I may not have that specific info, I can help with shoes, calculations, general knowledge, or just chat. What interests you?",
                "💭 I'm not sure about that one, but I'm always learning! I can help with our shoe collection, answer questions, or do math. How else can I assist?",
                "🌟 Great question! I might not have that answer, but I'm here to help with shoes, facts, calculations, and more. What would you like to explore?",
            ];
            return fallbacks[Math.floor(Math.random() * fallbacks.length)];
        }

        async function searchProducts(query) {
            try {
                const response = await fetch(`/api/products/search?q=${encodeURIComponent(query)}`);
                const products = await response.json();

                if (products.length === 0) {
                    addMessage("I couldn't find any products matching that. Try searching for 'running', 'casual', or specific shoe names.", 'bot');
                } else {
                    addMessage(`I found ${products.length} products for you:`, 'bot');
                    products.forEach(p => {
                        const productDiv = document.createElement('div');
                        productDiv.classList.add('message', 'bot-message');
                        productDiv.style.cursor = 'pointer';
                        productDiv.innerHTML = `
                            <div style="display:flex; gap:10px; align-items:center;">
                                <img src="${p.image}" style="width:50px; height:50px; object-fit:cover; border-radius:5px;">
                                <div>
                                    <div style="font-weight:bold;">${p.name}</div>
                                    <div>$${p.price.toFixed(2)}</div>
                                </div>
                            </div>
                        `;
                        chatMessages.appendChild(productDiv);
                    });
                    chatMessages.scrollTop = chatMessages.scrollHeight;
                }
            } catch (e) {
                console.error(e);
                addMessage("Sorry, I encountered an error while searching.", 'bot');
            }
        }

        // Math Evaluation
        function evaluateMath(expression) {
            try {
                // Sanitize input: allow only numbers and basic operators
                const sanitized = expression.replace(/[^0-9+\-*/().]/g, '');
                if (!sanitized) return null;
                // Use Function constructor for safer evaluation than eval()
                return new Function('return ' + sanitized)();
            } catch (e) {
                return null;
            }
        }

        // General Knowledge Base
        const generalKnowledge = {
            "capital of france": "The capital of France is Paris.",
            "capital of germany": "The capital of Germany is Berlin.",
            "capital of italy": "The capital of Italy is Rome.",
            "capital of spain": "The capital of Spain is Madrid.",
            "capital of uk": "The capital of the UK is London.",
            "capital of usa": "The capital of the USA is Washington, D.C.",
            "president of usa": "The current President of the USA is Joe Biden.",
            "tallest mountain": "Mount Everest is the tallest mountain in the world.",
            "fastest animal": "The peregrine falcon is the fastest animal, but the cheetah is the fastest land animal.",
            "largest ocean": "The Pacific Ocean is the largest ocean on Earth."
        };

        function handleSendMessage() {
            const text = chatInput.value.trim();
            if (text) {
                addMessage(text, 'user');
                chatInput.value = '';

                // Show "Thinking..." indicator
                const thinkingMsg = document.createElement('div');
                thinkingMsg.classList.add('message', 'bot-message', 'thinking-indicator');
                thinkingMsg.textContent = 'Thinking...';
                thinkingMsg.style.fontStyle = 'italic';
                thinkingMsg.style.opacity = '0.7';
                chatMessages.appendChild(thinkingMsg);
                chatMessages.scrollTop = chatMessages.scrollHeight;

                const removeThinking = () => {
                    if (thinkingMsg.parentNode) thinkingMsg.parentNode.removeChild(thinkingMsg);
                };

                const lowerText = text.toLowerCase();

                // 1. Check for Product Search
                if (lowerText.startsWith('search for ') || lowerText.startsWith('find ') || lowerText.startsWith('show me ')) {
                    const query = lowerText.replace(/^(search for|find|show me)\s+/i, '');
                    setTimeout(() => {
                        removeThinking();
                        searchProducts(query);
                    }, 1000);
                    return;
                }

                // 2. Check for Math
                if (lowerText.startsWith('calculate ') || lowerText.startsWith('what is ') || /^[0-9]/.test(lowerText)) {
                    const mathExpr = lowerText.replace(/^(calculate|what is)\s+/i, '').replace('?', '');
                    const result = evaluateMath(mathExpr);
                    if (result !== null && !isNaN(result)) {
                        setTimeout(() => {
                            removeThinking();
                            addMessage(`The answer is ${result}.`, 'bot');
                        }, 800);
                        return;
                    }
                }

                // 3. Check General Knowledge
                for (const key in generalKnowledge) {
                    if (lowerText.includes(key)) {
                        setTimeout(() => {
                            removeThinking();
                            addMessage(generalKnowledge[key], 'bot');
                        }, 800);
                        return;
                    }
                }

                // 4. Default Bot Response
                setTimeout(() => {
                    removeThinking();
                    const response = getBotResponse(text);
                    addMessage(response, 'bot');
                }, 800);
            }
        }

        if (sendMessageBtn) {
            sendMessageBtn.addEventListener('click', handleSendMessage);
        }

        if (chatInput) {
            chatInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    handleSendMessage();
                }
            });
        }

    } catch (e) { console.error('Chatbot Error:', e); }

});
