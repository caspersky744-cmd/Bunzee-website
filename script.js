const canvas = document.getElementById('hero-canvas');
const context = canvas.getContext('2d');
const loader = document.getElementById('loader');

const frameCount = 240;
const currentFrame = index => (
  `frames/ezgif-frame-${index.toString().padStart(3, '0')}.jpg`
);

const images = [];
const airbnb = {
  frame: 0
};

// Preload images
const preloadImages = (onProgress) => {
    return new Promise((resolve) => {
        let loadedCount = 0;
        const totalToLoad = frameCount;
        
        const checkDone = () => {
            loadedCount++;
            if (onProgress) onProgress(loadedCount, totalToLoad);
            if (loadedCount === totalToLoad) {
                resolve();
            }
        };

        for (let i = 1; i <= frameCount; i++) {
            const img = new Image();
            img.src = currentFrame(i);
            img.onload = checkDone;
            img.onerror = () => {
                console.error(`Failed to load frame ${i}`);
                checkDone();
            };
            images.push(img);
        }
    });
};

const img = new Image();
img.src = currentFrame(1);
// Set to 2K resolution
canvas.width = 2560;
canvas.height = 1440;

img.onload = function() {
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';
    context.drawImage(img, 0, 0);
};

const updateImage = index => {
    if (images[index]) {
        render();
    }
};

window.addEventListener('scroll', () => {  
    const scrollTop = html.scrollTop;
    const maxScrollTop = html.scrollHeight - window.innerHeight;
    const scrollFraction = scrollTop / maxScrollTop;
    const frameIndex = Math.min(
        frameCount - 1,
        Math.ceil(scrollFraction * frameCount)
    );
    
    requestAnimationFrame(() => updateImage(frameIndex + 1));
});

const html = document.documentElement;

const render = () => {
    const container = document.querySelector('.scroll-container');
    const containerRect = container.getBoundingClientRect();
    const scrollTop = -containerRect.top;
    const scrollHeight = container.offsetHeight - window.innerHeight;
    
    let scrollFraction = scrollTop / scrollHeight;
    if (scrollFraction < 0) scrollFraction = 0;
    if (scrollFraction > 1) scrollFraction = 1;

    const frameIndex = Math.min(
        frameCount - 1,
        Math.floor(scrollFraction * frameCount)
    );

    context.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw the current frame
    const currentImg = images[frameIndex];
    if (currentImg) {
        // Center and cover
        const canvasAspect = canvas.width / canvas.height;
        const imgAspect = currentImg.width / currentImg.height;
        let drawWidth, drawHeight, offsetX, offsetY;

        if (canvasAspect > imgAspect) {
            drawWidth = canvas.width;
            drawHeight = canvas.width / imgAspect;
            offsetX = 0;
            offsetY = (canvas.height - drawHeight) / 2;
        } else {
            drawWidth = canvas.height * imgAspect;
            drawHeight = canvas.height;
            offsetX = (canvas.width - drawWidth) / 2;
            offsetY = 0;
        }

        context.imageSmoothingEnabled = true;
        context.imageSmoothingQuality = 'high';
        context.drawImage(currentImg, offsetX, offsetY, drawWidth, drawHeight);
    }

    // Handle Hero Overlay Fade (30% threshold)
    const heroOverlay = document.querySelector('.hero-overlay');
    if (heroOverlay) {
        const fadeThreshold = 0.3;
        let opacity = 1 - (scrollFraction / fadeThreshold);
        let scale = 1 + (scrollFraction * 0.1);
        
        if (scrollFraction >= fadeThreshold) {
            opacity = 0;
            heroOverlay.style.display = 'none';
        } else {
            heroOverlay.style.display = 'flex';
            heroOverlay.style.opacity = Math.max(0, opacity);
            heroOverlay.style.transform = `scale(${scale})`;
        }
    }

    // Navbar Scroll Effect
    const nav = document.getElementById('main-nav');
    if (nav) {
        if (window.scrollY > 50) {
            nav.classList.remove('bg-transparent', 'border-white/5');
            nav.classList.add('bg-black/80', 'backdrop-blur-xl', 'py-2', 'border-white/10');
        } else {
            nav.classList.add('bg-transparent', 'border-white/5');
            nav.classList.remove('bg-black/80', 'backdrop-blur-xl', 'py-2', 'border-white/10');
        }
    }
};

// Handle Resize
window.addEventListener('resize', () => {
    render();
});

// Initialization
const init = async () => {
    const loaderText = loader.querySelector('p');
    await preloadImages((loaded, total) => {
        const percent = Math.round((loaded / total) * 100);
        if (loaderText) loaderText.innerText = `Igniting Experience... ${percent}%`;
    });
    
    loader.style.opacity = '0';
    setTimeout(() => {
        loader.style.display = 'none';
    }, 500);
    
    // Maintain 2K internal resolution regardless of window size
    canvas.width = 2560;
    canvas.height = 1440;
    render();

    // Reveal Animation Observer
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

    // Custom Cursor Logic
    const cursor = document.getElementById('cursor');
    const follower = document.getElementById('cursor-follower');
    
    if (cursor && follower) {
        document.addEventListener('mousemove', (e) => {
            cursor.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
            follower.style.transform = `translate3d(${e.clientX - 16}px, ${e.clientY - 16}px, 0)`;
        });

        document.querySelectorAll('a, button, .cursor-pointer').forEach(el => {
            el.addEventListener('mouseenter', () => {
                follower.style.transform += ' scale(1.5)';
                follower.style.background = 'rgba(255, 83, 91, 0.1)';
            });
            el.addEventListener('mouseleave', () => {
                follower.style.background = 'transparent';
            });
        });
    }

    // Shopping Cart System
    let cart = [];
    const cartSidebar = document.getElementById('cart-sidebar');
    const cartOverlay = document.getElementById('cart-overlay');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartTotalElement = document.getElementById('cart-total');
    const emptyCartMsg = document.getElementById('empty-cart-msg');
    const cartCountElement = document.querySelector('.fixed.bottom-gutter span.absolute');

    const toggleCart = (show) => {
        if (show) {
            cartSidebar.classList.remove('translate-x-full');
            cartOverlay.classList.remove('opacity-0', 'pointer-events-none');
        } else {
            cartSidebar.classList.add('translate-x-full');
            cartOverlay.classList.add('opacity-0', 'pointer-events-none');
        }
    };

    document.querySelectorAll('[style*="shopping_cart"], [style*="shopping_bag"], #close-cart, #cart-overlay').forEach(el => {
        el.addEventListener('click', () => {
            const isClosing = el.id === 'close-cart' || el.id === 'cart-overlay';
            toggleCart(!isClosing);
        });
    });

    const updateCartUI = () => {
        cartItemsContainer.innerHTML = '';
        let total = 0;
        
        if (cart.length === 0) {
            cartItemsContainer.appendChild(emptyCartMsg);
            cartTotalElement.innerText = '$0.00';
            if (cartCountElement) cartCountElement.innerText = '0';
            return;
        }

        cart.forEach((item, index) => {
            total += item.price * item.quantity;
            const itemEl = document.createElement('div');
            itemEl.className = 'flex justify-between items-center bg-white/5 p-md rounded-xl border border-white/10';
            itemEl.innerHTML = `
                <div>
                    <h4 class="text-white font-label-bold">${item.name}</h4>
                    <p class="text-primary-container text-sm">$${item.price} x ${item.quantity}</p>
                </div>
                <button class="text-on-surface-variant hover:text-white transition-colors remove-item" data-index="${index}">
                    <span class="material-symbols-outlined text-sm">delete</span>
                </button>
            `;
            cartItemsContainer.appendChild(itemEl);
        });

        cartTotalElement.innerText = `$${total.toFixed(2)}`;
        if (cartCountElement) cartCountElement.innerText = cart.reduce((acc, item) => acc + item.quantity, 0);

        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = e.currentTarget.dataset.index;
                cart.splice(index, 1);
                updateCartUI();
            });
        });
    };

    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const { id, name, price } = e.currentTarget.dataset;
            const existingItem = cart.find(item => item.id === id);
            
            if (existingItem) {
                existingItem.quantity++;
            } else {
                cart.push({ id, name, price: parseFloat(price), quantity: 1 });
            }
            
            updateCartUI();
            toggleCart(true);
        });
    });

    // Menu Filtering
    const categoryBtns = document.querySelectorAll('.category-btn');
    const menuCards = document.querySelectorAll('.menu-card');

    categoryBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const filter = e.currentTarget.dataset.filter;
            
            categoryBtns.forEach(b => b.classList.remove('active', 'bg-secondary-container', 'text-on-secondary-fixed'));
            categoryBtns.forEach(b => b.classList.add('glass-panel', 'text-white'));
            
            e.currentTarget.classList.add('active', 'bg-secondary-container', 'text-on-secondary-fixed');
            e.currentTarget.classList.remove('glass-panel', 'text-white');

            menuCards.forEach(card => {
                if (filter === 'all' || card.dataset.category === filter) {
                    card.style.display = 'block';
                    setTimeout(() => card.style.opacity = '1', 10);
                } else {
                    card.style.opacity = '0';
                    setTimeout(() => card.style.display = 'none', 300);
                }
            });
        });
    });

    // FAQ Accordion
    document.querySelectorAll('.faq-toggle').forEach(btn => {
        btn.addEventListener('click', () => {
            const content = btn.nextElementSibling;
            const icon = btn.querySelector('.material-symbols-outlined');
            const isOpen = !content.classList.contains('hidden');
            
            if (isOpen) {
                content.classList.add('hidden');
                icon.style.transform = 'rotate(0deg)';
            } else {
                content.classList.remove('hidden');
                icon.style.transform = 'rotate(180deg)';
            }
        });
    });

    // Scroll to Top
    const scrollTopBtn = document.getElementById('scroll-top');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 1000) {
            scrollTopBtn.classList.remove('opacity-0', 'pointer-events-none');
        } else {
            scrollTopBtn.classList.add('opacity-0', 'pointer-events-none');
        }
    });

    scrollTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
};

init();
