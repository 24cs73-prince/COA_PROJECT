// ===== Shared Navigation =====
(function() {
  const pages = [
    { href: 'index.html', label: 'Home' },
    { href: 'von-neumann.html', label: 'Von Neumann' },
    { href: 'harvard.html', label: 'Harvard' },
    { href: 'comparison.html', label: 'Compare' },
    { href: 'von-neumann-sim.html', label: 'VN Sim' },
    { href: 'harvard-sim.html', label: 'H Sim' },
    { href: 'real-world.html', label: 'Real World' },
    { href: 'performance.html', label: 'Performance' },
    { href: 'about.html', label: 'About' }
  ];

  const currentPage = window.location.pathname.split('/').pop() || 'index.html';

  const nav = document.createElement('nav');
  nav.className = 'navbar';
  nav.innerHTML = `
    <div class="nav-inner">
      <a href="index.html" class="nav-logo">
        <span class="logo-icon">⚡</span>
        <span>ArchViz</span>
      </a>
      <ul class="nav-links" id="navLinks">
        ${pages.map(p => `<li><a href="${p.href}" class="${currentPage === p.href ? 'active' : ''}">${p.label}</a></li>`).join('')}
      </ul>
      <div class="nav-hamburger" id="navHamburger">
        <span></span><span></span><span></span>
      </div>
    </div>
  `;

  document.body.prepend(nav);

  const hamburger = document.getElementById('navHamburger');
  const links = document.getElementById('navLinks');
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    links.classList.toggle('open');
  });

  // Close menu on link click (mobile)
  links.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      hamburger.classList.remove('active');
      links.classList.remove('open');
    });
  });

  // Intersection observer for fade-in
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.1 });

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.fade-in-up').forEach(el => observer.observe(el));
  });

  // Footer
  window.addEventListener('DOMContentLoaded', () => {
    if (!document.querySelector('.site-footer')) {
      const footer = document.createElement('footer');
      footer.className = 'site-footer';
      footer.innerHTML = '<div class="container"><p>ArchViz — Interactive Computer Architecture Education &copy; 2026</p></div>';
      document.body.appendChild(footer);
    }
  });
})();
