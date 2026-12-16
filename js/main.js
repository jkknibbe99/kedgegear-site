/**
 * Kedge Gear Landing Page Interactions
 * - Floating header scroll state
 * - Subtle hero backdrop parallax (disabled on prefers-reduced-motion)
 * - Waitlist form validation, honeypot, Google Forms submission, and mailto fallback
 */

(function () {
  'use strict';

  const header = document.getElementById('site-header');
  const heroSection = document.getElementById('top');
  const heroBgImg = document.getElementById('hero-bg-img');

  const waitlistForm = document.getElementById('waitlist-form');
  const emailInput = document.getElementById('waitlist-email');
  const noteInput = document.getElementById('waitlist-note');
  const honeypotInput = document.getElementById('waitlist-website');
  const submitBtn = document.getElementById('waitlist-submit');
  const formStatus = document.getElementById('form-status');
  const footerYear = document.getElementById('footer-year');

  const GOOGLE_FORM = {
    actionUrl: 'https://docs.google.com/forms/d/e/1FAIpQLScnAdLJYNM7vF5aqVci6Z4crMj4CXs3fMnGlAC-dx__0qO0cQ/formResponse',
    entries: {
      email: 'entry.1475996165',
      interests: 'entry.1155578555',
      note: 'entry.2141863263'
    }
  };

  const INTEREST_LABELS = {
    'autopilot': 'Kedge Autopilot',
    'diy-kits': 'DIY Controller Kits',
    'winches': 'Electric Anchor Winches',
    'rod-holders': 'Rod Holders & Track Hardware',
    'planer-boards': 'Planer Boards',
    'reels': 'Fishing Reels'
  };

  if (footerYear) {
    footerYear.textContent = String(new Date().getFullYear());
  }

  /* 1. Floating Navbar Scroll State & Subtle Hero Parallax */
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let ticking = false;

  function updateScrollEffects() {
    ticking = false;
    const scrollY = window.scrollY || window.pageYOffset || 0;

    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 24);
    }

    if (heroBgImg && heroSection && !prefersReducedMotion.matches) {
      const heroHeight = heroSection.offsetHeight || window.innerHeight;
      if (scrollY <= heroHeight) {
        const offset = Math.min(scrollY * 0.18, 96);
        heroBgImg.style.transform = 'translate3d(0, ' + offset.toFixed(1) + 'px, 0)';
      }
    } else if (heroBgImg) {
      heroBgImg.style.transform = '';
    }
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateScrollEffects);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  updateScrollEffects();

  /* 2. Waitlist Form Handling */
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
        (note ? '\nComments / Notes: ' + note : '') +
        '\n'
      );
      const mailtoHref = 'mailto:support@kedgegear.com?subject=' + mailtoSubject + '&body=' + mailtoBody;

      // Silent spam trap: pretend success without submitting if honeypot field is filled
      if (honeypotInput && honeypotInput.value.trim() !== '') {
        showStatus(
          'success',
          "<strong>You're on the Kedge Gear launch list.</strong> We noted your interest in " +
            escapeHtml(interestsText) + '.'
        );
        waitlistForm.reset();
        return;
      }

      const params = new URLSearchParams();
      params.set(GOOGLE_FORM.entries.email, email);
      params.set(GOOGLE_FORM.entries.interests, interestsText);
      if (note) {
        params.set(GOOGLE_FORM.entries.note, note);
      }

      const originalBtnText = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting...';
      }

      try {
        await fetch(GOOGLE_FORM.actionUrl, {
          method: 'POST',
          mode: 'no-cors',
          body: params
        });

        showStatus(
          'success',
          "<strong>You're on the Kedge Gear launch list.</strong> We noted your interest in " +
            escapeHtml(interestsText) + '.'
        );
        waitlistForm.reset();
      } catch (_err) {
        showStatus(
          'error',
          'We could not submit right now. <a href="' + mailtoHref + '">Send your request via email</a> to support@kedgegear.com.'
        );
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalBtnText;
        }
      }
    });
  }
})();
