/* ===================================
   SPÄTKAUF ADEM CAFÉ - GALLERY
   Lightbox & Image Interactions
   =================================== */

// ============ GALLERY INITIALIZATION ============
document.addEventListener('DOMContentLoaded', () => {
    initGallery();
    initLightbox();
});

// ============ GALLERY ============
function initGallery() {
    const galleryItems = document.querySelectorAll('.gallery-item');

    if (galleryItems.length === 0) return;

    // Add click handlers to gallery items
    galleryItems.forEach((item, index) => {
        item.addEventListener('click', () => {
            openLightbox(index);
        });

        // Add keyboard accessibility
        item.setAttribute('tabindex', '0');
        item.setAttribute('role', 'button');
        item.setAttribute('aria-label', `Bild ${index + 1} in Galerie öffnen`);

        item.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openLightbox(index);
            }
        });

        // Lazy load gallery images
        const img = item.querySelector('img');
        if (img && 'IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const image = entry.target;
                        // Image is already loaded, just observe for animations
                        image.style.opacity = '0';
                        setTimeout(() => {
                            image.style.transition = 'opacity 0.5s ease';
                            image.style.opacity = '1';
                        }, 100);
                        observer.unobserve(image);
                    }
                });
            }, {
                threshold: 0.1,
                rootMargin: '50px'
            });

            imageObserver.observe(img);
        }
    });

    // Add hover effect optimization
    galleryItems.forEach(item => {
        item.addEventListener('mouseenter', function() {
            this.style.willChange = 'transform';
        });

        item.addEventListener('mouseleave', function() {
            this.style.willChange = 'auto';
        });
    });
}

// ============ LIGHTBOX ============
let currentImageIndex = 0;
let images = [];

function initLightbox() {
    const lightbox = document.getElementById('lightbox');
    const lightboxImage = document.getElementById('lightboxImage');
    const lightboxClose = document.getElementById('lightboxClose');
    const lightboxPrev = document.getElementById('lightboxPrev');
    const lightboxNext = document.getElementById('lightboxNext');
    const galleryItems = document.querySelectorAll('.gallery-item img');

    if (!lightbox || galleryItems.length === 0) return;

    // Store all image sources
    images = Array.from(galleryItems).map(img => ({
        src: img.src,
        alt: img.alt
    }));

    // Close button
    if (lightboxClose) {
        lightboxClose.addEventListener('click', closeLightbox);
    }

    // Previous button
    if (lightboxPrev) {
        lightboxPrev.addEventListener('click', () => {
            navigateLightbox('prev');
        });
    }

    // Next button
    if (lightboxNext) {
        lightboxNext.addEventListener('click', () => {
            navigateLightbox('next');
        });
    }

    // Close on background click
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
            closeLightbox();
        }
    });

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('active')) return;

        switch(e.key) {
            case 'Escape':
                closeLightbox();
                break;
            case 'ArrowLeft':
                navigateLightbox('prev');
                break;
            case 'ArrowRight':
                navigateLightbox('next');
                break;
        }
    });

    // Touch/Swipe support for mobile
    let touchStartX = 0;
    let touchEndX = 0;

    lightbox.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    lightbox.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, { passive: true });

    function handleSwipe() {
        const swipeThreshold = 50;
        const diff = touchStartX - touchEndX;

        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                // Swipe left - next image
                navigateLightbox('next');
            } else {
                // Swipe right - previous image
                navigateLightbox('prev');
            }
        }
    }
}

// ============ OPEN LIGHTBOX ============
function openLightbox(index) {
    const lightbox = document.getElementById('lightbox');
    const lightboxImage = document.getElementById('lightboxImage');

    if (!lightbox || !lightboxImage) return;

    currentImageIndex = index;

    // Set image with fade effect
    lightboxImage.style.opacity = '0';
    lightboxImage.src = images[index].src;
    lightboxImage.alt = images[index].alt;

    // Show lightbox
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';

    // Fade in image once loaded
    lightboxImage.onload = () => {
        setTimeout(() => {
            lightboxImage.style.transition = 'opacity 0.3s ease';
            lightboxImage.style.opacity = '1';
        }, 50);
    };

    // Update navigation buttons visibility
    updateNavigationButtons();

    // Focus management for accessibility
    const lightboxClose = document.getElementById('lightboxClose');
    if (lightboxClose) {
        lightboxClose.focus();
    }
}

// ============ CLOSE LIGHTBOX ============
function closeLightbox() {
    const lightbox = document.getElementById('lightbox');
    const lightboxImage = document.getElementById('lightboxImage');

    if (!lightbox) return;

    // Fade out effect
    lightboxImage.style.opacity = '0';

    setTimeout(() => {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
    }, 200);

    // Return focus to the gallery item that was clicked
    const galleryItems = document.querySelectorAll('.gallery-item');
    if (galleryItems[currentImageIndex]) {
        galleryItems[currentImageIndex].focus();
    }
}

// ============ NAVIGATE LIGHTBOX ============
function navigateLightbox(direction) {
    const lightboxImage = document.getElementById('lightboxImage');

    if (!lightboxImage) return;

    // Fade out current image
    lightboxImage.style.opacity = '0';

    setTimeout(() => {
        if (direction === 'next') {
            currentImageIndex = (currentImageIndex + 1) % images.length;
        } else {
            currentImageIndex = (currentImageIndex - 1 + images.length) % images.length;
        }

        // Load new image
        lightboxImage.src = images[currentImageIndex].src;
        lightboxImage.alt = images[currentImageIndex].alt;

        // Fade in new image
        lightboxImage.onload = () => {
            setTimeout(() => {
                lightboxImage.style.opacity = '1';
            }, 50);
        };

        updateNavigationButtons();
    }, 200);
}

// ============ UPDATE NAVIGATION BUTTONS ============
function updateNavigationButtons() {
    const lightboxPrev = document.getElementById('lightboxPrev');
    const lightboxNext = document.getElementById('lightboxNext');

    if (!lightboxPrev || !lightboxNext) return;

    // Optional: Hide buttons at edges (comment out for infinite loop)
    // if (currentImageIndex === 0) {
    //     lightboxPrev.style.opacity = '0.3';
    //     lightboxPrev.style.pointerEvents = 'none';
    // } else {
    //     lightboxPrev.style.opacity = '1';
    //     lightboxPrev.style.pointerEvents = 'all';
    // }

    // if (currentImageIndex === images.length - 1) {
    //     lightboxNext.style.opacity = '0.3';
    //     lightboxNext.style.pointerEvents = 'none';
    // } else {
    //     lightboxNext.style.opacity = '1';
    //     lightboxNext.style.pointerEvents = 'all';
    // }

    // Update ARIA labels
    lightboxPrev.setAttribute('aria-label', `Vorheriges Bild (${currentImageIndex} von ${images.length})`);
    lightboxNext.setAttribute('aria-label', `Nächstes Bild (${currentImageIndex + 2} von ${images.length})`);
}

// ============ PRELOAD ADJACENT IMAGES ============
function preloadAdjacentImages() {
    const nextIndex = (currentImageIndex + 1) % images.length;
    const prevIndex = (currentImageIndex - 1 + images.length) % images.length;

    // Preload next image
    const nextImg = new Image();
    nextImg.src = images[nextIndex].src;

    // Preload previous image
    const prevImg = new Image();
    prevImg.src = images[prevIndex].src;
}

// ============ GALLERY GRID ANIMATIONS ============
function animateGalleryGrid() {
    const galleryItems = document.querySelectorAll('.gallery-item');

    const observerOptions = {
        threshold: 0.2,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'scale(1)';
                }, index * 50);
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    galleryItems.forEach((item, index) => {
        item.style.opacity = '0';
        item.style.transform = 'scale(0.9)';
        item.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
        observer.observe(item);
    });
}

// Initialize grid animations
document.addEventListener('DOMContentLoaded', animateGalleryGrid);

// ============ PERFORMANCE OPTIMIZATION ============
// Request Animation Frame for smooth animations
const optimizeAnimation = (callback) => {
    let ticking = false;

    return function() {
        if (!ticking) {
            requestAnimationFrame(() => {
                callback.apply(this, arguments);
                ticking = false;
            });
            ticking = true;
        }
    };
};

// ============ ACCESSIBILITY FEATURES ============
// Announce to screen readers when lightbox opens/closes
function announceToScreenReader(message) {
    const announcement = document.createElement('div');
    announcement.setAttribute('role', 'status');
    announcement.setAttribute('aria-live', 'polite');
    announcement.className = 'sr-only';
    announcement.textContent = message;

    document.body.appendChild(announcement);

    setTimeout(() => {
        document.body.removeChild(announcement);
    }, 1000);
}

// Add screen reader only class to CSS
const style = document.createElement('style');
style.textContent = `
    .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border-width: 0;
    }
`;
document.head.appendChild(style);

console.log('🖼️ Gallery initialized with', images.length, 'images');
