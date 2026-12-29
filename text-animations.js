const textRevealElements = document.querySelectorAll('h1, h2, h3, h4, h5, h6, p, .badge, .btn');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if ('IntersectionObserver' in window && !prefersReducedMotion) {
  const textRevealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1
  });

  textRevealElements.forEach((element, index) => {
    element.classList.add('text-reveal');
    element.style.setProperty('--text-reveal-delay', `${(index % 4) * 120}ms`);
    textRevealObserver.observe(element);
  });
}
