// ==========================================================================
// VitaIntel - Shared site behavior (nav, scroll effects, back-to-top, AOS)
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
    // Init AOS (scroll animations) if the library loaded
    if (window.AOS) {
        AOS.init({
            duration: 700,
            once: true,
            offset: 80,
            easing: 'ease-out-cubic',
        });
    }

    const header = document.querySelector('header');
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');
    const backToTopBtn = document.getElementById('backToTop');
    const progressBar = document.querySelector('.progress-bar');

    // Header background + scroll progress + back-to-top visibility
    window.addEventListener('scroll', () => {
        if (header) {
            header.classList.toggle('scrolled', window.scrollY > 50);
        }
        if (progressBar) {
            const scrollTotal = document.documentElement.scrollHeight - window.innerHeight;
            const scrollProgress = scrollTotal > 0 ? (window.scrollY / scrollTotal) * 100 : 0;
            progressBar.style.width = `${scrollProgress}%`;
        }
        if (backToTopBtn) {
            backToTopBtn.classList.toggle('show', window.scrollY > 300);
        }
    }, { passive: true });

    // Mobile menu toggle
    hamburger?.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        const icon = hamburger.querySelector('i');
        if (icon) {
            icon.className = navMenu.classList.contains('active') ? 'fas fa-times' : 'fas fa-bars';
        }
        hamburger.setAttribute('aria-expanded', navMenu.classList.contains('active'));
    });

    // Close mobile menu after clicking a link
    navMenu?.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            if (window.innerWidth <= 768) {
                navMenu.classList.remove('active');
                const icon = hamburger?.querySelector('i');
                if (icon) icon.className = 'fas fa-bars';
            }
        });
    });

    // Scrollspy: highlight the current section's nav link (home page only)
    const sections = document.querySelectorAll('section[id]');
    if (sections.length) {
        window.addEventListener('scroll', () => {
            let current = 'home';
            sections.forEach(section => {
                const sectionTop = section.offsetTop - 100;
                if (window.scrollY >= sectionTop) {
                    current = section.getAttribute('id');
                }
            });
            document.querySelectorAll('nav ul li a.scroll-link').forEach(link => {
                link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
            });
        }, { passive: true });
    }
});
