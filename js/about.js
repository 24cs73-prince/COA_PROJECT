// ===== About Page - Interactive Quiz =====
(function() {
  const quizData = [
    {
      question: '1. What is the main difference between Von Neumann and Harvard architecture?',
      options: [
        'Von Neumann uses digital circuits, Harvard uses analog',
        'Von Neumann shares memory for instructions & data, Harvard separates them',
        'Harvard is older than Von Neumann',
        'Von Neumann is only used in supercomputers'
      ],
      correct: 1,
      explanation: 'Correct! Von Neumann uses a single shared memory, while Harvard separates instruction and data memory.'
    },
    {
      question: '2. What is the "Von Neumann Bottleneck"?',
      options: [
        'The CPU overheating due to too many calculations',
        'Memory running out of space',
        'The CPU waiting because instructions and data share the same bus',
        'The screen refresh rate being too slow'
      ],
      correct: 2,
      explanation: 'Correct! The bottleneck occurs because instruction and data must take turns using the same bus, causing the CPU to wait.'
    },
    {
      question: '3. Which architecture is commonly used in Arduino microcontrollers?',
      options: [
        'Von Neumann',
        'Harvard',
        'Neither',
        'Both equally'
      ],
      correct: 1,
      explanation: 'Correct! Arduino (AVR-based) uses Harvard architecture, with separate program (Flash) and data (SRAM) memories.'
    },
    {
      question: '4. Why is Harvard architecture faster for embedded systems?',
      options: [
        'It uses faster RAM chips',
        'It can access instruction and data memory simultaneously',
        'It has a faster clock speed',
        'It uses less electricity'
      ],
      correct: 1,
      explanation: 'Correct! Harvard\'s separate buses allow simultaneous access to instruction and data memories — no bus contention!'
    },
    {
      question: '5. What is the "Modified Harvard" architecture?',
      options: [
        'A Harvard design with only one memory',
        'A Von Neumann design with no bus',
        'Harvard internally (separate caches) + Von Neumann externally (unified main memory)',
        'An architecture that only works on mobile phones'
      ],
      correct: 2,
      explanation: 'Correct! Modified Harvard combines Harvard\'s speed (separate caches) with Von Neumann\'s flexibility (unified main memory). Most modern CPUs use this approach.'
    }
  ];

  const container = document.getElementById('quizContainer');
  const resultDiv = document.getElementById('quizResult');
  const scoreEl = document.getElementById('quizScore');
  const messageEl = document.getElementById('quizMessage');
  const retryBtn = document.getElementById('retryQuiz');

  let answered = 0;
  let score = 0;

  function renderQuiz() {
    answered = 0;
    score = 0;
    resultDiv.style.display = 'none';
    container.innerHTML = '';

    quizData.forEach((q, qi) => {
      const card = document.createElement('div');
      card.className = 'quiz-card fade-in-up';
      card.innerHTML = `
        <h4>${q.question}</h4>
        <div class="quiz-options" id="quizOptions${qi}">
          ${q.options.map((opt, oi) => `
            <div class="quiz-option" data-qi="${qi}" data-oi="${oi}">${opt}</div>
          `).join('')}
        </div>
        <div class="quiz-feedback" id="quizFeedback${qi}"></div>
      `;
      container.appendChild(card);
    });

    // Add click handlers
    document.querySelectorAll('.quiz-option').forEach(opt => {
      opt.addEventListener('click', handleAnswer);
    });

    // Trigger fade-in
    setTimeout(() => {
      document.querySelectorAll('.quiz-card').forEach(c => c.classList.add('visible'));
    }, 100);
  }

  function handleAnswer(e) {
    const qi = parseInt(e.target.dataset.qi);
    const oi = parseInt(e.target.dataset.oi);
    const q = quizData[qi];
    const options = document.querySelectorAll(`#quizOptions${qi} .quiz-option`);
    const feedback = document.getElementById(`quizFeedback${qi}`);

    // Prevent re-answering
    if (options[0].style.pointerEvents === 'none') return;

    // Disable all options
    options.forEach(o => { o.style.pointerEvents = 'none'; o.style.opacity = '0.7'; });

    if (oi === q.correct) {
      e.target.classList.add('correct');
      e.target.style.opacity = '1';
      score++;
      feedback.textContent = '✅ ' + q.explanation;
      feedback.style.color = 'var(--accent-green)';
    } else {
      e.target.classList.add('wrong');
      e.target.style.opacity = '1';
      options[q.correct].classList.add('correct');
      options[q.correct].style.opacity = '1';
      feedback.textContent = '❌ Incorrect. ' + q.explanation;
      feedback.style.color = 'var(--accent-red)';
    }

    feedback.classList.add('show');
    answered++;

    if (answered === quizData.length) {
      setTimeout(showResult, 800);
    }
  }

  function showResult() {
    resultDiv.style.display = 'block';
    const pct = Math.round((score / quizData.length) * 100);
    scoreEl.textContent = `${score}/${quizData.length} (${pct}%)`;
    scoreEl.style.color = pct >= 80 ? 'var(--accent-green)' : pct >= 60 ? 'var(--accent-orange)' : 'var(--accent-red)';

    if (pct === 100) messageEl.textContent = '🎉 Perfect score! You\'ve mastered both architectures!';
    else if (pct >= 80) messageEl.textContent = '👏 Great job! You have a strong understanding.';
    else if (pct >= 60) messageEl.textContent = '📚 Good effort! Review the detail pages to strengthen your knowledge.';
    else messageEl.textContent = '💪 Keep learning! Revisit the architecture pages and simulations.';
  }

  retryBtn.addEventListener('click', renderQuiz);
  renderQuiz();
})();
