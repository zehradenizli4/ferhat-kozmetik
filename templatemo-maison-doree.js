/* 

JavaScript Document

TemplateMo 611 Maison Doree

https://templatemo.com/tm-611-maison-doree

*/

// Header scroll effect
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
   if (window.scrollY > 100) {
      header.classList.add('scrolled');
   } else {
      header.classList.remove('scrolled');
   }
});

// Mobile navigation
const menuToggle = document.getElementById('menuToggle');
const mobileNav = document.getElementById('mobileNav');
const mobileOverlay = document.getElementById('mobileOverlay');
const mobileNavClose = document.getElementById('mobileNavClose');
const mobileNavLinks = document.querySelectorAll('.mobile-nav-links a');

function openMobileNav() {
   mobileNav.classList.add('active');
   mobileOverlay.classList.add('active');
   document.body.style.overflow = 'hidden';
}

function closeMobileNav() {
   mobileNav.classList.remove('active');
   mobileOverlay.classList.remove('active');
   document.body.style.overflow = '';
}

menuToggle.addEventListener('click', openMobileNav);
mobileNavClose.addEventListener('click', closeMobileNav);
mobileOverlay.addEventListener('click', closeMobileNav);

mobileNavLinks.forEach(link => {
   link.addEventListener('click', closeMobileNav);
});

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
   anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const href = this.getAttribute('href');
      if (href === '#') {
         window.scrollTo({
            top: 0,
            behavior: 'smooth'
         });
         return;
      }
      const target = document.querySelector(href);
      if (target) {
         const headerHeight = header.offsetHeight;
         const targetPosition = target.offsetTop - headerHeight;
         window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
         });
      }
   });
});

// Hero image slideshow
const slides = document.querySelectorAll('.hero-slide');
const heroTitle = document.getElementById('heroTitle');
const heroPrice = document.getElementById('heroPrice');
let currentSlide = 0;

function changeSlide() {
   slides[currentSlide].classList.remove('active');
   currentSlide = (currentSlide + 1) % slides.length;

   // Fade out text
   heroTitle.style.opacity = '0';
   heroPrice.style.opacity = '0';

   setTimeout(() => {
      heroTitle.textContent = slides[currentSlide].dataset.title;
      heroPrice.textContent = slides[currentSlide].dataset.price;
      heroTitle.style.opacity = '1';
      heroPrice.style.opacity = '1';
   }, 500);

   slides[currentSlide].classList.add('active');
}

// Ferhat Kozmetik: kendi hero'muzda slayt yok; slayt varsa çalıştır
if (slides.length && heroTitle && heroPrice) {
   setInterval(changeSlide, 4000);
}

// Bülten formu: sunucu olmadığı için yalnızca teşekkür mesajı gösterilir
const form = document.getElementById('bultenForm');
if (form) {
   form.addEventListener('submit', function (e) {
      e.preventDefault();
      form.classList.add('tamam');
      document.getElementById('bultenNot').textContent =
         'Teşekkürler. Le Cercle Ferhat\'a hoş geldiniz; ilk davetiniz yakında e-postanızda.';
      form.reset();
   });
}

// Intersection Observer for scroll animations
// threshold 0: çok uzun bölümler (ör. 84 ürünlük koleksiyon) de
// ekrana girer girmez belirsin; %10 şartı onları hiç açmıyordu.
const observerOptions = {
   threshold: 0,
   rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
   entries.forEach(entry => {
      if (entry.isIntersecting) {
         entry.target.style.opacity = '1';
         entry.target.style.transform = 'translateY(0)';
         observer.unobserve(entry.target);
      }
   });
}, observerOptions);

// Add fade-in animation to sections
// Sayfanın ilk bölümü (hero ya da .sayfa-ilk) açılışta zaten ekrandadır;
// onu gizleyip beklemek sayfayı bir an boş gösterir, bu yüzden hariç.
document.querySelectorAll('section:not(.hero):not(.ruya-hero):not(.harf-hero):not(.damla-hero):not(.sayfa-ilk):not(.yolculuk):not(.kutu-rituel)').forEach(section => {
   section.style.opacity = '0';
   section.style.transform = 'translateY(30px)';
   section.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
   observer.observe(section);
});