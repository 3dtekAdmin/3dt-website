/**
 * Third Dimension Tek — Interactive Site Logic (v2)
 * -------------------------------------------------
 * Centralized SITE_CONFIG at the top makes updating your Twilio 519 number
 * or AI scheduling link a 5-second edit once compliance finishes.
 */

const SITE_CONFIG = {
  // Replace once Twilio Canadian compliance approves your 519/226 number
  phoneDisplay: '{Provisioning}',
  phoneHref: '', // e.g., 'tel:+15195550133'
  apiEndpoint: '/api/intake'
};

document.addEventListener('DOMContentLoaded', () => {
  // Copyright year (locked to 2027 launch year minimum, auto-advances in 2028+)
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = Math.max(2027, new Date().getFullYear());

  // Phone config display
  const phoneEl = document.getElementById('displayPhone');
  if (phoneEl) {
    if (SITE_CONFIG.phoneHref) {
      phoneEl.innerHTML = `<a href="${SITE_CONFIG.phoneHref}">${SITE_CONFIG.phoneDisplay}</a>`;
    } else {
      phoneEl.textContent = SITE_CONFIG.phoneDisplay;
    }
  }

  // Mobile Menu Toggle
  const menuBtn = document.getElementById('mobileMenuBtn');
  const mobileNav = document.getElementById('mobileNav');
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', () => {
      const isHidden = mobileNav.hasAttribute('hidden');
      if (isHidden) {
        mobileNav.removeAttribute('hidden');
        menuBtn.setAttribute('aria-expanded', 'true');
      } else {
        mobileNav.setAttribute('hidden', '');
        menuBtn.setAttribute('aria-expanded', 'false');
      }
    });

    mobileNav.querySelectorAll('.mobile-link').forEach((link) => {
      link.addEventListener('click', () => {
        mobileNav.setAttribute('hidden', '');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Division Form Switching
  const divRadios = document.querySelectorAll('.div-radio');
  const divFieldBlocks = {
    div1: document.getElementById('fields-div1'),
    div2: document.getElementById('fields-div2'),
    div3: document.getElementById('fields-div3')
  };

  function selectDivisionInForm(divKey, optionalPackage) {
    const mapVal = {
      div1: 'DIV.01 Field Systems',
      div2: 'DIV.02 Digital Studio',
      div3: 'DIV.03 Hardware & PCB Lab'
    };
    const targetValue = mapVal[divKey] || mapVal.div1;

    divRadios.forEach((label) => {
      const input = label.querySelector('input');
      const match = input.value === targetValue;
      input.checked = match;
      label.classList.toggle('active', match);
    });

    Object.entries(divFieldBlocks).forEach(([key, block]) => {
      if (!block) return;
      if (key === divKey) {
        block.removeAttribute('hidden');
      } else {
        block.setAttribute('hidden', '');
      }
    });

    if (optionalPackage && divKey === 'div2') {
      const pkgSelect = document.getElementById('digitalPackage');
      if (pkgSelect) pkgSelect.value = optionalPackage;
    }
  }

  divRadios.forEach((label) => {
    label.addEventListener('click', () => {
      const val = label.querySelector('input').value;
      if (val.includes('DIV.02')) selectDivisionInForm('div2');
      else if (val.includes('DIV.03')) selectDivisionInForm('div3');
      else selectDivisionInForm('div1');
    });
  });

  // Jump-to-Intake buttons across the page
  document.querySelectorAll('.jump-intake').forEach((btn) => {
    btn.addEventListener('click', () => {
      const divKey = btn.dataset.selectDiv || 'div1';
      const pkg = btn.dataset.package || '';
      selectDivisionInForm(divKey, pkg);
      const intakeSection = document.getElementById('intake');
      if (intakeSection) intakeSection.scrollIntoView({ behavior: 'smooth' });
    });
  });

  // DIV.01 Quick-Issue Shortcut Chips (pre-selects DIV.01 + service + starter text)
  document.querySelectorAll('.issue-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      selectDivisionInForm('div1');
      const svcSelect = document.getElementById('fieldServiceType');
      const detailsBox = document.getElementById('details');
      if (svcSelect && chip.dataset.service) {
        svcSelect.value = chip.dataset.service;
      }
      if (detailsBox && chip.dataset.prefill && !detailsBox.value.trim()) {
        detailsBox.value = chip.dataset.prefill;
      }
      const intakeSection = document.getElementById('intake');
      if (intakeSection) intakeSection.scrollIntoView({ behavior: 'smooth' });
    });
  });

  // Preferred Reply Method Pills
  const replyPills = document.querySelectorAll('.reply-pill');
  replyPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      replyPills.forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      pill.querySelector('input').checked = true;
    });
  });

  // PCB Photo Validation Feedback
  const photoInput = document.getElementById('pcbPhotos');
  const fileFeedback = document.getElementById('fileFeedback');
  if (photoInput && fileFeedback) {
    photoInput.addEventListener('change', () => {
      const files = Array.from(photoInput.files || []);
      if (files.length === 0) {
        fileFeedback.textContent = '';
        return;
      }
      if (files.length > 4) {
        fileFeedback.textContent = 'Please attach up to 4 clear photos (top/bottom PCB views).';
        photoInput.value = '';
        return;
      }
      const oversized = files.find((f) => f.size > 5 * 1024 * 1024);
      if (oversized) {
        fileFeedback.textContent = `"${oversized.name}" exceeds the 5 MB per-photo limit.`;
        photoInput.value = '';
        return;
      }
      fileFeedback.textContent = `${files.length} photo(s) staged for triage: ${files.map((f) => f.name).join(', ')}`;
    });
  }

  // Form Submission (Cloudflare Pages Function -> Apps Script Gmail/Sheets)
  const form = document.getElementById('intakeForm');
  const statusBox = document.getElementById('formStatus');
  const submitBtn = document.getElementById('submitBtn');

  function showStatus(type, htmlMessage) {
    statusBox.className = `form-status ${type}`;
    statusBox.innerHTML = htmlMessage;
    statusBox.removeAttribute('hidden');
  }

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      statusBox.setAttribute('hidden', '');

      const hp = form.querySelector('#companyWebsite');
      if (hp && hp.value.trim() !== '') {
        showStatus('success', 'Thank you — your request has been received.');
        form.reset();
        return;
      }

      const fullName = form.full_name.value.trim();
      const phone = form.phone.value.trim();
      const email = form.email.value.trim();
      const details = form.details.value.trim();

      if (!fullName || !phone || !email || !details) {
        showStatus('error', 'Please fill in your name, phone number, email address, and project/issue details.');
        return;
      }

      const division = form.querySelector('input[name="division"]:checked')?.value || 'DIV.01 Field Systems';
      const replyMethod = form.querySelector('input[name="reply_method"]:checked')?.value || 'Phone Call';
      const photoNames = photoInput && photoInput.files
        ? Array.from(photoInput.files).map((f) => f.name)
        : [];

      const payload = {
        division,
        full_name: fullName,
        city_area: form.city_area.value.trim(),
        phone,
        email,
        reply_method: replyMethod,
        details,
        client_type: form.client_type?.value || '',
        service_type: form.service_type?.value || '',
        digital_package: form.digital_package?.value || '',
        existing_url: form.existing_url?.value.trim() || '',
        lab_track: form.lab_track?.value || '',
        board_model: form.board_model?.value.trim() || '',
        photo_names: photoNames
      };

      submitBtn.disabled = true;
      submitBtn.textContent = 'Logging Request...';

      if (window.location.protocol === 'file:') {
        setTimeout(() => {
          showStatus(
            'success',
            `<strong>Local Preview Mode:</strong> Validated <strong>${division}</strong> request for <strong>${fullName}</strong> (Preferred reply: <strong>${replyMethod}</strong>). Once deployed to Cloudflare Pages, this posts securely to your 3DT Request Log Sheet &amp; Gmail alias.`
          );
          submitBtn.disabled = false;
          submitBtn.textContent = 'Submit Request to Specialist Queue';
        }, 350);
        return;
      }

      try {
        const res = await fetch(SITE_CONFIG.apiEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json().catch(() => ({}));

        if (!res.ok || !data.ok) {
          throw new Error(data.error || 'Unable to submit right now.');
        }

        const ticketNote = data.ticketId ? ` (Ticket <strong>${data.ticketId}</strong>)` : '';
        showStatus(
          'success',
          `<strong>Request Logged${ticketNote}!</strong> A Third Dimension Tek specialist will review your <strong>${division}</strong> details and follow up via <strong>${replyMethod}</strong>.`
        );
        form.reset();
        selectDivisionInForm('div1');
        if (fileFeedback) fileFeedback.textContent = '';
      } catch (err) {
        showStatus(
          'error',
          `We couldn't reach the intake server automatically (${err.message}). Please email <a href="mailto:contact@thirddimensiontek.ca" style="color:#00D4FF;text-decoration:underline;">contact@thirddimensiontek.ca</a> directly.`
        );
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit Request to Specialist Queue';
      }
    });
  }
});
