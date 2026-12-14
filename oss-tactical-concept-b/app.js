/* ==========================================================================
   OSS TACTICAL — INTERACTIVE UTILITIES & CALM MOTION
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Sticky Header Elevation & Mobile Drawer */
  const header = document.getElementById('site-header');
  const menuBtn = document.getElementById('mobile-menu-btn');
  const drawer = document.getElementById('mobile-drawer');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 24) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }, { passive: true });

  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      const isOpen = drawer.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(isOpen));
      drawer.setAttribute('aria-hidden', String(!isOpen));
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        drawer.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
        drawer.setAttribute('aria-hidden', 'true');
      });
    });
  }

  /* 2. Calm Scroll Reveal & Animated Counters */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revealObs = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          entry.target.querySelectorAll('[data-count]').forEach((counter) => {
            const target = parseInt(counter.getAttribute('data-count'), 10);
            if (!isNaN(target) && !counter.dataset.animated) {
              counter.dataset.animated = '1';
              let current = 0;
              const step = Math.max(1, Math.ceil(target / 24));
              const tick = () => {
                current = Math.min(target, current + step);
                counter.textContent = current;
                if (current < target) requestAnimationFrame(tick);
              };
              requestAnimationFrame(tick);
            }
          });
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

    revealEls.forEach((el) => revealObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* 3. Interactive Course Category Filter */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const courseCards = document.querySelectorAll('.course-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');
      filterBtns.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      courseCards.forEach((card) => {
        const categories = (card.getAttribute('data-category') || '').split(' ');
        if (filter === 'all' || categories.includes(filter)) {
          card.classList.remove('hidden-card');
        } else {
          card.classList.add('hidden-card');
        }
      });
    });
  });

  /* 4. Course Select Buttons -> Pre-fill Booking Form & Smooth Scroll */
  const courseSelect = document.getElementById('course-select');
  const notesField = document.getElementById('student-notes');
  const formatSelect = document.getElementById('session-format');

  document.querySelectorAll('.select-course-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const chosen = btn.getAttribute('data-course');
      if (courseSelect && chosen) {
        courseSelect.value = chosen;
      }
      document.getElementById('schedule').scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => {
        document.getElementById('student-name')?.focus();
      }, 450);
    });
  });

  /* 5. Interactive Church Security Scope Builder (with aria-pressed) */
  const scopeChips = document.querySelectorAll('#church-scope-chips .scope-chip');
  scopeChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const isSelected = chip.classList.toggle('selected');
      chip.setAttribute('aria-pressed', String(isSelected));
    });
  });

  const applyScopeBtn = document.getElementById('apply-church-scope');
  if (applyScopeBtn) {
    applyScopeBtn.addEventListener('click', () => {
      const selectedScopes = Array.from(document.querySelectorAll('#church-scope-chips .scope-chip.selected'))
        .map((el) => el.getAttribute('data-scope'));

      if (courseSelect) courseSelect.value = 'Church Security Training & Consulting';
      if (formatSelect) formatSelect.value = 'Church Safety Team / Ministry';
      if (notesField) {
        notesField.value = selectedScopes.length
          ? `Interested in Church Security Consulting:\n- ${selectedScopes.join('\n- ')}\n\nCongregation / team size: `
          : 'Interested in a confidential Church Security Consulting conversation.';
      }
      document.getElementById('schedule').scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => document.getElementById('student-name')?.focus(), 450);
    });
  }

  /* 6. Mon / Wed / Sat Interactive Day Selector Sync (with aria-pressed) */
  const dayBtns = document.querySelectorAll('#day-selector .day-select-btn');
  const preferredDaySelect = document.getElementById('preferred-day');

  dayBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const day = btn.getAttribute('data-day');
      dayBtns.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      if (preferredDaySelect && day) {
        preferredDaySelect.value = day;
      }
    });
  });

  if (preferredDaySelect) {
    preferredDaySelect.addEventListener('change', () => {
      dayBtns.forEach((b) => {
        const match = b.getAttribute('data-day') === preferredDaySelect.value;
        b.classList.toggle('active', match);
        b.setAttribute('aria-pressed', String(match));
      });
    });
  }

  /* 7. Desktop + Mobile Safe Booking Request Builder */
  const bookingForm = document.getElementById('booking-form');
  const confirmationBox = document.getElementById('booking-confirmation');
  const confirmationText = document.getElementById('confirmation-text');
  const preparedMessageBox = document.getElementById('prepared-message-box');
  const smsDirectLink = document.getElementById('sms-direct-link');
  const copyRequestBtn = document.getElementById('copy-request-btn');
  let lastPreparedMessage = '';

  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('student-name').value.trim();
      const phone = document.getElementById('student-phone').value.trim();
      const email = document.getElementById('student-email').value.trim();
      const day = preferredDaySelect ? preferredDaySelect.value : 'Flexible';
      const course = courseSelect ? courseSelect.value : 'Firearms Training';
      const format = formatSelect ? formatSelect.value : 'Private 1-on-1 Session';
      const notes = notesField ? notesField.value.trim() : '';

      const lines = [
        `Hi Tim, my name is ${name}.`,
        `Phone: ${phone}` + (email ? ` | Email: ${email}` : ''),
        `Course: ${course} (${format})`,
        `Preferred Day: ${day}`
      ];
      if (notes) lines.push(`Notes: ${notes}`);

      lastPreparedMessage = lines.join('\n');

      if (preparedMessageBox) preparedMessageBox.textContent = lastPreparedMessage;
      if (smsDirectLink) {
        smsDirectLink.href = `sms:3605560696?&body=${encodeURIComponent(lastPreparedMessage)}`;
      }
      if (confirmationText) {
        confirmationText.textContent = `Thank you, ${name}. Copy the message below to text or email Tim, tap Text Tim on mobile, or call him directly at (360) 556-0696.`;
      }
      if (confirmationBox) {
        confirmationBox.classList.add('visible');
        confirmationBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }

  if (copyRequestBtn) {
    copyRequestBtn.addEventListener('click', () => {
      if (!lastPreparedMessage) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(lastPreparedMessage).then(() => {
          copyRequestBtn.textContent = 'Copied to Clipboard';
          setTimeout(() => { copyRequestBtn.textContent = 'Copy Message'; }, 2400);
        });
      }
    });
  }

  /* 8. FAQ Accordion */
  document.querySelectorAll('.faq-item').forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    const body = item.querySelector('.faq-body');
    if (!trigger || !body) return;

    trigger.addEventListener('click', () => {
      const isOpen = item.classList.toggle('open');
      trigger.setAttribute('aria-expanded', String(isOpen));
      body.style.maxHeight = isOpen ? body.scrollHeight + 'px' : '0px';
    });
  });

  /* 9. Field Notes Article Reader Modal (with focus restoration & aria-hidden) */
  const articles = {
    constitutional: {
      cat: 'Georgia Law & Responsibility',
      title: 'Constitutional Carry & The Responsibility to Train',
      paragraphs: [
        'Georgia allows eligible citizens to carry a concealed handgun without a state permit. While that right is valued across our community, carrying a firearm brings a serious moral and legal responsibility.',
        'Knowing how to safely operate your firearm is only half the equation. You must also understand when deadly force is legally justified under Georgia law, and when it is not. In a stressful moment, you fall back to your trained habits.',
        'At OSS Tactical, every class pairs calm, practical marksmanship with clear discussion of self-defense law so you leave knowing how to protect your family safely, legally, and morally.'
      ]
    },
    trigger: {
      cat: 'Marksmanship',
      title: 'Diagnosing Trigger Control in 3 to 5 Shots',
      paragraphs: [
        'Reading a paper target chart is one thing; watching a shooter on the line and identifying the exact habit pushing shots off center is another. That diagnostic eye comes only from decades of coaching.',
        'Many newer shooters unintentionally squeeze the entire strong hand instead of isolating the trigger finger, or anticipate recoil right before the shot breaks. Without calm, immediate feedback, firing hundreds of rounds only repeats the same habit.',
        'In a private 1-on-1 session, Tim typically identifies the root cause within three to five shots and adapts his coaching so you see steady improvement on your very first range day.'
      ]
    },
    dryfire: {
      cat: 'Home Practice',
      title: 'Safe Dry-Fire Discipline Between Range Days',
      paragraphs: [
        'You do not need to burn through expensive cases of ammunition every week to stay sharp. Ten focused minutes of dry-fire practice at home, performed strictly with a verified unloaded firearm and zero ammunition in the room, builds reliable trigger control and sight alignment.',
        'Focus on one fundamental at a time: a consistent grip, a clean presentation to eye level, and a smooth trigger press where the front sight stays still. Quality repetitions always beat rushed range trips.'
      ]
    },
    revolver: {
      cat: 'Equipment Advice',
      title: 'Revolver or Semi-Automatic for Self-Defense?',
      paragraphs: [
        'One of the most common questions new students ask is whether to choose a revolver or a semi-automatic pistol. There is no single right answer for everyone. The right choice depends on hand strength, comfort with controls, carry method, and willingness to practice.',
        'Revolvers offer mechanical simplicity with no slide to rack, though their double-action trigger pull is heavier and capacity is lower. Modern semi-automatics offer higher capacity, lighter triggers, and faster reloads, while requiring practice clearing occasional malfunctions.',
        'If you are still deciding what to buy, reach out to Tim before visiting the gun counter. He is glad to help you choose a reliable firearm that fits your hand and your purpose.'
      ]
    }
  };

  const modal = document.getElementById('article-modal');
  const modalCat = document.getElementById('modal-category');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalClose = document.getElementById('modal-close');
  const modalBookBtn = document.getElementById('modal-book-btn');
  let lastFocusedTrigger = null;

  const closeModal = () => {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    if (lastFocusedTrigger) {
      lastFocusedTrigger.focus();
      lastFocusedTrigger = null;
    }
  };

  document.querySelectorAll('.article-card[data-article]').forEach((card) => {
    card.addEventListener('click', () => {
      const key = card.getAttribute('data-article');
      const data = articles[key];
      if (!data || !modal) return;
      lastFocusedTrigger = card;
      modalCat.textContent = data.cat;
      modalTitle.textContent = data.title;
      modalBody.innerHTML = data.paragraphs.map((p) => `<p>${p}</p>`).join('');
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      if (modalClose) modalClose.focus();
    });
  });

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modalBookBtn) modalBookBtn.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && modal.classList.contains('open')) closeModal();
  });

  /* 10. Footer Year */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
