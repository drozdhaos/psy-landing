(function () {
  'use strict';

  document.documentElement.classList.add('js-enabled');

  /* ========================================================================
     1. Sticky Header Visibility + Mobile Navigation Menu
     ======================================================================== */
  var header = document.getElementById('site-header');
  var burger = document.getElementById('nav-toggle');
  var nav = document.getElementById('site-nav');
  var HEADER_TRIGGER_PX = 400;

  function closeMobileMenu() {
    if (!burger || !nav) return;
    nav.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
  }

  function updateHeaderVisibility() {
    if (!header) return;
    var scrollTop = window.pageYOffset || document.documentElement.scrollTop || 0;
    if (scrollTop >= HEADER_TRIGGER_PX) {
      header.classList.add('is-visible');
    } else {
      header.classList.remove('is-visible');
      closeMobileMenu();
    }
  }

  if (burger && nav) {
    burger.addEventListener('click', function () {
      var isOpen = nav.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    nav.addEventListener('click', function (e) {
      if (e.target && e.target.closest('a')) {
        closeMobileMenu();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        closeMobileMenu();
        burger.focus();
      }
    });
  }

  window.addEventListener('scroll', updateHeaderVisibility, { passive: true });
  updateHeaderVisibility();

  /* ========================================================================
     2. Requests Gallery Carousel (Infinite Loop, Keyboard + Touch Swipe)
     ======================================================================== */
  var carousel = document.getElementById('requests-carousel');
  if (carousel) {
    var track = carousel.querySelector('.carousel__track');
    var slides = Array.prototype.slice.call(carousel.querySelectorAll('.carousel__slide'));
    var prevBtn = carousel.querySelector('.carousel__btn--prev');
    var nextBtn = carousel.querySelector('.carousel__btn--next');
    var counter = carousel.querySelector('.carousel__counter');
    var viewport = carousel.querySelector('.carousel__viewport');

    var currentIndex = 0;
    var totalSlides = slides.length;

    function goToSlide(index) {
      if (totalSlides === 0) return;
      currentIndex = ((index % totalSlides) + totalSlides) % totalSlides;
      track.style.transform = 'translateX(' + (-currentIndex * 100) + '%)';

      slides.forEach(function (slide, idx) {
        slide.setAttribute('aria-hidden', idx === currentIndex ? 'false' : 'true');
      });

      if (counter) {
        counter.textContent = (currentIndex + 1) + ' / ' + totalSlides;
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        goToSlide(currentIndex - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        goToSlide(currentIndex + 1);
      });
    }

    carousel.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToSlide(currentIndex - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToSlide(currentIndex + 1);
      }
    });

    // Touch swipe support
    if (viewport) {
      var touchStartX = 0;
      var touchStartY = 0;
      var isTouching = false;

      viewport.addEventListener(
        'touchstart',
        function (e) {
          if (!e.touches || e.touches.length !== 1) return;
          touchStartX = e.touches[0].clientX;
          touchStartY = e.touches[0].clientY;
          isTouching = true;
        },
        { passive: true }
      );

      viewport.addEventListener(
        'touchend',
        function (e) {
          if (!isTouching || !e.changedTouches || e.changedTouches.length === 0) return;
          isTouching = false;
          var dx = e.changedTouches[0].clientX - touchStartX;
          var dy = e.changedTouches[0].clientY - touchStartY;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
            if (dx < 0) {
              goToSlide(currentIndex + 1);
            } else {
              goToSlide(currentIndex - 1);
            }
          }
        },
        { passive: true }
      );
    }

    goToSlide(0);
  }

  /* ========================================================================
     3. Sessions FAQ Accordion
     ======================================================================== */
  var accordionItems = Array.prototype.slice.call(document.querySelectorAll('.accordion__item'));

  function setPanelHeight(item, open) {
    var panel = item.querySelector('.accordion__panel');
    var trigger = item.querySelector('.accordion__trigger');
    if (!panel || !trigger) return;

    if (open) {
      item.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
      panel.hidden = false;
      void panel.offsetHeight;
      panel.style.maxHeight = panel.scrollHeight + 'px';
    } else {
      item.classList.remove('is-open');
      trigger.setAttribute('aria-expanded', 'false');
      panel.style.maxHeight = '0px';
      window.setTimeout(function () {
        if (!item.classList.contains('is-open')) {
          panel.hidden = true;
        }
      }, 350);
    }
  }

  accordionItems.forEach(function (item) {
    var trigger = item.querySelector('.accordion__trigger');
    var panel = item.querySelector('.accordion__panel');
    if (!trigger || !panel) return;

    panel.hidden = true;
    panel.style.maxHeight = '0px';

    trigger.addEventListener('click', function () {
      var willOpen = !item.classList.contains('is-open');
      setPanelHeight(item, willOpen);
    });
  });

  // Recalculate open accordion heights on viewport resize
  window.addEventListener('resize', function () {
    accordionItems.forEach(function (item) {
      if (item.classList.contains('is-open')) {
        var panel = item.querySelector('.accordion__panel');
        if (panel) {
          panel.style.maxHeight = panel.scrollHeight + 'px';
        }
      }
    });
  });

  /* ========================================================================
     4. Scroll Reveal (IntersectionObserver with graceful fallback)
     ======================================================================== */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  var prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) {
      el.classList.add('is-visible');
    });
  } else {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    revealEls.forEach(function (el) {
      observer.observe(el);
    });
  }
})();
