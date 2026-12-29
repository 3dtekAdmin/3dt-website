/**
 * Third Dimension Tek — Public Showcase (/work) Controller
 * Strict CSP: zero inline event handlers.
 */
document.addEventListener('DOMContentLoaded', () => {
  // Mobile hamburger menu
  const menuBtn = document.getElementById('mobileMenuBtn');
  const mobileNav = document.getElementById('mobileNav');
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', () => {
      const isOpen = mobileNav.hasAttribute('hidden');
      mobileNav.toggleAttribute('hidden', !isOpen);
      menuBtn.setAttribute('aria-expanded', String(isOpen));
    });
    mobileNav.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        mobileNav.setAttribute('hidden', '');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Category filter pills
  const filterBtns = Array.from(document.querySelectorAll('[data-work-filter]'));
  const cards = Array.from(document.querySelectorAll('.work-card[data-work-cat]'));
  const photosSection = document.getElementById('workPhotos');
  const videosSection = document.getElementById('videos');
  const workGrid = document.getElementById('workGrid');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.workFilter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      if (f === 'videos') {
        if (workGrid) workGrid.setAttribute('hidden', '');
        if (photosSection) photosSection.setAttribute('hidden', '');
        if (videosSection) videosSection.removeAttribute('hidden');
      } else if (f === 'photos') {
        if (workGrid) workGrid.setAttribute('hidden', '');
        if (videosSection) videosSection.setAttribute('hidden', '');
        if (photosSection) photosSection.removeAttribute('hidden');
      } else {
        if (workGrid) workGrid.removeAttribute('hidden');
        cards.forEach((c) => {
          const show = f === 'all' || c.dataset.workCat === f;
          c.toggleAttribute('hidden', !show);
        });
        if (photosSection) photosSection.toggleAttribute('hidden', f !== 'all');
        if (videosSection) videosSection.toggleAttribute('hidden', f !== 'all');
      }
    });
  });
});
