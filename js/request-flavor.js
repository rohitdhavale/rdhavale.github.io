/*
  File: js/request-flavor.js
  Purpose: Handles the "Request a Flavor" page. Validates the user's
           suggestion against a curated list of ice-cream-related
           keywords. On success, the new flavor is persisted to
           localStorage (under SIC.userFlavors) so the Menu page can
           render it alongside the built-in catalog. On failure, a
           friendly retry message is shown.
*/

(function () {
  'use strict';

  var $ = (window.SIC && window.SIC.$) || function (s, r) {
    return (r || document).querySelector(s);
  };

  var STORAGE_KEY = 'sic.userFlavors';

  // Curated keywords that strongly suggest an ice-cream flavor.
  // If any of these words (or word fragments) appear in the user's
  // suggestion, we accept it. Lowercase + simple substring match keeps
  // validation friendly to creative phrasings.
  var FLAVOR_KEYWORDS = [
    // Core dairy / base
    'cream', 'milk', 'custard', 'gelato', 'sorbet', 'sherbet', 'yogurt',
    'mousse', 'pudding',
    // Classics
    'vanilla', 'chocolate', 'cocoa', 'fudge', 'caramel', 'toffee', 'butterscotch',
    'cookie', 'cookies', 'brownie', 'cake', 'cheesecake', 'tiramisu',
    'sprinkle', 'sprinkles', 'meringue',
    // Coffee / tea
    'coffee', 'espresso', 'mocha', 'matcha', 'chai', 'tea', 'latte',
    // Fruits
    'strawberry', 'raspberry', 'blueberry', 'blackberry', 'cherry', 'cranberry',
    'apple', 'pear', 'peach', 'apricot', 'plum', 'banana', 'mango', 'pineapple',
    'coconut', 'lemon', 'lime', 'orange', 'tangerine', 'grapefruit',
    'passion', 'guava', 'papaya', 'kiwi', 'fig', 'date', 'grape', 'melon',
    'watermelon', 'lychee', 'pomegranate', 'fruit', 'berry', 'citrus',
    'avocado', 'rhubarb',
    // Nuts & seeds
    'almond', 'hazelnut', 'pistachio', 'walnut', 'pecan', 'cashew',
    'peanut', 'macadamia', 'sesame',
    // Spices & herbs
    'mint', 'spearmint', 'peppermint', 'basil', 'lavender', 'rose',
    'cinnamon', 'nutmeg', 'cardamom', 'ginger', 'clove', 'saffron',
    'vanilla bean', 'spice',
    // Sweets / mix-ins
    'honey', 'maple', 'syrup', 'praline', 'nougat', 'marshmallow',
    'graham', 'biscuit', 'wafer', 'mochi', 's\'mores', 'smores',
    // Specialties
    'pumpkin', 'sweet potato', 'taro', 'ube', 'red bean', 'black sesame',
    'cookie dough', 'rocky road', 'neapolitan',
    // Generic descriptors that imply dessert
    'sweet', 'sugar', 'roast', 'roasted', 'toasted', 'dark', 'milky',
    'salted', 'creamy', 'vegan'
  ];

  /**
   * Returns true if the suggestion looks like a plausible ice-cream flavor.
   * Strategy: case-insensitive substring match against FLAVOR_KEYWORDS.
   */
  function isLikelyFlavor(text) {
    if (!text) return false;
    var hay = String(text).toLowerCase();
    for (var i = 0; i < FLAVOR_KEYWORDS.length; i++) {
      if (hay.indexOf(FLAVOR_KEYWORDS[i]) !== -1) return true;
    }
    return false;
  }

  /**
   * Normalize the raw input into a flavor record matching the shape
   * used by js/menu.js (id, name, desc, color, tags, isNew).
   */
  function buildFlavorRecord(rawName) {
    var name = rawName.trim().replace(/\s+/g, ' ');
    // Title-case each word for display consistency.
    var pretty = name.replace(/\w\S*/g, function (w) {
      return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
    });
    var id = 'user-' + pretty.toLowerCase().replace(/[^a-z0-9]+/g, '-')
                             .replace(/^-|-$/g, '') + '-' + Date.now();

    // Pick a pastel from the brand palette — rotated by name length.
    var palette = ['#FF8FAB', '#A0E7E5', '#FFD6A5', '#CDB4DB', '#F7B6C7', '#C7E8B0'];
    var color = palette[pretty.length % palette.length];

    return {
      id: id,
      name: pretty,
      desc: 'A community-suggested flavor — coming soon to the case.',
      color: color,
      tags: ['community', 'new'],
      isNew: true
    };
  }

  /** Read previously-saved user flavors from localStorage. */
  function loadUserFlavors() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  /** Persist the user flavors array back to localStorage. */
  function saveUserFlavors(list) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      return true;
    } catch (e) {
      return false;
    }
  }

  /** True if a flavor with the same display name already exists. */
  function isDuplicate(name, list) {
    var n = name.trim().toLowerCase();
    return list.some(function (f) { return f.name.toLowerCase() === n; });
  }

  /** Show inline feedback message in the requested tone. */
  function showFeedback(el, text, tone) {
    if (!el) return;
    el.hidden = false;
    el.textContent = text;
    el.className = 'form-feedback form-feedback--' + tone;
  }

  function initForm() {
    var form     = $('#request-flavor-form');
    var input    = $('#flavor-name');
    var feedback = $('#flavor-feedback');
    if (!form || !input) return;

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var value = (input.value || '').trim();

      if (!value) {
        showFeedback(feedback, 'Please enter a flavor name.', 'error');
        input.focus();
        return;
      }

      if (!isLikelyFlavor(value)) {
        showFeedback(
          feedback,
          'This seems unlikely. Let us check if we can make it available!',
          'warn'
        );
        return;
      }

      var existing = loadUserFlavors();
      if (isDuplicate(value, existing)) {
        showFeedback(
          feedback,
          'Looks like that flavor is already on its way to the menu!',
          'warn'
        );
        return;
      }

      var record = buildFlavorRecord(value);
      existing.push(record);
      var saved = saveUserFlavors(existing);

      if (!saved) {
        showFeedback(
          feedback,
          'We couldn\'t save your suggestion right now. Please try again.',
          'error'
        );
        return;
      }

      showFeedback(
        feedback,
        '"' + record.name + '" has been added to the menu. Thank you!',
        'success'
      );
      form.reset();
    });

    // Clear feedback as soon as the user edits the field again.
    input.addEventListener('input', function () {
      if (feedback && !feedback.hidden) feedback.hidden = true;
    });
  }

  document.addEventListener('DOMContentLoaded', initForm);

  // Expose loader so menu.js can read user-submitted flavors.
  window.SIC = window.SIC || {};
  window.SIC.loadUserFlavors = loadUserFlavors;
})();
