/**
 * Kedge Gear Landing Page Interactions
 * - Sticky header scroll state
 * - Accessible mobile navigation drawer (ARIA + Escape key)
 * - Interactive product category filtering
 * - Product "Get Updates" quick-select wiring into the waitlist form
 * - Waitlist form validation, confirmation UI, mailto fallback, and endpoint hook
 */

(function () {
  'use strict';

  const header = document.getElementById('site-header');
  const navToggle = document.getElementById('nav-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

  const filterButtons = document.querySelectorAll('.filter-btn');
  const productCards = document.querySelectorAll('.product-card');
  const waitlistTriggers = document.querySelectorAll('.js-waitlist-trigger');

  const waitlistForm = document.getElementById('waitlist-form');
  const emailInput = document.getElementById('waitlist-email');
  const noteInput = document.getElementById('waitlist-note');
  const formStatus = document.getElementById('form-status');
  const footerYear = document.getElementById('footer-year');

  // Optional static form backend endpoint (e.g., Formspree or Web3Forms).
  // Leave empty to use local confirmation + pre-filled mailto:hello@kedgegear.com fallback.
  // Example Formspree: const WAITLIST_ENDPOINT = 'https://formspree.io/f/your-form-id';
  const WAITLIST_ENDPOINT = '';

  const INTEREST_LABELS = {
    'autopilot': 'Kedge Autopilot',
    'winches': 'Electric Anchor Winches',
    'rod-holders': 'Machined Rod Holders',
    'planer-boards': 'Planer Boards',
    'track-hardware': 'Modular Track & Mounting Hardware',
    'power-modules': 'Marine Power & Control Modules'
  };

  if (footerYear) {
    footerYear.textContent = String(new Date().getFullYear());
  }

  /* 1. Sticky Navbar Scroll State */
  function syncHeaderScrollState() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 16);
  }

  window.addEventListener('scroll', syncHeaderScrollState, { passive: true });
  syncHeaderScrollState();

  /* 2. Mobile Navigation Drawer */
  function setDrawerOpen(isOpen) {
    if (!navToggle || !mobileDrawer) return;
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    mobileDrawer.hidden = !isOpen;
  }

  if (navToggle && mobileDrawer) {
    navToggle.addEventListener('click', function () {
      const currentlyOpen = navToggle.getAttribute('aria-expanded') === 'true';
      setDrawerOpen(!currentlyOpen);
    });

    mobileNavLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        setDrawerOpen(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
        setDrawerOpen(false);
        navToggle.focus();
      }
    });
  }

  /* 3. Product Category Filtering */
  filterButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      const selectedFilter = button.getAttribute('data-filter') || 'all';

      filterButtons.forEach(function (btn) {
        const isCurrent = btn === button;
        btn.classList.toggle('is-active', isCurrent);
        btn.setAttribute('aria-selected', String(isCurrent));
      });

      productCards.forEach(function (card) {
        const categories = (card.getAttribute('data-category') || '').split(/\s+/);
        const matches = selectedFilter === 'all' || categories.includes(selectedFilter);
        card.hidden = !matches;
      });
    });
  });

  /* 4. Product "Get Updates" Quick-Select Wiring */
  waitlistTriggers.forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      const interestKey = trigger.getAttribute('data-interest');
      if (waitlistForm && interestKey) {
        const targetCheckbox = waitlistForm.querySelector(
          'input[name="interest"][value="' + interestKey + '"]'
        );
        if (targetCheckbox) {
          targetCheckbox.checked = true;
        }
      }

      const contactSection = document.getElementById('contact');
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      if (emailInput) {
        window.setTimeout(function () {
          emailInput.focus({ preventScroll: true });
        }, 350);
      }
    });
  });

  /* 5. Waitlist Form Handling */
  function showStatus(type, htmlContent) {
    if (!formStatus) return;
    formStatus.className = 'form-status ' + (type === 'error' ? 'is-error' : 'is-success');
    formStatus.innerHTML = htmlContent;
    formStatus.hidden = false;
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  if (waitlistForm && emailInput) {
    emailInput.addEventListener('input', function () {
      emailInput.removeAttribute('aria-invalid');
    });

    waitlistForm.addEventListener('submit', async function (event) {
      event.preventDefault();

      const email = emailInput.value.trim();
      const note = noteInput ? noteInput.value.trim() : '';
      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!emailValid) {
        emailInput.setAttribute('aria-invalid', 'true');
        showStatus('error', 'Please enter a valid email address so we can notify you at launch.');
        emailInput.focus();
        return;
      }

      const checkedBoxes = Array.from(
        waitlistForm.querySelectorAll('input[name="interest"]:checked')
      );
      const selectedInterests = checkedBoxes.map(function (box) {
        return INTEREST_LABELS[box.value] || box.value;
      });

      const interestsText = selectedInterests.length
        ? selectedInterests.join(', ')
        : 'General Kedge Gear Launch Updates';

      const mailtoSubject = encodeURIComponent('Kedge Gear Launch List: ' + interestsText);
      const mailtoBody = encodeURIComponent(
        'Email: ' + email +
        '\nInterested In: ' + interestsText +
        (note ? '\nBoat / Motor Setup: ' + note : '') +
        '\n'
      );
      const mailtoHref = 'mailto:hello@kedgegear.com?subject=' + mailtoSubject + '&body=' + mailtoBody;

      // Hook for Formspree / Web3Forms endpoint when configured
      if (WAITLIST_ENDPOINT) {
        try {
          const response = await fetch(WAITLIST_ENDPOINT, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            },
            body: JSON.stringify({
              email: email,
              interests: selectedInterests,
              note: note
            })
          });

          if (!response.ok) {
            throw new Error('Request failed with status ' + response.status);
          }

          showStatus(
            'success',
            '<strong>You are on the Kedge Gear launch list.</strong> We noted your interest in ' +
              escapeHtml(interestsText) + '.'
          );
          waitlistForm.reset();
          return;
        } catch (_err) {
          showStatus(
            'error',
            'We could not reach the signup endpoint right now. <a href="' + mailtoHref + '">Send your request via email</a> to hello@kedgegear.com.'
          );
          return;
        }
      }

      showStatus(
        'success',
        '<strong>Request prepared for ' + escapeHtml(email) + '.</strong> Interest noted: ' +
          escapeHtml(interestsText) +
          '. Static launch confirmation recorded — <a href="' + mailtoHref + '">open pre-filled email to hello@kedgegear.com</a> to send directly.'
      );
    });
  }
})();
