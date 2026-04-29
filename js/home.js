/*
  File: js/home.js
  Purpose: Home page logic — renders a small "featured flavors" preview
           on the landing page using a MOCK subset of the menu data.
           Kept intentionally separate from menu.js to keep page scripts
           focused; in a real build these would share a data module.
*/

(function () {
  'use strict';

  // MOCK: featured flavors shown on the home page (subset of full menu).
  var FEATURED = [
    { name: 'Strawberry Cloud',
      desc: 'Pillowy strawberry base, swirled with vanilla bean.',
      color: '#FF8FAB' },
    { name: 'Mint Meadow',
      desc: 'Fresh mint cream with dark chocolate flecks.',
      color: '#A0E7E5' },
    { name: 'Peach Sunset',
      desc: 'Roasted peaches in a brown-sugar custard.',
      color: '#FFD6A5' }
  ];

  function buildFeaturedCard(f) {
    var li = document.createElement('li');
    li.className = 'card';

    var media = document.createElement('div');
    media.className = 'card__media';
    media.setAttribute('aria-hidden', 'true');
    media.style.background = f.color;

    var body = document.createElement('div');
    body.className = 'card__body';

    var h = document.createElement('h3');
    h.className = 'card__title';
    h.textContent = f.name;

    var p = document.createElement('p');
    p.className = 'card__desc';
    p.textContent = f.desc;

    body.appendChild(h);
    body.appendChild(p);
    li.appendChild(media);
    li.appendChild(body);
    return li;
  }

  document.addEventListener('DOMContentLoaded', function () {
    var list = document.getElementById('featured-list');
    if (!list) return;
    var frag = document.createDocumentFragment();
    FEATURED.forEach(function (f) { frag.appendChild(buildFeaturedCard(f)); });
    list.appendChild(frag);
  });
})();
