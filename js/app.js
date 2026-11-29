// Cozy Card Shop & Collection Binder - Main UI Controller
(() => {
const {
  SETS,
  RARITIES,
  FINISHES,
  CARDS,
  NPC_TRADERS,
  getCardById,
  getSetById,
  calculateCardValue,
  calculateCardDust,
  calculateCardIncome,
  renderCardArtSVG,
  PIN_SERIES,
  PIN_FINISHES,
  PINS,
  getPinById,
  getPinSeriesById,
  calculatePinValue,
  calculatePinDust,
  calculatePinIncome,
  renderPinArtSVG,
  GameState,
  sound
} = window.CozyTCG;

const game = new GameState();

// Active UI state
let activeTab = 'shop';
let activeBinderSet = 'bakery'; // or 'all'
let activePinSeries = 'all'; // 'all' or seriesId
let activeTradeMode = 'cards'; // 'cards' or 'pins'
let currentPackSession = null; // { set, pulls, isGodPack, flippedCount }

// ================= INITIALIZATION =================
document.addEventListener('DOMContentLoaded', () => {
  setupNavigation();
  setupControls();
  renderAll();

  // Passive income tick every second
  setInterval(() => {
    game.tickPassiveIncome();
    updateShelfCounters();
  }, 1000);
});

function setupNavigation() {
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      sound.playPop();
      switchTab(btn.dataset.tab);
    });
  });
}

function switchTab(tabId) {
  activeTab = tabId;
  document.querySelectorAll('.nav-tab').forEach((b) => {
    b.classList.toggle('active', b.dataset.tab === tabId);
  });
  document.querySelectorAll('.view-section').forEach((sec) => {
    sec.classList.toggle('active', sec.id === `view-${tabId}`);
  });
  renderAll();
}

function setupControls() {
  // Sound mute toggle
  const btnMute = document.getElementById('btn-mute');
  btnMute.addEventListener('click', () => {
    const isMuted = sound.toggleMute();
    btnMute.textContent = isMuted ? '🔇' : '🔊';
    showToast(isMuted ? 'Sound effects muted' : 'Sound effects enabled 🔊');
  });

  // Save & Backup modal button
  const btnSaveMenu = document.getElementById('btn-save-menu');
  const importInput = document.getElementById('import-save-input');
  if (btnSaveMenu) {
    btnSaveMenu.addEventListener('click', () => {
      game.save();
      sound.playPop();
      openSaveBackupModal();
    });
  }
  if (importInput) {
    importInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (parsed && typeof parsed.coins === 'number' && parsed.inventory) {
            game.state = { ...game.state, ...parsed };
            game.save();
            renderAll();
            sound.playSuccess();
            showToast('Save file imported successfully! 💾');
            document.getElementById('card-inspect-modal').classList.remove('active');
          } else {
            showToast('Invalid save file format.');
          }
        } catch (err) {
          showToast('Could not parse save file.');
        }
      };
      reader.readAsText(file);
      importInput.value = '';
    });
  }

  // Reset save button
  document.getElementById('btn-reset').addEventListener('click', () => {
    if (confirm('Reset your card collection and start fresh with 220 Cozy Coins?')) {
      game.resetSave();
      renderAll();
      showToast('Collection reset! Here are 220 Cozy Coins to start fresh.');
    }
  });

  // Claim Display Shelf tip jar
  document.getElementById('btn-claim-shelf').addEventListener('click', () => {
    const claimed = game.claimShelfCoins();
    if (claimed > 0) {
      sound.playCoin();
      showToast(`Collected +${claimed} Cozy Coins from your Display Shelf tip jar! 🪙`);
      renderAll();
    } else {
      showToast('Tip jar is empty right now — wait a few seconds while visitors admire your shelf!');
    }
  });

  // Care package button (gives +45 coins with a short 20-second cooldown so player is never stuck)
  const btnCare = document.getElementById('btn-care-package');
  btnCare.addEventListener('click', () => {
    const now = Date.now();
    const readyAt = game.state.freePackReadyAt || 0;
    if (now < readyAt) {
      const secs = Math.ceil((readyAt - now) / 1000);
      showToast(`Next Cozy Care Bonus ready in ${secs}s!`);
      return;
    }
    game.state.coins += 45;
    game.state.freePackReadyAt = now + 20000;
    game.save();
    sound.playCoin();
    showToast('Received +45 Cozy Coins from the Cafe Care Jar! 🎁');
    renderAll();
  });

  // Binder filters
  document.getElementById('filter-ownership').addEventListener('change', () => {
    sound.playPop();
    renderBinder();
  });
  document.getElementById('filter-rarity').addEventListener('change', () => {
    sound.playPop();
    renderBinder();
  });

  // Duplicate recycler buttons (recycles both duplicate cards and duplicate enamel pins!)
  document.getElementById('btn-recycle-coins').addEventListener('click', () => {
    const resCards = game.recycleDuplicates('coins');
    const resPins = game.recycleDuplicatePins('coins');
    const totalCount = resCards.count + resPins.count;
    const totalGained = resCards.gained + resPins.gained;
    if (totalCount > 0) {
      sound.playCoin();
      showToast(`Sold ${totalCount} duplicate cards & pins for +${totalGained} Cozy Coins! 🪙`);
      renderAll();
    } else {
      showToast('No extra duplicate copies to sell right now.');
    }
  });

  document.getElementById('btn-recycle-dust').addEventListener('click', () => {
    const resCards = game.recycleDuplicates('dust');
    const resPins = game.recycleDuplicatePins('dust');
    const totalCount = resCards.count + resPins.count;
    const totalGained = resCards.gained + resPins.gained;
    if (totalCount > 0) {
      sound.playSuccess();
      showToast(`Converted ${totalCount} duplicate cards & pins into +${totalGained} Star Dust! ✨`);
      renderAll();
    } else {
      showToast('No extra duplicate copies to convert right now.');
    }
  });

  // Refresh NPC trade offers (both cards and pins)
  document.getElementById('btn-refresh-trades').addEventListener('click', () => {
    sound.playPop();
    game.refreshTradeOffers();
    game.refreshPinTradeOffers();
    renderTradeView();
    showToast('New card & pin collectors arrived at the Neighborhood Trading Post! 🤝');
  });

  // Switch between Card Trades and Enamel Pin Trades
  const btnModeCards = document.getElementById('btn-trade-mode-cards');
  const btnModePins = document.getElementById('btn-trade-mode-pins');
  if (btnModeCards && btnModePins) {
    btnModeCards.addEventListener('click', () => {
      sound.playPop();
      activeTradeMode = 'cards';
      renderTradeView();
    });
    btnModePins.addEventListener('click', () => {
      sound.playPop();
      activeTradeMode = 'pins';
      renderTradeView();
    });
  }

  // Jump from Pin Board straight to Pin Trading
  const btnJumpPinTrade = document.getElementById('btn-jump-pin-trade');
  if (btnJumpPinTrade) {
    btnJumpPinTrade.addEventListener('click', () => {
      sound.playPop();
      activeTradeMode = 'pins';
      switchTab('trade');
    });
  }

  // Restock the 3-Slot Cafe Community Pin Swap Corkboard
  const btnRefreshCommPins = document.getElementById('btn-refresh-community-pins');
  if (btnRefreshCommPins) {
    btnRefreshCommPins.addEventListener('click', () => {
      sound.playPop();
      game.refreshCommunityPinBoard();
      renderTradeView();
      showToast('Cafe barista restocked the Community Pin Swap Board! 📋');
    });
  }

  // Pack Stage buttons
  document.getElementById('btn-stage-flip-all').addEventListener('click', () => {
    flipAllPackCards();
  });

  document.getElementById('btn-stage-done').addEventListener('click', () => {
    sound.playPop();
    closePackStage();
  });

  document.getElementById('btn-stage-open-another').addEventListener('click', () => {
    if (!currentPackSession) return;
    const setId = currentPackSession.set.id;
    startPackOpening(setId);
  });

  // Close inspect modal on backdrop click
  const inspectModal = document.getElementById('card-inspect-modal');
  inspectModal.addEventListener('click', (e) => {
    if (e.target === inspectModal) {
      inspectModal.classList.remove('active');
    }
  });
}

// ================= RENDER ORCHESTRATOR =================
function renderAll() {
  // Check if any card set or pin series was newly completed
  const newlyCompletedSets = game.checkAndClaimSetRewards();
  for (const s of newlyCompletedSets) {
    sound.playSuccess();
    showToast(
      `🎉 Card Set Complete: ${s.name}! Earned +${s.completionReward} Coins, +75 Star Dust & title "${s.completionTitle}"!`
    );
  }

  const newlyCompletedPins = game.checkAndClaimPinSeriesRewards();
  for (const ps of newlyCompletedPins) {
    sound.playSuccess();
    showToast(
      `📌 Pin Series Complete: ${ps.name}! Earned +${ps.completionReward} Coins, +50 Star Dust & title "${ps.completionTitle}"!`
    );
  }

  renderHeaderStats();
  renderDisplayShelf();
  renderShop();
  renderBinder();
  renderPinBoardView();
  renderTradeView();
}

function renderHeaderStats() {
  document.getElementById('coin-count').textContent = game.state.coins.toLocaleString();
  document.getElementById('dust-count').textContent = game.state.stardust.toLocaleString();
  document.getElementById('collector-title-text').textContent = game.state.activeTitle;

  const uniqueOwned = game.getUniqueCollectedCount();
  document.getElementById('collection-progress').textContent = `${uniqueOwned} / ${CARDS.length}`;

  const uniquePinsOwned = game.getUniquePinsCollectedCount();
  const pinProgEl = document.getElementById('pin-collection-progress');
  if (pinProgEl) {
    pinProgEl.textContent = `${uniquePinsOwned} / ${PINS.length}`;
  }

  // New badge in card binder
  const hasNew = Object.values(game.state.inventory).some((entry) => entry && entry.count > 0 && entry.isNew);
  const newBadge = document.getElementById('binder-new-badge');
  newBadge.style.display = hasNew ? 'inline-block' : 'none';

  // New badge in pin board
  const hasNewPin = Object.values(game.state.pinInventory || {}).some(
    (entry) => entry && entry.count > 0 && entry.isNew
  );
  const pinNewBadge = document.getElementById('pins-new-badge');
  if (pinNewBadge) {
    pinNewBadge.style.display = hasNewPin ? 'inline-block' : 'none';
  }

  // Dupes count badge (cards + pins)
  const dupes = game.getDuplicateEntries();
  const pinDupes = game.getDuplicatePinEntries();
  const totalDupes =
    dupes.reduce((sum, d) => sum + d.extraCount, 0) +
    pinDupes.reduce((sum, d) => sum + d.extraCount, 0);
  const dupeBadge = document.getElementById('dupe-count-badge');
  if (totalDupes > 0) {
    dupeBadge.style.display = 'inline-block';
    dupeBadge.textContent = totalDupes;
  } else {
    dupeBadge.style.display = 'none';
  }
}

function updateShelfCounters() {
  const rate = game.getShowcaseIncomePerMin();
  const unclaimed = Math.floor(game.state.unclaimedShelfCoins || 0);
  document.getElementById('shelf-rate-per-min').textContent = rate;
  document.getElementById('shelf-unclaimed-coins').textContent = unclaimed;
}

function renderDisplayShelf() {
  updateShelfCounters();
  const container = document.getElementById('shelf-slots-container');
  container.innerHTML = '';

  for (let i = 0; i < 5; i++) {
    const key = game.state.showcase[i];
    const entry = key ? game.state.inventory[key] : null;
    const card = entry && entry.count > 0 ? getCardById(entry.cardId) : null;

    const slotEl = document.createElement('div');
    if (card) {
      const finish = FINISHES[entry.finish] || FINISHES.standard;
      const rate = calculateCardIncome(card, entry.finish);
      slotEl.className = `shelf-mini-card ${finish.cssClass}`;
      slotEl.title = `${card.name} (${finish.name}) — Click to inspect or swap`;
      slotEl.innerHTML = `
        <div class="mini-art">${renderCardArtSVG(card)}</div>
        <div class="mini-rate">+${rate}/m</div>
      `;
      slotEl.addEventListener('click', () => {
        sound.playPop();
        openCardModal(card.id, entry.finish);
      });
    } else {
      slotEl.className = 'shelf-mini-card empty';
      slotEl.title = 'Click any owned card in your Binder to display it here';
      slotEl.innerHTML = `<span>+ Slot ${i + 1}</span>`;
      slotEl.addEventListener('click', () => {
        sound.playPop();
        switchTab('binder');
        showToast('Click any card in your Binder to place it on your Display Shelf!');
      });
    }
    container.appendChild(slotEl);
  }
}

// ================= VIEW 1: BOOSTER PACK SHOP =================
function renderShop() {
  const pityText = document.getElementById('pity-meter-text');
  const leftForPity = Math.max(1, 10 - game.state.pityCounter);
  const discountPct = game.getPinBoardDiscountPct();
  pityText.textContent = `🌟 Secret Rare Pity: ${game.state.pityCounter} / 10 Packs (Guaranteed in ${leftForPity})${
    discountPct > 0 ? ` • 📌 Pin Discount: -${discountPct}%` : ''
  }`;

  const grid = document.getElementById('packs-grid-container');
  grid.innerHTML = '';

  for (const set of SETS) {
    const ownedInSet = game.getUniqueCollectedCount(set.id);
    const effectiveCost = game.getDiscountedPackCost(set.packCost);
    const canAfford = game.state.coins >= effectiveCost;
    const isCompleted = ownedInSet >= 9;

    const packCard = document.createElement('div');
    packCard.className = 'pack-card';
    packCard.innerHTML = `
      <div class="booster-pack-visual" style="background: linear-gradient(145deg, ${set.color}, #2c221e);" data-set-id="${set.id}">
        <div class="pack-shimmer"></div>
        <span class="pack-card-count-pill">5 Collectible Cards</span>
        <div class="pack-badge-circle">${set.badge}</div>
        <div class="pack-visual-title">${set.name}</div>
      </div>

      <h3 class="pack-meta-title">${set.name}</h3>
      <div class="pack-meta-sub">${set.subtitle}</div>
      <p class="pack-meta-desc">${set.description}</p>

      <div class="pack-progress-row">
        <span>Set Progress: ${ownedInSet} / 9</span>
        <span>${isCompleted ? '🏆 Completed!' : `🎁 +${set.completionReward} 🪙 Bonus`}</span>
      </div>

      <button class="btn-primary" style="width: 100%;" data-buy-set="${set.id}" ${!canAfford ? 'disabled' : ''}>
        <span>🛍️</span> Buy Pack (${effectiveCost} 🪙${effectiveCost < set.packCost ? ` <s style="opacity:0.7;font-size:0.78rem;">${set.packCost}</s>` : ''})
      </button>
    `;

    // Clicking either the foil pack visual or the buy button opens the pack
    const triggerOpen = () => {
      if (game.state.coins < effectiveCost) {
        showToast(`Need ${effectiveCost} Cozy Coins! Claim your Display Shelf tip jar or Daily Care Bonus.`);
        return;
      }
      startPackOpening(set.id);
    };

    packCard.querySelector('.booster-pack-visual').addEventListener('click', triggerOpen);
    packCard.querySelector('[data-buy-set]').addEventListener('click', triggerOpen);

    grid.appendChild(packCard);
  }

  // Also render Pin Capsule machines inside the Shop for quick rolling
  renderCapsuleMachinesInto('shop-capsules-grid-container');
}

// ================= INTERACTIVE PACK OPENING STAGE =================
function startPackOpening(setId) {
  const result = game.openPack(setId);
  if (result.error) {
    showToast(result.error);
    return;
  }

  sound.playPop();
  renderHeaderStats();
  renderShop();

  currentPackSession = {
    ...result,
    flippedCount: 0
  };

  const overlay = document.getElementById('pack-stage-overlay');
  const godBanner = document.getElementById('god-pack-banner');
  const titleEl = document.getElementById('stage-title');
  const subEl = document.getElementById('stage-subtitle');
  const tearBox = document.getElementById('stage-tear-box');
  const cardsRow = document.getElementById('stage-cards-row');
  const btnFlipAll = document.getElementById('btn-stage-flip-all');
  const btnAnother = document.getElementById('btn-stage-open-another');
  const btnDone = document.getElementById('btn-stage-done');

  godBanner.style.display = result.isGodPack ? 'block' : 'none';
  titleEl.textContent = `${result.set.name} Booster Pack`;
  subEl.textContent = 'Click the foil wrapper to tear it open!';

  tearBox.style.display = 'flex';
  tearBox.classList.remove('tearing');
  tearBox.innerHTML = `
    <div class="booster-pack-visual" style="background: linear-gradient(145deg, ${result.set.color}, #1e1815);">
      <div class="pack-shimmer"></div>
      <span class="pack-card-count-pill">Click to Tear Foil</span>
      <div class="pack-badge-circle">${result.set.badge}</div>
      <div class="pack-visual-title">${result.set.name}</div>
    </div>
  `;

  cardsRow.style.display = 'none';
  cardsRow.innerHTML = '';
  btnFlipAll.style.display = 'none';
  btnAnother.style.display = 'none';
  btnDone.style.display = 'none';

  overlay.classList.add('active');

  tearBox.onclick = () => {
    if (tearBox.classList.contains('tearing')) return;
    tearBox.classList.add('tearing');
    sound.playPackRip();

    setTimeout(() => {
      tearBox.style.display = 'none';
      subEl.textContent = 'Click each card to reveal your pulls (glowing edges hint at Rare cards!)';
      renderPackStageCards(result.pulls, result.set);
      cardsRow.style.display = 'flex';
      btnFlipAll.style.display = 'inline-flex';
    }, 520);
  };
}

function renderPackStageCards(pulls, set) {
  const cardsRow = document.getElementById('stage-cards-row');
  cardsRow.innerHTML = '';

  pulls.forEach((pull) => {
    const flipWrap = document.createElement('div');
    flipWrap.className = 'card-flip-container';

    let glowClass = '';
    if (pull.card.rarity === 'secret' || pull.finish === 'prismatic' || pull.finish === 'gold') {
      glowClass = 'secret-glow';
    } else if (pull.card.rarity === 'rare' || pull.finish === 'holo') {
      glowClass = 'rare-glow';
    }

    const frontCardEl = createCardElement(pull.card, pull.finish, {
      isNew: pull.isFirstOfCard || pull.isFirstOfVariant,
      newLabel: pull.isFirstOfCard ? 'NEW!' : pull.isFirstOfVariant ? 'NEW FOIL!' : ''
    });

    flipWrap.innerHTML = `
      <div class="card-flipper">
        <div class="card-back ${glowClass}">
          <div class="card-back-emblem">${set.badge}</div>
          <div style="color: #f3e5d0; font-size: 0.74rem; font-weight: 800; margin-top: 0.65rem; letter-spacing: 0.06em;">
            POCKET COZY
          </div>
        </div>
        <div class="card-front-wrap"></div>
      </div>
    `;

    flipWrap.querySelector('.card-front-wrap').appendChild(frontCardEl);

    const flipThisCard = () => {
      if (flipWrap.classList.contains('flipped')) return;
      flipWrap.classList.add('flipped');
      sound.playCardFlip(pull.card.rarity, pull.finish);
      currentPackSession.flippedCount += 1;
      checkAllPackCardsFlipped();
    };

    flipWrap.addEventListener('click', flipThisCard);
    cardsRow.appendChild(flipWrap);
  });
}

function flipAllPackCards() {
  const unflipped = Array.from(document.querySelectorAll('#stage-cards-row .card-flip-container:not(.flipped)'));
  unflipped.forEach((el, i) => {
    setTimeout(() => {
      el.click();
    }, i * 110);
  });
}

function checkAllPackCardsFlipped() {
  if (!currentPackSession) return;
  if (currentPackSession.flippedCount >= currentPackSession.pulls.length) {
    document.getElementById('stage-subtitle').textContent = 'All 5 cards revealed! Hover over cards to tilt their 3D foil.';
    document.getElementById('btn-stage-flip-all').style.display = 'none';

    const btnAnother = document.getElementById('btn-stage-open-another');
    const set = currentPackSession.set;
    const effectiveCost = game.getDiscountedPackCost(set.packCost);
    const canAffordAnother = game.state.coins >= effectiveCost;
    btnAnother.style.display = 'inline-flex';
    btnAnother.disabled = !canAffordAnother;
    btnAnother.innerHTML = `🛍️ Open Another ${set.badge} (${effectiveCost} 🪙)`;

    document.getElementById('btn-stage-done').style.display = 'inline-flex';
    renderAll();
  }
}

function closePackStage() {
  document.getElementById('pack-stage-overlay').classList.remove('active');
  currentPackSession = null;
  renderAll();
}

// ================= 3D INTERACTIVE CARD DOM BUILDER =================
function createCardElement(card, finishId = 'standard', opts = {}) {
  const rarity = RARITIES[card.rarity];
  const finish = FINISHES[finishId] || FINISHES.standard;
  const set = getSetById(card.setId);

  const el = document.createElement('div');
  el.className = `collectible-card rarity-${card.rarity} ${finish.cssClass}`;

  const finishBadgeHTML = finish.badge
    ? `<span class="card-finish-pill">${finish.badge}</span>`
    : '';
  const newBadgeHTML = opts.isNew
    ? `<span class="card-new-pill">${opts.newLabel || 'NEW!'}</span>`
    : '';
  const countBadgeHTML =
    opts.count && opts.count > 1
      ? `<span class="card-count-badge">×${opts.count}</span>`
      : `<span>${card.number}</span>`;

  el.innerHTML = `
    <div class="card-holo-overlay"></div>
    <div class="card-top-bar">
      <div class="card-name" title="${card.name}">${card.name}</div>
      <div class="card-cozy-badge" title="Cozy Score">☕ ${card.cozyScore}</div>
    </div>

    <div class="card-art-frame">
      ${renderCardArtSVG(card)}
      ${newBadgeHTML}
      ${finishBadgeHTML}
    </div>

    <div class="card-vibe-line">
      <span>${set.badge} ${card.vibe}</span>
      <span style="color: ${rarity.color};">${rarity.stars}</span>
    </div>

    <p class="card-flavor-text">"${card.flavor}"</p>

    <div class="card-bottom-bar">
      <span style="color: ${rarity.color};">${rarity.name}</span>
      ${countBadgeHTML}
    </div>
  `;

  // Attach interactive 3D tilt & holographic pointer tracking (Mouse & Mobile/Tablet Touch)
  const applyTilt = (clientX, clientY) => {
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
    const y = Math.max(0, Math.min(rect.height, clientY - rect.top));
    const px = Math.round((x / rect.width) * 100);
    const py = Math.round((y / rect.height) * 100);
    const ry = ((x / rect.width - 0.5) * 22).toFixed(2);
    const rx = ((0.5 - y / rect.height) * 22).toFixed(2);

    el.style.setProperty('--rx', `${rx}deg`);
    el.style.setProperty('--ry', `${ry}deg`);
    el.style.setProperty('--mx', `${px}%`);
    el.style.setProperty('--my', `${py}%`);
  };

  const resetTilt = () => {
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--mx', '50%');
    el.style.setProperty('--my', '50%');
  };

  el.addEventListener('mousemove', (e) => applyTilt(e.clientX, e.clientY));
  el.addEventListener('mouseleave', resetTilt);
  el.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches && e.touches[0]) {
        applyTilt(e.touches[0].clientX, e.touches[0].clientY);
      }
    },
    { passive: true }
  );
  el.addEventListener('touchend', resetTilt, { passive: true });
  el.addEventListener('touchcancel', resetTilt, { passive: true });

  return el;
}

// ================= VIEW 2: COLLECTION BINDER =================
function renderBinder() {
  const pillsContainer = document.getElementById('binder-set-pills');
  pillsContainer.innerHTML = '';

  const allSetsOption = [
    ...SETS.map((s) => ({
      id: s.id,
      label: `${s.badge} ${s.name} (${game.getUniqueCollectedCount(s.id)}/9)`
    })),
    {
      id: 'all',
      label: `📚 All Sets (${game.getUniqueCollectedCount()}/${CARDS.length})`
    }
  ];

  for (const item of allSetsOption) {
    const btn = document.createElement('button');
    btn.className = `set-pill-btn ${activeBinderSet === item.id ? 'active' : ''}`;
    btn.textContent = item.label;
    btn.addEventListener('click', () => {
      sound.playPop();
      activeBinderSet = item.id;
      renderBinder();
    });
    pillsContainer.appendChild(btn);
  }

  // Page Header
  const headerEl = document.getElementById('binder-page-header');
  if (activeBinderSet === 'all') {
    const totalOwned = game.getUniqueCollectedCount();
    headerEl.innerHTML = `
      <div>
        <h2 style="font-size: 1.3rem; font-weight: 900;">📚 Master Collector Binder</h2>
        <p style="font-size: 0.85rem; color: var(--ink-muted);">Showing all 36 cards across 4 themed sets</p>
      </div>
      <div style="font-weight: 800; font-size: 0.9rem;">
        Total Completion: ${Math.round((totalOwned / CARDS.length) * 100)}% (${totalOwned}/${CARDS.length})
      </div>
    `;
  } else {
    const set = getSetById(activeBinderSet);
    const owned = game.getUniqueCollectedCount(set.id);
    const isClaimed = game.state.claimedSets.includes(set.id);
    headerEl.innerHTML = `
      <div>
        <h2 style="font-size: 1.3rem; font-weight: 900;">${set.badge} ${set.name} — ${set.subtitle}</h2>
        <p style="font-size: 0.85rem; color: var(--ink-muted);">${set.description}</p>
      </div>
      <div style="background: #fffdf9; border: 2px solid #c9b59c; padding: 0.45rem 0.9rem; border-radius: 99px; font-size: 0.84rem; font-weight: 800;">
        ${
          isClaimed
            ? `🏆 Set Completed! Title Unlocked: "${set.completionTitle}"`
            : `🎯 Collect 9/9 Reward: +${set.completionReward} 🪙 & "${set.completionTitle}" (${owned}/9)`
        }
      </div>
    `;
  }

  // Filter cards
  const ownershipFilter = document.getElementById('filter-ownership').value;
  const rarityFilter = document.getElementById('filter-rarity').value;

  let pool = activeBinderSet === 'all' ? CARDS : CARDS.filter((c) => c.setId === activeBinderSet);
  if (rarityFilter !== 'all') {
    pool = pool.filter((c) => c.rarity === rarityFilter);
  }

  const grid = document.getElementById('binder-cards-grid');
  grid.innerHTML = '';

  for (const card of pool) {
    const ownedFinishes = game.getCardOwnedFinishes(card.id);
    const totalCopies = game.getCardTotalCount(card.id);
    const bestFinish = ownedFinishes.length > 0 ? ownedFinishes[0].finish : null;
    const hasFoil = ownedFinishes.some((f) => f.finish !== 'standard');
    const isNew = ownedFinishes.some((f) => f.isNew);

    if (ownershipFilter === 'owned' && totalCopies === 0) continue;
    if (ownershipFilter === 'missing' && totalCopies > 0) continue;
    if (ownershipFilter === 'foil' && !hasFoil) continue;
    if (ownershipFilter === 'dupes' && totalCopies <= 1) continue;

    if (totalCopies > 0 && bestFinish) {
      const cardEl = createCardElement(card, bestFinish, {
        count: totalCopies,
        isNew,
        newLabel: 'NEW'
      });
      cardEl.addEventListener('click', () => {
        sound.playPop();
        game.markCardSeen(card.id);
        renderHeaderStats();
        openCardModal(card.id, bestFinish);
      });
      grid.appendChild(cardEl);
    } else {
      // Uncollected Empty Binder Pocket
      const rarity = RARITIES[card.rarity];
      const emptyEl = document.createElement('div');
      emptyEl.className = 'binder-empty-slot';
      emptyEl.innerHTML = `
        <div class="empty-slot-num">#${card.number} • ${rarity.name}</div>
        <div class="empty-slot-silhouette">${renderCardArtSVG(card)}</div>
        <div class="empty-slot-name">${card.name}</div>
        <div style="font-size: 0.73rem; margin-bottom: 0.65rem;">Uncollected Slot</div>
        <button class="btn-secondary" style="padding: 0.35rem 0.75rem; font-size: 0.76rem;">
          ✨ Craft (${rarity.craftCost} Dust)
        </button>
      `;
      emptyEl.addEventListener('click', () => {
        sound.playPop();
        openCardModal(card.id, 'standard');
      });
      grid.appendChild(emptyEl);
    }
  }

  if (grid.children.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 2.5rem; color: var(--ink-muted); font-weight: 700;">
        No cards match the active binder filter! Try changing the filter above or opening more packs.
      </div>
    `;
  }
}

// ================= CARD DETAIL, DISPLAY SHELF & STAR DUST CRAFTING MODAL =================
function openCardModal(cardId, selectedFinish = 'standard') {
  const card = getCardById(cardId);
  if (!card) return;

  const set = getSetById(card.setId);
  const rarity = RARITIES[card.rarity];
  const ownedFinishes = game.getCardOwnedFinishes(cardId);
  const activeFinish =
    ownedFinishes.some((f) => f.finish === selectedFinish)
      ? selectedFinish
      : ownedFinishes.length > 0
      ? ownedFinishes[0].finish
      : 'standard';

  const modal = document.getElementById('card-inspect-modal');
  const content = document.getElementById('card-inspect-content');

  const activeKey = game.getKey(cardId, activeFinish);
  const activeEntry = game.state.inventory[activeKey];
  const isOwnedVariant = activeEntry && activeEntry.count > 0;
  const isOnShelf = game.state.showcase.includes(activeKey);
  const incomeRate = calculateCardIncome(card, activeFinish);

  content.innerHTML = `
    <button class="modal-close-btn" id="btn-close-inspect" aria-label="Close">✕</button>
    <div id="modal-card-preview-holder" style="display: flex; flex-direction: column; align-items: center; gap: 0.75rem;"></div>

    <div>
      <div style="font-size: 0.78rem; font-weight: 800; color: var(--ink-muted); text-transform: uppercase;">
        ${set.badge} ${set.name} • Card #${card.number}
      </div>
      <h2 style="font-size: 1.45rem; font-weight: 900; margin: 0.15rem 0 0.35rem;">${card.name}</h2>
      <p style="font-size: 0.88rem; color: var(--ink-muted); font-style: italic; margin-bottom: 0.85rem;">
        "${card.flavor}"
      </p>

      <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 0.9rem;">
        <span style="font-size: 0.76rem; font-weight: 800; background: ${rarity.bg}; color: ${rarity.color}; padding: 0.22rem 0.65rem; border-radius: 99px;">
          ${rarity.stars} ${rarity.name}
        </span>
        <span style="font-size: 0.76rem; font-weight: 800; background: #fef3c7; color: #92400e; padding: 0.22rem 0.65rem; border-radius: 99px;">
          🪴 Shelf Rate: +${incomeRate} 🪙/min
        </span>
      </div>

      <h4 style="font-size: 0.84rem; font-weight: 800; color: var(--ink-muted);">Foil Finish Variants (Click to preview or craft):</h4>
      <div class="variant-list" id="modal-variant-rows"></div>

      <div style="display: flex; gap: 0.6rem; flex-wrap: wrap; margin-top: 1rem;" id="modal-action-buttons"></div>
    </div>
  `;

  // Render 3D card preview
  const previewHolder = content.querySelector('#modal-card-preview-holder');
  const previewCard = createCardElement(card, activeFinish, {
    count: activeEntry ? activeEntry.count : 0
  });
  if (!isOwnedVariant) {
    previewCard.style.opacity = '0.78';
  }
  previewHolder.appendChild(previewCard);

  // Render all 4 finish variant rows
  const variantListEl = content.querySelector('#modal-variant-rows');
  for (const finishObj of Object.values(FINISHES)) {
    const k = game.getKey(cardId, finishObj.id);
    const entry = game.state.inventory[k];
    const count = entry ? entry.count : 0;
    const craftCost = Math.round(rarity.craftCost * finishObj.multiplier);
    const isSelected = finishObj.id === activeFinish;

    const row = document.createElement('div');
    row.className = 'variant-row';
    row.style.borderColor = isSelected ? 'var(--ink-dark)' : 'var(--border-warm)';
    row.style.cursor = 'pointer';

    row.innerHTML = `
      <div>
        <span>${finishObj.badge || '🃏'} <strong>${finishObj.name}</strong></span>
        <span style="color: var(--ink-muted); font-size: 0.76rem; margin-left: 0.35rem;">
          (${count > 0 ? `Owned ×${count}` : 'Unowned'})
        </span>
      </div>
      <div>
        <button class="btn-secondary" data-craft-finish="${finishObj.id}" style="padding: 0.24rem 0.6rem; font-size: 0.74rem;">
          ✨ Craft (${craftCost} Dust)
        </button>
      </div>
    `;

    row.addEventListener('click', (e) => {
      if (e.target.closest('[data-craft-finish]')) return;
      sound.playPop();
      openCardModal(cardId, finishObj.id);
    });

    row.querySelector('[data-craft-finish]').addEventListener('click', (e) => {
      e.stopPropagation();
      const res = game.craftCard(cardId, finishObj.id);
      if (res.error) {
        showToast(res.error);
      } else {
        sound.playSuccess();
        showToast(`Crafted ${card.name} (${finishObj.name}) for ${res.cost} Star Dust! ✨`);
        renderAll();
        openCardModal(cardId, finishObj.id);
      }
    });

    variantListEl.appendChild(row);
  }

  // Action buttons for active variant
  const actionsEl = content.querySelector('#modal-action-buttons');
  if (isOwnedVariant) {
    const btnShelf = document.createElement('button');
    btnShelf.className = isOnShelf ? 'btn-secondary' : 'btn-gold';
    btnShelf.innerHTML = isOnShelf ? '🪴 Remove from Display Shelf' : '🪴 Put on Display Shelf';
    btnShelf.addEventListener('click', () => {
      const res = game.toggleShowcase(activeKey);
      if (res.error) {
        showToast(res.error);
      } else {
        sound.playPop();
        showToast(
          res.action === 'added'
            ? `${card.name} is now displayed in your Cozy Window!`
            : `Removed ${card.name} from the Display Shelf.`
        );
        renderAll();
        openCardModal(cardId, activeFinish);
      }
    });
    actionsEl.appendChild(btnShelf);

    if (activeEntry.count > 1) {
      const sellVal = calculateCardValue(card, activeFinish);
      const btnSellOne = document.createElement('button');
      btnSellOne.className = 'btn-secondary';
      btnSellOne.innerHTML = `🪙 Sell 1 Extra (+${sellVal})`;
      btnSellOne.addEventListener('click', () => {
        const res = game.sellSingleCopy(activeKey, 'coins');
        if (!res.error) {
          sound.playCoin();
          showToast(`Sold 1 extra copy for +${res.gained} Cozy Coins!`);
          renderAll();
          openCardModal(cardId, activeFinish);
        }
      });
      actionsEl.appendChild(btnSellOne);
    }
  }

  content.querySelector('#btn-close-inspect').addEventListener('click', () => {
    modal.classList.remove('active');
  });

  modal.classList.add('active');
}

// ================= VIEW 3: TRADING POST & DUPLICATE RECYCLER =================
function renderTradeView() {
  const dupes = game.getDuplicateEntries();
  const pinDupes = game.getDuplicatePinEntries();
  let extraCount = 0;
  let totalCoinsValue = 0;
  let totalDustValue = 0;

  for (const d of dupes) {
    extraCount += d.extraCount;
    totalCoinsValue += calculateCardValue(d.card, d.finish) * d.extraCount;
    totalDustValue += calculateCardDust(d.card, d.finish) * d.extraCount;
  }
  for (const pd of pinDupes) {
    extraCount += pd.extraCount;
    totalCoinsValue += calculatePinValue(pd.pin, pd.finish) * pd.extraCount;
    totalDustValue += calculatePinDust(pd.pin, pd.finish) * pd.extraCount;
  }

  const summaryBox = document.getElementById('recycler-summary-box');
  summaryBox.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.45rem;">
      <span style="font-weight: 800;">Extra Duplicate Cards &amp; Pins:</span>
      <span style="font-weight: 900; font-size: 1.1rem;">${extraCount} Extras</span>
    </div>
    <div style="display: flex; justify-content: space-between; font-size: 0.86rem; color: var(--ink-muted);">
      <span>Sell Value: <strong style="color: #92400e;">+${totalCoinsValue} Cozy Coins 🪙</strong></span>
      <span>Dust Value: <strong style="color: #581c87;">+${totalDustValue} Star Dust ✨</strong></span>
    </div>
  `;

  document.getElementById('btn-recycle-coins').disabled = extraCount === 0;
  document.getElementById('btn-recycle-dust').disabled = extraCount === 0;

  // Render Cafe Community Pin Swap Board (3 slots)
  renderCommunityPinSwapBoard();

  // Toggle pills for Card vs Pin NPC trades
  const btnModeCards = document.getElementById('btn-trade-mode-cards');
  const btnModePins = document.getElementById('btn-trade-mode-pins');
  if (btnModeCards && btnModePins) {
    btnModeCards.classList.toggle('active', activeTradeMode === 'cards');
    btnModePins.classList.toggle('active', activeTradeMode === 'pins');
  }

  // Render NPC Trade Offers (Cards or Enamel Pins)
  const offersContainer = document.getElementById('npc-offers-container');
  offersContainer.innerHTML = '';

  if (activeTradeMode === 'pins') {
    for (const offer of game.state.pinTradeOffers || []) {
      const npc = NPC_TRADERS.find((n) => n.id === offer.npcId) || NPC_TRADERS[0];
      const wantPin = getPinById(offer.wantPinId);
      const givePin = getPinById(offer.givePinId);
      if (!wantPin || !givePin) continue;

      const playerOwnedCount = game.getPinTotalCount(wantPin.id);
      const playerOwnsGivePin = game.getPinTotalCount(givePin.id) > 0;
      const giveFinishObj = PIN_FINISHES[offer.giveFinish] || PIN_FINISHES.rose;

      const offerEl = document.createElement('div');
      offerEl.className = 'npc-offer-card';
      offerEl.innerHTML = `
        <div class="npc-header">
          <div class="npc-avatar">${npc.avatar}</div>
          <div>
            <div style="font-weight: 800; font-size: 0.95rem;">${npc.name} <span style="font-weight: 600; color: var(--ink-muted); font-size: 0.8rem;">• Pin Lanyard Swap</span></div>
            <div style="font-size: 0.8rem; color: var(--ink-muted); font-style: italic;">"${npc.quote}"</div>
          </div>
        </div>

        <div class="trade-exchange-row">
          <div style="display: flex; align-items: center; gap: 0.55rem;">
            <div style="width: 44px; height: 44px; flex-shrink: 0;">${renderPinArtSVG(wantPin, 'rose')}</div>
            <div>
              <div style="font-size: 0.7rem; font-weight: 800; color: var(--ink-soft);">WANTS 1 PIN:</div>
              <div style="font-weight: 800; font-size: 0.88rem;">${wantPin.name}</div>
              <div style="font-size: 0.74rem; color: ${playerOwnedCount > 0 ? '#16a34a' : '#dc2626'}; font-weight: 700;">
                You own: ${playerOwnedCount}
              </div>
            </div>
          </div>

          <div style="font-size: 1.2rem;">⇄</div>

          <div style="display: flex; align-items: center; gap: 0.55rem;">
            <div style="width: 44px; height: 44px; flex-shrink: 0;">${renderPinArtSVG(givePin, offer.giveFinish)}</div>
            <div>
              <div style="font-size: 0.7rem; font-weight: 800; color: var(--ink-soft);">OFFERS PIN:</div>
              <div style="font-weight: 800; font-size: 0.88rem;">
                ${givePin.name} ${giveFinishObj.badge ? `<span style="color: #7c3aed;">(${giveFinishObj.badge})</span>` : ''}
              </div>
              <div style="font-size: 0.74rem; font-weight: 700; color: #581c87;">
                + ${offer.bonusDust} Star Dust ✨ ${!playerOwnsGivePin ? '• <span style="color:#ef4444;">NEW PIN!</span>' : ''}
              </div>
            </div>
          </div>

          <button class="btn-primary" data-pin-trade-id="${offer.id}" ${offer.completed || playerOwnedCount === 0 ? 'disabled' : ''}>
            ${offer.completed ? '✅ Swapped' : '📌 Swap Pin'}
          </button>
        </div>
      `;

      offerEl.querySelector('[data-pin-trade-id]').addEventListener('click', () => {
        const res = game.executePinTrade(offer.id);
        if (res.error) {
          showToast(res.error);
        } else {
          sound.playSuccess();
          showToast(
            `Swapped pins with ${npc.name}! Received ${res.givePin.name} + ${res.bonusDust} Star Dust! 📌`
          );
          renderAll();
        }
      });

      offersContainer.appendChild(offerEl);
    }
    return;
  }

  for (const offer of game.state.tradeOffers) {
    const npc = NPC_TRADERS.find((n) => n.id === offer.npcId) || NPC_TRADERS[0];
    const wantCard = getCardById(offer.wantCardId);
    const giveCard = getCardById(offer.giveCardId);
    if (!wantCard || !giveCard) continue;

    const playerOwnedCount = game.getCardTotalCount(wantCard.id);
    const playerOwnsGiveCard = game.getCardTotalCount(giveCard.id) > 0;
    const giveFinishObj = FINISHES[offer.giveFinish] || FINISHES.standard;

    const offerEl = document.createElement('div');
    offerEl.className = 'npc-offer-card';
    offerEl.innerHTML = `
      <div class="npc-header">
        <div class="npc-avatar">${npc.avatar}</div>
        <div>
          <div style="font-weight: 800; font-size: 0.95rem;">${npc.name} <span style="font-weight: 600; color: var(--ink-muted); font-size: 0.8rem;">• ${npc.title}</span></div>
          <div style="font-size: 0.8rem; color: var(--ink-muted); font-style: italic;">"${npc.quote}"</div>
        </div>
      </div>

      <div class="trade-exchange-row">
        <div>
          <div style="font-size: 0.72rem; font-weight: 800; color: var(--ink-soft);">WANTS 1 COPY OF:</div>
          <div style="font-weight: 800; font-size: 0.9rem;">${wantCard.name}</div>
          <div style="font-size: 0.75rem; color: ${playerOwnedCount > 0 ? '#16a34a' : '#dc2626'}; font-weight: 700;">
            You own: ${playerOwnedCount}
          </div>
        </div>

        <div style="font-size: 1.2rem;">⇄</div>

        <div>
          <div style="font-size: 0.72rem; font-weight: 800; color: var(--ink-soft);">OFFERS YOU:</div>
          <div style="font-weight: 800; font-size: 0.9rem;">
            ${giveCard.name} ${giveFinishObj.badge ? `<span style="color: #7c3aed;">(${giveFinishObj.badge})</span>` : ''}
          </div>
          <div style="font-size: 0.75rem; font-weight: 700; color: #92400e;">
            + ${offer.bonusCoins} Bonus Coins 🪙 ${!playerOwnsGiveCard ? '• <span style="color:#ef4444;">NEW CARD!</span>' : ''}
          </div>
        </div>

        <button class="btn-primary" data-trade-id="${offer.id}" ${offer.completed || playerOwnedCount === 0 ? 'disabled' : ''}>
          ${offer.completed ? '✅ Traded' : '🤝 Trade'}
        </button>
      </div>
    `;

    offerEl.querySelector('[data-trade-id]').addEventListener('click', () => {
      const res = game.executeTrade(offer.id);
      if (res.error) {
        showToast(res.error);
      } else {
        sound.playSuccess();
        showToast(
          `Traded with ${npc.name}! Received ${res.giveCard.name} + ${res.bonusCoins} Cozy Coins! 🤝`
        );
        renderAll();
      }
    });

    offersContainer.appendChild(offerEl);
  }
}

function renderCommunityPinSwapBoard() {
  const selectEl = document.getElementById('community-pin-give-select');
  const boardContainer = document.getElementById('community-pin-board-slots');
  if (!selectEl || !boardContainer) return;

  const inv = game.state.pinInventory || {};
  const ownedVariants = [];
  for (const [key, entry] of Object.entries(inv)) {
    if (entry && entry.count > 0) {
      const pin = getPinById(entry.pinId);
      const finishObj = PIN_FINISHES[entry.finish] || PIN_FINISHES.rose;
      if (pin) {
        ownedVariants.push({
          key,
          pin,
          finishObj,
          count: entry.count,
          isDupe: entry.count > 1
        });
      }
    }
  }

  // Sort duplicate pins first so players don't accidentally trade their only copy unless they want to
  ownedVariants.sort((a, b) => Number(b.isDupe) - Number(a.isDupe) || b.count - a.count);

  const prevVal = selectEl.value;
  selectEl.innerHTML = '';
  if (ownedVariants.length === 0) {
    const opt = document.createElement('option');
    opt.value = '';
    opt.textContent = 'No Enamel Pins owned yet — roll a Pin Capsule in the Shop first!';
    selectEl.appendChild(opt);
  } else {
    for (const item of ownedVariants) {
      const opt = document.createElement('option');
      opt.value = item.key;
      opt.textContent = `${item.pin.name} (${item.finishObj.name}) — Owned ×${item.count}${
        item.isDupe ? ' [DUPLICATE]' : ''
      }`;
      selectEl.appendChild(opt);
    }
    if (ownedVariants.some((v) => v.key === prevVal)) {
      selectEl.value = prevVal;
    }
  }

  boardContainer.innerHTML = '';
  const slots = game.state.communityPinBoard || [];
  slots.forEach((slot, idx) => {
    const pin = getPinById(slot.pinId);
    if (!pin) return;
    const finishObj = PIN_FINISHES[slot.finish] || PIN_FINISHES.rose;
    const isUnowned = game.getPinTotalCount(pin.id) === 0;

    const slotEl = document.createElement('div');
    slotEl.className = `corkboard-pin-slot ${finishObj.cssClass}`;
    slotEl.style.width = '100%';
    slotEl.style.maxWidth = '155px';
    slotEl.style.height = '182px';
    slotEl.innerHTML = `
      <div style="font-size: 0.65rem; font-weight: 800; color: var(--ink-muted); width: 100%; display: flex; justify-content: space-between;">
        <span>By ${slot.leftBy}</span>
        ${isUnowned ? '<span style="color:#ef4444;font-weight:900;">NEW!</span>' : ''}
      </div>
      <div class="pin-art-circle" style="width: 72px; height: 72px;">${renderPinArtSVG(pin, slot.finish)}</div>
      <div style="font-size: 0.76rem; font-weight: 800; text-align: center; line-height: 1.15; margin-top: 2px;">
        ${pin.name}
      </div>
      <div style="font-size: 0.66rem; font-weight: 800; color: #7c3aed;">
        ${finishObj.badge || finishObj.name}
      </div>
      <button class="btn-gold" style="padding: 0.25rem 0.6rem; font-size: 0.72rem; margin-top: 4px; width: 100%;" ${
        ownedVariants.length === 0 ? 'disabled' : ''
      }>
        ⇄ Swap for This
      </button>
    `;

    slotEl.addEventListener('click', () => {
      const chosenKey = selectEl.value;
      if (!chosenKey) {
        showToast('Roll a Pin Capsule first so you have an Enamel Pin to trade on the board!');
        return;
      }
      const res = game.swapWithCommunityBoard(idx, chosenKey);
      if (res.error) {
        showToast(res.error);
      } else {
        sound.playSuccess();
        showToast(
          `📋 Swapped your ${res.tradedPin.name} for ${res.receivedPin.name} on the Cafe Pin Board!`
        );
        renderAll();
      }
    });

    boardContainer.appendChild(slotEl);
  });
}

// ================= VIEW 2B: ENAMEL PIN CORKBOARD & CAPSULE COLLECTION =================
function renderCapsuleMachinesInto(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = '';

  for (const series of PIN_SERIES) {
    const ownedCount = game.getUniquePinsCollectedCount(series.id);
    const canAfford = game.state.coins >= series.capsuleCost;
    const isCompleted = ownedCount >= 4;

    const cardEl = document.createElement('div');
    cardEl.className = 'capsule-machine-card';
    cardEl.innerHTML = `
      <div class="gashapon-ball" style="background: radial-gradient(circle at 32% 28%, #ffffff, ${series.color} 58%, #2c221e 100%);" title="Click to roll ${series.name}">
        <span>${series.badge}</span>
      </div>
      <h3 style="font-size: 1.05rem; font-weight: 800; margin-bottom: 0.15rem;">${series.name}</h3>
      <div style="font-size: 0.76rem; color: var(--ink-soft); font-weight: 700; margin-bottom: 0.65rem;">${series.subtitle}</div>
      <div class="pack-progress-row">
        <span>Pins: ${ownedCount} / 4</span>
        <span>${isCompleted ? '🏆 Complete!' : `🎁 +${series.completionReward} 🪙`}</span>
      </div>
      <button class="btn-gold" style="width: 100%; padding: 0.55rem 0.9rem; font-size: 0.84rem;" data-roll-pin="${series.id}" ${!canAfford ? 'disabled' : ''}>
        🔮 Roll Pin Capsule (${series.capsuleCost} 🪙)
      </button>
    `;

    const handleRoll = () => {
      const res = game.openPinCapsule(series.id);
      if (res.error) {
        showToast(res.error);
        return;
      }
      sound.playCardFlip(res.pin.rarity, res.finish === 'neon' ? 'prismatic' : res.finish === 'gold' ? 'gold' : 'holo');
      const finishObj = PIN_FINISHES[res.finish] || PIN_FINISHES.rose;
      showToast(
        `🔮 Capsule Pop! Pulled ${res.pin.name} (${finishObj.name})${res.isFirstOfPin ? ' — NEW PIN!' : ''}`
      );
      renderAll();
      openPinModal(res.pin.id, res.finish);
    };

    cardEl.querySelector('.gashapon-ball').addEventListener('click', handleRoll);
    cardEl.querySelector('[data-roll-pin]').addEventListener('click', handleRoll);
    container.appendChild(cardEl);
  }
}

function renderPinBoardView() {
  const incomeEl = document.getElementById('pinboard-income-text');
  const discountEl = document.getElementById('pinboard-discount-text');
  if (incomeEl) incomeEl.textContent = game.getPinBoardIncomePerMin();
  if (discountEl) discountEl.textContent = game.getPinBoardDiscountPct();

  // Render 6 Corkboard slots
  const corkSlotsEl = document.getElementById('corkboard-slots-container');
  if (corkSlotsEl) {
    corkSlotsEl.innerHTML = '';
    const pinBoard = game.state.pinBoard || [];
    const pinInv = game.state.pinInventory || {};

    for (let i = 0; i < 6; i++) {
      const key = pinBoard[i];
      const entry = key ? pinInv[key] : null;
      const pin = entry && entry.count > 0 ? getPinById(entry.pinId) : null;

      const slotEl = document.createElement('div');
      if (pin) {
        const finishObj = PIN_FINISHES[entry.finish] || PIN_FINISHES.rose;
        const rate = calculatePinIncome(pin, entry.finish);
        slotEl.className = `corkboard-pin-slot ${finishObj.cssClass}`;
        slotEl.title = `${pin.name} (${finishObj.name}) — Click to inspect or unpin`;
        slotEl.innerHTML = `
          <div class="pin-art-circle">${renderPinArtSVG(pin, entry.finish)}</div>
          <div style="font-size: 0.74rem; font-weight: 800; margin-top: 0.35rem; text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; width: 100%;">
            ${pin.name}
          </div>
          <div style="font-size: 0.68rem; font-weight: 800; color: #065f46; background: #d1fae5; padding: 0.08rem 0.45rem; border-radius: 99px; margin-top: 2px;">
            +${rate}/m • -${pin.packDiscountPct}%
          </div>
        `;
        slotEl.addEventListener('click', () => {
          sound.playPop();
          openPinModal(pin.id, entry.finish);
        });
      } else {
        slotEl.className = 'corkboard-pin-slot empty';
        slotEl.innerHTML = `<span>📌 Cork Slot ${i + 1}<br/><small style="font-weight:600;opacity:0.8;">Click any pin below</small></span>`;
      }
      corkSlotsEl.appendChild(slotEl);
    }
  }

  // Render Capsule Dispensers
  renderCapsuleMachinesInto('capsules-grid-container');

  // Render Series Filter Pills
  const pillsEl = document.getElementById('pin-series-pills');
  if (!pillsEl) return;
  pillsEl.innerHTML = '';

  const options = [
    {
      id: 'all',
      label: `📌 All Enamel Pins (${game.getUniquePinsCollectedCount()}/${PINS.length})`
    },
    ...PIN_SERIES.map((s) => ({
      id: s.id,
      label: `${s.badge} ${s.name} (${game.getUniquePinsCollectedCount(s.id)}/4)`
    }))
  ];

  for (const opt of options) {
    const btn = document.createElement('button');
    btn.className = `set-pill-btn ${activePinSeries === opt.id ? 'active' : ''}`;
    btn.textContent = opt.label;
    btn.addEventListener('click', () => {
      sound.playPop();
      activePinSeries = opt.id;
      renderPinBoardView();
    });
    pillsEl.appendChild(btn);
  }

  // Header
  const trayHeader = document.getElementById('pin-tray-header');
  if (activePinSeries === 'all') {
    const owned = game.getUniquePinsCollectedCount();
    trayHeader.innerHTML = `
      <div>
        <h2 style="font-size: 1.25rem; font-weight: 900;">📌 Complete Enamel Pin Collection Tray</h2>
        <p style="font-size: 0.85rem; color: var(--ink-muted);">Click any enamel pin to inspect its 4 metallic finishes, pin it to your Corkboard, or craft with Star Dust</p>
      </div>
      <div style="font-weight: 800; font-size: 0.9rem;">
        Collected: ${owned} / ${PINS.length} Pins
      </div>
    `;
  } else {
    const series = getPinSeriesById(activePinSeries);
    const owned = game.getUniquePinsCollectedCount(series.id);
    const isClaimed = (game.state.claimedPinSeries || []).includes(series.id);
    trayHeader.innerHTML = `
      <div>
        <h2 style="font-size: 1.25rem; font-weight: 900;">${series.badge} ${series.name} — ${series.subtitle}</h2>
      </div>
      <div style="background: #fffdf9; border: 2px solid #c9b59c; padding: 0.4rem 0.85rem; border-radius: 99px; font-size: 0.83rem; font-weight: 800;">
        ${
          isClaimed
            ? `🏆 Series Completed! Title Unlocked: "${series.completionTitle}"`
            : `🎯 Collect 4/4 Reward: +${series.completionReward} 🪙 & "${series.completionTitle}" (${owned}/4)`
        }
      </div>
    `;
  }

  // Pin Tray Grid
  const trayGrid = document.getElementById('pin-tray-grid-container');
  trayGrid.innerHTML = '';
  const pool = activePinSeries === 'all' ? PINS : PINS.filter((p) => p.seriesId === activePinSeries);

  for (const pin of pool) {
    const ownedFinishes = game.getPinOwnedFinishes(pin.id);
    const totalCopies = game.getPinTotalCount(pin.id);
    const bestFinish = ownedFinishes.length > 0 ? ownedFinishes[0].finish : 'rose';
    const rarity = RARITIES[pin.rarity];

    if (totalCopies > 0) {
      const finishObj = PIN_FINISHES[bestFinish] || PIN_FINISHES.rose;
      const rate = calculatePinIncome(pin, bestFinish);
      const isNew = ownedFinishes.some((f) => f.isNew);
      const isPinned = (game.state.pinBoard || []).some((k) => k.startsWith(`${pin.id}__`));

      const cardEl = document.createElement('div');
      cardEl.className = `pin-backing-card ${finishObj.cssClass}`;
      cardEl.innerHTML = `
        <div style="width: 100%; display: flex; justify-content: space-between; font-size: 0.7rem; font-weight: 800; color: var(--ink-muted);">
          <span>#${pin.number}</span>
          <span>${isNew ? '<strong style="color:#ef4444;">NEW!</strong>' : isPinned ? '📌 Pinned' : `×${totalCopies}`}</span>
        </div>
        <div class="pin-art-circle" style="width: 92px; height: 92px;">
          ${renderPinArtSVG(pin, bestFinish)}
        </div>
        <div>
          <div style="font-size: 0.84rem; font-weight: 800; color: var(--ink-dark); margin-bottom: 2px;">${pin.name}</div>
          <div style="font-size: 0.7rem; font-weight: 800; color: ${rarity.color};">${rarity.stars} ${rarity.name} ${finishObj.badge ? `• ${finishObj.badge}` : ''}</div>
        </div>
        <div style="font-size: 0.7rem; font-weight: 800; background: #fef3c7; color: #92400e; padding: 0.18rem 0.55rem; border-radius: 99px;">
          +${rate} 🪙/m • -${pin.packDiscountPct}% Packs
        </div>
      `;
      cardEl.addEventListener('click', () => {
        sound.playPop();
        game.markPinSeen(pin.id);
        renderHeaderStats();
        openPinModal(pin.id, bestFinish);
      });
      trayGrid.appendChild(cardEl);
    } else {
      const craftCost = Math.round(rarity.craftCost * 0.9);
      const emptyEl = document.createElement('div');
      emptyEl.className = 'pin-empty-card';
      emptyEl.innerHTML = `
        <div style="font-size: 0.76rem; font-weight: 900; color: var(--ink-soft);">#${pin.number} • ${rarity.name}</div>
        <div style="width: 72px; height: 72px; opacity: 0.2; filter: grayscale(1); margin: 0.45rem 0;">
          ${renderPinArtSVG(pin, 'rose')}
        </div>
        <div style="font-size: 0.84rem; font-weight: 800; margin-bottom: 0.4rem;">${pin.name}</div>
        <button class="btn-secondary" style="padding: 0.3rem 0.65rem; font-size: 0.74rem;">
          ✨ Craft (${craftCost} Dust)
        </button>
      `;
      emptyEl.addEventListener('click', () => {
        sound.playPop();
        openPinModal(pin.id, 'rose');
      });
      trayGrid.appendChild(emptyEl);
    }
  }
}

function openPinModal(pinId, selectedFinish = 'rose') {
  const pin = getPinById(pinId);
  if (!pin) return;

  const series = getPinSeriesById(pin.seriesId);
  const rarity = RARITIES[pin.rarity];
  const ownedFinishes = game.getPinOwnedFinishes(pinId);
  const activeFinish =
    ownedFinishes.some((f) => f.finish === selectedFinish)
      ? selectedFinish
      : ownedFinishes.length > 0
      ? ownedFinishes[0].finish
      : 'rose';

  const modal = document.getElementById('card-inspect-modal');
  const content = document.getElementById('card-inspect-content');

  const activeKey = game.getKey(pinId, activeFinish);
  const pinInv = game.state.pinInventory || {};
  const activeEntry = pinInv[activeKey];
  const isOwnedVariant = activeEntry && activeEntry.count > 0;
  const isOnBoard = (game.state.pinBoard || []).includes(activeKey);
  const incomeRate = calculatePinIncome(pin, activeFinish);
  const finishObj = PIN_FINISHES[activeFinish] || PIN_FINISHES.rose;

  content.innerHTML = `
    <button class="modal-close-btn" id="btn-close-inspect" aria-label="Close">✕</button>
    <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.75rem;">
      <div class="pin-backing-card ${finishObj.cssClass}" style="cursor: default; transform: none;">
        <div style="width: 100%; display: flex; justify-content: space-between; font-size: 0.72rem; font-weight: 800; color: var(--ink-muted);">
          <span>#${pin.number}</span>
          <span>${isOwnedVariant ? `Owned ×${activeEntry.count}` : 'Preview'}</span>
        </div>
        <div class="pin-art-circle" style="width: 105px; height: 105px;">
          ${renderPinArtSVG(pin, activeFinish)}
        </div>
        <div style="font-size: 0.88rem; font-weight: 900;">${pin.name}</div>
        <div style="font-size: 0.72rem; font-weight: 800; color: ${rarity.color};">${finishObj.name}</div>
      </div>
    </div>

    <div>
      <div style="font-size: 0.78rem; font-weight: 800; color: var(--ink-muted); text-transform: uppercase;">
        ${series.badge} ${series.name} • Enamel Pin #${pin.number}
      </div>
      <h2 style="font-size: 1.45rem; font-weight: 900; margin: 0.15rem 0 0.35rem;">${pin.name}</h2>
      <p style="font-size: 0.88rem; color: var(--ink-muted); font-style: italic; margin-bottom: 0.85rem;">
        "${pin.flavor}"
      </p>

      <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 0.9rem;">
        <span style="font-size: 0.76rem; font-weight: 800; background: ${rarity.bg}; color: ${rarity.color}; padding: 0.22rem 0.65rem; border-radius: 99px;">
          ${rarity.stars} ${rarity.name}
        </span>
        <span style="font-size: 0.76rem; font-weight: 800; background: #fef3c7; color: #92400e; padding: 0.22rem 0.65rem; border-radius: 99px;">
          📌 Corkboard Buff: +${incomeRate} 🪙/min &amp; -${pin.packDiscountPct}% Pack Cost
        </span>
      </div>

      <h4 style="font-size: 0.84rem; font-weight: 800; color: var(--ink-muted);">Enamel &amp; Metal Plated Finishes (Click to preview or craft):</h4>
      <div class="variant-list" id="modal-pin-variant-rows"></div>

      <div style="display: flex; gap: 0.6rem; flex-wrap: wrap; margin-top: 1rem;" id="modal-pin-action-buttons"></div>
    </div>
  `;

  const variantListEl = content.querySelector('#modal-pin-variant-rows');
  for (const fObj of Object.values(PIN_FINISHES)) {
    const k = game.getKey(pinId, fObj.id);
    const entry = pinInv[k];
    const count = entry ? entry.count : 0;
    const craftCost = Math.round(rarity.craftCost * 0.9 * fObj.multiplier);
    const isSelected = fObj.id === activeFinish;

    const row = document.createElement('div');
    row.className = 'variant-row';
    row.style.borderColor = isSelected ? 'var(--ink-dark)' : 'var(--border-warm)';
    row.style.cursor = 'pointer';
    row.innerHTML = `
      <div>
        <span>${fObj.badge || '📌'} <strong>${fObj.name}</strong></span>
        <span style="color: var(--ink-muted); font-size: 0.76rem; margin-left: 0.35rem;">
          (${count > 0 ? `Owned ×${count}` : 'Unowned'})
        </span>
      </div>
      <div>
        <button class="btn-secondary" data-craft-pin-finish="${fObj.id}" style="padding: 0.24rem 0.6rem; font-size: 0.74rem;">
          ✨ Craft (${craftCost} Dust)
        </button>
      </div>
    `;

    row.addEventListener('click', (e) => {
      if (e.target.closest('[data-craft-pin-finish]')) return;
      sound.playPop();
      openPinModal(pinId, fObj.id);
    });

    row.querySelector('[data-craft-pin-finish]').addEventListener('click', (e) => {
      e.stopPropagation();
      const res = game.craftPin(pinId, fObj.id);
      if (res.error) {
        showToast(res.error);
      } else {
        sound.playSuccess();
        showToast(`Crafted ${pin.name} (${fObj.name}) for ${res.cost} Star Dust! ✨`);
        renderAll();
        openPinModal(pinId, fObj.id);
      }
    });

    variantListEl.appendChild(row);
  }

  const actionsEl = content.querySelector('#modal-pin-action-buttons');
  if (isOwnedVariant) {
    const btnPin = document.createElement('button');
    btnPin.className = isOnBoard ? 'btn-secondary' : 'btn-gold';
    btnPin.innerHTML = isOnBoard ? '📌 Unpin from Corkboard' : '📌 Pin to Corkboard';
    btnPin.addEventListener('click', () => {
      const res = game.togglePinBoard(activeKey);
      if (res.error) {
        showToast(res.error);
      } else {
        sound.playPop();
        showToast(
          res.action === 'added'
            ? `Pinned ${pin.name} to your Cozy Corkboard!`
            : `Unpinned ${pin.name} from your Corkboard.`
        );
        renderAll();
        openPinModal(pinId, activeFinish);
      }
    });
    actionsEl.appendChild(btnPin);
  }

  content.querySelector('#btn-close-inspect').addEventListener('click', () => {
    modal.classList.remove('active');
  });

  modal.classList.add('active');
}

// ================= SAVE & BACKUP MODAL =================
function openSaveBackupModal() {
  const modal = document.getElementById('card-inspect-modal');
  const content = document.getElementById('card-inspect-content');

  const uniqueCards = game.getUniqueCollectedCount();
  const uniquePins = game.getUniquePinsCollectedCount();

  content.innerHTML = `
    <button class="modal-close-btn" id="btn-close-inspect" aria-label="Close">✕</button>
    <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; background: #fffdf9; border: 2px solid var(--border-warm); border-radius: 18px; padding: 1.35rem; text-align: center;">
      <div style="font-size: 3rem; margin-bottom: 0.4rem;">💾</div>
      <div style="font-weight: 900; font-size: 1.05rem;">Auto-Saved Locally</div>
      <div style="font-size: 0.78rem; color: var(--ink-muted); margin-top: 0.25rem;">
        Cards: ${uniqueCards}/${CARDS.length} • Pins: ${uniquePins}/${PINS.length}
      </div>
      <div style="font-size: 0.78rem; color: #92400e; font-weight: 800; margin-top: 0.25rem;">
        🪙 ${game.state.coins.toLocaleString()} Coins • ✨ ${game.state.stardust.toLocaleString()} Dust
      </div>
    </div>

    <div>
      <div style="font-size: 0.78rem; font-weight: 800; color: var(--ink-muted); text-transform: uppercase;">
        Collection Save Manager
      </div>
      <h2 style="font-size: 1.4rem; font-weight: 900; margin: 0.15rem 0 0.45rem;">Save &amp; Backup Data</h2>
      <p style="font-size: 0.86rem; color: var(--ink-muted); line-height: 1.45; margin-bottom: 1rem;">
        Your progress is automatically saved in your browser's local storage after every pack, capsule, or trade. You can also download a <code>.json</code> backup file to keep forever or transfer across browsers!
      </p>

      <div style="display: flex; flex-direction: column; gap: 0.65rem;">
        <button class="btn-gold" id="btn-export-json">
          📥 Download Save Backup (.json)
        </button>
        <button class="btn-secondary" id="btn-import-json">
          📤 Load Save Backup (.json)
        </button>
      </div>
    </div>
  `;

  content.querySelector('#btn-export-json').addEventListener('click', () => {
    game.save();
    const dataStr = JSON.stringify(game.state, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pocket-cozy-save-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    sound.playSuccess();
    showToast('Downloaded collection save backup (.json)! 💾');
  });

  content.querySelector('#btn-import-json').addEventListener('click', () => {
    document.getElementById('import-save-input').click();
  });

  content.querySelector('#btn-close-inspect').addEventListener('click', () => {
    modal.classList.remove('active');
  });

  modal.classList.add('active');
}

// ================= TOAST HELPER =================
function showToast(message) {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.25s ease';
    setTimeout(() => toast.remove(), 250);
  }, 3200);
}
})();
