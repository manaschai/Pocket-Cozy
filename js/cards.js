// Cozy Card Shop & Collection Binder - Card Database & Bespoke SVG Art Engine
(() => {
window.CozyTCG = window.CozyTCG || {};

const SETS = [
  {
    id: 'bakery',
    name: 'Bakery Buddies',
    subtitle: 'First Edition • Sweet & Warm',
    color: '#e87a5d',
    accent: '#fff3e6',
    badge: '🥐',
    packCost: 40,
    description: 'Freshly baked pastries with big personalities straight from the morning oven.',
    completionReward: 250,
    completionTitle: 'Master Patissier'
  },
  {
    id: 'critters',
    name: 'Pocket Woodland',
    subtitle: 'Mossy Hollow Series',
    color: '#5b9a6f',
    accent: '#eef7f0',
    badge: '🍄',
    packCost: 60,
    description: 'Sleepy forest creatures, teacup frogs, and mossy companions found under autumn leaves.',
    completionReward: 380,
    completionTitle: 'Forest Whisperer'
  },
  {
    id: 'retro',
    name: '90s Pocket Gadgets',
    subtitle: 'Nostalgia Wave • Translucent Edition',
    color: '#5c7cfa',
    accent: '#eef2ff',
    badge: '👾',
    packCost: 85,
    description: 'Translucent plastic treasures, virtual pets, and CRT buddies from Saturday mornings.',
    completionReward: 520,
    completionTitle: 'Arcade Curator'
  },
  {
    id: 'nightcafe',
    name: 'Midnight Study Cafe',
    subtitle: 'Lo-Fi Collector Series',
    color: '#845ef7',
    accent: '#f3f0ff',
    badge: '☕',
    packCost: 120,
    description: 'Rainy window treasures, starry lattes, and Vinyl records spinning after hours.',
    completionReward: 750,
    completionTitle: 'Midnight Barista'
  }
];

const RARITIES = {
  common: {
    id: 'common',
    name: 'Common',
    short: 'C',
    weight: 56,
    baseValue: 8,
    dustValue: 5,
    craftCost: 25,
    incomePerMin: 2,
    color: '#78716c',
    bg: '#f5f5f4',
    stars: '●'
  },
  uncommon: {
    id: 'uncommon',
    name: 'Uncommon',
    short: 'U',
    weight: 27,
    baseValue: 18,
    dustValue: 12,
    craftCost: 60,
    incomePerMin: 5,
    color: '#16a34a',
    bg: '#dcfce7',
    stars: '◆◆'
  },
  rare: {
    id: 'rare',
    name: 'Rare',
    short: 'R',
    weight: 13,
    baseValue: 45,
    dustValue: 30,
    craftCost: 140,
    incomePerMin: 12,
    color: '#2563eb',
    bg: '#dbeafe',
    stars: '★★★'
  },
  secret: {
    id: 'secret',
    name: 'Secret Rare',
    short: 'SR',
    weight: 4,
    baseValue: 135,
    dustValue: 90,
    craftCost: 380,
    incomePerMin: 32,
    color: '#d97706',
    bg: '#fef3c7',
    stars: '✦✦✦✦'
  }
};

const FINISHES = {
  standard: {
    id: 'standard',
    name: 'Standard Matte',
    badge: '',
    chance: 0.72,
    multiplier: 1,
    cssClass: 'finish-standard'
  },
  holo: {
    id: 'holo',
    name: 'Holo Foil',
    badge: '✨ Holo',
    chance: 0.19,
    multiplier: 2.2,
    cssClass: 'finish-holo'
  },
  gold: {
    id: 'gold',
    name: 'Gold Etched',
    badge: '👑 Gold',
    chance: 0.065,
    multiplier: 4.0,
    cssClass: 'finish-gold'
  },
  prismatic: {
    id: 'prismatic',
    name: 'Prismatic Cosmos',
    badge: '🌈 Prismatic',
    chance: 0.025,
    multiplier: 7.5,
    cssClass: 'finish-prismatic'
  }
};

const CARDS = [
  // ================= SET 1: BAKERY BUDDIES (9 Cards) =================
  {
    id: 'bak-01',
    number: '01/09',
    setId: 'bakery',
    name: 'Buttercup Croissant',
    rarity: 'common',
    vibe: 'Flaky & Optimistic',
    cozyScore: 14,
    flavor: 'Leaves tiny golden crumbs everywhere he naps. Best served at 7:15 AM.',
    palette: ['#fde68a', '#f59e0b', '#b45309'],
    artType: 'croissant'
  },
  {
    id: 'bak-02',
    number: '02/09',
    setId: 'bakery',
    name: 'Sir Bagelsworth',
    rarity: 'common',
    vibe: 'Everything Seasoned',
    cozyScore: 15,
    flavor: 'Wears a monocle of cream cheese and insists on being toasted on medium.',
    palette: ['#fed7aa', '#d97706', '#78350f'],
    artType: 'bagel'
  },
  {
    id: 'bak-03',
    number: '03/09',
    setId: 'bakery',
    name: 'Mochi Bun Twins',
    rarity: 'common',
    vibe: 'Squishy Duo',
    cozyScore: 18,
    flavor: 'Inseparable strawberry and matcha siblings that bounce when poked.',
    palette: ['#fbcfe8', '#f472b6', '#86efac'],
    artType: 'mochi'
  },
  {
    id: 'bak-04',
    number: '04/09',
    setId: 'bakery',
    name: 'Cinnamon Swirl Snail',
    rarity: 'common',
    vibe: 'Sticky & Sweet',
    cozyScore: 16,
    flavor: 'Takes three hours to cross the cutting board, leaving a trail of vanilla icing.',
    palette: ['#fde047', '#ca8a04', '#713f12'],
    artType: 'cinnamon'
  },
  {
    id: 'bak-05',
    number: '05/09',
    setId: 'bakery',
    name: 'Pretzel Knot Pup',
    rarity: 'uncommon',
    vibe: 'Salty Good Boy',
    cozyScore: 26,
    flavor: 'Chases rollingflour pins and barks whenever the oven timer dings.',
    palette: ['#fcd34d', '#b45309', '#451a03'],
    artType: 'pretzel'
  },
  {
    id: 'bak-06',
    number: '06/09',
    setId: 'bakery',
    name: 'Berry Tart Hedgehog',
    rarity: 'uncommon',
    vibe: 'Custard Core',
    cozyScore: 29,
    flavor: 'Carries seven fresh blueberries on his back like prized family jewels.',
    palette: ['#c7d2fe', '#6366f1', '#f59e0b'],
    artType: 'tart'
  },
  {
    id: 'bak-07',
    number: '07/09',
    setId: 'bakery',
    name: 'Matcha Roll Cat',
    rarity: 'uncommon',
    vibe: 'Cream-Filled Nap',
    cozyScore: 33,
    flavor: 'Curled into a perfect spiral of sponge cake and Uji green tea cream.',
    palette: ['#bbf7d0', '#22c55e', '#14532d'],
    artType: 'rollcat'
  },
  {
    id: 'bak-08',
    number: '08/09',
    setId: 'bakery',
    name: 'Soufflé Cloud Bear',
    rarity: 'rare',
    vibe: 'Zero-Gravity Fluff',
    cozyScore: 54,
    flavor: 'Do not slam the kitchen door! Loud noises make him shrink by half an inch.',
    palette: ['#fef08a', '#f97316', '#9a3412'],
    artType: 'souffle'
  },
  {
    id: 'bak-09',
    number: '09/09',
    setId: 'bakery',
    name: 'Empress Macaron Tower',
    rarity: 'secret',
    vibe: 'Royal Confection',
    cozyScore: 95,
    flavor: 'Crowned with edible 24-karat gold leaf and spun sugar starlight.',
    palette: ['#f5d0fe', '#d946ef', '#f59e0b'],
    artType: 'macaron'
  },

  // ================= SET 2: POCKET WOODLAND (9 Cards) =================
  {
    id: 'cri-01',
    number: '01/09',
    setId: 'critters',
    name: 'Acorn Beret Squirrel',
    rarity: 'common',
    vibe: 'Forgetful Forager',
    cozyScore: 17,
    flavor: 'Hid 400 hazelnuts last October and remembers the location of roughly three.',
    palette: ['#fed7aa', '#c2410c', '#431407'],
    artType: 'squirrel'
  },
  {
    id: 'cri-02',
    number: '02/09',
    setId: 'critters',
    name: 'Pebble Snail Mail',
    rarity: 'common',
    vibe: 'Tiny Courier',
    cozyScore: 15,
    flavor: 'Delivers pressed clover postcards across Mossy Hollow, rain or shine.',
    palette: ['#d9f99d', '#65a30d', '#365314'],
    artType: 'snail'
  },
  {
    id: 'cri-03',
    number: '03/09',
    setId: 'critters',
    name: 'Dandelion Puff Mouse',
    rarity: 'common',
    vibe: 'Breeze Rider',
    cozyScore: 19,
    flavor: 'Uses a giant dandelion seed as a parachute to visit neighboring flowerpots.',
    palette: ['#fef9c3', '#eab308', '#854d0e'],
    artType: 'mouse'
  },
  {
    id: 'cri-04',
    number: '04/09',
    setId: 'critters',
    name: 'Pinecone Owlet',
    rarity: 'common',
    vibe: 'Camouflaged Snoozer',
    cozyScore: 18,
    flavor: 'Mistaken for a regular pinecone at least four times a week by passing hikers.',
    palette: ['#e7e5e4', '#a8a29e', '#57534e'],
    artType: 'owlet'
  },
  {
    id: 'cri-05',
    number: '05/09',
    setId: 'critters',
    name: 'Teacup Rain Frog',
    rarity: 'uncommon',
    vibe: 'Chamomile Soak',
    cozyScore: 31,
    flavor: 'Sits inside a chipped porcelain cup waiting for warm spring drizzle.',
    palette: ['#bbf7d0', '#16a34a', '#065f46'],
    artType: 'frog'
  },
  {
    id: 'cri-06',
    number: '06/09',
    setId: 'critters',
    name: 'Lantern Firefly Beetle',
    rarity: 'uncommon',
    vibe: 'Pathlighter',
    cozyScore: 34,
    flavor: 'Guides lost bumblebees home after sunset with his amber glass lantern.',
    palette: ['#fef08a', '#84cc16', '#1e293b'],
    artType: 'beetle'
  },
  {
    id: 'cri-07',
    number: '07/09',
    setId: 'critters',
    name: 'Mossback Terrapin',
    rarity: 'uncommon',
    vibe: 'Walking Garden',
    cozyScore: 36,
    flavor: 'Two tiny toadstools and a wild strawberry sprout happily on his shell.',
    palette: ['#a7f3d0', '#059669', '#064e3b'],
    artType: 'turtle'
  },
  {
    id: 'cri-08',
    number: '08/09',
    setId: 'critters',
    name: 'Toadstool Cap Badger',
    rarity: 'rare',
    vibe: 'Herbalist Elder',
    cozyScore: 62,
    flavor: 'Brews blackberry root tea in a hollowed oak stump for chilly evenings.',
    palette: ['#fecaca', '#ef4444', '#7f1d1d'],
    artType: 'badger'
  },
  {
    id: 'cri-09',
    number: '09/09',
    setId: 'critters',
    name: 'Celestial Moon Moth',
    rarity: 'secret',
    vibe: 'Lunar Silk',
    cozyScore: 110,
    flavor: 'Its wings shimmer with stardust pollen only when the midnight dew settles.',
    palette: ['#c4b5fd', '#7c3aed', '#fcd34d'],
    artType: 'moth'
  },

  // ================= SET 3: 90s POCKET GADGETS (9 Cards) =================
  {
    id: 'ret-01',
    number: '01/09',
    setId: 'retro',
    name: 'Floppy Diskette Pal',
    rarity: 'common',
    vibe: '1.44 MB of Love',
    cozyScore: 20,
    flavor: 'Holds three bitmap doodles and a half-finished text adventure from 1996.',
    palette: ['#bfdbfe', '#3b82f6', '#1d4ed8'],
    artType: 'floppy'
  },
  {
    id: 'ret-02',
    number: '02/09',
    setId: 'retro',
    name: 'Mixtape Cassette B-Side',
    rarity: 'common',
    vibe: 'Pencil-Rewound',
    cozyScore: 22,
    flavor: 'Hand-labeled in gel pen with summer roadtrip anthems and radio recordings.',
    palette: ['#fed7aa', '#f97316', '#431407'],
    artType: 'cassette'
  },
  {
    id: 'ret-03',
    number: '03/09',
    setId: 'retro',
    name: 'Neon Slap Bracelet',
    rarity: 'common',
    vibe: 'Recess Icon',
    cozyScore: 19,
    flavor: 'Covered in checkerboard zebra stripes and radical lightning bolts.',
    palette: ['#f5d0fe', '#ec4899', '#06b6d4'],
    artType: 'bracelet'
  },
  {
    id: 'ret-04',
    number: '04/09',
    setId: 'retro',
    name: 'Gel Pen Galaxy Pack',
    rarity: 'common',
    vibe: 'Milky Shimmer',
    cozyScore: 21,
    flavor: 'Smells faintly of artificial grape and writes exclusively on black notebook paper.',
    palette: ['#e9d5ff', '#a855f7', '#ec4899'],
    artType: 'gelpen'
  },
  {
    id: 'ret-05',
    number: '05/09',
    setId: 'retro',
    name: 'Pixel Egg Tamapup',
    rarity: 'uncommon',
    vibe: 'Beep-Boop Hungry',
    cozyScore: 38,
    flavor: 'Beeps on a keychain during math class asking for a 16-pixel snack.',
    palette: ['#fbcfe8', '#f43f5e', '#facc15'],
    artType: 'tamagotchi'
  },
  {
    id: 'ret-06',
    number: '06/09',
    setId: 'retro',
    name: 'Atomic Purple Handheld',
    rarity: 'uncommon',
    vibe: 'See-Through Shell',
    cozyScore: 42,
    flavor: 'Powered by two AA batteries and an attachable worm-light under the blanket.',
    palette: ['#ddd6fe', '#8b5cf6', '#4c1d95'],
    artType: 'handheld'
  },
  {
    id: 'ret-07',
    number: '07/09',
    setId: 'retro',
    name: 'Bubblegum Lava Lamp',
    rarity: 'uncommon',
    vibe: 'Groovy Blob',
    cozyScore: 40,
    flavor: 'Takes forty-five minutes to warm up, then hypnotizes the entire bedroom.',
    palette: ['#fecdd3', '#fb7185', '#4f46e5'],
    artType: 'lavalamp'
  },
  {
    id: 'ret-08',
    number: '08/09',
    setId: 'retro',
    name: 'CRT Monitor Buddy',
    rarity: 'rare',
    vibe: 'Flying Toasters',
    cozyScore: 72,
    flavor: 'Degaussing button makes the most satisfying *BZZZZT-THWUMP* known to humanity.',
    palette: ['#bae6fd', '#0284c7', '#1e293b'],
    artType: 'crt'
  },
  {
    id: 'ret-09',
    number: '09/09',
    setId: 'retro',
    name: 'Holographic Robo-Kitty 2000',
    rarity: 'secret',
    vibe: 'Millennium Edition',
    cozyScore: 130,
    flavor: 'Does backflips when you clap twice and projects heart LEDs from her visor.',
    palette: ['#a5f3fc', '#06b6d4', '#ec4899'],
    artType: 'robokitty'
  },

  // ================= SET 4: MIDNIGHT STUDY CAFE (9 Cards) =================
  {
    id: 'caf-01',
    number: '01/09',
    setId: 'nightcafe',
    name: 'Foam Art Bear Latte',
    rarity: 'common',
    vibe: 'Oat Milk Velvet',
    cozyScore: 24,
    flavor: 'Almost too cute to sip. Keeps your hands warm while reading chapter four.',
    palette: ['#fed7aa', '#b45309', '#451a03'],
    artType: 'latte'
  },
  {
    id: 'caf-02',
    number: '02/09',
    setId: 'nightcafe',
    name: 'Rainy Window Succulent',
    rarity: 'common',
    vibe: 'Droplet Watcher',
    cozyScore: 23,
    flavor: 'Thrives on indirect neon sign glow and gentle jazz vibrations.',
    palette: ['#a7f3d0', '#10b981', '#1e1b4b'],
    artType: 'succulent'
  },
  {
    id: 'caf-03',
    number: '03/09',
    setId: 'nightcafe',
    name: 'Fountain Pen & Journal',
    rarity: 'common',
    vibe: 'Midnight Musings',
    cozyScore: 25,
    flavor: 'Filled with twilight-blue ink and dog-eared pages of secret sketches.',
    palette: ['#fde68a', '#6366f1', '#312e81'],
    artType: 'journal'
  },
  {
    id: 'caf-04',
    number: '04/09',
    setId: 'nightcafe',
    name: 'Cinnamon Biscotti Jar',
    rarity: 'common',
    vibe: 'Countertop Crunch',
    cozyScore: 22,
    flavor: 'Clinks softly whenever the barista reaches in for a complimentary treat.',
    palette: ['#fde047', '#d97706', '#78350f'],
    artType: 'jar'
  },
  {
    id: 'caf-05',
    number: '05/09',
    setId: 'nightcafe',
    name: 'Vinyl Turntable Cat',
    rarity: 'uncommon',
    vibe: '33 RPM Purr',
    cozyScore: 46,
    flavor: 'Watches the record spin in circles until his eyelids droop shut.',
    palette: ['#DDD6FE', '#7C3AED', '#1E1B4B'],
    artType: 'vinyl'
  },
  {
    id: 'caf-06',
    number: '06/09',
    setId: 'nightcafe',
    name: 'Copper Siphon Brewer',
    rarity: 'uncommon',
    vibe: 'Alchemist Roast',
    cozyScore: 48,
    flavor: 'Bubbles like a gentle potion over a warm halogen beam.',
    palette: ['#fed7aa', '#ea580c', '#31102f'],
    artType: 'siphon'
  },
  {
    id: 'caf-07',
    number: '07/09',
    setId: 'nightcafe',
    name: 'Brass Banker Lamp',
    rarity: 'uncommon',
    vibe: 'Emerald Shade',
    cozyScore: 50,
    flavor: 'Pull the beaded brass chain for an instant pool of golden sanctuary.',
    palette: ['#6ee7b7', '#059669', '#fbbf24'],
    artType: 'lamp'
  },
  {
    id: 'caf-08',
    number: '08/09',
    setId: 'nightcafe',
    name: 'Lo-Fi Headphone Shibe',
    rarity: 'rare',
    vibe: 'Chill Beats 24/7',
    cozyScore: 86,
    flavor: 'Nodding along to dusty piano chords while doing homework by the radiator.',
    palette: ['#fde68a', '#f97316', '#4c1d95'],
    artType: 'shibe'
  },
  {
    id: 'caf-09',
    number: '09/09',
    setId: 'nightcafe',
    name: 'Astral Hourglass Espresso',
    rarity: 'secret',
    vibe: 'Time-Stop Brew',
    cozyScore: 155,
    flavor: 'One sip stretches a peaceful midnight hour into a whole weekend of calm.',
    palette: ['#e0e7ff', '#8b5cf6', '#fbbf24'],
    artType: 'hourglass'
  }
];

const NPC_TRADERS = [
  {
    id: 'barnaby',
    name: 'Barnaby Bear',
    avatar: '🧸',
    title: 'Sweet-Tooth Collector',
    preferredSet: 'bakery',
    quote: 'I smelled fresh croissants from three blocks away! Got any spares to swap?'
  },
  {
    id: 'fern',
    name: 'Fern the Ranger',
    avatar: '🦊',
    title: 'Mossy Hollow Naturalist',
    preferredSet: 'critters',
    quote: 'Looking for woodland critters to sketch in my field guide!'
  },
  {
    id: 'pixel',
    name: 'DJ Pixel',
    avatar: '🎧',
    title: 'Arcade Nostalgist',
    preferredSet: 'retro',
    quote: 'Yo! If it has translucent plastic or beeps, I will trade top coin for it.'
  },
  {
    id: 'luna',
    name: 'Luna Nightowl',
    avatar: '🦉',
    title: 'Midnight Regular',
    preferredSet: 'nightcafe',
    quote: 'Up late studying again... care for a quiet card trade over espresso?'
  }
];

function getCardById(cardId) {
  return CARDS.find((c) => c.id === cardId);
}

function getSetById(setId) {
  return SETS.find((s) => s.id === setId);
}

function calculateCardValue(card, finishId = 'standard') {
  const rarity = RARITIES[card.rarity];
  const finish = FINISHES[finishId] || FINISHES.standard;
  return Math.round(rarity.baseValue * finish.multiplier);
}

function calculateCardDust(card, finishId = 'standard') {
  const rarity = RARITIES[card.rarity];
  const finish = FINISHES[finishId] || FINISHES.standard;
  return Math.round(rarity.dustValue * finish.multiplier);
}

function calculateCardIncome(card, finishId = 'standard') {
  const rarity = RARITIES[card.rarity];
  const finish = FINISHES[finishId] || FINISHES.standard;
  const setIndex = SETS.findIndex((s) => s.id === card.setId) + 1;
  return Math.max(1, Math.round(rarity.incomePerMin * finish.multiplier * (0.85 + setIndex * 0.15)));
}

// Bespoke vector SVG illustration generator for each card
function renderCardArtSVG(card) {
  const [c1, c2, c3] = card.palette;
  const uid = `${card.id}-${Math.random().toString(36).slice(2, 6)}`;

  const innerScene = getIllustrationByType(card.artType, c1, c2, c3);

  return `
    <svg viewBox="0 0 200 155" xmlns="http://www.w3.org/2000/svg" class="card-svg-art" aria-label="${card.name}">
      <defs>
        <linearGradient id="bg-${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${c1}" />
          <stop offset="65%" stop-color="${c2}" stop-opacity="0.38" />
          <stop offset="100%" stop-color="${c1}" />
        </linearGradient>
        <radialGradient id="glow-${uid}" cx="50%" cy="48%" r="50%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.88" />
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
        </radialGradient>
      </defs>

      <!-- Soft backdrop -->
      <rect width="200" height="155" rx="10" fill="url(#bg-${uid})" />
      <circle cx="100" cy="76" r="64" fill="url(#glow-${uid})" />

      <!-- Cozy decorative background dots & stars -->
      <g opacity="0.45" fill="${c3}">
        <circle cx="24" cy="26" r="2.2" />
        <circle cx="176" cy="30" r="2" />
        <circle cx="30" cy="128" r="1.8" />
        <circle cx="170" cy="125" r="2.4" />
        <path d="M162 18 L164 23 L169 25 L164 27 L162 32 L160 27 L155 25 L160 23 Z" fill="${c2}" />
        <path d="M35 20 L36.5 23.5 L40 25 L36.5 26.5 L35 30 L33.5 26.5 L30 25 L33.5 23.5 Z" fill="${c2}" />
      </g>

      <!-- Floor shadow -->
      <ellipse cx="100" cy="132" rx="48" ry="9" fill="${c3}" opacity="0.16" />

      <!-- Main Character Illustration -->
      <g class="art-character">
        ${innerScene}
      </g>
    </svg>
  `;
}

function cuteFace(cx = 100, cy = 80, color = '#292524', blush = '#fb7185', scale = 1) {
  return `
    <g transform="translate(${cx}, ${cy}) scale(${scale})">
      <ellipse cx="-16" cy="3" rx="4.5" ry="2.6" fill="${blush}" opacity="0.65" />
      <ellipse cx="16" cy="3" rx="4.5" ry="2.6" fill="${blush}" opacity="0.65" />
      <circle cx="-11" cy="-2" r="3.2" fill="${color}" />
      <circle cx="11" cy="-2" r="3.2" fill="${color}" />
      <circle cx="-12" cy="-3.2" r="1.1" fill="#ffffff" />
      <circle cx="10" cy="-3.2" r="1.1" fill="#ffffff" />
      <path d="M-4 2 Q0 6 4 2" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" />
    </g>
  `;
}

function getIllustrationByType(type, c1, c2, c3) {
  switch (type) {
    case 'croissant':
      return `
        <path d="M44 96 C38 62, 68 42, 100 42 C132 42, 162 62, 156 96 C152 114, 132 110, 126 95 C118 82, 82 82, 74 95 C68 110, 48 114, 44 96 Z" fill="#f59e0b" stroke="${c3}" stroke-width="3.5" />
        <path d="M62 56 C75 44, 125 44, 138 56 C144 74, 128 92, 100 92 C72 92, 56 74, 62 56 Z" fill="#fbbf24" stroke="${c3}" stroke-width="3" />
        <ellipse cx="100" cy="70" rx="26" ry="18" fill="#fde68a" stroke="${c3}" stroke-width="2.5" />
        <rect x="93" y="44" width="14" height="10" rx="3" fill="#fef08a" stroke="${c3}" stroke-width="2" transform="rotate(-8 100 49)" />
        ${cuteFace(100, 72, c3)}
      `;
    case 'bagel':
      return `
        <circle cx="100" cy="78" r="44" fill="#d97706" stroke="${c3}" stroke-width="3.5" />
        <circle cx="100" cy="76" r="38" fill="#f59e0b" />
        <path d="M64 72 Q80 56 100 62 Q120 56 136 72 Q140 88 125 96 Q100 105 75 96 Q60 88 64 72 Z" fill="#fffbeb" stroke="${c3}" stroke-width="2.5" />
        <circle cx="100" cy="78" r="12" fill="${c1}" stroke="${c3}" stroke-width="3" />
        <circle cx="82" cy="52" r="2" fill="#451a03" /><circle cx="116" cy="50" r="2" fill="#fef3c7" /><circle cx="125" cy="60" r="2" fill="#451a03" />
        <circle cx="113" cy="84" r="7" fill="none" stroke="#fbbf24" stroke-width="2.5" />
        <line x1="120" y1="84" x2="128" y2="104" stroke="#fbbf24" stroke-width="2" />
        ${cuteFace(100, 86, c3)}
      `;
    case 'mochi':
      return `
        <path d="M52 115 C45 115 44 82 68 82 C92 82 92 115 84 115 Z" fill="#fbcfe8" stroke="#831843" stroke-width="3" />
        <ellipse cx="68" cy="96" rx="26" ry="22" fill="#f9a8d4" stroke="#831843" stroke-width="3" />
        <ellipse cx="128" cy="98" rx="26" ry="21" fill="#86efac" stroke="#14532d" stroke-width="3" />
        <path d="M68 74 C63 66 73 62 68 74" fill="#ef4444" stroke="#831843" stroke-width="2" />
        <circle cx="68" cy="71" r="6" fill="#ef4444" stroke="#831843" stroke-width="2" />
        ${cuteFace(68, 98, '#831843', '#f43f5e', 0.8)}
        ${cuteFace(128, 100, '#14532d', '#f43f5e', 0.8)}
      `;
    case 'cinnamon':
      return `
        <path d="M48 106 Q100 116 148 106" stroke="#fffbeb" stroke-width="8" stroke-linecap="round" fill="none" />
        <ellipse cx="115" cy="95" rx="26" ry="14" fill="#fcd34d" stroke="${c3}" stroke-width="3" />
        <circle cx="88" cy="78" r="32" fill="#d97706" stroke="${c3}" stroke-width="3.5" />
        <path d="M88 78 m-22 0 a 22 22 0 1 0 44 0 a 16 16 0 1 0 -32 0 a 10 10 0 1 0 20 0" fill="none" stroke="#78350f" stroke-width="4" stroke-linecap="round" />
        <path d="M68 54 Q88 68 108 52" fill="none" stroke="#fffbeb" stroke-width="6" stroke-linecap="round" />
        <line x1="128" y1="84" x2="136" y2="68" stroke="${c3}" stroke-width="3" stroke-linecap="round" />
        <circle cx="136" cy="67" r="4" fill="#f59e0b" stroke="${c3}" stroke-width="2" />
        <line x1="118" y1="84" x2="122" y2="68" stroke="${c3}" stroke-width="3" stroke-linecap="round" />
        <circle cx="122" cy="67" r="4" fill="#f59e0b" stroke="${c3}" stroke-width="2" />
        ${cuteFace(124, 96, c3, '#fb7185', 0.72)}
      `;
    case 'pretzel':
      return `
        <path d="M65 92 C40 62, 75 34, 100 62 C125 34, 160 62, 135 92 C120 110, 80 110, 65 92 Z" fill="none" stroke="#b45309" stroke-width="18" stroke-linecap="round" />
        <path d="M65 92 C40 62, 75 34, 100 62 C125 34, 160 62, 135 92 C120 110, 80 110, 65 92 Z" fill="none" stroke="#d97706" stroke-width="12" stroke-linecap="round" />
        <circle cx="100" cy="80" r="24" fill="#f59e0b" stroke="${c3}" stroke-width="3" />
        <ellipse cx="76" cy="70" rx="8" ry="14" fill="#b45309" stroke="${c3}" stroke-width="2.5" transform="rotate(20 76 70)" />
        <ellipse cx="124" cy="70" rx="8" ry="14" fill="#b45309" stroke="${c3}" stroke-width="2.5" transform="rotate(-20 124 70)" />
        <rect x="65" y="54" width="4" height="4" fill="#ffffff" rx="1" />
        <rect x="130" y="58" width="4" height="4" fill="#ffffff" rx="1" />
        <rect x="98" y="58" width="4" height="4" fill="#ffffff" rx="1" />
        ${cuteFace(100, 83, c3)}
      `;
    case 'tart':
      return `
        <path d="M52 92 L62 114 L138 114 L148 92 Z" fill="#f59e0b" stroke="#78350f" stroke-width="3" />
        <ellipse cx="100" cy="86" rx="44" ry="24" fill="#fef08a" stroke="#78350f" stroke-width="3" />
        <circle cx="78" cy="72" r="11" fill="#4f46e5" stroke="#1e1b4b" stroke-width="2.5" />
        <circle cx="100" cy="66" r="12" fill="#4338ca" stroke="#1e1b4b" stroke-width="2.5" />
        <circle cx="122" cy="72" r="11" fill="#4f46e5" stroke="#1e1b4b" stroke-width="2.5" />
        <circle cx="89" cy="60" r="10" fill="#6366f1" stroke="#1e1b4b" stroke-width="2.5" />
        <circle cx="111" cy="60" r="10" fill="#6366f1" stroke="#1e1b4b" stroke-width="2.5" />
        ${cuteFace(100, 92, '#78350f')}
      `;
    case 'rollcat':
      return `
        <polygon points="70,58 62,36 84,48" fill="#22c55e" stroke="${c3}" stroke-width="3" stroke-linejoin="round" />
        <polygon points="130,58 138,36 116,48" fill="#22c55e" stroke="${c3}" stroke-width="3" stroke-linejoin="round" />
        <rect x="56" y="48" width="88" height="68" rx="34" fill="#4ade80" stroke="${c3}" stroke-width="3.5" />
        <circle cx="100" cy="82" r="27" fill="#fffbeb" stroke="${c3}" stroke-width="2.5" />
        <path d="M100 82 m-16 0 a 16 16 0 1 0 32 0 a 11 11 0 1 0 -22 0" fill="none" stroke="#86efac" stroke-width="4" stroke-linecap="round" />
        ${cuteFace(100, 84, c3)}
      `;
    case 'souffle':
      return `
        <path d="M58 68 C48 44, 78 32, 100 38 C122 32, 152 44, 142 68 Z" fill="#fbbf24" stroke="${c3}" stroke-width="3" />
        <circle cx="72" cy="42" r="10" fill="#fcd34d" stroke="${c3}" stroke-width="2.5" />
        <circle cx="128" cy="42" r="10" fill="#fcd34d" stroke="${c3}" stroke-width="2.5" />
        <ellipse cx="100" cy="66" rx="40" ry="24" fill="#fde68a" stroke="${c3}" stroke-width="3" />
        <path d="M58 76 L66 118 C66 122 134 122 134 118 L142 76 Z" fill="#ffffff" stroke="${c3}" stroke-width="3" />
        <line x1="72" y1="86" x2="76" y2="112" stroke="#e5e7eb" stroke-width="3" stroke-linecap="round" />
        <line x1="100" y1="88" x2="100" y2="114" stroke="#e5e7eb" stroke-width="3" stroke-linecap="round" />
        <line x1="128" y1="86" x2="124" y2="112" stroke="#e5e7eb" stroke-width="3" stroke-linecap="round" />
        ${cuteFace(100, 65, c3)}
      `;
    case 'macaron':
      return `
        <polygon points="86,34 93,20 100,30 107,20 114,34" fill="#fbbf24" stroke="#78350f" stroke-width="2.5" stroke-linejoin="round" />
        <!-- Bottom Macaron -->
        <rect x="52" y="92" width="96" height="24" rx="12" fill="#f472b6" stroke="#831843" stroke-width="3" />
        <rect x="48" y="101" width="104" height="7" rx="3.5" fill="#fef08a" stroke="#831843" stroke-width="2" />
        <!-- Middle Macaron -->
        <rect x="60" y="66" width="80" height="24" rx="12" fill="#a78bfa" stroke="#4c1d95" stroke-width="3" />
        <rect x="57" y="75" width="86" height="6" rx="3" fill="#fffbeb" stroke="#4c1d95" stroke-width="2" />
        <!-- Top Macaron -->
        <rect x="70" y="40" width="60" height="24" rx="12" fill="#38bdf8" stroke="#0c4a6e" stroke-width="3" />
        ${cuteFace(100, 78, '#4c1d95', '#f43f5e', 0.85)}
      `;
    case 'squirrel':
      return `
        <path d="M126 108 C164 108, 168 52, 134 54 C116 56, 126 84, 114 96" fill="#ea580c" stroke="${c3}" stroke-width="3.5" />
        <ellipse cx="92" cy="86" rx="28" ry="26" fill="#f97316" stroke="${c3}" stroke-width="3.5" />
        <ellipse cx="92" cy="94" rx="16" ry="14" fill="#ffedd5" />
        <path d="M64 64 C68 44, 116 44, 120 64 Z" fill="#92400e" stroke="${c3}" stroke-width="3" />
        <line x1="92" y1="46" x2="92" y2="38" stroke="${c3}" stroke-width="3.5" stroke-linecap="round" />
        ${cuteFace(92, 78, c3)}
      `;
    case 'snail':
      return `
        <path d="M44 108 Q100 108 152 108" stroke="#65a30d" stroke-width="4" stroke-linecap="round" />
        <path d="M52 106 C52 88, 138 88, 144 106 Z" fill="#bef264" stroke="${c3}" stroke-width="3" />
        <circle cx="86" cy="76" r="28" fill="#a3e635" stroke="${c3}" stroke-width="3.5" />
        <circle cx="86" cy="76" r="16" fill="#65a30d" stroke="${c3}" stroke-width="2.5" />
        <rect x="116" y="70" width="22" height="15" rx="2" fill="#ffffff" stroke="${c3}" stroke-width="2" transform="rotate(-10 127 77)" />
        <path d="M116 70 L127 78 L138 70" fill="none" stroke="#ef4444" stroke-width="2" transform="rotate(-10 127 77)" />
        ${cuteFace(128, 97, c3, '#fb7185', 0.7)}
      `;
    case 'mouse':
      return `
        <line x1="100" y1="74" x2="100" y2="26" stroke="#78350f" stroke-width="2.5" />
        <circle cx="100" cy="26" r="18" fill="#ffffff" opacity="0.85" stroke="#eab308" stroke-width="2" stroke-dasharray="3 2" />
        <circle cx="76" cy="68" r="14" fill="#fde047" stroke="${c3}" stroke-width="3" />
        <circle cx="124" cy="68" r="14" fill="#fde047" stroke="${c3}" stroke-width="3" />
        <circle cx="76" cy="68" r="7" fill="#fbcfe8" />
        <circle cx="124" cy="68" r="7" fill="#fbcfe8" />
        <ellipse cx="100" cy="88" rx="26" ry="24" fill="#fef08a" stroke="${c3}" stroke-width="3" />
        ${cuteFace(100, 90, c3)}
      `;
    case 'owlet':
      return `
        <ellipse cx="100" cy="82" rx="34" ry="38" fill="#78716c" stroke="#292524" stroke-width="3.5" />
        <path d="M74 74 Q86 82 98 74 M102 74 Q114 82 126 74 M72 88 Q86 96 100 88 M100 88 Q114 96 128 88 M78 102 Q100 112 122 102" fill="none" stroke="#44403c" stroke-width="3" stroke-linecap="round" />
        <circle cx="86" cy="60" r="12" fill="#fafaf9" stroke="#292524" stroke-width="2.5" />
        <circle cx="114" cy="60" r="12" fill="#fafaf9" stroke="#292524" stroke-width="2.5" />
        <circle cx="86" cy="60" r="5" fill="#292524" />
        <circle cx="114" cy="60" r="5" fill="#292524" />
        <polygon points="96,64 104,64 100,72" fill="#f59e0b" stroke="#292524" stroke-width="2" />
      `;
    case 'frog':
      return `
        <path d="M136 82 C156 82, 156 106, 134 106" fill="none" stroke="#065f46" stroke-width="5" />
        <circle cx="80" cy="58" r="11" fill="#4ade80" stroke="#065f46" stroke-width="3" />
        <circle cx="120" cy="58" r="11" fill="#4ade80" stroke="#065f46" stroke-width="3" />
        <ellipse cx="100" cy="70" rx="30" ry="20" fill="#4ade80" stroke="#065f46" stroke-width="3" />
        <path d="M56 76 L64 114 C68 122, 132 122, 136 114 L144 76 Z" fill="#fffbeb" stroke="#065f46" stroke-width="3" />
        <path d="M62 94 Q100 102 138 94" fill="none" stroke="#60a5fa" stroke-width="3" />
        ${cuteFace(100, 66, '#065f46')}
      `;
    case 'beetle':
      return `
        <circle cx="148" cy="64" r="14" fill="#fef08a" opacity="0.7" />
        <circle cx="148" cy="64" r="8" fill="#facc15" stroke="#78350f" stroke-width="2" />
        <line x1="120" y1="74" x2="148" y2="52" stroke="#78350f" stroke-width="3" stroke-linecap="round" />
        <ellipse cx="94" cy="84" rx="32" ry="28" fill="#334155" stroke="#0f172a" stroke-width="3.5" />
        <path d="M70 72 Q94 82 118 72" fill="none" stroke="#84cc16" stroke-width="3" />
        <line x1="94" y1="76" x2="94" y2="112" stroke="#84cc16" stroke-width="3" />
        ${cuteFace(94, 64, '#f8fafc', '#fb7185', 0.85)}
      `;
    case 'turtle':
      return `
        <ellipse cx="64" cy="108" rx="9" ry="7" fill="#34d399" stroke="${c3}" stroke-width="2.5" />
        <ellipse cx="122" cy="108" rx="9" ry="7" fill="#34d399" stroke="${c3}" stroke-width="2.5" />
        <circle cx="140" cy="90" r="15" fill="#6ee7b7" stroke="${c3}" stroke-width="3" />
        <path d="M52 96 C52 54, 132 54, 132 96 Z" fill="#059669" stroke="${c3}" stroke-width="3.5" />
        <!-- Cute mushroom on shell -->
        <rect x="86" y="46" width="8" height="14" fill="#fef3c7" stroke="${c3}" stroke-width="2" />
        <path d="M74 48 C74 32, 106 32, 106 48 Z" fill="#ef4444" stroke="${c3}" stroke-width="2.5" />
        <circle cx="86" cy="40" r="2.5" fill="#ffffff" />
        <circle cx="96" cy="43" r="2" fill="#ffffff" />
        ${cuteFace(142, 92, c3, '#fb7185', 0.65)}
      `;
    case 'badger':
      return `
        <ellipse cx="100" cy="92" rx="34" ry="26" fill="#e7e5e4" stroke="#450a0a" stroke-width="3.5" />
        <path d="M82 68 L76 112 M118 68 L124 112" stroke="#44403c" stroke-width="8" stroke-linecap="round" />
        <path d="M48 68 C48 28, 152 28, 152 68 Z" fill="#ef4444" stroke="#450a0a" stroke-width="3.5" />
        <circle cx="76" cy="52" r="6" fill="#ffffff" />
        <circle cx="104" cy="44" r="7" fill="#ffffff" />
        <circle cx="128" cy="54" r="5" fill="#ffffff" />
        ${cuteFace(100, 92, '#1c1917')}
      `;
    case 'moth':
      return `
        <path d="M100 68 C58 26, 28 52, 46 86 C58 106, 86 98, 100 84 Z" fill="#a78bfa" stroke="#3b0764" stroke-width="3" />
        <path d="M100 68 C142 26, 172 52, 154 86 C142 106, 114 98, 100 84 Z" fill="#a78bfa" stroke="#3b0764" stroke-width="3" />
        <circle cx="66" cy="68" r="10" fill="#fef08a" stroke="#3b0764" stroke-width="2" />
        <circle cx="134" cy="68" r="10" fill="#fef08a" stroke="#3b0764" stroke-width="2" />
        <ellipse cx="100" cy="80" rx="16" ry="26" fill="#ede9fe" stroke="#3b0764" stroke-width="3" />
        <path d="M92 54 Q82 36 74 40 M108 54 Q118 36 126 40" fill="none" stroke="#fbbf24" stroke-width="3" stroke-linecap="round" />
        ${cuteFace(100, 78, '#3b0764', '#f472b6', 0.72)}
      `;
    case 'floppy':
      return `
        <rect x="56" y="34" width="88" height="88" rx="8" fill="#3b82f6" stroke="#1e3a8a" stroke-width="3.5" />
        <rect x="74" y="34" width="52" height="30" rx="3" fill="#e2e8f0" stroke="#1e3a8a" stroke-width="2.5" />
        <rect x="106" y="39" width="12" height="20" rx="2" fill="#3b82f6" />
        <rect x="68" y="74" width="64" height="48" rx="4" fill="#fffbeb" stroke="#1e3a8a" stroke-width="2.5" />
        <line x1="76" y1="84" x2="124" y2="84" stroke="#f87171" stroke-width="2" />
        ${cuteFace(100, 100, '#1e3a8a')}
      `;
    case 'cassette':
      return `
        <rect x="42" y="46" width="116" height="72" rx="10" fill="#f97316" stroke="#431407" stroke-width="3.5" />
        <rect x="52" y="56" width="96" height="38" rx="6" fill="#fef3c7" stroke="#431407" stroke-width="2.5" />
        <circle cx="76" cy="75" r="10" fill="#431407" />
        <circle cx="76" cy="75" r="4" fill="#ffffff" />
        <circle cx="124" cy="75" r="10" fill="#431407" />
        <circle cx="124" cy="75" r="4" fill="#ffffff" />
        <path d="M66 118 L74 102 L126 102 L134 118 Z" fill="#fdba74" stroke="#431407" stroke-width="2.5" />
        ${cuteFace(100, 77, '#431407', '#fb7185', 0.75)}
      `;
    case 'bracelet':
      return `
        <ellipse cx="100" cy="86" rx="48" ry="22" fill="#06b6d4" stroke="#831843" stroke-width="3.5" />
        <ellipse cx="100" cy="74" rx="48" ry="22" fill="#ec4899" stroke="#831843" stroke-width="3.5" />
        <ellipse cx="100" cy="74" rx="30" ry="11" fill="${c1}" stroke="#831843" stroke-width="2.5" />
        <polygon points="64,74 72,64 70,74 78,66" fill="#fef08a" />
        <polygon points="128,74 136,64 134,74 142,66" fill="#fef08a" />
        ${cuteFace(100, 96, '#831843', '#fef08a', 0.8)}
      `;
    case 'gelpen':
      return `
        <rect x="64" y="34" width="22" height="86" rx="10" fill="#a855f7" stroke="#3b0764" stroke-width="3" transform="rotate(-8 75 77)" />
        <rect x="108" y="34" width="22" height="86" rx="10" fill="#ec4899" stroke="#831843" stroke-width="3" transform="rotate(8 119 77)" />
        <rect x="88" y="28" width="24" height="94" rx="11" fill="#38bdf8" stroke="#0c4a6e" stroke-width="3" />
        <rect x="88" y="28" width="24" height="32" rx="10" fill="#bae6fd" stroke="#0c4a6e" stroke-width="3" />
        ${cuteFace(100, 86, '#0c4a6e', '#f472b6', 0.72)}
      `;
    case 'tamagotchi':
      return `
        <circle cx="100" cy="26" r="6" fill="none" stroke="#be123c" stroke-width="3" />
        <ellipse cx="100" cy="80" rx="40" ry="48" fill="#fb7185" stroke="#881337" stroke-width="3.5" />
        <rect x="74" y="54" width="52" height="44" rx="8" fill="#d9f99d" stroke="#881337" stroke-width="3" />
        <circle cx="84" cy="110" r="4.5" fill="#fef08a" stroke="#881337" stroke-width="2" />
        <circle cx="100" cy="114" r="4.5" fill="#fef08a" stroke="#881337" stroke-width="2" />
        <circle cx="116" cy="110" r="4.5" fill="#fef08a" stroke="#881337" stroke-width="2" />
        ${cuteFace(100, 78, '#365314', '#f43f5e', 0.85)}
      `;
    case 'handheld':
      return `
        <rect x="64" y="28" width="72" height="100" rx="10" fill="#a78bfa" fill-opacity="0.88" stroke="#3b0764" stroke-width="3.5" />
        <rect x="74" y="38" width="52" height="42" rx="5" fill="#bef264" stroke="#3b0764" stroke-width="2.5" />
        <path d="M78 96 H90 M84 90 V102" stroke="#3b0764" stroke-width="5" stroke-linecap="round" />
        <circle cx="118" cy="94" r="5" fill="#ec4899" stroke="#3b0764" stroke-width="2" />
        <circle cx="108" cy="102" r="5" fill="#ec4899" stroke="#3b0764" stroke-width="2" />
        ${cuteFace(100, 60, '#365314', '#fb7185', 0.8)}
      `;
    case 'lavalamp':
      return `
        <polygon points="84,26 116,26 128,96 72,96" fill="#c7d2fe" stroke="#312e81" stroke-width="3" />
        <polygon points="72,96 128,96 118,122 82,122" fill="#6366f1" stroke="#312e81" stroke-width="3" />
        <circle cx="100" cy="78" r="14" fill="#fb7185" />
        <circle cx="94" cy="52" r="9" fill="#f43f5e" />
        <circle cx="108" cy="42" r="6" fill="#fb7185" />
        ${cuteFace(100, 78, '#312e81', '#fef08a', 0.65)}
      `;
    case 'crt':
      return `
        <rect x="52" y="34" width="96" height="76" rx="12" fill="#e2e8f0" stroke="#0f172a" stroke-width="3.5" />
        <rect x="64" y="44" width="72" height="52" rx="8" fill="#38bdf8" stroke="#0f172a" stroke-width="3" />
        <path d="M78 110 L70 122 L130 122 L122 110 Z" fill="#94a3b8" stroke="#0f172a" stroke-width="3" />
        <circle cx="134" cy="103" r="3" fill="#22c55e" />
        ${cuteFace(100, 72, '#0f172a', '#f472b6', 1)}
      `;
    case 'robokitty':
      return `
        <polygon points="68,54 60,30 84,44" fill="#22d3ee" stroke="#164e63" stroke-width="3" />
        <polygon points="132,54 140,30 116,44" fill="#22d3ee" stroke="#164e63" stroke-width="3" />
        <rect x="60" y="44" width="80" height="68" rx="26" fill="#e0f2fe" stroke="#164e63" stroke-width="3.5" />
        <rect x="70" y="58" width="60" height="28" rx="12" fill="#1e293b" stroke="#164e63" stroke-width="2.5" />
        <path d="M84 72 L88 68 L92 72 L88 76 Z M108 72 L112 68 L116 72 L112 76 Z" fill="#f472b6" />
        <path d="M95 96 Q100 101 105 96" fill="none" stroke="#164e63" stroke-width="2.5" stroke-linecap="round" />
      `;
    case 'latte':
      return `
        <path d="M138 70 C158 70, 158 98, 138 98" fill="none" stroke="#78350f" stroke-width="6" />
        <ellipse cx="100" cy="114" rx="52" ry="10" fill="#d97706" stroke="#451a03" stroke-width="3" />
        <path d="M58 60 L66 108 C70 116, 130 116, 134 108 L142 60 Z" fill="#f59e0b" stroke="#451a03" stroke-width="3.5" />
        <ellipse cx="100" cy="60" rx="42" ry="16" fill="#fffbeb" stroke="#451a03" stroke-width="3" />
        <circle cx="82" cy="52" r="7" fill="#fed7aa" stroke="#78350f" stroke-width="2" />
        <circle cx="118" cy="52" r="7" fill="#fed7aa" stroke="#78350f" stroke-width="2" />
        ${cuteFace(100, 62, '#451a03', '#fb7185', 0.8)}
      `;
    case 'succulent':
      return `
        <circle cx="80" cy="58" r="16" fill="#34d399" stroke="#064e3b" stroke-width="3" />
        <circle cx="120" cy="58" r="16" fill="#34d399" stroke="#064e3b" stroke-width="3" />
        <circle cx="100" cy="50" r="20" fill="#10b981" stroke="#064e3b" stroke-width="3" />
        <polygon points="64,70 136,70 126,118 74,118" fill="#fb923c" stroke="#431407" stroke-width="3.5" />
        <rect x="60" y="64" width="80" height="12" rx="4" fill="#fdba74" stroke="#431407" stroke-width="3" />
        ${cuteFace(100, 96, '#431407')}
      `;
    case 'journal':
      return `
        <rect x="58" y="34" width="76" height="90" rx="8" fill="#4f46e5" stroke="#1e1b4b" stroke-width="3.5" />
        <rect x="64" y="34" width="10" height="90" fill="#312e81" />
        <circle cx="102" cy="66" r="16" fill="#fef08a" stroke="#1e1b4b" stroke-width="2.5" />
        <path d="M136 42 L148 104 L142 118 L130 104 Z" fill="#f59e0b" stroke="#1e1b4b" stroke-width="2.5" />
        ${cuteFace(102, 68, '#1e1b4b', '#fb7185', 0.65)}
      `;
    case 'jar':
      return `
        <rect x="76" y="30" width="48" height="12" rx="4" fill="#b45309" stroke="#451a03" stroke-width="3" />
        <rect x="62" y="42" width="76" height="78" rx="16" fill="#fef3c7" fill-opacity="0.85" stroke="#451a03" stroke-width="3.5" />
        <rect x="74" y="56" width="16" height="46" rx="8" fill="#d97706" stroke="#451a03" stroke-width="2" transform="rotate(-12 82 79)" />
        <rect x="104" y="56" width="16" height="46" rx="8" fill="#f59e0b" stroke="#451a03" stroke-width="2" transform="rotate(10 112 79)" />
        ${cuteFace(100, 84, '#451a03')}
      `;
    case 'vinyl':
      return `
        <rect x="48" y="42" width="104" height="78" rx="10" fill="#a78bfa" stroke="#1e1b4b" stroke-width="3.5" />
        <circle cx="94" cy="81" r="30" fill="#1e1b4b" stroke="#fde047" stroke-width="2" />
        <circle cx="94" cy="81" r="14" fill="#f472b6" />
        <line x1="138" y1="54" x2="116" y2="88" stroke="#fef08a" stroke-width="4" stroke-linecap="round" />
        ${cuteFace(94, 82, '#1e1b4b', '#fef08a', 0.6)}
      `;
    case 'siphon':
      return `
        <circle cx="100" cy="52" r="24" fill="#fed7aa" stroke="#431407" stroke-width="3" />
        <rect x="95" y="74" width="10" height="16" fill="#ea580c" stroke="#431407" stroke-width="2.5" />
        <circle cx="100" cy="102" r="22" fill="#9a3412" stroke="#431407" stroke-width="3" />
        <line x1="70" y1="52" x2="70" y2="122" stroke="#fbbf24" stroke-width="4" stroke-linecap="round" />
        <line x1="62" y1="122" x2="138" y2="122" stroke="#fbbf24" stroke-width="5" stroke-linecap="round" />
        ${cuteFace(100, 54, '#431407', '#fb7185', 0.72)}
      `;
    case 'lamp':
      return `
        <rect x="74" y="112" width="52" height="10" rx="4" fill="#fbbf24" stroke="#064e3b" stroke-width="3" />
        <rect x="95" y="68" width="10" height="44" fill="#f59e0b" stroke="#064e3b" stroke-width="3" />
        <path d="M54 72 C54 36, 146 36, 146 72 Z" fill="#10b981" stroke="#064e3b" stroke-width="3.5" />
        <line x1="122" y1="72" x2="122" y2="96" stroke="#fbbf24" stroke-width="3" stroke-dasharray="3 3" />
        <circle cx="122" cy="98" r="4" fill="#fbbf24" />
        ${cuteFace(100, 58, '#064e3b', '#fef08a', 0.85)}
      `;
    case 'shibe':
      return `
        <path d="M62 78 C62 34, 138 34, 138 78" fill="none" stroke="#4c1d95" stroke-width="8" />
        <polygon points="72,58 64,34 88,48" fill="#f97316" stroke="#431407" stroke-width="3" />
        <polygon points="128,58 136,34 112,48" fill="#f97316" stroke="#431407" stroke-width="3" />
        <circle cx="100" cy="80" r="32" fill="#fb923c" stroke="#431407" stroke-width="3.5" />
        <ellipse cx="100" cy="90" rx="22" ry="16" fill="#fffbeb" />
        <rect x="54" y="66" width="14" height="26" rx="7" fill="#8b5cf6" stroke="#431407" stroke-width="3" />
        <rect x="132" y="66" width="14" height="26" rx="7" fill="#8b5cf6" stroke="#431407" stroke-width="3" />
        ${cuteFace(100, 82, '#431407')}
      `;
    case 'hourglass':
    default:
      return `
        <rect x="64" y="28" width="72" height="10" rx="4" fill="#fbbf24" stroke="#31102f" stroke-width="3" />
        <rect x="64" y="116" width="72" height="10" rx="4" fill="#fbbf24" stroke="#31102f" stroke-width="3" />
        <path d="M72 38 L128 38 L106 77 L128 116 L72 116 L94 77 Z" fill="#c4b5fd" stroke="#31102f" stroke-width="3.5" />
        <polygon points="80,113 120,113 100,90" fill="#7c3aed" />
        <circle cx="100" cy="58" r="14" fill="#fef08a" />
        ${cuteFace(100, 59, '#31102f', '#f472b6', 0.6)}
      `;
  }
}

// ================= ENAMEL PIN COLLECTION DATABASE =================

const PIN_SERIES = [
  {
    id: 'bakery',
    name: 'Sweet Enamel Capsule',
    subtitle: 'Bakery Patisserie Pins',
    color: '#e87a5d',
    badge: '🥨',
    capsuleCost: 35,
    completionReward: 180,
    completionTitle: 'Sugar Pinmith'
  },
  {
    id: 'critters',
    name: 'Mossy Hollow Capsule',
    subtitle: 'Woodland Ranger Badges',
    color: '#5b9a6f',
    badge: '🌿',
    capsuleCost: 50,
    completionReward: 240,
    completionTitle: 'Scout Badge Master'
  },
  {
    id: 'retro',
    name: 'Arcade Token Capsule',
    subtitle: '90s Pocket Pins',
    color: '#5c7cfa',
    badge: '🕹️',
    capsuleCost: 70,
    completionReward: 320,
    completionTitle: 'Pinball Wizard'
  },
  {
    id: 'nightcafe',
    name: 'Starlight Roast Capsule',
    subtitle: 'Midnight Cafe Enamels',
    color: '#845ef7',
    badge: '🌙',
    capsuleCost: 95,
    completionReward: 450,
    completionTitle: 'Starlight Curator'
  }
];

const PIN_FINISHES = {
  rose: {
    id: 'rose',
    name: 'Rose Brass Enamel',
    badge: '',
    chance: 0.70,
    multiplier: 1,
    rimColor: '#d97706',
    cssClass: 'pin-finish-rose'
  },
  glitter: {
    id: 'glitter',
    name: 'Glitter Epoxy',
    badge: '✨ Glitter',
    chance: 0.20,
    multiplier: 2.2,
    rimColor: '#f472b6',
    cssClass: 'pin-finish-glitter'
  },
  gold: {
    id: 'gold',
    name: '24K Gold Plated',
    badge: '👑 24K Gold',
    chance: 0.07,
    multiplier: 3.8,
    rimColor: '#fbbf24',
    cssClass: 'pin-finish-gold'
  },
  neon: {
    id: 'neon',
    name: 'Glow-in-the-Dark',
    badge: '🌙 Glow',
    chance: 0.03,
    multiplier: 6.5,
    rimColor: '#34d399',
    cssClass: 'pin-finish-neon'
  }
};

const PINS = [
  // Bakery Series (4 Pins)
  {
    id: 'pin-bak-1',
    number: 'P01',
    seriesId: 'bakery',
    name: 'Strawberry Milk Carton',
    rarity: 'common',
    buffDesc: 'Cozy Charm',
    incomePerMin: 3,
    packDiscountPct: 2,
    flavor: 'Pastel pink hard-enamel pin with a tiny striped straw attachment.',
    palette: ['#fbcfe8', '#f43f5e', '#881337'],
    artType: 'milk'
  },
  {
    id: 'pin-bak-2',
    number: 'P02',
    seriesId: 'bakery',
    name: 'Golden Honey Dipper',
    rarity: 'uncommon',
    buffDesc: 'Sweet Drip',
    incomePerMin: 6,
    packDiscountPct: 3,
    flavor: 'Translucent amber stained-glass enamel that catches the afternoon sun.',
    palette: ['#fef08a', '#f59e0b', '#78350f'],
    artType: 'honey'
  },
  {
    id: 'pin-bak-3',
    number: 'P03',
    seriesId: 'bakery',
    name: 'Sakura Whisk & Bowl',
    rarity: 'rare',
    buffDesc: 'Baker Spirit',
    incomePerMin: 14,
    packDiscountPct: 4,
    flavor: 'Spins on a real miniature brass rivet when you flick the whisk!',
    palette: ['#fda4af', '#e11d48', '#4c0519'],
    artType: 'whisk'
  },
  {
    id: 'pin-bak-4',
    number: 'P04',
    seriesId: 'bakery',
    name: 'Winged Custard Crown',
    rarity: 'secret',
    buffDesc: 'Royal Glaze',
    incomePerMin: 34,
    packDiscountPct: 6,
    flavor: 'Limited-run patisserie crest awarded only to grand dessert tasters.',
    palette: ['#fef3c7', '#d97706', '#9333ea'],
    artType: 'crown'
  },

  // Woodland Series (4 Pins)
  {
    id: 'pin-cri-1',
    number: 'P05',
    seriesId: 'critters',
    name: 'Four-Leaf Clover Clasp',
    rarity: 'common',
    buffDesc: 'Lucky Leaf',
    incomePerMin: 4,
    packDiscountPct: 2,
    flavor: 'Pressed emerald enamel that brings mild good luck to collar lapels.',
    palette: ['#bbf7d0', '#16a34a', '#064e3b'],
    artType: 'clover'
  },
  {
    id: 'pin-cri-2',
    number: 'P06',
    seriesId: 'critters',
    name: 'Spotted Amanita Duo',
    rarity: 'uncommon',
    buffDesc: 'Spore Charm',
    incomePerMin: 8,
    packDiscountPct: 3,
    flavor: 'Screen-printed white dots over recessed ruby-red soft enamel.',
    palette: ['#fecaca', '#ef4444', '#7f1d1d'],
    artType: 'shroom'
  },
  {
    id: 'pin-cri-3',
    number: 'P07',
    seriesId: 'critters',
    name: 'Campfire Teakettle',
    rarity: 'rare',
    buffDesc: 'Warm Hearth',
    incomePerMin: 16,
    packDiscountPct: 4,
    flavor: 'Dangles a tiny chained teacup charm right below the copper kettle.',
    palette: ['#fed7aa', '#ea580c', '#1e293b'],
    artType: 'kettle'
  },
  {
    id: 'pin-cri-4',
    number: 'P08',
    seriesId: 'critters',
    name: 'Spirit Fox Mask',
    rarity: 'secret',
    buffDesc: 'Forest Guardian',
    incomePerMin: 38,
    packDiscountPct: 6,
    flavor: 'Hand-polished cloisonné mask with crimson markings and bell tassel.',
    palette: ['#fffbeb', '#ef4444', '#b45309'],
    artType: 'foxmask'
  },

  // Retro Series (4 Pins)
  {
    id: 'pin-ret-1',
    number: 'P09',
    seriesId: 'retro',
    name: '8-Bit Heart Container',
    rarity: 'common',
    buffDesc: 'Extra Life',
    incomePerMin: 5,
    packDiscountPct: 2,
    flavor: 'Stair-stepped pixel metal mold filled with glossy cherry enamel.',
    palette: ['#fecdd3', '#e11d48', '#4c0519'],
    artType: 'pixelheart'
  },
  {
    id: 'pin-ret-2',
    number: 'P10',
    seriesId: 'retro',
    name: 'Roller Skate Lightning',
    rarity: 'uncommon',
    buffDesc: 'Rink Dash',
    incomePerMin: 10,
    packDiscountPct: 3,
    flavor: 'Hot pink quad skate with spinning yellow metal wheels.',
    palette: ['#f5d0fe', '#d946ef', '#eab308'],
    artType: 'skate'
  },
  {
    id: 'pin-ret-3',
    number: 'P11',
    seriesId: 'retro',
    name: 'Cyber Planet Saturn',
    rarity: 'rare',
    buffDesc: 'Y2K Orbit',
    incomePerMin: 20,
    packDiscountPct: 5,
    flavor: 'Iridescent anodized metal ring orbiting a holographic teal sphere.',
    palette: ['#a5f3fc', '#06b6d4', '#ec4899'],
    artType: 'saturn'
  },
  {
    id: 'pin-ret-4',
    number: 'P12',
    seriesId: 'retro',
    name: 'Golden Arcade Joystick',
    rarity: 'secret',
    buffDesc: 'High Score',
    incomePerMin: 44,
    packDiscountPct: 7,
    flavor: 'Spring-loaded micro-joystick pin that actually clicks in 4 directions!',
    palette: ['#fef08a', '#3b82f6', '#ef4444'],
    artType: 'joystick'
  },

  // Midnight Cafe Series (4 Pins)
  {
    id: 'pin-caf-1',
    number: 'P13',
    seriesId: 'nightcafe',
    name: 'Crescent Espresso Cup',
    rarity: 'common',
    buffDesc: 'Night Sip',
    incomePerMin: 6,
    packDiscountPct: 2,
    flavor: 'A porcelain-white demitasse cup cradled by a sleepy golden moon.',
    palette: ['#e0e7ff', '#6366f1', '#fbbf24'],
    artType: 'moocup'
  },
  {
    id: 'pin-caf-2',
    number: 'P14',
    seriesId: 'nightcafe',
    name: 'Lo-Fi Cassette Headphones',
    rarity: 'uncommon',
    buffDesc: 'Chill Wave',
    incomePerMin: 12,
    packDiscountPct: 3,
    flavor: 'Plush violet earcups connected by a rainbow ribbon cable.',
    palette: ['#ddd6fe', '#7c3aed', '#f472b6'],
    artType: 'headphones'
  },
  {
    id: 'pin-caf-3',
    number: 'P15',
    seriesId: 'nightcafe',
    name: 'Starry Open Grimoire',
    rarity: 'rare',
    buffDesc: 'Midnight Study',
    incomePerMin: 24,
    packDiscountPct: 5,
    flavor: 'Constellations etched in gold metal across deep indigo enamel pages.',
    palette: ['#c7d2fe', '#312e81', '#fbbf24'],
    artType: 'book'
  },
  {
    id: 'pin-caf-4',
    number: 'P16',
    seriesId: 'nightcafe',
    name: 'Celestial Cat Barista',
    rarity: 'secret',
    buffDesc: 'Cosmic Brew',
    incomePerMin: 52,
    packDiscountPct: 8,
    flavor: 'Pours a swirling galaxy out of a brass gooseneck kettle.',
    palette: ['#f5d0fe', '#6d28d9', '#fcd34d'],
    artType: 'cosmiccat'
  }
];

function getPinById(pinId) {
  return PINS.find((p) => p.id === pinId);
}

function getPinSeriesById(seriesId) {
  return PIN_SERIES.find((s) => s.id === seriesId);
}

function calculatePinValue(pin, finishId = 'rose') {
  const rarity = RARITIES[pin.rarity];
  const finish = PIN_FINISHES[finishId] || PIN_FINISHES.rose;
  return Math.round(rarity.baseValue * 1.15 * finish.multiplier);
}

function calculatePinDust(pin, finishId = 'rose') {
  const rarity = RARITIES[pin.rarity];
  const finish = PIN_FINISHES[finishId] || PIN_FINISHES.rose;
  return Math.round(rarity.dustValue * 1.15 * finish.multiplier);
}

function calculatePinIncome(pin, finishId = 'rose') {
  const finish = PIN_FINISHES[finishId] || PIN_FINISHES.rose;
  return Math.max(1, Math.round(pin.incomePerMin * finish.multiplier));
}

function renderPinArtSVG(pin, finishId = 'rose') {
  const [c1, c2, c3] = pin.palette;
  const finish = PIN_FINISHES[finishId] || PIN_FINISHES.rose;
  const rim = finish.rimColor || '#d97706';

  let iconPaths = '';
  switch (pin.artType) {
    case 'milk':
      iconPaths = `
        <path d="M40 30 L48 18 L72 18 L80 30 L80 94 L40 94 Z" fill="${c1}" stroke="${rim}" stroke-width="4" stroke-linejoin="round" />
        <rect x="40" y="48" width="40" height="24" fill="${c2}" />
        <line x1="66" y1="18" x2="76" y2="6" stroke="${c2}" stroke-width="5" stroke-linecap="round" />
        <circle cx="60" cy="60" r="7" fill="#ffffff" />
      `;
      break;
    case 'honey':
      iconPaths = `
        <line x1="30" y1="90" x2="86" y2="34" stroke="${c3}" stroke-width="6" stroke-linecap="round" />
        <ellipse cx="74" cy="46" rx="20" ry="14" transform="rotate(-45 74 46)" fill="${c2}" stroke="${rim}" stroke-width="4" />
        <path d="M74 64 C70 76, 82 84, 74 94 C66 84, 78 76, 74 64 Z" fill="#fbbf24" stroke="${rim}" stroke-width="2.5" />
      `;
      break;
    case 'whisk':
      iconPaths = `
        <path d="M28 64 C28 96, 92 96, 92 64 Z" fill="${c2}" stroke="${rim}" stroke-width="4" />
        <rect x="24" y="58" width="72" height="8" rx="4" fill="${c1}" stroke="${rim}" stroke-width="3" />
        <path d="M52 56 C44 20, 76 20, 68 56" fill="none" stroke="${rim}" stroke-width="4" />
        <path d="M58 56 C54 18, 66 18, 62 56" fill="none" stroke="${rim}" stroke-width="3" />
      `;
      break;
    case 'crown':
      iconPaths = `
        <path d="M22 76 L14 40 L42 56 L60 24 L78 56 L106 40 L98 76 Z" fill="#fbbf24" stroke="${rim}" stroke-width="4" stroke-linejoin="round" />
        <rect x="24" y="76" width="72" height="14" rx="5" fill="${c3}" stroke="${rim}" stroke-width="3.5" />
        <circle cx="60" cy="54" r="6" fill="#ec4899" />
        <circle cx="38" cy="64" r="4.5" fill="#38bdf8" />
        <circle cx="82" cy="64" r="4.5" fill="#38bdf8" />
      `;
      break;
    case 'clover':
      iconPaths = `
        <circle cx="46" cy="44" r="18" fill="${c2}" stroke="${rim}" stroke-width="3.5" />
        <circle cx="74" cy="44" r="18" fill="${c2}" stroke="${rim}" stroke-width="3.5" />
        <circle cx="46" cy="70" r="18" fill="${c2}" stroke="${rim}" stroke-width="3.5" />
        <circle cx="74" cy="70" r="18" fill="${c2}" stroke="${rim}" stroke-width="3.5" />
        <circle cx="60" cy="57" r="9" fill="${c1}" />
        <path d="M60 72 Q62 94 74 102" fill="none" stroke="${rim}" stroke-width="4.5" stroke-linecap="round" />
      `;
      break;
    case 'shroom':
      iconPaths = `
        <rect x="46" y="62" width="28" height="34" rx="10" fill="#fffbeb" stroke="${rim}" stroke-width="3.5" />
        <path d="M20 66 C20 20, 100 20, 100 66 Z" fill="${c2}" stroke="${rim}" stroke-width="4" />
        <circle cx="44" cy="46" r="7" fill="#ffffff" />
        <circle cx="66" cy="38" r="8" fill="#ffffff" />
        <circle cx="80" cy="54" r="5.5" fill="#ffffff" />
      `;
      break;
    case 'kettle':
      iconPaths = `
        <path d="M36 52 C36 24, 84 24, 84 52" fill="none" stroke="${rim}" stroke-width="5" />
        <path d="M84 62 L102 48 L96 74 Z" fill="${c2}" stroke="${rim}" stroke-width="3.5" />
        <ellipse cx="60" cy="68" rx="30" ry="24" fill="${c2}" stroke="${rim}" stroke-width="4" />
        <circle cx="60" cy="42" r="5" fill="#fbbf24" stroke="${rim}" stroke-width="2.5" />
      `;
      break;
    case 'foxmask':
      iconPaths = `
        <polygon points="24,46 18,16 48,32" fill="${c2}" stroke="${rim}" stroke-width="3.5" />
        <polygon points="96,46 102,16 72,32" fill="${c2}" stroke="${rim}" stroke-width="3.5" />
        <path d="M22 44 C22 24, 98 24, 98 44 L60 98 Z" fill="${c1}" stroke="${rim}" stroke-width="4" stroke-linejoin="round" />
        <path d="M34 52 Q44 46 52 54 M68 54 Q76 46 86 52" fill="none" stroke="${c2}" stroke-width="4" stroke-linecap="round" />
        <circle cx="60" cy="84" r="5" fill="${c2}" />
      `;
      break;
    case 'pixelheart':
      iconPaths = `
        <path d="M24 36 H48 V46 H72 V36 H96 V60 H84 V74 H72 V86 H48 V74 H36 V60 H24 Z" fill="${c2}" stroke="${rim}" stroke-width="4" stroke-linejoin="round" />
        <rect x="34" y="44" width="10" height="10" fill="#ffffff" opacity="0.8" />
      `;
      break;
    case 'skate':
      iconPaths = `
        <path d="M34 26 H64 V56 L92 66 V80 H34 Z" fill="${c2}" stroke="${rim}" stroke-width="4" stroke-linejoin="round" />
        <circle cx="44" cy="92" r="10" fill="${c3}" stroke="${rim}" stroke-width="3.5" />
        <circle cx="82" cy="92" r="10" fill="${c3}" stroke="${rim}" stroke-width="3.5" />
      `;
      break;
    case 'saturn':
      iconPaths = `
        <circle cx="60" cy="60" r="26" fill="${c2}" stroke="${rim}" stroke-width="4" />
        <ellipse cx="60" cy="60" rx="48" ry="13" transform="rotate(-22 60 60)" fill="none" stroke="${c3}" stroke-width="6" />
        <ellipse cx="60" cy="60" rx="48" ry="13" transform="rotate(-22 60 60)" fill="none" stroke="${rim}" stroke-width="2.5" />
      `;
      break;
    case 'joystick':
      iconPaths = `
        <rect x="24" y="74" width="72" height="22" rx="8" fill="#1e293b" stroke="${rim}" stroke-width="4" />
        <line x1="60" y1="74" x2="60" y2="38" stroke="${rim}" stroke-width="7" stroke-linecap="round" />
        <circle cx="60" cy="30" r="16" fill="${c3}" stroke="${rim}" stroke-width="4" />
        <circle cx="40" cy="84" r="5" fill="${c1}" />
        <circle cx="80" cy="84" r="5" fill="${c2}" />
      `;
      break;
    case 'moocup':
      iconPaths = `
        <path d="M72 22 C36 22, 24 72, 60 92 C44 96, 20 76, 24 46 C28 20, 54 14, 72 22 Z" fill="${c3}" stroke="${rim}" stroke-width="3.5" />
        <path d="M46 52 H88 L82 82 C80 88, 54 88, 52 82 Z" fill="${c2}" stroke="${rim}" stroke-width="3.5" />
      `;
      break;
    case 'headphones':
      iconPaths = `
        <path d="M26 68 C26 24, 94 24, 94 68" fill="none" stroke="${rim}" stroke-width="7" stroke-linecap="round" />
        <rect x="18" y="56" width="18" height="32" rx="9" fill="${c2}" stroke="${rim}" stroke-width="3.5" />
        <rect x="84" y="56" width="18" height="32" rx="9" fill="${c2}" stroke="${rim}" stroke-width="3.5" />
        <circle cx="27" cy="72" r="4" fill="${c3}" />
        <circle cx="93" cy="72" r="4" fill="${c3}" />
      `;
      break;
    case 'book':
      iconPaths = `
        <path d="M18 36 Q38 28 60 38 Q82 28 102 36 V88 Q82 80 60 90 Q38 80 18 88 Z" fill="${c2}" stroke="${rim}" stroke-width="4" stroke-linejoin="round" />
        <line x1="60" y1="38" x2="60" y2="90" stroke="${rim}" stroke-width="3.5" />
        <polygon points="40,54 43,60 50,61 44,65 46,72 40,68 34,72 36,65 30,61 37,60" fill="${c3}" />
        <circle cx="80" cy="58" r="6" fill="${c3}" />
      `;
      break;
    case 'cosmiccat':
    default:
      iconPaths = `
        <polygon points="32,48 22,20 48,34" fill="${c2}" stroke="${rim}" stroke-width="3.5" />
        <polygon points="88,48 98,20 72,34" fill="${c2}" stroke="${rim}" stroke-width="3.5" />
        <circle cx="60" cy="62" r="30" fill="${c2}" stroke="${rim}" stroke-width="4" />
        <polygon points="60,40 63,47 70,48 64,53 66,60 60,56 54,60 56,53 50,48 57,47" fill="${c3}" />
        <circle cx="48" cy="64" r="4" fill="#ffffff" />
        <circle cx="72" cy="64" r="4" fill="#ffffff" />
        <path d="M55 74 Q60 79 65 74" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" />
      `;
      break;
  }

  return `
    <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" class="pin-svg-art" aria-label="${pin.name}">
      <!-- Enamel Pin Backing Plate Shadow -->
      <circle cx="60" cy="62" r="50" fill="rgba(0,0,0,0.16)" />
      <!-- Metallic Die-Struck Pin Base -->
      <circle cx="60" cy="58" r="49" fill="${c1}" stroke="${rim}" stroke-width="5.5" />
      <circle cx="60" cy="58" r="43" fill="none" stroke="${rim}" stroke-width="1.5" stroke-dasharray="4 3" opacity="0.7" />
      <!-- Enamel Character/Emblem -->
      <g>${iconPaths}</g>
      <!-- Glossy Epoxy Highlight -->
      <path d="M26 34 Q44 16 74 20" fill="none" stroke="rgba(255,255,255,0.65)" stroke-width="4" stroke-linecap="round" />
    </svg>
  `;
}

Object.assign(window.CozyTCG, {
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
  renderPinArtSVG
});
})();
