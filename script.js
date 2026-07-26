/**
 * Hero Section — Interactive Frame Scroll & Fade In/Out Controller
 */

document.addEventListener('DOMContentLoaded', () => {
    const TOTAL_FRAMES = 190;
    const FRAME_DIR = 'starbucks frames/';
    
    // DOM Elements - Canvas & Preloader
    const canvas = document.getElementById('hero-canvas');
    const ctx = canvas.getContext('2d');
    const preloader = document.getElementById('preloader');
    const progressBar = document.getElementById('progress-bar');
    const progressText = document.getElementById('progress-text');
    const heroContainer = document.getElementById('hero-section');
    const heroContentContainer = document.querySelector('.hero-content-container');

    // DOM Elements - Modals & Navigation
    const readmoreModal = document.getElementById('readmore-modal');
    const waitlistModal = document.getElementById('waitlist-modal');
    const openReadmoreBtn = document.getElementById('open-readmore-btn');
    const closeReadmoreBtn = document.getElementById('close-readmore-btn');
    const backToHeroBtn = document.getElementById('back-to-hero-btn');
    const openWaitlistFromReadmore = document.getElementById('open-waitlist-from-readmore');

    const openWaitlistNav = document.getElementById('open-waitlist-nav');
    const openWaitlistMobile = document.getElementById('open-waitlist-mobile');
    const closeWaitlistBtn = document.getElementById('close-waitlist-btn');

    const waitlistForm = document.getElementById('waitlist-form');
    const waitlistFormContainer = document.getElementById('waitlist-form-container');
    const waitlistSuccessContainer = document.getElementById('waitlist-success-container');
    const confirmedEmailSpan = document.getElementById('confirmed-email');
    const closeSuccessBtn = document.getElementById('close-success-btn');

    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    const mobileDrawer = document.getElementById('mobile-drawer');
    const mobileToggleIcon = document.getElementById('mobile-toggle-icon');
    const navItems = document.querySelectorAll('.nav-item, .mobile-nav-item');

    // Preloaded Image Cache
    const images = [];
    let loadedCount = 0;

    // Animation State
    let targetFrameIndex = 0;
    let renderFrameIndex = 0;
    let isLoaded = false;

    // Helper: Formats frame numbers
    function getFrameFilename(index) {
        const numStr = String(index).padStart(3, '0');
        return `${FRAME_DIR}frame_${numStr}.png`;
    }

    // 1. Asynchronous Image Preloader
    function preloadFrames() {
        return new Promise((resolve) => {
            for (let i = 1; i <= TOTAL_FRAMES; i++) {
                const img = new Image();
                img.src = getFrameFilename(i);
                
                img.onload = () => {
                    loadedCount++;
                    const percent = Math.floor((loadedCount / TOTAL_FRAMES) * 100);
                    if (progressBar) progressBar.style.width = `${percent}%`;
                    if (progressText) progressText.textContent = `${percent}%`;

                    if (loadedCount === TOTAL_FRAMES) resolve();
                };

                img.onerror = () => {
                    loadedCount++;
                    if (loadedCount === TOTAL_FRAMES) resolve();
                };

                images.push(img);
            }
        });
    }

    // 2. High-DPI Canvas Cover Sizing
    function resizeCanvas() {
        const dpr = window.devicePixelRatio || 1;
        canvas.width = window.innerWidth * dpr;
        canvas.height = window.innerHeight * dpr;
        ctx.scale(dpr, dpr);
        
        if (isLoaded) {
            renderCanvasFrame(Math.round(renderFrameIndex));
        }
    }

    // 3. Render Canvas Frame with Cover Aspect Ratio
    function renderCanvasFrame(index) {
        const img = images[index];
        if (!img || !img.complete) return;

        const viewWidth = window.innerWidth;
        const viewHeight = window.innerHeight;

        ctx.clearRect(0, 0, viewWidth, viewHeight);

        const imgRatio = img.width / img.height;
        const viewRatio = viewWidth / viewHeight;
        
        let drawW, drawH, offsetX, offsetY;

        if (viewRatio > imgRatio) {
            drawW = viewWidth;
            drawH = viewWidth / imgRatio;
            offsetX = 0;
            offsetY = (viewHeight - drawH) / 2;
        } else {
            drawH = viewHeight;
            drawW = viewHeight * imgRatio;
            offsetX = (viewWidth - drawW) / 2;
            offsetY = 0;
        }

        ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
    }

    // 4. Smooth Lerp Loop (60FPS)
    function animationLoop() {
        if (isLoaded) {
            const delta = targetFrameIndex - renderFrameIndex;
            renderFrameIndex += delta * 0.12; // Lerp multiplier

            const frameToDraw = Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.round(renderFrameIndex)));
            renderCanvasFrame(frameToDraw);
        }
        requestAnimationFrame(animationLoop);
    }

    // 5. Scroll Handler (With Dynamic Opacity & Fade In/Out for Hero Text)
    function onScroll() {
        if (!heroContainer) return;
        const containerRect = heroContainer.getBoundingClientRect();
        const totalScrollableHeight = heroContainer.offsetHeight - window.innerHeight;
        
        let heroProgress = -containerRect.top / totalScrollableHeight;
        heroProgress = Math.max(0, Math.min(1, heroProgress));

        // Update target frame index
        targetFrameIndex = Math.floor(heroProgress * (TOTAL_FRAMES - 1));

        // Calculate Text Opacity & Transform
        // Starts at opacity 0 at top (heroProgress = 0)
        // Fades in to opacity 1 when scrolling starts (0.0 -> 0.12)
        // Stays opacity 1 through middle section (0.12 -> 0.88)
        // Fades back out to opacity 0 when scrolling back to top or past end
        let textOpacity = 0;
        let translateY = 24;
        const fadeInEnd = 0.12;
        const fadeOutStart = 0.88;

        if (heroProgress <= 0) {
            textOpacity = 0;
            translateY = 24;
        } else if (heroProgress < fadeInEnd) {
            textOpacity = heroProgress / fadeInEnd;
            translateY = (1 - textOpacity) * 24;
        } else if (heroProgress <= fadeOutStart) {
            textOpacity = 1;
            translateY = 0;
        } else {
            textOpacity = (1 - heroProgress) / (1 - fadeOutStart);
            translateY = - (1 - textOpacity) * 24;
        }

        textOpacity = Math.max(0, Math.min(1, textOpacity));

        if (heroContentContainer) {
            heroContentContainer.style.opacity = textOpacity.toFixed(3);
            heroContentContainer.style.transform = `translateY(${translateY.toFixed(1)}px)`;
            
            if (textOpacity > 0.05) {
                heroContentContainer.style.pointerEvents = 'auto';
            } else {
                heroContentContainer.style.pointerEvents = 'none';
            }
        }
    }

    // 6. Modal Interactions
    function openModal(modal) {
        if (modal) modal.classList.remove('hidden');
    }

    function closeModal(modal) {
        if (modal) modal.classList.add('hidden');
    }

    if (openReadmoreBtn) {
        openReadmoreBtn.addEventListener('click', () => openModal(readmoreModal));
    }
    if (closeReadmoreBtn) {
        closeReadmoreBtn.addEventListener('click', () => closeModal(readmoreModal));
    }
    if (backToHeroBtn) {
        backToHeroBtn.addEventListener('click', () => closeModal(readmoreModal));
    }

    if (openWaitlistFromReadmore) {
        openWaitlistFromReadmore.addEventListener('click', () => {
            closeModal(readmoreModal);
            openModal(waitlistModal);
        });
    }

    if (openWaitlistNav) {
        openWaitlistNav.addEventListener('click', () => openModal(waitlistModal));
    }
    if (openWaitlistMobile) {
        openWaitlistMobile.addEventListener('click', () => {
            if (mobileDrawer) mobileDrawer.classList.add('hidden');
            openModal(waitlistModal);
        });
    }
    if (closeWaitlistBtn) {
        closeWaitlistBtn.addEventListener('click', () => closeModal(waitlistModal));
    }

    // Backdrop click close
    [readmoreModal, waitlistModal].forEach(modal => {
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) closeModal(modal);
            });
        }
    });

    // Waitlist Form Submit Handler
    if (waitlistForm) {
        waitlistForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const emailInput = document.getElementById('email-input');
            if (emailInput && emailInput.value) {
                confirmedEmailSpan.textContent = emailInput.value;
                waitlistFormContainer.classList.add('hidden');
                waitlistSuccessContainer.classList.remove('hidden');
            }
        });
    }

    if (closeSuccessBtn) {
        closeSuccessBtn.addEventListener('click', () => {
            closeModal(waitlistModal);
            setTimeout(() => {
                waitlistFormContainer.classList.remove('hidden');
                waitlistSuccessContainer.classList.add('hidden');
                waitlistForm.reset();
            }, 300);
        });
    }

    // Mobile Menu Toggle
    if (mobileMenuToggle && mobileDrawer) {
        mobileMenuToggle.addEventListener('click', () => {
            const isHidden = mobileDrawer.classList.contains('hidden');
            if (isHidden) {
                mobileDrawer.classList.remove('hidden');
                mobileToggleIcon.className = 'ri-close-line';
            } else {
                mobileDrawer.classList.add('hidden');
                mobileToggleIcon.className = 'ri-menu-line';
            }
        });
    }

    // Nav Item Click Active State
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const targetNav = item.getAttribute('data-nav');
            navItems.forEach(nav => {
                if (nav.getAttribute('data-nav') === targetNav) {
                    nav.classList.add('active');
                } else {
                    nav.classList.remove('active');
                }
            });
        });
    });

    // 7. Initialization
    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('scroll', onScroll, { passive: true });

    resizeCanvas();
    requestAnimationFrame(animationLoop);

    preloadFrames().then(() => {
        isLoaded = true;
        setTimeout(() => {
            if (preloader) preloader.classList.add('hidden');
            onScroll(); // Apply initial scroll opacity calculation
        }, 300);
    });
});
