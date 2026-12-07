/* =====================================================================
   Download (Android)
   - Phones / tablets: the button shows the beta notice, then opens the download page.
   - Desktop computers: the button is locked (phones and tablets only).
   To change the destination, edit DOWNLOAD_URL below.
   Test on a PC with  ?device=mobile  or  ?device=desktop  at the end of the URL.
   ===================================================================== */
(() => {
  'use strict';

  const DOWNLOAD_URL = 'https://battlearchivedownload.vercel.app/';

  const $ = id => document.getElementById(id);
  const btn = $('dlAndroid'), dlg = $('dl'), go = $('dlGo');
  if (!btn || !dlg || !go) return;
  const root = document.documentElement;
  const label = el => el.querySelector('span:not(.btn__fx)');

  /* ---------- toast (same element the site already uses) ---------- */
  const toastEl = $('toast'); let toastT = 0;
  const toast = msg => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('is-on'), 3800);
  };

  /* ---------- is this a phone / tablet? ---------- */
  const detect = () => {
    const ua = navigator.userAgent || '';
    const force = new URLSearchParams(location.search).get('device');
    if (force === 'mobile') return true;
    if (force === 'desktop') return false;
    if (/Android|iPhone|iPad|iPod|Mobile|Tablet|Silk|Kindle|PlayBook|BlackBerry|IEMobile|Opera Mini/i.test(ua)) return true;
    if (navigator.userAgentData && navigator.userAgentData.mobile === true) return true;
    if (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1) return true;   // iPadOS poses as a Mac
    // "Desktop site" mode on a tablet: touch-only device with no mouse
    return navigator.maxTouchPoints > 0 && matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches;
  };
  const allowed = detect();

  if (!allowed) {
    btn.classList.add('btn--ghost', 'is-locked');
    btn.setAttribute('aria-disabled', 'true');
    label(btn).textContent = 'Phone & tablet only';
  }

  /* ---------- dialog ---------- */
  let lastFocus = null;
  const focusables = () => Array.from(dlg.querySelectorAll('button'));

  function openDialog() {
    lastFocus = document.activeElement;
    dlg.setAttribute('aria-hidden', 'false');
    root.classList.add('dl-open');
    requestAnimationFrame(() => { dlg.classList.add('is-open'); go.focus({ preventScroll: true }); });
  }
  function closeDialog() {
    dlg.classList.remove('is-open');
    dlg.setAttribute('aria-hidden', 'true');
    root.classList.remove('dl-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  btn.addEventListener('click', () => {
    if (!allowed) { toast('The Android build can only be downloaded on a phone or tablet. Open this page on your device.'); return; }
    openDialog();
  });
  dlg.addEventListener('click', e => { if (e.target.closest('[data-dl-close]')) closeDialog(); });
  addEventListener('keydown', e => {
    if (!dlg.classList.contains('is-open')) return;
    if (e.key === 'Escape') { e.stopPropagation(); closeDialog(); return; }
    if (e.key === 'Tab') {                              // keep focus inside the dialog
      const f = focusables(); if (!f.length) return;
      const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  }, true);

  go.addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = DOWNLOAD_URL; a.target = '_blank'; a.rel = 'noopener noreferrer';
    document.body.appendChild(a); a.click(); a.remove();
    closeDialog();
  });
})();
