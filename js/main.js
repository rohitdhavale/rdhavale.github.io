/*
  File: js/main.js
  Purpose: Shared behavior loaded on every page of the Super Ice Creams
           wireframe portal. Handles:
             - Mobile nav toggle (hamburger) with ARIA state
             - Footer year stamp
             - Small DOM helpers exposed on window.SIC for page scripts
*/

(function () {
  'use strict';

  /* ----- Tiny DOM helpers (shared with page scripts) ----- */
  function $(selector, root) {
    return (root || document).querySelector(selector);
  }
  function $all(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  /* ----- Mobile nav toggle ----- */
  function initNavToggle() {
    var btn = $('.nav-toggle');
    var nav = $('#primary-nav');
    if (!btn || !nav) return;

    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  /* ----- Footer year ----- */
  function initFooterYear() {
    var el = document.getElementById('year');
    if (el) el.textContent = String(new Date().getFullYear());
  }

  /* ----- Boot ----- */
  document.addEventListener('DOMContentLoaded', function () {
    initNavToggle();
    initFooterYear();
  });

  /* Expose tiny helpers for page-specific scripts */
  window.SIC = window.SIC || {};
  window.SIC.$   = $;
  window.SIC.$all = $all;
})();
