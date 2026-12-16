// banner-carousel.js
document.addEventListener('DOMContentLoaded', function() {
    // Elementos del DOM
    const carousel = document.querySelector('.banner-carousel');
    const slides = document.querySelectorAll('.carousel-item');
    const indicators = document.querySelectorAll('.indicator');
    const prevBtn = document.querySelector('.carousel-control.prev');
    const nextBtn = document.querySelector('.carousel-control.next');
    
    // Configuración del carrusel
    let currentSlide = 0;
    let slideInterval;
    const slideDuration = 3000; // 3 segundos entre transiciones
    const transitionSpeed = 1000; // 1 segundo de duración de la transición

    // Función para mostrar una slide específica
    function showSlide(index) {
        // Asegurar que el índice esté dentro del rango
        if (index >= slides.length) {
            currentSlide = 0;
        } else if (index < 0) {
            currentSlide = slides.length - 1;
        } else {
            currentSlide = index;
        }
        
        // Ocultar todas las slides
        slides.forEach((slide, i) => {
            slide.style.opacity = '0';
            slide.style.zIndex = '1';
            slide.classList.remove('active');
            
            // Resetear la animación para slides que no son la actual
            if (i !== currentSlide) {
                slide.style.animation = 'none';
            }
        });
        
        // Desactivar todos los indicadores
        indicators.forEach(indicator => {
            indicator.classList.remove('active');
        });
        
        // Mostrar la slide actual con animación
        const activeSlide = slides[currentSlide];
        activeSlide.style.opacity = '1';
        activeSlide.style.zIndex = '10';
        activeSlide.classList.add('active');
        activeSlide.style.animation = `fadeIn ${transitionSpeed}ms ease-in-out`;
        
        // Activar el indicador actual
        if (indicators[currentSlide]) {
            indicators[currentSlide].classList.add('active');
        }
    }
    
    // Función para avanzar a la siguiente slide
    function nextSlide() {
        showSlide(currentSlide + 1);
    }
    
    // Función para retroceder a la slide anterior
    function prevSlide() {
        showSlide(currentSlide - 1);
    }
    
    // Función para ir a una slide específica
    function goToSlide(index) {
        showSlide(index);
    }
    
    // Función para iniciar el carrusel automático
    function startCarousel() {
        stopCarousel(); // Detener cualquier intervalo existente
        slideInterval = setInterval(nextSlide, slideDuration);
    }
    
    // Función para detener el carrusel automático
    function stopCarousel() {
        clearInterval(slideInterval);
    }
    
    // Event listeners para los controles
    if (prevBtn && nextBtn) {
        prevBtn.addEventListener('click', function() {
            stopCarousel();
            prevSlide();
            startCarousel();
        });
        
        nextBtn.addEventListener('click', function() {
            stopCarousel();
            nextSlide();
            startCarousel();
        });
    }
    
    // Event listeners para los indicadores
    indicators.forEach((indicator, index) => {
        indicator.addEventListener('click', function() {
            stopCarousel();
            goToSlide(index);
            startCarousel();
        });
    });
    
    // Pausar el carrusel cuando el mouse está sobre él
    if (carousel) {
        carousel.addEventListener('mouseenter', stopCarousel);
        carousel.addEventListener('mouseleave', startCarousel);
        carousel.addEventListener('touchstart', stopCarousel);
        carousel.addEventListener('touchend', startCarousel);
    }
    
    // Iniciar el carrusel
    showSlide(currentSlide);
    startCarousel();
    
    // Manejar el redimensionamiento de la ventana
    window.addEventListener('resize', function() {
        // Reiniciar el carrusel para evitar problemas visuales
        showSlide(currentSlide);
    });
});

// Definir la animación de fadeIn dinámicamente
const style = document.createElement('style');
style.innerHTML = `
    @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }
`;
document.head.appendChild(style);