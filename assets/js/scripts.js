/* ============================================================
   Olivia Wong — interactions
   Reveal-on-scroll, header state, hero parallax, lightbox viewer
   ============================================================ */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- HEADER SCROLL STATE ---------- */
  var topbar = document.getElementById("topbar");
  function onScrollHeader() {
    if (!topbar) return;
    if (window.scrollY > 12) {
      topbar.classList.add("scrolled");
    } else {
      topbar.classList.remove("scrolled");
    }
  }
  window.addEventListener("scroll", onScrollHeader, { passive: true });
  onScrollHeader();

  /* ---------- REVEAL ON SCROLL ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in-view"); });
  }

  /* ---------- HERO PARALLAX ---------- */
  var heroFrame = document.getElementById("heroFrame");
  if (heroFrame && !reduceMotion) {
    var ticking = false;
    function updateParallax() {
      var rect = heroFrame.getBoundingClientRect();
      var offset = rect.top * 0.08;
      heroFrame.style.transform = "translateY(" + offset.toFixed(2) + "px)";
      ticking = false;
    }
    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          window.requestAnimationFrame(updateParallax);
          ticking = true;
        }
      },
      { passive: true }
    );
    updateParallax();
  }

  /* ---------- LIGHTBOX GALLERY ---------- */
  var photos = Array.prototype.slice.call(document.querySelectorAll(".photo"));
  var lightbox = document.getElementById("lightbox");
  var lbImg = document.getElementById("lightboxImg");
  var lbCaption = document.getElementById("lightboxCaption");
  var lbClose = document.getElementById("lightboxClose");
  var lbPrev = document.getElementById("lightboxPrev");
  var lbNext = document.getElementById("lightboxNext");
  var currentIndex = -1;
  var lastFocused = null;

  function openLightbox(index) {
    if (!photos[index]) return;
    currentIndex = index;
    var figure = photos[index];
    var img = figure.querySelector("img");
    var caption = figure.getAttribute("data-caption") || "";
    lbImg.src = img.getAttribute("src");
    lbImg.alt = img.getAttribute("alt") || "";
    lbCaption.textContent = caption;
    lastFocused = document.activeElement;
    lightbox.classList.add("is-active");
    lightbox.setAttribute("aria-hidden", "false");
    lbClose.focus();
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lightbox.classList.remove("is-active");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocused) lastFocused.focus();
  }

  function showStep(step) {
    if (currentIndex < 0) return;
    var next = (currentIndex + step + photos.length) % photos.length;
    openLightbox(next);
  }

  photos.forEach(function (figure, index) {
    var img = figure.querySelector("img");
    if (!img) return;
    figure.setAttribute("tabindex", "0");
    figure.setAttribute("role", "button");
    figure.setAttribute("aria-label", "View larger image: " + (figure.getAttribute("data-caption") || "photograph"));
    figure.addEventListener("click", function () { openLightbox(index); });
    figure.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(index);
      }
    });
  });

  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lbPrev) lbPrev.addEventListener("click", function () { showStep(-1); });
  if (lbNext) lbNext.addEventListener("click", function () { showStep(1); });

  if (lightbox) {
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener("keydown", function (e) {
    if (!lightbox || !lightbox.classList.contains("is-active")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") showStep(-1);
    if (e.key === "ArrowRight") showStep(1);
  });
})();