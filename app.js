(() => {
  'use strict';

  const D = window.STUDIO_DATA;
  const $ = id => document.getElementById(id);
  const itemIds = Object.keys(D.items);
  const state = {
    machine: D.defaultMachine,
    selected: new Set(itemIds.filter(id => D.items[id].defaultSelected)),
    quantities: Object.fromEntries(itemIds.map(id => [id, 1])),
    coffeeSelection: null,
    positions: structuredClone(D.hotspotPositions),
    openHotspot: null,
    hoverCloseTimer: null,
    editing: false,
    drag: null,
    coffeeReturnFocus: null,
    recommendedReturnFocus: null
  };

  const money = price => Number.isFinite(price)
    ? new Intl.NumberFormat('en-IE', {style: 'currency', currency: D.currency}).format(price)
    : 'Price pending';
  const totalLabel = lines => {
    if (!lines.length || !lines.every(line => Number.isFinite(line.item.price))) return 'Price unavailable';
    const total = lines.reduce((sum, line) => sum + line.item.price * line.quantity, 0);
    return money(total);
  };
  const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));
  const product = id => id === 'machine'
    ? {...D.items.machine, ...D.machines[state.machine]}
    : D.items[id];
  const isSelected = id => id === 'coffee' ? Boolean(state.coffeeSelection) : state.selected.has(id);

  function priceLabel(id, item = product(id)) {
    if (id === 'coffee') return `From ${money(item.startingPrice)}`;
    if (!Number.isFinite(item.price)) return 'Price unavailable';
    return money(item.price);
  }

  function bindImage(element, path) {
    const frame = element.closest('.intro-photo');
    if (frame) frame.style.removeProperty('aspect-ratio');
    element.classList.remove('loaded');
    const markLoaded = () => {
      element.classList.add('loaded');
      if (frame && element.naturalWidth && element.naturalHeight) {
        frame.style.aspectRatio = `${element.naturalWidth} / ${element.naturalHeight}`;
      }
    };
    element.onload = markLoaded;
    element.onerror = () => element.classList.remove('loaded');
    if (!path) {
      element.removeAttribute('src');
      return;
    }
    element.src = path;
    if (element.complete && element.naturalWidth) markLoaded();
  }

  function renderMachine() {
    const machine = D.machines[state.machine];
    document.querySelectorAll('.machine-tab').forEach(button => {
      const active = button.dataset.machine === state.machine;
      button.querySelector('.machine-price').textContent = money(D.machines[button.dataset.machine].price);
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });

    $('intro-heading').innerHTML = `${escapeHTML(machine.short)}.<br/><em>Built for your ritual.</em>`;
    $('intro-description').textContent = machine.intro;
    $('hero-image-corner').textContent = `${machine.short.toUpperCase()} / BLACK`;
    $('intro-features').innerHTML = machine.features
      .map(feature => `<span>${escapeHTML(feature)}</span>`)
      .join('');
    $('usp-strip').innerHTML = machine.usps.map((usp, index) => `
      <div><span>0${index + 1}</span><strong>${escapeHTML(usp.title)}</strong><p>${escapeHTML(usp.text)}</p></div>
    `).join('');
    $('scene-machine-label').textContent = `${machine.short.toUpperCase()} / BLACK`;
    $('tech-intro').textContent = `Discover the specifications and features of the ${machine.name}.`;
    $('feature-grid').innerHTML = machine.badges.map((badge, index) => `
      <div class="feature-card"><span>0${index + 1} / DESIGN DETAIL</span><h4>${escapeHTML(badge.title)}</h4><p>${escapeHTML(badge.text)}</p></div>
    `).join('');
    $('spec-list').innerHTML = machine.specs.map(([label, value]) => `
      <div><dt>${escapeHTML(label)}</dt><dd>${escapeHTML(value)}</dd></div>
    `).join('');

    for (const [id, path] of Object.entries({
      'hero-image': machine.images.hero,
      'detail-image': machine.images.detail,
      'tech-image': machine.images.tech,
      'scene-image': machine.images.scene
    })) {
      const image = $(id);
      image.alt = id === 'hero-image'
        ? `Ascaso ${machine.short} in black`
        : id === 'scene-image'
          ? `Kitchen preview for the Ascaso ${machine.short}`
          : `Ascaso ${machine.short} product detail`;
      bindImage(image, path);
    }

    document.querySelector('[data-image-role="hero"] .image-fallback p').textContent =
      machine.images.hero ? `Replace images/${machine.images.hero.split('/').pop()} with a ${machine.short} photo` : `${machine.short} photo pending`;
    document.querySelector('[data-image-role="detail"] .image-fallback p').textContent =
      machine.images.detail ? `Replace images/${machine.images.detail.split('/').pop()} with a detail photo` : `${machine.short} detail photo pending`;
    document.querySelector('[data-image-role="tech"] .image-fallback p').textContent =
      machine.images.tech ? `Replace images/${machine.images.tech.split('/').pop()}` : `${machine.short} technical image pending`;
    $('scene-pending').hidden = Boolean(machine.images.scene);
    $('scene-placeholder').querySelector('.placeholder-caption strong').textContent =
      machine.images.scene ? 'Your kitchen photo goes here.' : `${machine.short} scene photo pending.`;
    $('scene-placeholder').querySelector('.placeholder-caption span').textContent =
      machine.images.scene ? `Save as ${machine.images.scene}` : 'Showing a layout placeholder only.';

    state.openHotspot = null;
    renderHotspots();
    renderPopover();
    renderSummary();
  }

  function renderHotspots() {
    const layer = $('hotspot-layer');
    layer.innerHTML = '';
    for (const [hotspot, [x, y]] of Object.entries(state.positions[state.machine])) {
      const id = D.hotspotItems[hotspot];
      const item = product(id);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'hotspot';
      button.dataset.hotspot = hotspot;
      button.style.left = `${x}%`;
      button.style.top = `${y}%`;
      button.textContent = '+';
      button.title = item.name;
      button.setAttribute('aria-label', `Explore ${item.name}`);
      button.setAttribute('aria-expanded', String(state.openHotspot === hotspot));
      if (isSelected(id)) button.classList.add('is-selected');
      if (state.openHotspot === hotspot) button.classList.add('is-active');

      button.addEventListener('click', event => {
        event.stopPropagation();
        if (state.editing) {
          setEditorItem(hotspot);
          return;
        }
        openHotspot(hotspot, true);
      });
      button.addEventListener('mouseenter', () => {
        if (state.editing || !window.matchMedia('(hover:hover) and (pointer:fine)').matches) return;
        openHotspot(hotspot, false);
      });
      button.addEventListener('mouseleave', () => {
        if (!state.editing && state.openHotspot === hotspot) scheduleHotspotClose();
      });
      button.addEventListener('pointerdown', event => {
        if (!state.editing) return;
        state.drag = {hotspot, pointerId: event.pointerId};
        button.setPointerCapture(event.pointerId);
        event.preventDefault();
      });
      button.addEventListener('pointermove', event => {
        if (!state.drag || state.drag.hotspot !== hotspot || state.drag.pointerId !== event.pointerId) return;
        const rect = $('scene-stage').getBoundingClientRect();
        setPosition(
          hotspot,
          Math.round(1000 * (event.clientX - rect.left) / rect.width) / 10,
          Math.round(1000 * (event.clientY - rect.top) / rect.height) / 10
        );
      });
      button.addEventListener('pointerup', () => {
        if (state.drag && state.drag.hotspot === hotspot) {
          state.drag = null;
          setEditorItem(hotspot);
        }
      });
      button.addEventListener('keydown', event => {
        if (!state.editing || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
        event.preventDefault();
        const step = event.shiftKey ? 2 : 0.5;
        const [currentX, currentY] = state.positions[state.machine][hotspot];
        setPosition(
          hotspot,
          currentX + (event.key === 'ArrowRight' ? step : event.key === 'ArrowLeft' ? -step : 0),
          currentY + (event.key === 'ArrowDown' ? step : event.key === 'ArrowUp' ? -step : 0)
        );
        setEditorItem(hotspot);
      });
      layer.appendChild(button);
    }
  }

  function openHotspot(hotspot, focusCard) {
    cancelHotspotClose();
    state.openHotspot = hotspot;
    document.querySelectorAll('.hotspot').forEach(button => {
      const active = button.dataset.hotspot === hotspot;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-expanded', String(active));
    });
    renderPopover();
    if (focusCard) $('hotspot-popover').querySelector('button')?.focus();
  }

  function cancelHotspotClose() {
    if (state.hoverCloseTimer !== null) {
      window.clearTimeout(state.hoverCloseTimer);
      state.hoverCloseTimer = null;
    }
  }

  function scheduleHotspotClose() {
    cancelHotspotClose();
    if (!window.matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    state.hoverCloseTimer = window.setTimeout(() => {
      state.hoverCloseTimer = null;
      const active = state.openHotspot;
      const trigger = active && document.querySelector(`.hotspot[data-hotspot="${active}"]`);
      if (trigger?.matches(':hover') || $('hotspot-popover').matches(':hover')) return;
      closeHotspot(false);
    }, 160);
  }

  function renderPopover() {
    const box = $('hotspot-popover');
    if (!state.openHotspot || state.editing) {
      box.hidden = true;
      return;
    }

    const id = D.hotspotItems[state.openHotspot];
    const item = product(id);
    const [x, y] = state.positions[state.machine][state.openHotspot];
    const selected = isSelected(id);
    box.style.left = '8px';
    box.style.top = '8px';

    const action = id === 'machine'
      ? '<button type="button" class="popover-button" disabled>Included machine</button>'
      : id === 'coffee'
        ? `<button type="button" class="popover-button choose-coffee">${selected ? 'Change your coffee' : 'Choose your coffee'}</button>${selected ? '<button type="button" class="popover-remove remove-coffee">Remove coffee</button>' : ''}`
        : item.selectable === false
          ? '<button type="button" class="popover-button" disabled>Product selection pending</button>'
        : `<button type="button" class="popover-button toggle-product" data-product="${escapeHTML(id)}">${selected ? 'Remove from setup' : 'Add to setup'}</button>`;

    box.innerHTML = `
      <button type="button" class="popover-close" aria-label="Close product details">×</button>
      <small>SHOP THE COUNTER</small>
      <h4>${escapeHTML(item.name)}</h4>
      <p>${escapeHTML(item.description || item.intro || '')}</p>
      <strong class="popover-price">${escapeHTML(priceLabel(id, item))}</strong>
      ${action}
      ${item.productUrl ? `<a class="popover-product-link" href="${escapeHTML(item.productUrl)}" target="_blank" rel="noopener noreferrer">View product details ↗</a>` : ''}
    `;
    box.hidden = false;
    box.onmouseenter = cancelHotspotClose;
    box.onmouseleave = scheduleHotspotClose;
    const stage = $('scene-stage').getBoundingClientRect();
    const boxWidth = box.offsetWidth;
    const boxHeight = box.offsetHeight;
    const markerX = x / 100 * stage.width;
    const markerY = y / 100 * stage.height;
    const left = Math.max(8, Math.min(
      markerX > stage.width / 2 ? markerX - boxWidth - 12 : markerX + 12,
      Math.max(8, stage.width - boxWidth - 8)
    ));
    const top = Math.max(8, Math.min(
      y > 55 ? markerY - boxHeight - 12 : markerY + 12,
      Math.max(8, stage.height - boxHeight - 8)
    ));
    box.style.left = `${left}px`;
    box.style.top = `${top}px`;

    box.querySelector('.popover-close').addEventListener('click', () => closeHotspot(true));
    box.querySelector('.choose-coffee')?.addEventListener('click', event => openCoffeeSelector(event.currentTarget));
    box.querySelector('.remove-coffee')?.addEventListener('click', removeCoffee);
    box.querySelector('.toggle-product')?.addEventListener('click', event => {
      toggleSelection(event.currentTarget.dataset.product);
      $('hotspot-popover').querySelector('.toggle-product')?.focus();
    });
  }

  function toggleSelection(id) {
    const item = D.items[id];
    if (!item || item.required || item.selectable === false) return;
    if (state.selected.has(id)) {
      state.selected.delete(id);
    } else {
      state.selected.add(id);
      state.quantities[id] = Math.max(1, state.quantities[id] || 1);
    }
    renderHotspots();
    renderSummary();
    renderGear();
    renderPopover();
  }

  function renderProductRow(id) {
    const item = product(id);
    const required = Boolean(D.items[id].required);
    const quantity = state.quantities[id] || 1;
    return `
      <article class="selection-item">
        <div class="selection-item-copy">
          <strong>${escapeHTML(item.name)}${required ? ' <small>(required)</small>' : ''}</strong>
          <span>${escapeHTML(item.description)}</span>
        </div>
        <div class="selection-item-controls">
          <strong>${escapeHTML(priceLabel(id, item))}</strong>
          ${required ? '' : `<label class="quantity-control">Qty <input type="number" min="1" max="99" step="1" value="${quantity}" data-quantity="${escapeHTML(id)}" aria-label="Quantity for ${escapeHTML(item.name)}"></label><button type="button" class="remove-item" data-remove="${escapeHTML(id)}">Remove</button>`}
        </div>
      </article>
    `;
  }

  function renderCoffeeRow() {
    const coffee = state.coffeeSelection;
    if (!coffee) return '';
    const details = [coffee.variantTitle, coffee.grind].filter(Boolean).join(' · ');
    return `
      <article class="selection-item">
        <div class="selection-item-copy">
          <strong>${escapeHTML(coffee.productTitle)}</strong>
          <span>${escapeHTML(details)}</span>
        </div>
        <div class="selection-item-controls">
          <strong>${escapeHTML(money(coffee.price))} · Shopify variant</strong>
          <label class="quantity-control">Qty <input type="number" min="1" max="99" step="1" value="${coffee.quantity}" data-coffee-quantity aria-label="Coffee quantity"></label>
          <button type="button" class="remove-item" data-remove-coffee>Remove</button>
        </div>
      </article>
    `;
  }

  function renderSummary() {
    const groups = [
      {id: 'machine', title: 'Your machine', ids: ['machine']},
      {id: 'essentials', title: 'Your espresso essentials', ids: itemIds.filter(id => D.items[id].group === 'essentials')},
      {id: 'extras', title: 'Coffee and optional extras', ids: itemIds.filter(id => ['extras', 'brew'].includes(D.items[id].group))}
    ];

    $('selection-list').innerHTML = groups.map(group => {
      const selectedIds = group.ids.filter(id => state.selected.has(id));
      const coffeeRow = group.id === 'extras' ? renderCoffeeRow() : '';
      const rows = selectedIds.map(renderProductRow).join('') + coffeeRow;
      const empty = group.id === 'machine' ? '' : '<p class="selection-empty">No items selected.</p>';
      return `<section class="selection-group" aria-labelledby="summary-${group.id}"><h4 id="summary-${group.id}">${group.title}</h4>${rows || empty}</section>`;
    }).join('');

    $('selection-list').querySelectorAll('[data-remove]').forEach(button => {
      button.addEventListener('click', () => toggleSelection(button.dataset.remove));
    });
    $('selection-list').querySelectorAll('[data-quantity]').forEach(input => {
      input.addEventListener('change', () => {
        state.quantities[input.dataset.quantity] = validQuantity(input.value);
        renderSummary();
      });
    });
    $('selection-list').querySelector('[data-remove-coffee]')?.addEventListener('click', removeCoffee);
    $('selection-list').querySelector('[data-coffee-quantity]')?.addEventListener('change', event => {
      state.coffeeSelection.quantity = validQuantity(event.currentTarget.value);
      renderSummary();
    });

    const lines = Array.from(state.selected, id => ({item: product(id), quantity: id === 'machine' ? 1 : state.quantities[id] || 1}));
    if (state.coffeeSelection) lines.push({item: state.coffeeSelection, quantity: state.coffeeSelection.quantity});
    $('setup-total').textContent = totalLabel(lines);
    $('known-subtotal').hidden = true;
    $('known-subtotal').textContent = '';
    $('price-note').textContent = 'Total updates as you add or remove items.';
  }

  function validQuantity(value) {
    const parsed = Number.parseInt(value, 10);
    return Number.isInteger(parsed) ? Math.min(99, Math.max(1, parsed)) : 1;
  }

  function renderGear() {
    for (const group of ['station', 'brew']) {
      const ids = D.gear.filter(id => D.items[id].group === (group === 'station' ? 'extras' : 'brew'));
      $(`gear-${group}`).innerHTML = ids.map(id => {
        const item = D.items[id];
        const selected = state.selected.has(id);
        return `
          <article class="gear-card">
            <div class="gear-image">
              ${item.image ? `<img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}" onload="this.classList.add('loaded')" onerror="this.classList.remove('loaded')">` : ''}
              <span>${escapeHTML(item.name)}</span>
              ${item.image ? '' : '<small>Product image pending</small>'}
            </div>
            <div class="gear-body">
              <small>${escapeHTML(item.category.toUpperCase())}</small>
              <h3>${escapeHTML(item.name)}</h3>
              <p>${escapeHTML(item.description)}</p>
              <strong class="gear-price">${escapeHTML(priceLabel(id, item))}</strong>
              <button type="button" data-gear="${escapeHTML(id)}" aria-pressed="${selected}">${selected ? 'Remove from setup' : 'Add to setup'}</button>
              ${item.productUrl ? `<a class="gear-product-link" href="${escapeHTML(item.productUrl)}" target="_blank" rel="noopener noreferrer">View product ↗</a>` : ''}
            </div>
          </article>
        `;
      }).join('');
    }

    document.querySelectorAll('button[data-gear]').forEach(button => {
      button.addEventListener('click', () => toggleSelection(button.dataset.gear));
    });
  }

  function renderFutureCategories() {
    const categories = D.futureCategories.map(category => `
      <span class="future-category">${escapeHTML(category.name)}</span>
    `).join('');
    $('future-categories').innerHTML = `
      <p>More categories will be populated from Moyee’s confirmed catalogue:</p>
      <div>${categories}</div>
    `;
  }

  function renderCoffeeSelector() {
    const container = $('coffee-options');
    const coffees = D.coffeeCatalog.products;
    $('view-all-coffees').hidden = !D.coffeeCatalog.collectionUrl;
    if (D.coffeeCatalog.collectionUrl) $('view-all-coffees').href = D.coffeeCatalog.collectionUrl;

    if (!coffees.length) {
      container.innerHTML = `
        <div class="coffee-empty">
          <strong>No coffee variants connected yet</strong>
          <p>The coffee catalogue is not connected yet. Moyee product listings, images, bag sizes, grind choices and availability must come from Shopify.</p>
          <p><strong>From ${escapeHTML(money(D.items.coffee.startingPrice))}</strong> is a catalogue starting price only; it is not assigned to a specific bag.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = coffees.map((coffee, coffeeIndex) => `
      <article class="coffee-option" data-coffee-card="${coffeeIndex}">
        <div class="coffee-option-image">
          ${coffee.image ? `<img src="${escapeHTML(coffee.image)}" alt="${escapeHTML(coffee.title)}" onload="this.classList.add('loaded')" onerror="this.classList.remove('loaded')">` : '<span>Product image pending</span>'}
        </div>
        <div class="coffee-option-copy">
          <h3>${escapeHTML(coffee.title)}</h3>
          <p>${escapeHTML(coffee.description || '')}</p>
          <label>Bag size / product variant
            <select data-coffee-variant>
              <option value="">Choose an available option</option>
              ${(Array.isArray(coffee.variants) ? coffee.variants : []).map((variant, variantIndex) => {
                const valid = variant.available === true && Boolean(variant.variantId) && Number.isFinite(variant.price);
                const stateLabel = variant.available === false ? ' — Out of stock' : !valid ? ' — Awaiting Shopify variant' : '';
                return `<option value="${variantIndex}" ${valid ? '' : 'disabled'}>${escapeHTML(variant.title)} — ${escapeHTML(money(variant.price))}${stateLabel}</option>`;
              }).join('')}
            </select>
          </label>
          <label data-grind-row hidden>Grind option
            <select data-coffee-grind></select>
          </label>
          <label>Quantity
            <input type="number" min="1" max="99" value="1" data-coffee-qty aria-label="Coffee quantity">
          </label>
          <strong class="coffee-selected-price" data-coffee-price>Select a variant to see its price.</strong>
          <button type="button" class="primary-button" data-add-coffee disabled>Add selected coffee</button>
        </div>
      </article>
    `).join('');

    container.querySelectorAll('[data-coffee-card]').forEach(card => {
      const coffee = coffees[Number(card.dataset.coffeeCard)];
      const variants = Array.isArray(coffee.variants) ? coffee.variants : [];
      const variantSelect = card.querySelector('[data-coffee-variant]');
      const grindRow = card.querySelector('[data-grind-row]');
      const grindSelect = card.querySelector('[data-coffee-grind]');
      const price = card.querySelector('[data-coffee-price]');
      const addButton = card.querySelector('[data-add-coffee]');

      function updateVariantControls() {
        const variant = variantSelect.value === '' ? null : variants[Number(variantSelect.value)];
        const valid = Boolean(variant && variant.available === true && variant.variantId && Number.isFinite(variant.price));
        addButton.disabled = !valid;
        price.textContent = valid ? money(variant.price) : 'Select an available Shopify variant to see its price.';
        const grindOptions = variant && Array.isArray(variant.grindOptions) ? variant.grindOptions : [];
        grindRow.hidden = grindOptions.length === 0;
        grindSelect.innerHTML = grindOptions.map(option => `<option value="${escapeHTML(option)}">${escapeHTML(option)}</option>`).join('');
      }

      variantSelect.addEventListener('change', updateVariantControls);
      updateVariantControls();
      addButton.addEventListener('click', () => {
        const variant = variantSelect.value === '' ? null : variants[Number(variantSelect.value)];
        if (!variant || variant.available !== true || !variant.variantId || !Number.isFinite(variant.price)) return;
        state.coffeeSelection = {
          productId: coffee.id,
          productTitle: coffee.title,
          variantId: variant.variantId,
          variantTitle: variant.title,
          price: variant.price,
          quantity: validQuantity(card.querySelector('[data-coffee-qty]').value),
          grind: grindRow.hidden ? '' : grindSelect.value
        };
        const coffeeTrigger = state.coffeeReturnFocus;
        $('coffee-dialog').close();
        renderSummary();
        renderHotspots();
        renderPopover();
        if (coffeeTrigger?.isConnected) $('hotspot-popover').querySelector('.choose-coffee')?.focus();
      });
    });
  }

  function openCoffeeSelector(trigger) {
    state.coffeeReturnFocus = trigger;
    renderCoffeeSelector();
    if (!$('coffee-dialog').open) $('coffee-dialog').showModal();
    $('coffee-dialog-close').focus();
  }

  function removeCoffee() {
    state.coffeeSelection = null;
    renderSummary();
    renderHotspots();
    renderPopover();
    $('hotspot-popover').querySelector('.choose-coffee')?.focus();
  }

  function renderRecommendedSetup() {
    const ids = D.recommendedSetup;
    const list = ids.map(id => {
      const item = product(id);
      return `<li><span>${escapeHTML(item.name)}</span><strong>${escapeHTML(priceLabel(id, item))}</strong></li>`;
    }).join('');
    $('recommended-items').innerHTML = `<ul>${list}</ul>`;
    $('recommended-total').textContent = totalLabel(ids.map(id => ({item: product(id), quantity: id === 'machine' ? 1 : state.quantities[id] || 1})));
    $('recommended-note').textContent = 'Review the machine and recommended grinder before adding them to your setup.';
  }

  function openRecommendedSetup(trigger) {
    state.recommendedReturnFocus = trigger;
    state.openHotspot = null;
    renderPopover();
    renderHotspots();
    renderRecommendedSetup();
    if (!$('recommended-dialog').open) $('recommended-dialog').showModal();
    $('recommended-dialog-close').focus();
  }

  function createCartLines(ids) {
    const lines = ids.filter(id => id !== 'coffee').map(id => {
      const item = product(id);
      return {
        name: item.name,
        variantId: id === 'machine' ? D.machines[state.machine].variantId : D.items[id].variantId,
        quantity: id === 'machine' ? 1 : state.quantities[id] || 1,
        priceConfirmed: item.priceConfirmed !== false
      };
    });
    if (state.coffeeSelection && ids.includes('coffee')) {
      lines.push({
        name: state.coffeeSelection.productTitle,
        variantId: state.coffeeSelection.variantId,
        quantity: state.coffeeSelection.quantity,
        priceConfirmed: true
      });
    }
    return lines;
  }

  function getShopifyCartRoot() {
    const root = window.Shopify?.routes?.root;
    if (typeof root !== 'string' || !root.startsWith('/') || root.startsWith('//')) return null;
    return root.endsWith('/') ? root : `${root}/`;
  }

  async function attemptShopifyCart(ids) {
    const lines = createCartLines(ids);
    const missingVariants = lines.filter(line => !line.variantId);
    const unconfirmedPrices = lines.filter(line => !line.priceConfirmed);
    const cartRoot = getShopifyCartRoot();
    const blockers = [];
    if (!cartRoot || window.location.protocol === 'file:') {
      blockers.push("Open this page on Moyee's Shopify storefront to use its cart.");
    }
    if (missingVariants.length) {
      blockers.push(`Shopify variant IDs are missing for: ${missingVariants.map(line => line.name).join(', ')}.`);
    }
    if (unconfirmedPrices.length) {
      blockers.push(`Confirm the price before adding: ${unconfirmedPrices.map(line => line.name).join(', ')}.`);
    }
    if (blockers.length) {
      $('cart-status').textContent = `Not added. ${blockers.join(' ')}`;
      return;
    }

    const buttons = [$('add-selected'), $('confirm-recommended')];
    buttons.forEach(button => { button.disabled = true; });
    $('cart-status').textContent = 'Adding your setup to the Shopify cart…';
    try {
      const response = await fetch(`${cartRoot}cart/add.js`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: {'Content-Type': 'application/json', 'Accept': 'application/json'},
        body: JSON.stringify({items: lines.map(line => ({id: line.variantId, quantity: line.quantity}))})
      });
      let result = null;
      try {
        result = await response.json();
      } catch {
        result = null;
      }
      if (!response.ok) {
        throw new Error(result?.description || result?.message || `Shopify returned HTTP ${response.status}.`);
      }
      $('cart-status').textContent = 'Added to your Shopify cart. Redirecting…';
      window.location.assign(`${cartRoot}cart`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected cart error.';
      $('cart-status').textContent = `Could not add the setup to your Shopify cart. ${message}`;
    } finally {
      buttons.forEach(button => { button.disabled = false; });
    }
  }

  function setPosition(hotspot, x, y) {
    x = Math.max(1, Math.min(99, x));
    y = Math.max(1, Math.min(99, y));
    state.positions[state.machine][hotspot] = [x, y];
    const button = document.querySelector(`.hotspot[data-hotspot="${hotspot}"]`);
    if (button) {
      button.style.left = `${x}%`;
      button.style.top = `${y}%`;
    }
    if ($('hotspot-select').value === hotspot) {
      $('pos-x').value = x;
      $('pos-y').value = y;
    }
  }

  function setEditorItem(hotspot) {
    $('hotspot-select').value = hotspot;
    const position = state.positions[state.machine][hotspot];
    if (!position) return;
    $('pos-x').value = position[0];
    $('pos-y').value = position[1];
  }

  function closeHotspot(restoreFocus) {
    cancelHotspotClose();
    const previous = state.openHotspot;
    state.openHotspot = null;
    renderPopover();
    renderHotspots();
    if (restoreFocus && previous) document.querySelector(`.hotspot[data-hotspot="${previous}"]`)?.focus();
  }

  document.querySelectorAll('.machine-tab').forEach(button => {
    button.addEventListener('click', () => {
      state.machine = button.dataset.machine;
      renderMachine();
      setEditorItem('machine');
    });
  });

  $('scene-stage').addEventListener('click', event => {
    if (event.target === $('scene-stage') || event.target.id === 'scene-image' || event.target.id === 'scene-placeholder') {
      closeHotspot(false);
    }
  });
  document.addEventListener('click', event => {
    const sceneStage = $('scene-stage');
    const clickPath = typeof event.composedPath === 'function' ? event.composedPath() : [];
    const clickedInsideScene = clickPath.includes(sceneStage) || sceneStage.contains(event.target);
    if (state.openHotspot && !$('coffee-dialog').open && !$('recommended-dialog').open && !clickedInsideScene) {
      closeHotspot(false);
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && state.openHotspot && !$('coffee-dialog').open && !$('recommended-dialog').open) {
      closeHotspot(true);
    }
  });

  $('add-selected').addEventListener('click', () => attemptShopifyCart([
    ...itemIds.filter(id => state.selected.has(id)),
    ...(state.coffeeSelection ? ['coffee'] : [])
  ]));
  $('add-complete').addEventListener('click', event => openRecommendedSetup(event.currentTarget));
  $('confirm-recommended').addEventListener('click', () => {
    $('recommended-dialog').close();
    attemptShopifyCart(D.recommendedSetup);
  });
  $('coffee-dialog-close').addEventListener('click', () => $('coffee-dialog').close());
  $('recommended-dialog-close').addEventListener('click', () => $('recommended-dialog').close());
  $('coffee-dialog').addEventListener('click', event => {
    if (event.target === $('coffee-dialog')) $('coffee-dialog').close();
  });
  $('recommended-dialog').addEventListener('click', event => {
    if (event.target === $('recommended-dialog')) $('recommended-dialog').close();
  });
  $('coffee-dialog').addEventListener('close', () => {
    if (state.coffeeReturnFocus?.isConnected) state.coffeeReturnFocus.focus();
  });
  $('recommended-dialog').addEventListener('close', () => {
    if (state.recommendedReturnFocus?.isConnected) state.recommendedReturnFocus.focus();
  });

  $('edit-toggle').addEventListener('click', () => {
    state.editing = !state.editing;
    $('edit-panel').hidden = !state.editing;
    $('edit-toggle').setAttribute('aria-pressed', String(state.editing));
    $('edit-toggle').textContent = state.editing ? 'Finish adjusting ✓' : 'Adjust hotspot positions ↗';
    state.openHotspot = null;
    renderPopover();
    renderHotspots();
  });
  const isLocalDevelopment = window.location.protocol === 'file:' ||
    ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);
  $('edit-toggle').hidden = !isLocalDevelopment ||
    new URLSearchParams(window.location.search).get('editHotspots') !== '1';
  $('hotspot-select').innerHTML = Object.keys(D.hotspotItems)
    .map(hotspot => `<option value="${hotspot}">${escapeHTML(product(D.hotspotItems[hotspot]).name)}</option>`)
    .join('');
  $('hotspot-select').addEventListener('change', event => setEditorItem(event.target.value));
  for (const key of ['pos-x', 'pos-y']) {
    $(key).addEventListener('input', () => {
      const hotspot = $('hotspot-select').value;
      const x = Number($('pos-x').value);
      const y = Number($('pos-y').value);
      if (Number.isFinite(x) && Number.isFinite(y)) setPosition(hotspot, x, y);
    });
  }
  $('copy-positions').addEventListener('click', async () => {
    const positions = JSON.stringify(state.positions, null, 2);
    try {
      await navigator.clipboard.writeText(positions);
      $('edit-feedback').textContent = 'Coordinates copied. Paste into products.js → hotspotPositions.';
    } catch {
      $('edit-feedback').textContent = 'Clipboard unavailable. Coordinates are also printed in the browser console.';
    }
    console.log('Hotspot coordinates (copy to products.js):', positions);
  });
  $('reset-positions').addEventListener('click', () => {
    state.positions[state.machine] = structuredClone(D.hotspotPositions[state.machine]);
    renderHotspots();
    setEditorItem($('hotspot-select').value);
    $('edit-feedback').textContent = 'Current machine marker positions reset.';
  });

  setEditorItem('machine');
  renderMachine();
  renderGear();
  renderFutureCategories();
})();
