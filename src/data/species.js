// The creature lines, all original to this game.
// `motif` describes what the creature is, for whoever draws it; `color` is its main tint.
// Attacks: a line has one `special` for all its stages, unless `attacks` gives a stage its own
// { quick?, special? }. Read them through `attacksOf`. What an attack does and looks like:
// `giant` grows the creature and throws a big ball of water; `style` is 'jet' (a spurt of water),
// 'claws', 'rocks' (from the sky), 'downpour' (a roar, then water from above), 'storm',
// 'fireballs', 'whirl' (a flying fire tornado), 'wings' (two blades of fire), 'dive' (it flies up
// and comes down on the spot), 'embers' (from the sky) or 'sun' (a small one that shines down).
// A falling style works in either slot. `tint` recolours a fall, a whirl or a sun.
// Without either it is a plain touch or a plain flying special.

const stage = (name, maxHp, attack, speed) => ({ name, maxHp, attack, speed });

export const SPECIES = [
  {
    id: 'fernip', type: 'leaf', color: '#97c67e', motif: 'hedgehog with leaves for spines',
    stages: [stage('Fernip', 145, 10, 198), stage('Brackle', 218, 15, 206), stage('Thornoak', 315, 21, 212),
      stage('Grovemantle', 384, 25, 218), stage('Eldenroot', 454, 29, 224),
    ],
    special: { name: 'Leaf Whirl', color: '#82bd6c' },
    attacks: [{}, {}, {}, { special: { name: 'Acorn Rain', color: '#c9a26b', style: 'rocks', tint: '#c9a26b' } }, { special: { name: 'Ancient Bloom', color: '#f2b8c8', style: 'sun', tint: '#f2b8c8' } }],
  },
  {
    id: 'cindle', type: 'fire', color: '#eca279', motif: 'squirrel with a glowing ember tail',
    stages: [stage('Cindle', 132, 11, 208), stage('Scorrel', 198, 16, 218), stage('Blazetail', 285, 23, 228),
      stage('Pyrebrush', 348, 28, 234), stage('Solarquill', 410, 32, 240),
    ],
    special: { name: 'Ember Toss', color: '#e88b62' },
    attacks: [{}, {}, {}, { special: { name: 'Twin Blaze', color: '#f3b27a', style: 'whirl', tint: '#f3b27a' } }, { special: { name: 'Sunburst', color: '#f7d784', style: 'sun', tint: '#f7d784' } }],
  },
  {
    id: 'puddlekin', type: 'water', color: '#85bddc', motif: 'otter with a river-shell collar',
    stages: [stage('Puddlekin', 148, 10, 196), stage('Rivulet', 222, 15, 204), stage('Torrentusk', 320, 21, 210),
      stage('Tidewarden', 390, 25, 216), stage('Oceanarch', 461, 29, 222),
    ],
    special: { name: 'Splash Shot', color: '#67a7d3' },
    attacks: [{}, {}, {}, { special: { name: 'Shell Surge', color: '#89c6e1', style: 'downpour', tint: '#89c6e1' } }, { special: { name: 'King Tide', color: '#6db4da', giant: true } }],
  },
  {
    id: 'fizzbug', type: 'spark', color: '#ecd278', motif: 'round beetle with crackling antennae',
    stages: [stage('Fizzbug', 126, 11, 218), stage('Staticle', 190, 16, 230), stage('Thundermite', 274, 22, 242),
      stage('Voltshell', 334, 26, 248), stage('Tempestarab', 395, 31, 254),
    ],
    special: { name: 'Zap Ball', color: '#e7c759' },
    attacks: [{}, {}, {}, { special: { name: 'Volt Wings', color: '#ecd778', style: 'dive', tint: '#ecd778' } }, { special: { name: 'Sky Hammer', color: '#e7c759', style: 'storm' } }],
  },
  {
    id: 'glimsy', type: 'shadow', color: '#bba7dd', motif: 'moth with lantern-lit dusk wings',
    stages: [stage('Glimsy', 124, 11, 216), stage('Veilwing', 188, 17, 226), stage('Duskmantle', 270, 23, 236),
      stage('Nightveil', 329, 28, 242), stage('Eclipsora', 389, 32, 248),
    ],
    special: { name: 'Dusk Pulse', color: '#a386d3' },
    attacks: [{}, {}, {}, { special: { name: 'Night Spiral', color: '#a386d3', style: 'whirl', tint: '#a386d3' } }, { special: { name: 'Eclipse', color: '#9a86c8', style: 'sun', tint: '#9a86c8' } }],
  },
  {
    id: 'musowl', type: 'mind', color: '#ecbbd2', motif: 'owl with a spiral-patterned face',
    stages: [stage('Musowl', 122, 12, 206), stage('Riddlewing', 184, 17, 216), stage('Oracrest', 264, 24, 226),
      stage('Sagewing', 322, 29, 232), stage('Cosmowl', 380, 34, 238),
    ],
    special: { name: 'Riddle Ring', color: '#df90ba' },
    attacks: [{}, {}, {}, { special: { name: 'Thousand Riddles', color: '#df90ba', style: 'embers', tint: '#df90ba' } }, { special: { name: 'Cosmic Orbit', color: '#c9a0dc', style: 'whirl', tint: '#c9a0dc' } }],
  },
  {
    id: 'scruffet', type: 'brawn', color: '#cfc2b4', motif: 'badger with big wrapped paws',
    stages: [stage('Scruffet', 150, 11, 194), stage('Grapplin', 226, 16, 202), stage('Ironbrawn', 326, 23, 206),
      stage('Steelmaul', 398, 28, 212), stage('Titansett', 469, 32, 218),
    ],
    special: { name: 'Power Wave', color: '#d58f75' },
    attacks: [{}, {}, {}, { special: { name: 'Iron Swipe', color: '#d58f75', style: 'dive', tint: '#d58f75' } }, { special: { name: 'Titan Drop', color: '#a9a29a', style: 'rocks', tint: '#a9a29a' } }],
  },
  {
    id: 'cobblet', type: 'stone', color: '#b5b0a8', motif: 'armadillo plated with cobblestones',
    stages: [stage('Cobblet', 160, 10, 186), stage('Cragroll', 240, 15, 192), stage('Monolodon', 345, 21, 196),
      stage('Citadillo', 421, 25, 202), stage('Everpeak', 497, 29, 208),
    ],
    special: { name: 'Pebble Burst', color: '#9e9280' },
    attacks: [{}, {}, {}, { special: { name: 'Tower Fall', color: '#b5b0a8', style: 'rocks', tint: '#b5b0a8' } }, { special: { name: 'Mountain Roll', color: '#9e9280', style: 'dive', tint: '#9e9280' } }],
  },
  {
    id: 'breezle', type: 'sky', color: '#a0d9cd', motif: 'seahorse drifting on ribbon fins',
    stages: [stage('Breezle', 134, 10, 212), stage('Galefin', 202, 15, 224), stage('Stormcrest', 296, 22, 236),
      stage('Cyclonfin', 361, 26, 242), stage('Skyregent', 426, 31, 248),
    ],
    special: { name: 'Gust Spiral', color: '#6dc2b4' },
    attacks: [{}, {}, {}, { special: { name: 'Cyclone Ribbon', color: '#6dc2b4', style: 'whirl', tint: '#6dc2b4' } }, { special: { name: 'Sky Torrent', color: '#9fd8ea', style: 'downpour', tint: '#9fd8ea' } }],
  },
  {
    id: 'nippet', type: 'frost', color: '#dcebf5', motif: 'mountain goat kid with icicle horns',
    stages: [stage('Nippet', 142, 10, 202), stage('Frostuft', 214, 15, 210), stage('Glacihorn', 308, 22, 218),
      stage('Avalanchorn', 376, 26, 224), stage('Polarcrown', 444, 31, 230),
    ],
    special: { name: 'Snow Puff', color: '#aed1e8' },
    attacks: [{}, {}, {}, { special: { name: 'Ice Charge', color: '#aed1e8', style: 'dive', tint: '#aed1e8' } }, { special: { name: 'Polar Night', color: '#c6dcf0', style: 'storm', tint: '#c6dcf0' } }],
  },
  {
    id: 'scintillo', type: 'water', color: '#55beb1', motif: 'teal ball with a gold orb on an antenna, then a white tiger, then a blue dragon',
    stages: [stage('Scintillo', 138, 11, 204), stage('Scintigre', 206, 16, 214), stage('Scintidrago', 302, 24, 222),
      stage('Scintiluna', 368, 29, 228), stage('Scintistella', 435, 34, 234),
    ],
    special: { name: 'Bolla gigante', color: '#6db4da', giant: true },
    attacks: [
      { quick: { name: "Onda d'acqua", color: '#bae1f0', style: 'jet' } },
      {
        quick: { name: 'Zampate', color: '#f1c99a', style: 'claws' },
        special: { name: "Ruggito d'acqua", color: '#89c6e1', style: 'downpour' },
      },
      {
        quick: { name: 'Roccia dal cielo', color: '#d3bea3', style: 'rocks' },
        special: { name: 'Tempesta', color: '#bfbae4', style: 'storm' },
      },
      {
        quick: { name: 'Onda lunare', color: '#d6e4f2', style: 'jet' },
        special: { name: 'Pioggia di luna', color: '#c9d3ef', style: 'downpour', tint: '#c9d3ef' },
      },
      {
        quick: { name: 'Artigli di stelle', color: '#f6e3a0', style: 'claws' },
        special: { name: 'Stella cadente', color: '#f2d36b', style: 'rocks', tint: '#f2d36b' },
      },
    ],
  },
  {
    id: 'tizzo', type: 'fire', color: '#f2a672', motif: 'round fire owlet with a flame tuft, then a big fire owl, then a phoenix',
    stages: [stage('Tizzo', 132, 11, 208), stage('Gufiamma', 210, 16, 218), stage('Fenifiamma', 308, 23, 228),
      stage('Fenisole', 376, 28, 234), stage('Feniaurora', 444, 32, 240),
    ],
    special: { name: 'Turbine di fuoco', color: '#f3b27a', style: 'whirl' },
    attacks: [
      { quick: { name: 'Palle di fuoco', color: '#f6cf8c', style: 'fireballs' } },
      {
        quick: { name: 'Ali di fuoco', color: '#f6cf8c', style: 'wings' },
        special: { name: 'Picchiata', color: '#eda08a', style: 'dive' },
      },
      {
        quick: { name: 'Pioggia di braci', color: '#f3b27a', style: 'embers' },
        special: { name: 'Sole ardente', color: '#f7d784', style: 'sun' },
      },
      {
        quick: { name: "Raggi d'oro", color: '#f6d38b', style: 'fireballs' },
        special: { name: 'Tuffo del sole', color: '#f3b27a', style: 'dive' },
      },
      {
        quick: { name: "Piume dell'alba", color: '#f4b8c4', style: 'wings' },
        special: { name: 'Grande aurora', color: '#f2a7b8', style: 'sun', tint: '#f2a7b8' },
      },
    ],
  },
  {
    id: 'fawnbud', type: 'leaf', color: '#dca77c', motif: 'fawn whose antlers grow and blossom',
    stages: [stage('Fawnbud', 132, 11, 208), stage('Sprigstep', 198, 16, 218), stage('Bramblehart', 285, 23, 228),
      stage('Blossomcrown', 348, 28, 234), stage('Verdantler', 410, 32, 240),
    ],
    special: { name: 'Petal Puff', color: '#f3bccb' },
    attacks: [{},
      { special: { name: 'Leaf Spiral', color: '#9fcf86', style: 'whirl', tint: '#9fcf86' } },
      { special: { name: 'Bramble Rain', color: '#a8c47a', style: 'rocks', tint: '#a8c47a' } },
      { special: { name: 'Blossom Storm', color: '#f3bccb', style: 'embers', tint: '#f3bccb' } },
      { special: { name: 'Spring Sun', color: '#f7d784', style: 'sun', tint: '#f7d784' } }],
  },
  {
    id: 'mossnooze', type: 'leaf', color: '#bfa68a', motif: 'sleepy sloth with a garden on its back',
    stages: [stage('Mossnooze', 150, 10, 186), stage('Drowsifern', 226, 15, 192), stage('Slothgrove', 325, 21, 196),
      stage('Canopaw', 396, 25, 202), stage('Jungledream', 468, 29, 208),
    ],
    special: { name: 'Moss Toss', color: '#a2cf86' },
    attacks: [{},
      { special: { name: 'Fern Swipe', color: '#7fb46a' } },
      { special: { name: 'Vine Whirl', color: '#8cc274', style: 'whirl', tint: '#8cc274' } },
      { special: { name: 'Coconut Drop', color: '#9a7356', style: 'rocks', tint: '#9a7356' } },
      { special: { name: 'Jungle Downpour', color: '#9fd8ea', style: 'downpour', tint: '#9fd8ea' } }],
  },
  {
    id: 'toastling', type: 'fire', color: '#d98a63', motif: 'red panda with a warm, glowing tail',
    stages: [stage('Toastling', 148, 10, 196), stage('Emberpaw', 222, 15, 204), stage('Flarepanda', 320, 21, 210),
      stage('Hearthguard', 390, 25, 216), stage('Suncoat', 461, 29, 222),
    ],
    special: { name: 'Warm Puff', color: '#f3b27a' },
    attacks: [{},
      { special: { name: 'Ember Swipe', color: '#e88b62' } },
      { special: { name: 'Tail Whirl', color: '#eca279', style: 'whirl', tint: '#eca279' } },
      { special: { name: 'Lantern Rain', color: '#f6d38b', style: 'embers', tint: '#f6d38b' } },
      { special: { name: 'Hearth Sun', color: '#f3b27a', style: 'sun', tint: '#f3b27a' } }],
  },
  {
    id: 'wickmouse', type: 'fire', color: '#d6c4b8', motif: 'mouse with a candle flame on its tail',
    stages: [stage('Wickmouse', 132, 11, 218), stage('Tallowtail', 212, 16, 230), stage('Candelabrat', 305, 22, 242),
      stage('Chandelmaus', 372, 26, 248), stage('Beaconmane', 440, 31, 254),
    ],
    special: { name: 'Wick Spark', color: '#f6d38b' },
    attacks: [{},
      { special: { name: 'Wax Drops', color: '#f5e9b6', style: 'downpour', tint: '#f5e9b6' } },
      { special: { name: 'Candle Trio', color: '#f6cf8c', style: 'embers', tint: '#f6cf8c' } },
      { special: { name: 'Flame Wings', color: '#f3b27a', style: 'dive', tint: '#f3b27a' } },
      { special: { name: 'Beacon Light', color: '#f7d784', style: 'sun', tint: '#f7d784' } }],
  },
  {
    id: 'axibub', type: 'water', color: '#f4bcc6', motif: 'axolotl with frilly coral gills',
    stages: [stage('Axibub', 145, 10, 198), stage('Frillgill', 218, 15, 206), stage('Lagoonotl', 315, 21, 212),
      stage('Coralotl', 384, 25, 218), stage('Abyssotl', 454, 29, 224),
    ],
    special: { name: 'Bubble Pop', color: '#bae1f0' },
    attacks: [{},
      { special: { name: 'Gill Jet', color: '#89c6e1' } },
      { special: { name: 'Lagoon Swirl', color: '#85bddc', style: 'whirl', tint: '#85bddc' } },
      { special: { name: 'Coral Rain', color: '#f2a7b8', style: 'rocks', tint: '#f2a7b8' } },
      { special: { name: 'Deep Sea Roar', color: '#9fa6e0', style: 'downpour', tint: '#9fa6e0' } }],
  },
  {
    id: 'plippo', type: 'water', color: '#9fc8e8', motif: 'little whale that sings',
    stages: [stage('Plippo', 148, 10, 196), stage('Spoutlet', 222, 15, 206), stage('Wavewhale', 320, 21, 216),
      stage('Deepsong', 390, 25, 222), stage('Leviatune', 460, 29, 228),
    ],
    special: { name: 'Little Spout', color: '#bae1f0' },
    attacks: [{},
      { special: { name: 'Splash Song', color: '#9fd8ea', style: 'downpour', tint: '#9fd8ea' } },
      { special: { name: 'Wave Crash', color: '#85bddc', style: 'rocks', tint: '#85bddc' } },
      { special: { name: 'Giant Bubble', color: '#6db4da', giant: true } },
      { special: { name: 'Ocean Chorus', color: '#89c6e1', style: 'storm', tint: '#89c6e1' } }],
  },
  {
    id: 'zipwing', type: 'spark', color: '#8fd3c0', motif: 'hummingbird with lightning feathers',
    stages: [stage('Zipwing', 138, 11, 222), stage('Hummavolt', 207, 16, 232), stage('Flashfeather', 298, 22, 242),
      stage('Arcplume', 364, 26, 248), stage('Lightningale', 429, 31, 254),
    ],
    special: { name: 'Static Peck', color: '#ecd778' },
    attacks: [{},
      { special: { name: 'Buzz Dart', color: '#e7c759' } },
      { special: { name: 'Flash Wings', color: '#f6e3a0', style: 'embers', tint: '#f6e3a0' } },
      { special: { name: 'Thunder Dive', color: '#ecd778', style: 'dive', tint: '#ecd778' } },
      { special: { name: 'Lightning Song', color: '#e7c759', style: 'storm' } }],
  },
  {
    id: 'geckaglow', type: 'spark', color: '#a6dcb0', motif: 'gecko that glows like a neon sign',
    stages: [stage('Geckaglow', 138, 11, 210), stage('Neontoe', 207, 16, 220), stage('Wattail', 298, 22, 230),
      stage('Surgescale', 364, 26, 236), stage('Electrosaur', 429, 31, 242),
    ],
    special: { name: 'Glow Dot', color: '#9fe3c4' },
    attacks: [{},
      { special: { name: 'Neon Swipe', color: '#f2a7d0' } },
      { special: { name: 'Watt Whirl', color: '#ecd778', style: 'whirl', tint: '#ecd778' } },
      { special: { name: 'Spark Rain', color: '#9fe3c4', style: 'embers', tint: '#9fe3c4' } },
      { special: { name: 'Power Surge', color: '#c9f0a0', style: 'sun', tint: '#c9f0a0' } }],
  },
  {
    id: 'flitnap', type: 'shadow', color: '#a99cc9', motif: 'round, shy bat',
    stages: [stage('Flitnap', 142, 11, 222), stage('Gloomwing', 213, 16, 232), stage('Murmurbat', 307, 22, 242),
      stage('Midnightfang', 374, 26, 248), stage('Noctarion', 442, 31, 254),
    ],
    special: { name: 'Sleepy Squeak', color: '#bba7dd' },
    attacks: [{},
      { special: { name: 'Gloom Wings', color: '#957ebe', style: 'whirl', tint: '#957ebe' } },
      { special: { name: 'Echo Ring', color: '#c6b8ee', style: 'downpour', tint: '#c6b8ee' } },
      { special: { name: 'Midnight Dive', color: '#7f6fae', style: 'dive', tint: '#7f6fae' } },
      { special: { name: 'Starless Storm', color: '#8a7cb8', style: 'storm', tint: '#8a7cb8' } }],
  },
  {
    id: 'inkitten', type: 'shadow', color: '#6f7299', motif: 'kitten made of ink and moonlight',
    stages: [stage('Inkitten', 136, 11, 210), stage('Smudgecat', 204, 16, 220), stage('Shadepurr', 294, 22, 230),
      stage('Moonprowl', 358, 26, 236), stage('Umbralynx', 423, 31, 242),
    ],
    special: { name: 'Ink Blot', color: '#6f6a8f' },
    attacks: [{},
      { special: { name: 'Smudge Claws', color: '#9a86c8' } },
      { special: { name: 'Shade Swirl', color: '#a386d3', style: 'whirl', tint: '#a386d3' } },
      { special: { name: 'Moonlight Pounce', color: '#dfe8fb', style: 'dive', tint: '#dfe8fb' } },
      { special: { name: 'Full Moon', color: '#eef2fc', style: 'sun', tint: '#eef2fc' } }],
  },
  {
    id: 'thinkle', type: 'mind', color: '#c9a6e0', motif: 'clever octopus that loves puzzles',
    stages: [stage('Thinkle', 128, 12, 206), stage('Puzzlepus', 192, 17, 216), stage('Enigmopus', 276, 24, 226),
      stage('Octoracle', 337, 28, 232), stage('Dreamkraken', 398, 32, 238),
    ],
    special: { name: 'Small Thought', color: '#e3c9f0' },
    attacks: [{},
      { special: { name: 'Puzzle Toss', color: '#f2c1d8', style: 'rocks', tint: '#f2c1d8' } },
      { special: { name: 'Mystery Swirl', color: '#b996df', style: 'whirl', tint: '#b996df' } },
      { special: { name: 'Eight Ideas', color: '#f6e3a0', style: 'embers', tint: '#f6e3a0' } },
      { special: { name: 'Dream Tide', color: '#a9b8ea', style: 'downpour', tint: '#a9b8ea' } }],
  },
  {
    id: 'dozebun', type: 'mind', color: '#e2d4ee', motif: 'dreamy rabbit with star-dusted ears',
    stages: [stage('Dozebun', 138, 11, 212), stage('Dreamhop', 207, 16, 222), stage('Hypnohare', 298, 22, 232),
      stage('Lunarhare', 364, 26, 238), stage('Astrabbit', 429, 31, 244),
    ],
    special: { name: 'Dream Puff', color: '#eadcf5' },
    attacks: [{},
      { special: { name: 'Star Hop', color: '#f6e3a0', style: 'embers', tint: '#f6e3a0' } },
      { special: { name: 'Hypno Ring', color: '#d3a6e0', style: 'whirl', tint: '#d3a6e0' } },
      { special: { name: 'Moon Drop', color: '#eef2fc', style: 'dive', tint: '#eef2fc' } },
      { special: { name: 'Shooting Stars', color: '#f2d98a', style: 'storm', tint: '#f2d98a' } }],
  },
  {
    id: 'hopjab', type: 'brawn', color: '#d9b38c', motif: 'kangaroo with boxing gloves',
    stages: [stage('Hopjab', 146, 11, 204), stage('Boxaroo', 219, 16, 214), stage('Kangaclout', 315, 22, 224),
      stage('Jumbrawl', 385, 26, 230), stage('Champaroo', 454, 31, 236),
    ],
    special: { name: 'Quick Jab', color: '#e98f86' },
    attacks: [{},
      { special: { name: 'One-Two', color: '#e07a72' } },
      { special: { name: 'Big Bounce', color: '#d9b38c', style: 'dive', tint: '#d9b38c' } },
      { special: { name: 'Shockwave', color: '#e5a07a', giant: true } },
      { special: { name: 'Champion’s Leap', color: '#f2d27a', style: 'sun', tint: '#f2d27a' } }],
  },
  {
    id: 'cubble', type: 'brawn', color: '#b98e6a', motif: 'bear cub with honey on its paws',
    stages: [stage('Cubble', 156, 10, 192), stage('Honeyclaw', 234, 15, 202), stage('Burlybear', 337, 21, 212),
      stage('Grizzlord', 411, 25, 218), stage('Colossursa', 485, 29, 224),
    ],
    special: { name: 'Honey Glob', color: '#f0c45c' },
    attacks: [{},
      { special: { name: 'Sticky Swipe', color: '#e8b04a' } },
      { special: { name: 'Bear Hug Wave', color: '#c99a72', style: 'whirl', tint: '#c99a72' } },
      { special: { name: 'Boulder Toss', color: '#b5b0a8', style: 'rocks', tint: '#b5b0a8' } },
      { special: { name: 'Mighty Stomp', color: '#a8825f', giant: true } }],
  },
  {
    id: 'gherkle', type: 'leaf', color: '#9cbf6a', motif: 'silly pickle that wobbles and grins',
    stages: [stage('Gherkle', 140, 11, 206), stage('Dillyjig', 210, 16, 216), stage('Brinebounce', 302, 22, 226),
      stage('Picklord', 369, 26, 232), stage('Grand Gherkin', 435, 31, 238),
    ],
    special: { name: 'Brine Squirt', color: '#cfe3a0' },
    attacks: [{},
      { special: { name: 'Dill Swipe', color: '#8fbf5f' } },
      { special: { name: 'Pickle Roll', color: '#9cbf6a', style: 'whirl', tint: '#9cbf6a' } },
      { special: { name: 'Jar Drop', color: '#bfe0d8', style: 'rocks', tint: '#bfe0d8' } },
      { special: { name: 'Brine Storm', color: '#b5d68a', style: 'downpour', tint: '#b5d68a' } }],
  },
];

/** How many lines there are, as a word for use in a sentence. */
const ONES = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
  'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = { 20: 'twenty', 30: 'thirty', 40: 'forty' };
const inWords = (n) => ONES[n] ?? (TENS[n - (n % 10)] && (n % 10 ? `${TENS[n - (n % 10)]}-${ONES[n % 10]}` : TENS[n])) ?? String(n);
export const COUNT_WORD = inWords(SPECIES.length);

const byId = new Map(SPECIES.map((species) => [species.id, species]));

/** The line with this id, or undefined. */
export const getSpecies = (id) => byId.get(id);

/** The name a creature goes by at its stage. Takes anything with `speciesId` and `stage`. */
export const stageName = ({ speciesId, stage: number }) => getSpecies(speciesId).stages[number - 1].name;

const PLAIN_QUICK = { name: 'Attack', color: '#f6d38b' };

/** The two attacks of a creature at its stage: { quick, special }, each { name, color, giant?, style? }. */
export function attacksOf({ speciesId, stage: number }) {
  const { special, attacks } = getSpecies(speciesId);
  return { quick: PLAIN_QUICK, special, ...attacks?.[number - 1] };
}
