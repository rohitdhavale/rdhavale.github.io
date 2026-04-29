/*
  File: js/recipes.js
  Purpose: Recipes page logic. Renders recipe cards from a mock data
           array and opens a modal dialog with full details (ingredients
           + steps) when a card is clicked. Supports keyboard activation
           and closing via Esc / backdrop click / close button.
*/

(function () {
  'use strict';

  var $ = (window.SIC && window.SIC.$) || function (s, r) {
    return (r || document).querySelector(s);
  };

  // MOCK: recipe catalog. Replace with real data later.
  var RECIPES = [
    {
      id: 'strawberry-cloud',
      name: 'Strawberry Cloud',
      color: 'var(--color-primary)',
      meta: 'Prep 10m · Freeze 4h',
      desc: 'A pillowy strawberry base with a swirl of vanilla bean.',
      yields: '1 quart',
      ingredients: [
        '2 cups fresh strawberries, hulled',
        '1 cup heavy cream',
        '1 cup whole milk',
        '3/4 cup granulated sugar',
        '1 vanilla bean, split and scraped',
        'Pinch of salt'
      ],
      steps: [
        'Macerate strawberries with 1/4 cup sugar for 30 minutes.',
        'Whisk cream, milk, remaining sugar, vanilla seeds, and salt until sugar dissolves.',
        'Puree macerated strawberries and stir into the cream base.',
        'Chill mixture for at least 2 hours.',
        'Churn in an ice cream maker per manufacturer instructions.',
        'Transfer to a container and freeze for 4 hours before serving.'
      ]
    },
    {
      id: 'mint-meadow',
      name: 'Mint Meadow',
      color: 'var(--color-secondary)',
      meta: 'Prep 15m · Freeze 6h',
      desc: 'Fresh mint steeped in cream, finished with dark chocolate flecks.',
      yields: '1 quart',
      ingredients: [
        '1 1/2 cups heavy cream',
        '1 1/2 cups whole milk',
        '3/4 cup sugar',
        '1 cup fresh mint leaves, lightly bruised',
        '4 large egg yolks',
        '3 oz dark chocolate, finely chopped'
      ],
      steps: [
        'Warm cream, milk, and mint over low heat until just steaming. Steep 30 minutes off heat.',
        'Strain out mint, pressing to extract flavor. Return liquid to pan.',
        'Whisk yolks with sugar; temper with warm cream, then cook to 170°F (76°C).',
        'Strain custard, chill thoroughly (at least 4 hours).',
        'Churn until thickened, then fold in chopped chocolate.',
        'Freeze for at least 6 hours to firm up.'
      ]
    },
    {
      id: 'peach-sunset',
      name: 'Peach Sunset',
      color: 'var(--color-accent)',
      meta: 'Prep 12m · Freeze 5h',
      desc: 'Roasted peaches folded into a brown-sugar custard.',
      yields: '1 quart',
      ingredients: [
        '4 ripe peaches, halved and pitted',
        '1/2 cup brown sugar, divided',
        '1 1/2 cups heavy cream',
        '1 cup whole milk',
        '4 egg yolks',
        '1 tsp vanilla extract',
        'Pinch of cinnamon'
      ],
      steps: [
        'Roast peaches cut-side up with 1/4 cup brown sugar at 400°F (200°C) for 20 minutes.',
        'Cool, peel, and mash roughly — reserve juices.',
        'Whisk yolks with remaining brown sugar; temper with warmed cream and milk.',
        'Cook custard to 170°F (76°C); stir in vanilla and cinnamon.',
        'Chill custard, then fold in roasted peaches and reserved juices.',
        'Churn and freeze at least 5 hours.'
      ]
    },
    {
      id: 'lavender-honey',
      name: 'Lavender Honey',
      color: 'var(--color-accent-2)',
      meta: 'Prep 10m · Freeze 5h',
      desc: 'Floral lavender, local honey, a whisper of lemon zest.',
      yields: '1 quart',
      ingredients: [
        '2 cups heavy cream',
        '1 cup whole milk',
        '1/2 cup local honey',
        '2 tbsp dried culinary lavender',
        '4 egg yolks',
        'Zest of 1 lemon',
        'Pinch of salt'
      ],
      steps: [
        'Heat cream, milk, and lavender until steaming; steep 20 minutes.',
        'Strain out lavender. Whisk in honey and salt.',
        'Temper egg yolks with warm cream, return to pan, cook to 170°F (76°C).',
        'Stir in lemon zest. Strain and chill at least 4 hours.',
        'Churn until thick. Transfer and freeze 5 hours.',
        'Serve with an extra drizzle of honey, if you like.'
      ]
    }
  ];

  /** Build a single recipe card element. The whole card is clickable. */
  function buildCard(recipe) {
    var li = document.createElement('li');
    li.className = 'card card--clickable';
    li.setAttribute('data-id', recipe.id);
    li.setAttribute('role', 'button');
    li.setAttribute('tabindex', '0');
    li.setAttribute('aria-label', 'View recipe: ' + recipe.name);

    var media = document.createElement('div');
    media.className = 'card__media';
    media.setAttribute('aria-hidden', 'true');
    media.style.background = recipe.color;

    var body = document.createElement('div');
    body.className = 'card__body';

    var title = document.createElement('h2');
    title.className = 'card__title';
    title.textContent = recipe.name;

    var meta = document.createElement('p');
    meta.className = 'card__meta';
    meta.textContent = recipe.meta;

    var desc = document.createElement('p');
    desc.className = 'card__desc';
    desc.textContent = recipe.desc;

    var hint = document.createElement('p');
    hint.className = 'card__hint';
    hint.textContent = 'View recipe →';

    body.appendChild(title);
    body.appendChild(meta);
    body.appendChild(desc);
    body.appendChild(hint);

    li.appendChild(media);
    li.appendChild(body);
    return li;
  }

  /** Populate the modal dialog with the selected recipe's details. */
  function fillModal(recipe) {
    var dialog = $('#recipe-dialog');
    if (!dialog) return;

    $('#recipe-dialog-title').textContent = recipe.name;
    $('#recipe-dialog-meta').textContent  = recipe.meta + ' · Yields ' + recipe.yields;
    $('#recipe-dialog-desc').textContent  = recipe.desc;

    var media = $('#recipe-dialog-media');
    if (media) media.style.background = recipe.color;

    var ing = $('#recipe-dialog-ingredients');
    ing.textContent = '';
    recipe.ingredients.forEach(function (item) {
      var li = document.createElement('li');
      li.textContent = item;
      ing.appendChild(li);
    });

    var steps = $('#recipe-dialog-steps');
    steps.textContent = '';
    recipe.steps.forEach(function (step) {
      var li = document.createElement('li');
      li.textContent = step;
      steps.appendChild(li);
    });
  }

  /** Open the dialog (uses native <dialog>; falls back to .is-open class). */
  function openDialog() {
    var dialog = $('#recipe-dialog');
    if (!dialog) return;
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
      dialog.classList.add('is-open');
    }
    document.body.classList.add('has-modal');
  }

  function closeDialog() {
    var dialog = $('#recipe-dialog');
    if (!dialog) return;
    if (typeof dialog.close === 'function') {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
      dialog.classList.remove('is-open');
    }
    document.body.classList.remove('has-modal');
  }

  function findRecipe(id) {
    for (var i = 0; i < RECIPES.length; i++) {
      if (RECIPES[i].id === id) return RECIPES[i];
    }
    return null;
  }

  function initGrid() {
    var grid = $('#recipe-grid');
    if (!grid) return;

    var frag = document.createDocumentFragment();
    RECIPES.forEach(function (r) { frag.appendChild(buildCard(r)); });
    grid.appendChild(frag);

    function activate(target) {
      var card = target.closest && target.closest('.card[data-id]');
      if (!card) return;
      var recipe = findRecipe(card.getAttribute('data-id'));
      if (!recipe) return;
      fillModal(recipe);
      openDialog();
    }

    grid.addEventListener('click', function (e) { activate(e.target); });
    grid.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        if (e.target.classList && e.target.classList.contains('card')) {
          e.preventDefault();
          activate(e.target);
        }
      }
    });
  }

  function initDialog() {
    var dialog = $('#recipe-dialog');
    if (!dialog) return;

    var closeBtn = $('#recipe-dialog-close');
    if (closeBtn) closeBtn.addEventListener('click', closeDialog);

    // Close when clicking the backdrop (outside the inner content).
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) closeDialog();
    });

    // Native <dialog> emits 'close' on Esc; sync body state.
    dialog.addEventListener('close', function () {
      document.body.classList.remove('has-modal');
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initGrid();
    initDialog();
  });
})();
