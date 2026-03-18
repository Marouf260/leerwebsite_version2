// Interactive JavaScript for Educational Website

// Theme Toggle
const themeToggle = document.querySelector('.theme-toggle');
const body = document.body;

function toggleTheme() {
  body.classList.toggle('dark-theme');
  const isDark = body.classList.contains('dark-theme');
  localStorage.setItem('theme', isDark ? 'dark' : 'light');

  // Update button icon
  if (themeToggle) {
    themeToggle.textContent = isDark ? '☀️' : '🌙';
  }
}

if (themeToggle) {
  themeToggle.addEventListener('click', toggleTheme);
}

// Load saved theme - override the default
const savedTheme = localStorage.getItem('theme');
if (savedTheme) {
  // User has a preference saved, use it
  if (savedTheme === 'dark') {
    body.classList.add('dark-theme');
  } else {
    body.classList.remove('dark-theme');
  }
}

// Set initial button icon
if (themeToggle) {
  const isDark = body.classList.contains('dark-theme');
  themeToggle.textContent = isDark ? '☀️' : '🌙';
}

// Collapsible Sections
function initCollapsibles() {
  const collapsibles = document.querySelectorAll('.collapsible');

  collapsibles.forEach(collapsible => {
    const header = collapsible.querySelector('.collapsible-header');
    const content = collapsible.querySelector('.collapsible-content');

    header.addEventListener('click', () => {
      collapsible.classList.toggle('active');
    });
  });
}

// Quiz Functionality
function initQuizzes() {
  const quizzes = document.querySelectorAll('.quiz');

  quizzes.forEach(quiz => {
    const options = quiz.querySelectorAll('.quiz-option');
    const submitBtn = quiz.querySelector('.quiz-submit');
    const result = quiz.querySelector('.quiz-result');

    let selectedOption = null;

    options.forEach(option => {
      option.addEventListener('click', () => {
        options.forEach(opt => opt.classList.remove('selected'));
        option.classList.add('selected');
        selectedOption = option;
      });
    });

    if (submitBtn) {
      submitBtn.addEventListener('click', () => {
        if (!selectedOption) {
          alert('Please select an answer!');
          return;
        }

        const isCorrect = selectedOption.getAttribute('data-correct') === 'true';
        result.textContent = isCorrect ? 'Correct! Well done!' : 'Incorrect. Try again!';
        result.className = `quiz-result ${isCorrect ? 'correct' : 'incorrect'}`;
        result.style.display = 'block';

        // Update progress
        updateProgress(quiz, isCorrect);
      });
    }
  });
}

// Progress Tracking
function updateProgress(quiz, isCorrect) {
  const progressContainer = document.querySelector('.progress-container');
  if (!progressContainer) return;

  const progressFill = progressContainer.querySelector('.progress-fill');
  const progressText = progressContainer.querySelector('.progress-text');

  let completed = parseInt(localStorage.getItem('completedLessons') || '0');
  let total = parseInt(localStorage.getItem('totalLessons') || '10');

  if (isCorrect) {
    completed = Math.min(completed + 1, total);
    localStorage.setItem('completedLessons', completed);
  }

  const percentage = (completed / total) * 100;
  progressFill.style.width = `${percentage}%`;
  progressText.textContent = `${completed} / ${total} lessons completed`;
}

// Coding Challenges
function initChallenges() {
  const challenges = document.querySelectorAll('.challenge');

  challenges.forEach(challenge => {
    const runBtn = challenge.querySelector('.run-code');
    const showAnswerBtn = challenge.querySelector('.show-answer');
    const textarea = challenge.querySelector('textarea');
    const output = challenge.querySelector('.challenge-output');

    if (runBtn) {
      runBtn.addEventListener('click', () => {
        const code = textarea.value;
        try {
          // Note: Using eval is not recommended for production
          // This is for educational purposes only
          const result = eval(code);
          output.textContent = `Output: ${result}`;
          output.style.color = 'var(--success-color)';
        } catch (error) {
          output.textContent = `Error: ${error.message}`;
          output.style.color = 'var(--error-color)';
        }
      });
    }

    if (showAnswerBtn) {
      showAnswerBtn.addEventListener('click', () => {
        const answer = challenge.querySelector('.challenge-answer');
        if (answer) {
          answer.style.display = answer.style.display === 'none' ? 'block' : 'none';
        }
      });
    }
  });
}

// Interview Questions Toggle
function initInterviewQuestions() {
  const toggleButtons = document.querySelectorAll('.toggle-answer');

  toggleButtons.forEach(button => {
    button.addEventListener('click', () => {
      const answer = button.parentElement.querySelector('.answer');
      if (answer) {
        const isVisible = answer.style.display !== 'none';
        answer.style.display = isVisible ? 'none' : 'block';
        button.textContent = isVisible ? 'Show Answer' : 'Hide Answer';
      }
    });
  });
}

// Lesson Navigation
function initLessonNavigation() {
  const sidebarLinks = document.querySelectorAll('.sidebar a');

  sidebarLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.getAttribute('href').substring(1);
      const targetElement = document.getElementById(targetId);

      if (targetElement) {
        targetElement.scrollIntoView({ behavior: 'smooth' });
        // Update active link
        sidebarLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      }
    });
  });
}

// Mobile Menu
function initMobileMenu() {
  const mobileToggle = document.querySelector('.mobile-menu-toggle');
  const navMenu = document.querySelector('.nav-menu');
  const sidebar = document.querySelector('.sidebar');

  if (mobileToggle) {
    mobileToggle.addEventListener('click', () => {
      if (navMenu) navMenu.classList.toggle('active');
      if (sidebar) sidebar.classList.toggle('active');
      mobileToggle.textContent = mobileToggle.textContent === '☰' ? '✕' : '☰';
    });
  }
}

// Copy Code Functionality
function initCopyCode() {
  const codeBlocks = document.querySelectorAll('.code-block');

  codeBlocks.forEach(block => {
    // Avoid double buttons if re-initialized
    if (block.querySelector('.copy-code-btn')) return;

    const copyBtn = document.createElement('button');
    copyBtn.className = 'copy-code-btn';
    copyBtn.innerHTML = '<span>Copy</span>';
    block.appendChild(copyBtn);

    copyBtn.addEventListener('click', async () => {
      // Get text while excluding the "Copy" or "Copied!" text from the button itself
      const codeToCopy = Array.from(block.childNodes)
        .filter(node => !node.classList?.contains('copy-code-btn'))
        .map(node => node.textContent)
        .join('')
        .trim();

      try {
        await navigator.clipboard.writeText(codeToCopy);
        copyBtn.innerHTML = '<span>Copied!</span>';
        copyBtn.classList.add('copied');
        setTimeout(() => {
          copyBtn.innerHTML = '<span>Copy</span>';
          copyBtn.classList.remove('copied');
        }, 2000);
      } catch (err) {
        console.error('Failed to copy:', err);
      }
    });
  });
}

// Syntax Highlighting (Simple version)
function initSyntaxHighlighting() {
  const codeBlocks = document.querySelectorAll('.code-block');

  codeBlocks.forEach(block => {
    const pre = block.querySelector('pre');
    const container = pre || block;
    let html = container.innerHTML;

    // Simple syntax highlighting for JavaScript/HTML
    html = html.replace(/\b(const|let|var|function|if|else|for|while|return|class|extends|import|export|from|new|await|async|try|catch|finally|throw)\b/g, '<span class="keyword">$1</span>');
    html = html.replace(/(["'`])(.*?)\1/g, '<span class="string">$&</span>');
    html = html.replace(/(\/\/.*$)/gm, '<span class="comment">$1</span>');
    html = html.replace(/(\w+)\s*\(/g, '<span class="function">$1</span>(');
    html = html.replace(/\b(console|document|window|Math|Array|Object|String|Number|Boolean|JSON|fetch|Promise|Set|Map)\b/g, '<span class="variable">$1</span>');
    html = html.replace(/\b(\d+)\b/g, '<span class="number">$1</span>');

    container.innerHTML = html;
  });
}

// Initialize all interactive features
function init() {
  initCollapsibles();
  initQuizzes();
  initChallenges();
  initInterviewQuestions();
  initLessonNavigation();
  initMobileMenu();
  initSyntaxHighlighting(); // Run syntax highlighting FIRST
  initCopyCode();           // Then add the copy button

  // Initialize progress
  const progressContainer = document.querySelector('.progress-container');
  if (progressContainer) {
    updateProgress();
  }
}

// Run initialization when DOM is loaded
document.addEventListener('DOMContentLoaded', init);

// Utility functions
function showElement(selector) {
  const element = document.querySelector(selector);
  if (element) {
    element.style.display = 'block';
  }
}

function hideElement(selector) {
  const element = document.querySelector(selector);
  if (element) {
    element.style.display = 'none';
  }
}

function toggleElement(selector) {
  const element = document.querySelector(selector);
  if (element) {
    element.style.display = element.style.display === 'none' ? 'block' : 'none';
  }
}

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({
        behavior: 'smooth'
      });
    }
  });
});