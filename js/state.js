// Cozy Card Collector - Game State, Gacha Engine, Trading & Save Manager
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
  PIN_SERIES,
  PIN_FINISHES,
  PINS,
  getPinById,
  getPinSeriesById,
  calculatePinValue,
  calculatePinDust,
  calculatePinIncome
} = window.CozyTCG;

const STORAGE_KEY = 'cozy_card_collector_save_v1';

function createInitialState() {
  return {
    coins: 220, // Enough to open 5 starter packs right away!
    stardust: 35,
    packsOpened: 0,
    totalCardsPulled: 0,
    pityCounter: 0, // Guarantees a Secret Rare within 10 packs
    freePackReadyAt: 0, // Timestamp for free Cozy Care Package
    // inventory keys: `${cardId}__${finishId}` -> { cardId, finish, count, firstPulledAt, isNew }
    inventory: {},
    // Up to 5 showcase slots storing inventory key `${cardId}__${finishId}`
    showcase: [],
    claimedSets: [], // array of setIds whose completion bonus was claimed
    // Enamel Pin state
    capsulesOpened: 0,
    pinInventory: {}, // `${pinId}__${finishId}` -> { pinId, finish, count, firstPulledAt, isNew }
    pinBoard: [], // Up to 6 pinned enamel pins on the Corkboard / Ita Bag
    claimedPinSeries: [],
    pinTradeOffers: [],
    communityPinBoard: [],
    unlockedTitles: ['Novice Collector'],
    activeTitle: 'Novice Collector',
    tradeOffers: [],
    lastTickAt: Date.now(),
    unclaimedShelfCoins: 0
  };
}

class GameState {
  constructor() {
    this.state = this.load();
    if (!this.state.tradeOffers || this.state.tradeOffers.length === 0) {
      this.refreshTradeOffers();
    }
    if (!this.state.pinTradeOffers || this.state.pinTradeOffers.length === 0) {
      this.refreshPinTradeOffers();
    }
    if (!this.state.communityPinBoard || this.state.communityPinBoard.length === 0) {
      this.refreshCommunityPinBoard();
    }
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialState();
      const parsed = JSON.parse(raw);
      return { ...createInitialState(), ...parsed };
    } catch (e) {
      console.warn('Could not load save from localStorage, starting fresh:', e);
      return createInitialState();
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (e) {
      console.warn('Failed to save game state:', e);
    }
  }

  resetSave() {
    this.state = createInitialState();
    this.refreshTradeOffers();
    this.refreshPinTradeOffers();
    this.refreshCommunityPinBoard();
    this.save();
  }

  getKey(cardId, finish = 'standard') {
    return `${cardId}__${finish}`;
  }

  // Returns total count of a card across all finishes
  getCardTotalCount(cardId) {
    let total = 0;
    for (const finishId of Object.keys(FINISHES)) {
      const entry = this.state.inventory[this.getKey(cardId, finishId)];
      if (entry) total += entry.count;
    }
    return total;
  }

  // Returns array of owned finish objects for a given cardId, sorted best finish first
  getCardOwnedFinishes(cardId) {
    const order = ['prismatic', 'gold', 'holo', 'standard'];
    const result = [];
    for (const finishId of order) {
      const key = this.getKey(cardId, finishId);
      const entry = this.state.inventory[key];
      if (entry && entry.count > 0) {
        result.push({
          key,
          finish: finishId,
          count: entry.count,
          isNew: Boolean(entry.isNew)
        });
      }
    }
    return result;
  }

  getBestFinishForCard(cardId) {
    const owned = this.getCardOwnedFinishes(cardId);
    return owned.length > 0 ? owned[0].finish : null;
  }

  // Unique cards collected in a set (or across all sets if setId is null)
  getUniqueCollectedCount(setId = null) {
    const pool = setId ? CARDS.filter((c) => c.setId === setId) : CARDS;
    return pool.filter((c) => this.getCardTotalCount(c.id) > 0).length;
  }

  // Total duplicate copies that can be safely recycled (keeping at least 1 of each owned card+finish variant)
  getDuplicateEntries() {
    const dupes = [];
    for (const [key, entry] of Object.entries(this.state.inventory)) {
      if (entry && entry.count > 1) {
        const card = getCardById(entry.cardId);
        if (card) {
          dupes.push({
            key,
            card,
            finish: entry.finish,
            extraCount: entry.count - 1,
            totalCount: entry.count
          });
        }
      }
    }
    return dupes;
  }

  // Roll a single card from a set
  rollCard(setId, guaranteedUncommonPlus = false, forceSecret = false, isGodPack = false) {
    const setCards = CARDS.filter((c) => c.setId === setId);
    let chosenRarity = 'common';

    if (forceSecret) {
      chosenRarity = 'secret';
    } else if (isGodPack) {
      chosenRarity = Math.random() < 0.38 ? 'secret' : 'rare';
    } else {
      const r = Math.random() * 100;
      const secretCutoff = RARITIES.secret.weight;
      const rareCutoff = secretCutoff + RARITIES.rare.weight;
      const uncommonCutoff = rareCutoff + RARITIES.uncommon.weight;

      if (r < secretCutoff) {
        chosenRarity = 'secret';
      } else if (r < rareCutoff) {
        chosenRarity = 'rare';
      } else if (r < uncommonCutoff || guaranteedUncommonPlus) {
        chosenRarity = 'uncommon';
      } else {
        chosenRarity = 'common';
      }
    }

    const candidates = setCards.filter((c) => c.rarity === chosenRarity);
    const card = candidates[Math.floor(Math.random() * candidates.length)] || setCards[0];

    // Roll finish
    let finish = 'standard';
    const fRoll = Math.random();
    if (isGodPack) {
      if (fRoll < 0.25) finish = 'prismatic';
      else if (fRoll < 0.6) finish = 'gold';
      else finish = 'holo';
    } else {
      if (fRoll < FINISHES.prismatic.chance) finish = 'prismatic';
      else if (fRoll < FINISHES.prismatic.chance + FINISHES.gold.chance) finish = 'gold';
      else if (fRoll < FINISHES.prismatic.chance + FINISHES.gold.chance + FINISHES.holo.chance) finish = 'holo';
    }

    return { card, finish };
  }

  openPack(setId, isFreePack = false) {
    const set = getSetById(setId);
    if (!set) return { error: 'Invalid set.' };

    const effectiveCost = this.getDiscountedPackCost(set.packCost);
    if (!isFreePack && this.state.coins < effectiveCost) {
      return { error: 'Not enough Cozy Coins!' };
    }

    if (!isFreePack) {
      this.state.coins -= effectiveCost;
    }

    this.state.packsOpened += 1;
    this.state.pityCounter += 1;

    const isGodPack = Math.random() < 0.035; // 3.5% chance of a Super Shiny God Pack!
    const triggerPity = this.state.pityCounter >= 10;

    const pulls = [];
    for (let i = 0; i < 5; i++) {
      const isLastSlot = i === 4;
      const forceSecret = isLastSlot && triggerPity;
      const pulled = this.rollCard(setId, isLastSlot, forceSecret, isGodPack);

      if (pulled.card.rarity === 'secret') {
        this.state.pityCounter = 0;
      }

      const key = this.getKey(pulled.card.id, pulled.finish);
      const existingCardAnyFinish = this.getCardTotalCount(pulled.card.id) > 0;
      const existingVariant = this.state.inventory[key];
      const isFirstOfCard = !existingCardAnyFinish && !pulls.some((p) => p.card.id === pulled.card.id);
      const isFirstOfVariant = !existingVariant || existingVariant.count === 0;

      pulls.push({
        card: pulled.card,
        finish: pulled.finish,
        key,
        isFirstOfCard,
        isFirstOfVariant
      });
    }

    // Add pulled cards to inventory and auto-fill showcase if space available
    for (const pull of pulls) {
      if (!this.state.inventory[pull.key]) {
        this.state.inventory[pull.key] = {
          cardId: pull.card.id,
          finish: pull.finish,
          count: 0,
          firstPulledAt: Date.now(),
          isNew: true
        };
      }
      this.state.inventory[pull.key].count += 1;
      this.state.totalCardsPulled += 1;

      if (this.state.showcase.length < 5 && !this.state.showcase.includes(pull.key)) {
        this.state.showcase.push(pull.key);
      }
    }

    this.save();
    return {
      set,
      pulls,
      isGodPack
    };
  }

  markCardSeen(cardId) {
    for (const finishId of Object.keys(FINISHES)) {
      const key = this.getKey(cardId, finishId);
      if (this.state.inventory[key]) {
        this.state.inventory[key].isNew = false;
      }
    }
    this.save();
  }

  // Sell or recycle duplicates
  recycleDuplicates(mode = 'coins') {
    const dupes = this.getDuplicateEntries();
    if (dupes.length === 0) return { count: 0, gained: 0 };

    let totalRemoved = 0;
    let totalGained = 0;

    for (const item of dupes) {
      const amount = item.extraCount;
      this.state.inventory[item.key].count -= amount;
      totalRemoved += amount;
      if (mode === 'coins') {
        totalGained += calculateCardValue(item.card, item.finish) * amount;
      } else {
        totalGained += calculateCardDust(item.card, item.finish) * amount;
      }
    }

    if (mode === 'coins') {
      this.state.coins += totalGained;
    } else {
      this.state.stardust += totalGained;
    }

    this.save();
    return { count: totalRemoved, gained: totalGained, mode };
  }

  // Sell 1 specific card copy (must own at least 2, or allow selling down to 1)
  sellSingleCopy(key, mode = 'coins') {
    const entry = this.state.inventory[key];
    if (!entry || entry.count <= 1) {
      return { error: 'You always keep at least 1 copy in your binder!' };
    }
    const card = getCardById(entry.cardId);
    entry.count -= 1;

    let gained = 0;
    if (mode === 'coins') {
      gained = calculateCardValue(card, entry.finish);
      this.state.coins += gained;
    } else {
      gained = calculateCardDust(card, entry.finish);
      this.state.stardust += gained;
    }

    this.save();
    return { gained, mode, remaining: entry.count };
  }

  // Craft a specific card & finish using Star Dust
  craftCard(cardId, finishId = 'standard') {
    const card = getCardById(cardId);
    if (!card) return { error: 'Card not found' };

    const rarity = RARITIES[card.rarity];
    const finish = FINISHES[finishId] || FINISHES.standard;
    const cost = Math.round(rarity.craftCost * finish.multiplier);

    if (this.state.stardust < cost) {
      return { error: `Need ${cost} Star Dust to craft this card!` };
    }

    this.state.stardust -= cost;
    const key = this.getKey(cardId, finishId);
    if (!this.state.inventory[key]) {
      this.state.inventory[key] = {
        cardId,
        finish: finishId,
        count: 0,
        firstPulledAt: Date.now(),
        isNew: true
      };
    }
    this.state.inventory[key].count += 1;
    this.save();
    return { success: true, cost, key, card, finish: finishId };
  }

  // Toggle card in the 5-slot Cozy Display Shelf
  toggleShowcase(key) {
    const entry = this.state.inventory[key];
    if (!entry || entry.count <= 0) return { error: 'You do not own this card variant.' };

    const idx = this.state.showcase.indexOf(key);
    if (idx >= 0) {
      this.state.showcase.splice(idx, 1);
      this.save();
      return { action: 'removed' };
    }

    if (this.state.showcase.length >= 5) {
      return { error: 'Display Shelf is full (5/5)! Remove a card first.' };
    }

    this.state.showcase.push(key);
    this.save();
    return { action: 'added' };
  }

  // Calculate total Cozy Coins per minute from the Display Shelf + Corkboard Enamel Pins
  getShowcaseIncomePerMin() {
    let total = 0;
    for (const key of this.state.showcase) {
      const entry = this.state.inventory[key];
      if (entry && entry.count > 0) {
        const card = getCardById(entry.cardId);
        if (card) {
          total += calculateCardIncome(card, entry.finish);
        }
      }
    }
    total += this.getPinBoardIncomePerMin();
    return total;
  }

  // ================= ENAMEL PIN COLLECTION & CORKBOARD ENGINE =================

  getPinTotalCount(pinId) {
    let total = 0;
    const inv = this.state.pinInventory || {};
    for (const finishId of Object.keys(PIN_FINISHES)) {
      const entry = inv[this.getKey(pinId, finishId)];
      if (entry) total += entry.count;
    }
    return total;
  }

  getPinOwnedFinishes(pinId) {
    const order = ['neon', 'gold', 'glitter', 'rose'];
    const inv = this.state.pinInventory || {};
    const result = [];
    for (const finishId of order) {
      const key = this.getKey(pinId, finishId);
      const entry = inv[key];
      if (entry && entry.count > 0) {
        result.push({
          key,
          finish: finishId,
          count: entry.count,
          isNew: Boolean(entry.isNew)
        });
      }
    }
    return result;
  }

  getUniquePinsCollectedCount(seriesId = null) {
    const pool = seriesId ? PINS.filter((p) => p.seriesId === seriesId) : PINS;
    return pool.filter((p) => this.getPinTotalCount(p.id) > 0).length;
  }

  getDuplicatePinEntries() {
    const dupes = [];
    const inv = this.state.pinInventory || {};
    for (const [key, entry] of Object.entries(inv)) {
      if (entry && entry.count > 1) {
        const pin = getPinById(entry.pinId);
        if (pin) {
          dupes.push({
            key,
            pin,
            finish: entry.finish,
            extraCount: entry.count - 1,
            totalCount: entry.count
          });
        }
      }
    }
    return dupes;
  }

  getPinBoardIncomePerMin() {
    let total = 0;
    const inv = this.state.pinInventory || {};
    for (const key of this.state.pinBoard || []) {
      const entry = inv[key];
      if (entry && entry.count > 0) {
        const pin = getPinById(entry.pinId);
        if (pin) {
          total += calculatePinIncome(pin, entry.finish);
        }
      }
    }
    return total;
  }

  getPinBoardDiscountPct() {
    let pct = 0;
    const inv = this.state.pinInventory || {};
    for (const key of this.state.pinBoard || []) {
      const entry = inv[key];
      if (entry && entry.count > 0) {
        const pin = getPinById(entry.pinId);
        if (pin) {
          pct += pin.packDiscountPct || 0;
        }
      }
    }
    return Math.min(35, pct);
  }

  getDiscountedPackCost(baseCost) {
    const pct = this.getPinBoardDiscountPct();
    if (pct <= 0) return baseCost;
    return Math.max(10, Math.round(baseCost * (1 - pct / 100)));
  }

  openPinCapsule(seriesId) {
    const series = getPinSeriesById(seriesId);
    if (!series) return { error: 'Invalid pin capsule series.' };

    if (this.state.coins < series.capsuleCost) {
      return { error: `Need ${series.capsuleCost} Cozy Coins for this Enamel Pin Capsule!` };
    }

    this.state.coins -= series.capsuleCost;
    this.state.capsulesOpened = (this.state.capsulesOpened || 0) + 1;

    const pool = PINS.filter((p) => p.seriesId === seriesId);
    const r = Math.random() * 100;
    let chosenRarity = 'common';
    if (r < 7) chosenRarity = 'secret';
    else if (r < 24) chosenRarity = 'rare';
    else if (r < 54) chosenRarity = 'uncommon';

    const candidates = pool.filter((p) => p.rarity === chosenRarity);
    const pin = candidates[Math.floor(Math.random() * candidates.length)] || pool[0];

    let finish = 'rose';
    const fRoll = Math.random();
    if (fRoll < PIN_FINISHES.neon.chance) finish = 'neon';
    else if (fRoll < PIN_FINISHES.neon.chance + PIN_FINISHES.gold.chance) finish = 'gold';
    else if (fRoll < PIN_FINISHES.neon.chance + PIN_FINISHES.gold.chance + PIN_FINISHES.glitter.chance) finish = 'glitter';

    if (!this.state.pinInventory) this.state.pinInventory = {};
    if (!this.state.pinBoard) this.state.pinBoard = [];

    const key = this.getKey(pin.id, finish);
    const isFirstOfPin = this.getPinTotalCount(pin.id) === 0;
    const existingVariant = this.state.pinInventory[key];
    const isFirstOfVariant = !existingVariant || existingVariant.count === 0;

    if (!this.state.pinInventory[key]) {
      this.state.pinInventory[key] = {
        pinId: pin.id,
        finish,
        count: 0,
        firstPulledAt: Date.now(),
        isNew: true
      };
    }
    this.state.pinInventory[key].count += 1;

    // Auto-pin onto the Corkboard if space is open
    if (this.state.pinBoard.length < 6 && !this.state.pinBoard.includes(key)) {
      this.state.pinBoard.push(key);
    }

    this.save();
    return {
      series,
      pin,
      finish,
      key,
      isFirstOfPin,
      isFirstOfVariant
    };
  }

  markPinSeen(pinId) {
    if (!this.state.pinInventory) return;
    for (const finishId of Object.keys(PIN_FINISHES)) {
      const key = this.getKey(pinId, finishId);
      if (this.state.pinInventory[key]) {
        this.state.pinInventory[key].isNew = false;
      }
    }
    this.save();
  }

  togglePinBoard(key) {
    const inv = this.state.pinInventory || {};
    const entry = inv[key];
    if (!entry || entry.count <= 0) return { error: 'You do not own this enamel pin variant.' };

    if (!this.state.pinBoard) this.state.pinBoard = [];
    const idx = this.state.pinBoard.indexOf(key);
    if (idx >= 0) {
      this.state.pinBoard.splice(idx, 1);
      this.save();
      return { action: 'removed' };
    }

    if (this.state.pinBoard.length >= 6) {
      return { error: 'Corkboard is full (6/6)! Unpin a badge first.' };
    }

    this.state.pinBoard.push(key);
    this.save();
    return { action: 'added' };
  }

  craftPin(pinId, finishId = 'rose') {
    const pin = getPinById(pinId);
    if (!pin) return { error: 'Pin not found.' };

    const rarity = RARITIES[pin.rarity];
    const finish = PIN_FINISHES[finishId] || PIN_FINISHES.rose;
    const cost = Math.round(rarity.craftCost * 0.9 * finish.multiplier);

    if (this.state.stardust < cost) {
      return { error: `Need ${cost} Star Dust to craft this enamel pin!` };
    }

    this.state.stardust -= cost;
    if (!this.state.pinInventory) this.state.pinInventory = {};
    const key = this.getKey(pinId, finishId);
    if (!this.state.pinInventory[key]) {
      this.state.pinInventory[key] = {
        pinId,
        finish: finishId,
        count: 0,
        firstPulledAt: Date.now(),
        isNew: true
      };
    }
    this.state.pinInventory[key].count += 1;

    if (!this.state.pinBoard) this.state.pinBoard = [];
    if (this.state.pinBoard.length < 6 && !this.state.pinBoard.includes(key)) {
      this.state.pinBoard.push(key);
    }

    this.save();
    return { success: true, cost, key, pin, finish: finishId };
  }

  recycleDuplicatePins(mode = 'coins') {
    const dupes = this.getDuplicatePinEntries();
    if (dupes.length === 0) return { count: 0, gained: 0 };

    let totalRemoved = 0;
    let totalGained = 0;

    for (const item of dupes) {
      const amount = item.extraCount;
      this.state.pinInventory[item.key].count -= amount;
      totalRemoved += amount;
      if (mode === 'coins') {
        totalGained += calculatePinValue(item.pin, item.finish) * amount;
      } else {
        totalGained += calculatePinDust(item.pin, item.finish) * amount;
      }
    }

    if (mode === 'coins') {
      this.state.coins += totalGained;
    } else {
      this.state.stardust += totalGained;
    }

    this.save();
    return { count: totalRemoved, gained: totalGained, mode };
  }

  checkAndClaimPinSeriesRewards() {
    if (!this.state.claimedPinSeries) this.state.claimedPinSeries = [];
    const newlyClaimed = [];
    for (const series of PIN_SERIES) {
      if (this.state.claimedPinSeries.includes(series.id)) continue;
      const collected = this.getUniquePinsCollectedCount(series.id);
      if (collected >= 4) {
        this.state.claimedPinSeries.push(series.id);
        this.state.coins += series.completionReward;
        this.state.stardust += 50;
        if (!this.state.unlockedTitles.includes(series.completionTitle)) {
          this.state.unlockedTitles.push(series.completionTitle);
          this.state.activeTitle = series.completionTitle;
        }
        newlyClaimed.push(series);
      }
    }
    if (newlyClaimed.length > 0) this.save();
    return newlyClaimed;
  }

  // Passive income tick called every second
  tickPassiveIncome() {
    const now = Date.now();
    const elapsedSec = Math.min(3600, Math.max(0, (now - (this.state.lastTickAt || now)) / 1000));
    this.state.lastTickAt = now;

    const perMin = this.getShowcaseIncomePerMin();
    if (perMin > 0 && elapsedSec > 0) {
      const earned = (perMin / 60) * elapsedSec;
      this.state.unclaimedShelfCoins = Math.min(500, (this.state.unclaimedShelfCoins || 0) + earned);
    }
    this.save();
    return Math.floor(this.state.unclaimedShelfCoins || 0);
  }

  claimShelfCoins() {
    const amount = Math.floor(this.state.unclaimedShelfCoins || 0);
    if (amount <= 0) return 0;
    this.state.coins += amount;
    this.state.unclaimedShelfCoins -= amount;
    this.save();
    return amount;
  }

  // Check and claim set completion rewards
  checkAndClaimSetRewards() {
    const newlyClaimed = [];
    for (const set of SETS) {
      if (this.state.claimedSets.includes(set.id)) continue;
      const collected = this.getUniqueCollectedCount(set.id);
      if (collected >= 9) {
        this.state.claimedSets.push(set.id);
        this.state.coins += set.completionReward;
        this.state.stardust += 75;
        if (!this.state.unlockedTitles.includes(set.completionTitle)) {
          this.state.unlockedTitles.push(set.completionTitle);
          this.state.activeTitle = set.completionTitle;
        }
        newlyClaimed.push(set);
      }
    }
    if (newlyClaimed.length > 0) this.save();
    return newlyClaimed;
  }

  // Generate 4 fair or generous NPC Trade Offers
  refreshTradeOffers() {
    const offers = [];
    for (const npc of NPC_TRADERS) {
      const preferredCards = CARDS.filter((c) => c.setId === npc.preferredSet);
      const otherCards = CARDS.filter((c) => c.setId !== npc.preferredSet);

      // Prefer asking for a card the player owns, or a random uncommon/common
      const ownedInSet = preferredCards.filter((c) => this.getCardTotalCount(c.id) > 1);
      const wantCard =
        ownedInSet.length > 0 && Math.random() < 0.7
          ? ownedInSet[Math.floor(Math.random() * ownedInSet.length)]
          : preferredCards[Math.floor(Math.random() * preferredCards.length)];

      // Offer an unowned card of same rarity or higher, or a Holo variant!
      const unownedSameRarity = otherCards.filter(
        (c) => c.rarity === wantCard.rarity && this.getCardTotalCount(c.id) === 0
      );
      const sameRarityPool = otherCards.filter((c) => c.rarity === wantCard.rarity);
      const giveCard =
        unownedSameRarity.length > 0
          ? unownedSameRarity[Math.floor(Math.random() * unownedSameRarity.length)]
          : sameRarityPool[Math.floor(Math.random() * sameRarityPool.length)];

      const giveFinish = Math.random() < 0.35 ? 'holo' : 'standard';
      const bonusCoins = Math.floor(Math.random() * 18) + 8;

      offers.push({
        id: `offer_${npc.id}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        npcId: npc.id,
        wantCardId: wantCard.id,
        giveCardId: giveCard.id,
        giveFinish,
        bonusCoins,
        completed: false
      });
    }
    this.state.tradeOffers = offers;
    this.save();
    return offers;
  }

  executeTrade(offerId) {
    const offer = this.state.tradeOffers.find((o) => o.id === offerId);
    if (!offer || offer.completed) return { error: 'Offer no longer available.' };

    // Find a copy of wantCardId (prefer standard finish first, and require player to own at least 1)
    const finishesOrder = ['standard', 'holo', 'gold', 'prismatic'];
    let chosenKey = null;
    for (const f of finishesOrder) {
      const k = this.getKey(offer.wantCardId, f);
      if (this.state.inventory[k] && this.state.inventory[k].count > 0) {
        chosenKey = k;
        break;
      }
    }

    if (!chosenKey) {
      return { error: 'You do not own the requested card yet!' };
    }

    // Deduct 1 copy
    this.state.inventory[chosenKey].count -= 1;
    if (this.state.inventory[chosenKey].count <= 0) {
      const shelfIdx = this.state.showcase.indexOf(chosenKey);
      if (shelfIdx >= 0) this.state.showcase.splice(shelfIdx, 1);
    }

    // Grant offered card + bonus coins
    const giveKey = this.getKey(offer.giveCardId, offer.giveFinish);
    if (!this.state.inventory[giveKey]) {
      this.state.inventory[giveKey] = {
        cardId: offer.giveCardId,
        finish: offer.giveFinish,
        count: 0,
        firstPulledAt: Date.now(),
        isNew: true
      };
    }
    this.state.inventory[giveKey].count += 1;
    this.state.coins += offer.bonusCoins;
    offer.completed = true;

    this.save();
    return {
      success: true,
      giveCard: getCardById(offer.giveCardId),
      giveFinish: offer.giveFinish,
      bonusCoins: offer.bonusCoins
    };
  }

  // ================= ENAMEL PIN TRADING (NPC LANYARDS & COMMUNITY SWAP BOARD) =================

  refreshPinTradeOffers() {
    const offers = [];
    for (const npc of NPC_TRADERS) {
      const preferredPins = PINS.filter((p) => p.seriesId === npc.preferredSet);
      const otherPins = PINS.filter((p) => p.seriesId !== npc.preferredSet);

      // Prefer asking for a pin the player owns
      const ownedInSeries = preferredPins.filter((p) => this.getPinTotalCount(p.id) > 0);
      const wantPin =
        ownedInSeries.length > 0 && Math.random() < 0.75
          ? ownedInSeries[Math.floor(Math.random() * ownedInSeries.length)]
          : preferredPins[Math.floor(Math.random() * preferredPins.length)];

      // Offer an unowned pin of same rarity (or random pin of same rarity) with chance of Glitter/Gold/Glow finish!
      const unownedSameRarity = otherPins.filter(
        (p) => p.rarity === wantPin.rarity && this.getPinTotalCount(p.id) === 0
      );
      const sameRarityPool = otherPins.filter((p) => p.rarity === wantPin.rarity);
      const givePin =
        unownedSameRarity.length > 0
          ? unownedSameRarity[Math.floor(Math.random() * unownedSameRarity.length)]
          : sameRarityPool[Math.floor(Math.random() * sameRarityPool.length)] || otherPins[0];

      const fRoll = Math.random();
      let giveFinish = 'rose';
      if (fRoll < 0.08) giveFinish = 'neon';
      else if (fRoll < 0.22) giveFinish = 'gold';
      else if (fRoll < 0.52) giveFinish = 'glitter';

      const bonusDust = Math.floor(Math.random() * 12) + 6;

      offers.push({
        id: `pinoff_${npc.id}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        npcId: npc.id,
        wantPinId: wantPin.id,
        givePinId: givePin.id,
        giveFinish,
        bonusDust,
        completed: false
      });
    }
    this.state.pinTradeOffers = offers;
    this.save();
    return offers;
  }

  executePinTrade(offerId) {
    const offer = (this.state.pinTradeOffers || []).find((o) => o.id === offerId);
    if (!offer || offer.completed) return { error: 'Pin trade offer no longer available.' };

    const inv = this.state.pinInventory || {};
    const finishesOrder = ['rose', 'glitter', 'gold', 'neon'];
    let chosenKey = null;
    for (const f of finishesOrder) {
      const k = this.getKey(offer.wantPinId, f);
      if (inv[k] && inv[k].count > 0) {
        chosenKey = k;
        break;
      }
    }

    if (!chosenKey) {
      return { error: 'You do not own the requested enamel pin yet!' };
    }

    // Deduct 1 copy
    inv[chosenKey].count -= 1;
    if (inv[chosenKey].count <= 0 && this.state.pinBoard) {
      const boardIdx = this.state.pinBoard.indexOf(chosenKey);
      if (boardIdx >= 0) this.state.pinBoard.splice(boardIdx, 1);
    }

    // Grant offered pin + bonus Star Dust
    const giveKey = this.getKey(offer.givePinId, offer.giveFinish);
    if (!inv[giveKey]) {
      inv[giveKey] = {
        pinId: offer.givePinId,
        finish: offer.giveFinish,
        count: 0,
        firstPulledAt: Date.now(),
        isNew: true
      };
    }
    inv[giveKey].count += 1;
    this.state.stardust += offer.bonusDust;
    offer.completed = true;

    if (!this.state.pinBoard) this.state.pinBoard = [];
    if (this.state.pinBoard.length < 6 && !this.state.pinBoard.includes(giveKey)) {
      this.state.pinBoard.push(giveKey);
    }

    this.save();
    return {
      success: true,
      givePin: getPinById(offer.givePinId),
      giveFinish: offer.giveFinish,
      bonusDust: offer.bonusDust
    };
  }

  // Generate 3 pins on the Cafe Community Pin Swap Corkboard
  refreshCommunityPinBoard() {
    const slots = [];
    const targetRarities = ['common', 'uncommon', 'rare'];
    for (let i = 0; i < 3; i++) {
      const rarity = i === 2 && Math.random() < 0.22 ? 'secret' : targetRarities[i];
      const pool = PINS.filter((p) => p.rarity === rarity);
      const unownedPool = pool.filter((p) => this.getPinTotalCount(p.id) === 0);
      const chosenPin =
        unownedPool.length > 0 && Math.random() < 0.65
          ? unownedPool[Math.floor(Math.random() * unownedPool.length)]
          : pool[Math.floor(Math.random() * pool.length)] || PINS[0];

      const fRoll = Math.random();
      let finish = 'rose';
      if (fRoll < 0.07) finish = 'neon';
      else if (fRoll < 0.2) finish = 'gold';
      else if (fRoll < 0.48) finish = 'glitter';

      slots.push({
        slotIndex: i,
        pinId: chosenPin.id,
        finish,
        leftBy: NPC_TRADERS[(i + Math.floor(Math.random() * NPC_TRADERS.length)) % NPC_TRADERS.length].name
      });
    }
    this.state.communityPinBoard = slots;
    this.save();
    return slots;
  }

  // Swap one of the player's owned pins (`playerKey`) with slot `slotIndex` on the Community Swap Board
  swapWithCommunityBoard(slotIndex, playerKey) {
    const board = this.state.communityPinBoard || [];
    const boardSlot = board[slotIndex];
    if (!boardSlot) return { error: 'Invalid swap board slot.' };

    const inv = this.state.pinInventory || {};
    const playerEntry = inv[playerKey];
    if (!playerEntry || playerEntry.count <= 0) {
      return { error: 'You do not own that pin to trade!' };
    }

    const boardPin = getPinById(boardSlot.pinId);
    const playerPin = getPinById(playerEntry.pinId);
    if (!boardPin || !playerPin) return { error: 'Pin data not found.' };

    // Deduct 1 of player's chosen pin
    playerEntry.count -= 1;
    if (playerEntry.count <= 0 && this.state.pinBoard) {
      const idx = this.state.pinBoard.indexOf(playerKey);
      if (idx >= 0) this.state.pinBoard.splice(idx, 1);
    }

    // Grant the community board pin to player
    const giveKey = this.getKey(boardPin.id, boardSlot.finish);
    if (!inv[giveKey]) {
      inv[giveKey] = {
        pinId: boardPin.id,
        finish: boardSlot.finish,
        count: 0,
        firstPulledAt: Date.now(),
        isNew: true
      };
    }
    inv[giveKey].count += 1;

    if (!this.state.pinBoard) this.state.pinBoard = [];
    if (this.state.pinBoard.length < 6 && !this.state.pinBoard.includes(giveKey)) {
      this.state.pinBoard.push(giveKey);
    }

    // Place the player's traded pin onto the Community Board slot!
    board[slotIndex] = {
      slotIndex,
      pinId: playerPin.id,
      finish: playerEntry.finish,
      leftBy: 'You'
    };

    this.save();
    return {
      success: true,
      receivedPin: boardPin,
      receivedFinish: boardSlot.finish,
      tradedPin: playerPin
    };
  }
}

window.CozyTCG.GameState = GameState;
})();
