/*
  File: js/menu.js
  Purpose: Menu page logic for the Super Ice Creams wireframe portal.
           Implements the first user story end-to-end:
             "As an ice cream lover, I want to view the menu of all
              available ice cream flavors."
           - Renders a flavor card for every item in the MOCK FLAVORS array
           - Live-filters the grid as the user types in the search bar
           - Updates an aria-live result count and shows an empty state
*/

(function () {
  'use strict';

  // MOCK: flavor catalog used to render the menu. Replace with real data later.
  var FLAVORS = [
    { id: 'strawberry-cloud', name: 'Strawberry Cloud',
      desc: 'Pillowy strawberry base swirled with vanilla bean.',
      color: '#FF8FAB', tags: ['fruit', 'classic'] },
    { id: 'mint-meadow', name: 'Mint Meadow',
      desc: 'Fresh mint cream with dark chocolate flecks.',
      color: '#A0E7E5', tags: ['mint', 'chocolate'] },
    { id: 'peach-sunset', name: 'Peach Sunset',
      desc: 'Roasted peaches in a brown-sugar custard.',
      color: '#FFD6A5', tags: ['fruit', 'seasonal'] },
    { id: 'lavender-honey', name: 'Lavender Honey',
      desc: 'Floral lavender, local honey, hint of lemon zest.',
      color: '#CDB4DB', tags: ['floral', 'honey'] },
    { id: 'cookies-and-cream', name: 'Cookies & Cream',
      desc: 'Crunchy chocolate cookies folded into vanilla.',
      color: '#E9D7C9', tags: ['classic', 'chocolate'] },
    { id: 'mango-tango', name: 'Mango Tango',
      desc: 'Sun-ripe mango sorbet with a chili-lime swirl.',
      color: '#FFC971', tags: ['fruit', 'vegan', 'sorbet'], vegan: true },
    { id: 'blueberry-cheesecake', name: 'Blueberry Cheesecake',
      desc: 'Cheesecake base ribboned with blueberry compote.',
      color: '#B8C5FF', tags: ['fruit', 'dessert'] },
    { id: 'matcha-mochi', name: 'Matcha Mochi',
      desc: 'Stone-ground matcha with chewy mochi bites.',
      color: '#C7E8B0', tags: ['matcha', 'new'], isNew: true },
    { id: 'salted-caramel', name: 'Salted Caramel',
      desc: 'Buttery caramel with a pinch of sea salt.',
      color: '#F4C28A', tags: ['caramel', 'classic'] },
    { id: 'coconut-cloud', name: 'Coconut Cloud',
      desc: 'Toasted coconut on a creamy coconut-milk base.',
      color: '#F2EFE7', tags: ['vegan', 'tropical'], vegan: true },
    { id: 'raspberry-ripple', name: 'Raspberry Ripple',
      desc: 'Vanilla cream rippled with tart raspberry sauce.',
      color: '#F7B6C7', tags: ['fruit', 'classic'] },
    { id: 'chocolate-fudge', name: 'Double Chocolate Fudge',
      desc: 'Rich chocolate base with molten fudge ribbons.',
      color: '#7A4A3A', tags: ['chocolate', 'rich'] },
    { id: 'pistachio-dream', name: 'Pistachio Dream',
      desc: 'Sicilian pistachios stone-ground into a silky cream.',
      color: '#C7E8B0', tags: ['nut', 'classic'] },
    { id: 'birthday-cake', name: 'Birthday Cake',
      desc: 'Vanilla cake batter loaded with rainbow sprinkles.',
      color: '#FCE4F1', tags: ['cake', 'sprinkles', 'new'], isNew: true },
    { id: 'cookie-dough', name: 'Cookie Dough',
      desc: 'Vanilla bean cream packed with chunks of cookie dough.',
      color: '#EAD7B7', tags: ['cookie', 'classic'] },
    { id: 'rocky-road', name: 'Rocky Road',
      desc: 'Chocolate ice cream with marshmallows and toasted almonds.',
      color: '#8C6A5A', tags: ['chocolate', 'nut'] },
    { id: 'banana-split', name: 'Banana Split Swirl',
      desc: 'Banana cream with strawberry and chocolate ribbons.',
      color: '#FFE7A8', tags: ['fruit', 'classic'] },
    { id: 'espresso-bean', name: 'Espresso Bean',
      desc: 'Cold-brew espresso churned with chocolate-covered beans.',
      color: '#6B4A3A', tags: ['coffee', 'rich'] },
    { id: 'pumpkin-spice', name: 'Pumpkin Spice',
      desc: 'Roasted pumpkin with cinnamon, nutmeg, and clove.',
      color: '#F2A65A', tags: ['seasonal', 'spice'] },
    { id: 'cherry-blossom', name: 'Cherry Blossom',
      desc: 'Sakura-infused cream with candied cherries.',
      color: '#FFC9D6', tags: ['floral', 'fruit'] },
    { id: 'lemon-meringue', name: 'Lemon Meringue',
      desc: 'Tart lemon curd folded into toasted meringue cream.',
      color: '#FFF3B0', tags: ['fruit', 'dessert'] },
    { id: 'avocado-lime', name: 'Avocado Lime',
      desc: 'Creamy avocado sorbet with a bright lime finish.',
      color: '#CDE6B5', tags: ['vegan', 'sorbet', 'fruit'], vegan: true },
    { id: 'maple-walnut', name: 'Maple Walnut',
      desc: 'Pure maple syrup cream with crunchy candied walnuts.',
      color: '#D9A874', tags: ['nut', 'classic'] },
    { id: 'black-sesame', name: 'Black Sesame',
      desc: 'Toasted black sesame paste in a silky milk base.',
      color: '#5A5560', tags: ['nut', 'new'], isNew: true },
    { id: 'tiramisu', name: 'Tiramisu',
      desc: 'Mascarpone cream layered with espresso-soaked cookies.',
      color: '#C9A77A', tags: ['coffee', 'dessert'] },
    { id: 'pina-colada', name: 'Piña Colada',
      desc: 'Pineapple and coconut sorbet, beach-day vibes.',
      color: '#FFEFC1', tags: ['vegan', 'tropical', 'sorbet'], vegan: true },
    { id: 'red-velvet', name: 'Red Velvet',
      desc: 'Cocoa-kissed red velvet cake swirled with cream cheese.',
      color: '#E58A8A', tags: ['cake', 'chocolate'] },
    { id: 'ube-coconut', name: 'Ube Coconut',
      desc: 'Purple yam and coconut, vibrant and lightly sweet.',
      color: '#B49ACB', tags: ['tropical', 'new'], isNew: true },
    { id: 'honeycomb-crunch', name: 'Honeycomb Crunch',
      desc: 'Vanilla cream studded with shards of honeycomb toffee.',
      color: '#F8D38A', tags: ['honey', 'classic'] }
  ];

  var $   = (window.SIC && window.SIC.$)   || function (s, r) { return (r || document).querySelector(s); };

  /* Build a single flavor card element. */
  function buildCard(flavor) {
    var li = document.createElement('li');
    li.className = 'card';
    li.setAttribute('data-id', flavor.id);

    var media = document.createElement('div');
    media.className = 'card__media';
    media.setAttribute('aria-hidden', 'true');
    // Set the pastel color inline so each card reflects its flavor swatch
    media.style.background = flavor.color;

    var body = document.createElement('div');
    body.className = 'card__body';

    var title = document.createElement('h3');
    title.className = 'card__title';
    title.textContent = flavor.name;

    var desc = document.createElement('p');
    desc.className = 'card__desc';
    desc.textContent = flavor.desc;

    var tags = document.createElement('div');
    tags.className = 'card__tags';

    if (flavor.isNew) {
      tags.appendChild(makeTag('New', 'tag--new'));
    }
    if (flavor.vegan) {
      tags.appendChild(makeTag('Vegan', 'tag--vegan'));
    }
    (flavor.tags || []).forEach(function (t) {
      // Skip tags we already rendered as badges to avoid visual duplication
      if (t === 'vegan' || t === 'new') return;
      tags.appendChild(makeTag(t));
    });

    body.appendChild(title);
    body.appendChild(desc);
    body.appendChild(tags);

    li.appendChild(media);
    li.appendChild(body);
    return li;
  }

  function makeTag(text, extraClass) {
    var span = document.createElement('span');
    span.className = 'tag' + (extraClass ? ' ' + extraClass : '');
    span.textContent = text;
    return span;
  }

  /* Build a normalized search haystack for a flavor (name + desc + tags). */
  function haystack(flavor) {
    var parts = [flavor.name, flavor.desc].concat(flavor.tags || []);
    if (flavor.vegan) parts.push('vegan');
    if (flavor.isNew) parts.push('new');
    return parts.join(' ').toLowerCase();
  }

  /* Render a list of flavors into the grid; toggle empty state + count. */
  function render(flavors, query) {
    var grid  = $('#flavor-grid');
    var empty = $('#empty-state');
    var count = $('#result-count');
    if (!grid) return;

    grid.textContent = ''; // clear

    if (flavors.length === 0) {
      if (empty) empty.hidden = false;
    } else {
      if (empty) empty.hidden = true;
      var frag = document.createDocumentFragment();
      flavors.forEach(function (f) { frag.appendChild(buildCard(f)); });
      grid.appendChild(frag);
    }

    if (count) {
      var total = FLAVORS.length;
      if (!query) {
        count.textContent = 'Showing all ' + total + ' flavors.';
      } else {
        count.textContent = 'Showing ' + flavors.length + ' of ' + total +
                            ' flavors for "' + query + '".';
      }
    }
  }

  /* Filter flavors by a free-text query (case-insensitive substring). */
  function filter(query) {
    var q = (query || '').trim().toLowerCase();
    if (!q) return FLAVORS.slice();
    return FLAVORS.filter(function (f) { return haystack(f).indexOf(q) !== -1; });
  }

  /* Wire up the search input + clear button. */
  function initSearch() {
    var input = $('#flavor-search');
    var clear = $('#clear-search');
    var resetFromEmpty = $('#reset-from-empty');
    if (!input) return;

    function update() {
      var q = input.value;
      if (clear) clear.hidden = q.length === 0;
      render(filter(q), q);
    }

    input.addEventListener('input', update);

    if (clear) {
      clear.addEventListener('click', function () {
        input.value = '';
        update();
        input.focus();
      });
    }

    if (resetFromEmpty) {
      resetFromEmpty.addEventListener('click', function () {
        input.value = '';
        update();
        input.focus();
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    // Pull in any community-submitted flavors saved from the
    // Request a Flavor page so they appear at the top of the menu.
    var userFlavors = (window.SIC && typeof window.SIC.loadUserFlavors === 'function')
      ? window.SIC.loadUserFlavors()
      : [];
    if (userFlavors.length) {
      // Prepend so newest community flavors are shown first.
      FLAVORS = userFlavors.concat(FLAVORS);
    }

    render(FLAVORS, '');
    initSearch();
  });
})();
