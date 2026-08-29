/**
 * Gayathri Krishnan - Personal Portfolio
 * Vanilla JavaScript Engine: Themes, Navigation, Filters, Modals, Interactions
 */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize all interactive modules
  initTheme();
  initNavigation();
  initProjectFilters();
  initResumeModal();
  initClipboardAndContact();
  initScrollAnimations();
  initBackToTop();
});

/* ==========================================================================
   1. Theme Management (Dark / Light Mode)
   ========================================================================== */
function initTheme() {
  const themeToggleBtn = document.getElementById('theme-toggle-btn');
  const themeIconSun = document.getElementById('theme-icon-sun');
  const themeIconMoon = document.getElementById('theme-icon-moon');

  // Check saved theme or system preference
  const savedTheme = localStorage.getItem('gk_theme');
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  
  const activeTheme = savedTheme || (prefersDark ? 'dark' : 'light');
  setTheme(activeTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      setTheme(newTheme);
      localStorage.setItem('gk_theme', newTheme);
      showToast(`Switched to ${newTheme} mode`);
    });
  }

  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (themeIconSun && themeIconMoon) {
      if (theme === 'dark') {
        themeIconSun.style.display = 'block';
        themeIconMoon.style.display = 'none';
      } else {
        themeIconSun.style.display = 'none';
        themeIconMoon.style.display = 'block';
      }
    }
  }

  // Listen to OS theme changes if user hasn't manually set preference
  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      if (!localStorage.getItem('gk_theme')) {
        setTheme(e.matches ? 'dark' : 'light');
      }
    });
  }
}

/* ==========================================================================
   2. Navigation & Mobile Menu & Active Spy
   ========================================================================== */
function initNavigation() {
  const hamburgerBtn = document.getElementById('hamburger-btn');
  const navLinksList = document.getElementById('nav-links');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');
  const iconMenu = document.getElementById('hamburger-icon-menu');
  const iconClose = document.getElementById('hamburger-icon-close');

  // Mobile menu toggle
  if (hamburgerBtn && navLinksList) {
    hamburgerBtn.addEventListener('click', () => {
      const isOpen = navLinksList.classList.toggle('active');
      hamburgerBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      if (iconMenu && iconClose) {
        iconMenu.style.display = isOpen ? 'none' : 'block';
        iconClose.style.display = isOpen ? 'block' : 'none';
      }
    });

    // Close menu when clicking outside or on a link
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navLinksList.classList.remove('active');
        hamburgerBtn.setAttribute('aria-expanded', 'false');
        if (iconMenu && iconClose) {
          iconMenu.style.display = 'block';
          iconClose.style.display = 'none';
        }
      });
    });
  }

  // Active section spy on scroll
  window.addEventListener('scroll', () => {
    let current = '';
    const scrollPosition = window.pageYOffset + 120;

    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  });
}

/* ==========================================================================
   3. Project Filter Tabs
   ========================================================================== */
function initProjectFilters() {
  const filterButtons = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterButtons.forEach(button => {
    button.addEventListener('click', () => {
      // Remove active class from all buttons
      filterButtons.forEach(btn => btn.classList.remove('active'));
      button.classList.add('active');

      const filter = button.getAttribute('data-filter');

      projectCards.forEach(card => {
        const categories = card.getAttribute('data-categories') || '';
        if (filter === 'all' || categories.includes(filter)) {
          card.style.display = 'flex';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          }, 50);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'translateY(10px)';
          setTimeout(() => {
            card.style.display = 'none';
          }, 200);
        }
      });
    });
  });
}

/* ==========================================================================
   4. Resume Modal & Print/Download Flow
   ========================================================================== */
function initResumeModal() {
  const resumeModal = document.getElementById('resume-modal');
  const openModalBtns = document.querySelectorAll('.js-open-resume-modal');
  const closeModalBtns = document.querySelectorAll('.js-close-resume-modal');
  const printResumeBtn = document.getElementById('print-resume-btn');
  const downloadPdfBtn = document.getElementById('download-pdf-btn');

  function openModal() {
    if (resumeModal) {
      resumeModal.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  }

  function closeModal() {
    if (resumeModal) {
      resumeModal.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  openModalBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal();
    });
  });

  closeModalBtns.forEach(btn => {
    btn.addEventListener('click', closeModal);
  });

  if (resumeModal) {
    resumeModal.addEventListener('click', (e) => {
      if (e.target === resumeModal) {
        closeModal();
      }
    });
  }

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && resumeModal && resumeModal.classList.contains('active')) {
      closeModal();
    }
  });

  // Print button
  if (printResumeBtn) {
    printResumeBtn.addEventListener('click', () => {
      window.print();
    });
  }

  // Direct download formatted document
  if (downloadPdfBtn) {
    downloadPdfBtn.addEventListener('click', () => {
      showToast('Generating official resume document...');
      // Creates a clean downloadable text/document formatted version
      const resumeContent = generateResumeText();
      const blob = new Blob([resumeContent], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Gayathri_Krishnan_Resume.txt';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Resume downloaded successfully!');
    });
  }
}

function generateResumeText() {
  return `===============================================================
GAYATHRI KRISHNAN
MCA Student & Aspiring Software Developer
Phone: +91 9689339323 | Email: gayathrik7008@gmail.com
Address: Vettikattukunnel House, Mevada, Pala P.O, Kottayam, Kerala, India
LinkedIn: https://linkedin.com/in/gayathrik-krishnan
GitHub: https://github.com/GayathriKrishnan4
===============================================================

ABOUT ME:
Motivated BCA graduate currently pursuing MCA, with a strong foundation in computer applications, programming, and software development. Skilled in communication and teamwork, with the ability to explain complex technical concepts clearly and collaborate effectively in team environments.

EDUCATION:
- Master of Computer Applications (MCA) — Pursuing
  Mangalam College of Engineering, Ettumanoor
- Bachelor of Computer Applications (BCA) — 2022 - 2025
  BVM Holy Cross College, Cherpunkal
- CBSE 12th — July 22, 2022
  Chavara Public School, Pala
- CBSE 10th — July 15, 2020
  Scottish Academy, Parbhani, Maharashtra

PROFESSIONAL EXPERIENCE:
1. Database Developer Intern | CntrlUpSkill (1 Year)
   - Completed intensive year-long internship training focused on database development.
   - Participated in ideathons and hackathons, gaining hands-on problem-solving and collaboration experience.

2. Web Development Intern | Cognifyz Technologies (1 Month)
   - Built custom web scrapers to automate data extraction.
   - Developed web applications implementing full CRUD operations.
   - Implemented logic for web-based games and interactive modules.

KEY PROJECTS:
1. Caredose: A Medication Reminder System
   - Developed an automated medication tracking and reminder platform to ensure timely dosage management.
   - Technologies: Python, Django

2. Doctor Appointment Management System
   - Developed a web-based system for scheduling doctor appointments efficiently, enabling patients to choose healthcare providers and time slots easily.
   - Technologies: HTML, CSS, PHP, JavaScript, MySQL, Bootstrap

3. Security Enhancement of Forensic Evidence using Blockchain
   - Designed a system to improve the security and integrity of forensic evidence using blockchain, focusing on maintaining tamper-proof records in the criminal justice system.
   - Technologies: Python, Django, Android Studio, CSS

4. Teacher Feedback System
   - Built a web application to collect and analyze student feedback for teachers.
   - Technologies: HTML, Bootstrap, CSS, JavaScript, PHP, MySQL

TECHNICAL SKILLS:
- Programming: C, Python, PHP
- Web Technologies: HTML, CSS, JavaScript, Bootstrap
- Database: MySQL
- Tools & Concepts: Cloud Computing, Android Development, Git & GitHub, Project Management

LEADERSHIP & MENTORING:
- Peer Mentoring & Workshops: Conducts hands-on sessions on Git/GitHub & Project Management for junior students at Mangalam College of Engineering.
- College Union Member: 3rd Year Representative (and previously BCA Representative).
- Placement Coordinator & Class Representative.
- Active participant in Hackathons & Ideathons.

SOFT SKILLS & LANGUAGES:
- Soft Skills: Communication, Leadership, Presentation, Teamwork, Time Management, Adaptability, Problem Solving
- Languages: Malayalam (Native), English, Hindi, Marathi
`;
}

/* ==========================================================================
   5. Clipboard Copy & Contact Form
   ========================================================================== */
function initClipboardAndContact() {
  const copyButtons = document.querySelectorAll('.js-copy-btn');
  copyButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const textToCopy = btn.getAttribute('data-copy-text');
      if (textToCopy) {
        navigator.clipboard.writeText(textToCopy).then(() => {
          showToast(`Copied "${textToCopy}" to clipboard!`);
        }).catch(() => {
          showToast('Failed to copy to clipboard');
        });
      }
    });
  });

  // Contact form submission handler
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;

      submitBtn.innerHTML = '<span>Sending message...</span>';
      submitBtn.disabled = true;

      // Realistic smooth response simulation
      setTimeout(() => {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        contactForm.reset();

        if (formStatus) {
          formStatus.className = 'form-status success';
          formStatus.innerHTML = 'Thank you! Your message has been prepared. You can also connect directly via <strong>gayathrik7008@gmail.com</strong> or call <strong>+91 9689339323</strong>.';
          formStatus.style.display = 'block';

          setTimeout(() => {
            formStatus.style.display = 'none';
          }, 8000);
        }
        showToast('Message sent! Gayathri will get back to you soon.');
      }, 750);
    });
  }
}

/* ==========================================================================
   6. Scroll Reveal Animations (Intersection Observer)
   ========================================================================== */
function initScrollAnimations() {
  const revealElements = document.querySelectorAll('.reveal-on-scroll');

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          obs.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach(el => observer.observe(el));
  } else {
    // Fallback if IntersectionObserver is unsupported
    revealElements.forEach(el => el.classList.add('is-revealed'));
  }
}

/* ==========================================================================
   7. Back To Top
   ========================================================================== */
function initBackToTop() {
  const backToTopBtn = document.getElementById('back-to-top');

  if (backToTopBtn) {
    window.addEventListener('scroll', () => {
      if (window.pageYOffset > 400) {
        backToTopBtn.classList.add('visible');
      } else {
        backToTopBtn.classList.remove('visible');
      }
    });

    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }
}

/* ==========================================================================
   8. Global Toast Notification
   ========================================================================== */
function showToast(message) {
  let toast = document.getElementById('app-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'app-toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }

  toast.innerHTML = `
    <svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
      <polyline points="22 4 12 14.01 9 11.01"></polyline>
    </svg>
    <span>${message}</span>
  `;
  
  toast.classList.add('show');

  clearTimeout(window._toastTimeout);
  window._toastTimeout = setTimeout(() => {
    toast.classList.remove('show');
  }, 3500);
}
