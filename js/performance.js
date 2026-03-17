// ===== Performance Page - Animated Stats & Charts =====
(function() {
  // Animate stat counters
  function animateCounter(elementId, target, suffix) {
    const el = document.getElementById(elementId);
    if (!el) return;
    let current = 0;
    const step = target / 60;
    const interval = setInterval(() => {
      current += step;
      if (current >= target) {
        current = target;
        clearInterval(interval);
      }
      el.textContent = Math.round(current) + suffix;
    }, 20);
  }

  // Animate bar chart heights
  function animateBars() {
    const bars = document.querySelectorAll('.bar[data-target]');
    bars.forEach(bar => {
      const target = parseInt(bar.dataset.target);
      setTimeout(() => {
        bar.style.height = target + 'px';
      }, 300);
    });
  }

  // Trigger animations when visible
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        if (entry.target.id === 'statSpeed' || entry.target.closest && entry.target.closest('.stats-row')) {
          animateCounter('statSpeed', 40, '%');
          animateCounter('statCost', 35, '%');
          animateCounter('statFlex', 95, '%');
          animateCounter('statSec', 80, '%');
        }
        if (entry.target.id === 'barChart') {
          animateBars();
        }
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  const statsRow = document.querySelector('.stats-row');
  if (statsRow) observer.observe(statsRow);

  const barChart = document.getElementById('barChart');
  if (barChart) observer.observe(barChart);
})();
