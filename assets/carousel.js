document.addEventListener("DOMContentLoaded", function () {
  const carousel = document.querySelector("#carouselExampleIndicators");

  if (!carousel) return;

  const slides = carousel.querySelectorAll(".carousel-item");
  const indicators = carousel.querySelectorAll(".carousel-indicators button");
  const prevButton = carousel.querySelector(".carousel-control-prev");
  const nextButton = carousel.querySelector(".carousel-control-next");

  let currentIndex = 0;
  let autoplay;

  // Affiche la diapositive sélectionnée
  function showSlide(index) {
    slides[currentIndex].classList.remove("active");
    indicators[currentIndex].classList.remove("active");
    indicators[currentIndex].removeAttribute("aria-current");

    currentIndex = (index + slides.length) % slides.length;

    slides[currentIndex].classList.add("active");
    indicators[currentIndex].classList.add("active");
    indicators[currentIndex].setAttribute("aria-current", "true");
  }

  // Diapositive suivante
  function nextSlide() {
    showSlide(currentIndex + 1);
  }

  // Diapositive précédente
  function previousSlide() {
    showSlide(currentIndex - 1);
  }

  // Navigation avec les flèches
  nextButton.addEventListener("click", function () {
    nextSlide();
    restartAutoplay();
  });

  prevButton.addEventListener("click", function () {
    previousSlide();
    restartAutoplay();
  });

  // Navigation avec les indicateurs
  indicators.forEach(function (indicator, index) {
    indicator.addEventListener("click", function () {
      showSlide(index);
      restartAutoplay();
    });
  });

  // Défilement automatique toutes les 5 secondes
  function startAutoplay() {
    autoplay = setInterval(nextSlide, 5000);
  }

  function restartAutoplay() {
    clearInterval(autoplay);
    startAutoplay();
  }

  // Pause au survol du carrousel
  carousel.addEventListener("mouseenter", function () {
    clearInterval(autoplay);
  });

  carousel.addEventListener("mouseleave", function () {
    startAutoplay();
  });

  startAutoplay();
});
