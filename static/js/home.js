document.addEventListener('DOMContentLoaded', () => {
    try {
        // Typed.js-style effect for hero subtitle
        const typedSubtitle = document.getElementById('typedSubtitle');
        if (typedSubtitle) {
            const phrases = [
                'Pioneering precision healthcare with AI.',
                'Transforming cancer care through genomics.',
                'Empowering clinicians with intelligent tools.'
            ];
            let currentPhrase = 0;
            let charIndex = 0;
            let isDeleting = false;
            function type() {
                const currentText = phrases[currentPhrase];
                if (!isDeleting) {
                    typedSubtitle.textContent = currentText.substring(0, charIndex++);
                    if (charIndex <= currentText.length) {
                        setTimeout(type, 100);
                    } else {
                        isDeleting = true;
                        setTimeout(type, 2000);
                    }
                } else {
                    typedSubtitle.textContent = currentText.substring(0, charIndex--);
                    if (charIndex >= 0) {
                        setTimeout(type, 50);
                    } else {
                        isDeleting = false;
                        currentPhrase = (currentPhrase + 1) % phrases.length;
                        setTimeout(type, 500);
                    }
                }
            }
            type();
        }

        // DNA strand animation
        const dnaContainer = document.getElementById('dna');
        if (dnaContainer) {
            const nodes = 20;
            const radius = 30;
            for (let i = 0; i < nodes; i++) {
                const angle = (i / nodes) * Math.PI * 2;
                const x = radius * Math.cos(angle);
                const y = i * 25;
                const node1 = document.createElement('div');
                node1.className = 'dna-node';
                node1.style.left = `calc(50% + ${x}px)`;
                node1.style.top = `${y}px`;
                node1.style.animationDelay = `${i * 0.1}s`;
                const node2 = document.createElement('div');
                node2.className = 'dna-node';
                node2.style.left = `calc(50% - ${x}px)`;
                node2.style.top = `${y}px`;
                node2.style.animationDelay = `${i * 0.1 + 0.5}s`;
                dnaContainer.appendChild(node1);
                dnaContainer.appendChild(node2);
            }
        }

        // Portfolio filter
        const filterButtons = document.querySelectorAll('.filter-btn');
        const portfolioCards = document.querySelectorAll('.portfolio-card');
        filterButtons.forEach(button => {
            button.addEventListener('click', () => {
                const filter = button.getAttribute('data-filter');
                filterButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                portfolioCards.forEach(card => {
                    const category = card.getAttribute('data-category');
                    card.style.display = (filter === 'all' || category === filter) ? 'block' : 'none';
                });
            });
        });

        // Modal handling (service/blog preview popups)
        const modalTriggers = document.querySelectorAll('[data-modal]');
        const modals = document.querySelectorAll('.modal');
        const modalCloses = document.querySelectorAll('.modal-close');
        modalTriggers.forEach(trigger => {
            trigger.addEventListener('click', () => {
                const modalId = trigger.getAttribute('data-modal');
                const modal = document.getElementById(modalId);
                if (modal) modal.style.display = 'flex';
            });
        });
        modalCloses.forEach(close => {
            close.addEventListener('click', () => {
                modals.forEach(modal => modal.style.display = 'none');
            });
        });
        modals.forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) modal.style.display = 'none';
            });
        });

        // Testimonials carousel
        const testimonialsGrid = document.querySelector('.testimonials-grid');
        const prevBtn = document.querySelector('.carousel-btn.prev');
        const nextBtn = document.querySelector('.carousel-btn.next');
        let currentIndex = 0;
        const totalTestimonials = document.querySelectorAll('.testimonial-card').length;
        function updateCarousel() {
            if (testimonialsGrid) testimonialsGrid.style.transform = `translateX(-${currentIndex * 100}%)`;
        }
        prevBtn?.addEventListener('click', () => {
            currentIndex = (currentIndex - 1 + totalTestimonials) % totalTestimonials;
            updateCarousel();
        });
        nextBtn?.addEventListener('click', () => {
            currentIndex = (currentIndex + 1) % totalTestimonials;
            updateCarousel();
        });

        // Contact form validation
        const contactForm = document.getElementById('contactForm');
        const nameInput = document.getElementById('name');
        const emailInput = document.getElementById('email');
        const messageInput = document.getElementById('message');
        const nameError = document.getElementById('nameError');
        const emailError = document.getElementById('emailError');
        const messageError = document.getElementById('messageError');

        function validateInput(input, errorEl, validationFn, errorMsg) {
            if (!validationFn(input.value)) {
                errorEl.style.display = 'block';
                errorEl.textContent = errorMsg;
                return false;
            } else {
                errorEl.style.display = 'none';
                return true;
            }
        }

        nameInput?.addEventListener('input', () => {
            validateInput(nameInput, nameError, value => value.trim().length >= 2, 'Please enter a valid name.');
        });
        emailInput?.addEventListener('input', () => {
            validateInput(emailInput, emailError, value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), 'Please enter a valid email.');
        });
        messageInput?.addEventListener('input', () => {
            validateInput(messageInput, messageError, value => value.trim().length >= 10, 'Please enter a message (min 10 characters).');
        });

        contactForm?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const isNameValid = validateInput(nameInput, nameError, value => value.trim().length >= 2, 'Please enter a valid name.');
            const isEmailValid = validateInput(emailInput, emailError, value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), 'Please enter a valid email.');
            const isMessageValid = validateInput(messageInput, messageError, value => value.trim().length >= 10, 'Please enter a message (min 10 characters).');
            if (!isNameValid || !isEmailValid || !isMessageValid) return;
            const formData = new FormData(contactForm);
            const responseMessage = document.getElementById('responseMessage');
            const submitBtn = contactForm.querySelector('button[type="submit"]');
            try {
                if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending...'; }
                const response = await fetch('/submit_contact', { method: 'POST', body: formData });
                const data = await response.json();
                responseMessage.style.display = 'block';
                responseMessage.textContent = data.message || data.error;
                if (response.ok) contactForm.reset();
            } catch (error) {
                responseMessage.style.display = 'block';
                responseMessage.textContent = 'Error sending message. Try again later.';
            } finally {
                if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Send Message'; }
            }
        });
    } catch (error) {
        console.error('Initialization error:', error);
    }
});
