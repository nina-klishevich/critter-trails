// The creature lines, all original to this game.
// `motif` describes what the creature is, for whoever draws it; `color` is its main tint.
// Attacks: a line has one `special` for all its stages, unless `attacks` gives a stage its own
// { quick?, special? }. Read them through `attacksOf`. What an attack does and looks like:
// `giant` grows the creature and throws a big ball of water; `style` is 'jet' (a spurt of water),
// 'claws', 'rocks' (from the sky), 'downpour' (a roar, then water from above) or 'storm'.
// Without either it is a plain touch or a plain flying special.

const stage = (name, maxHp, attack, speed) => ({ name, maxHp, attack, speed });

export const SPECIES = [
  {
    id: 'fernip', type: 'leaf', color: '#7ccb5a', motif: 'hedgehog with leaves for spines',
    stages: [stage('Fernip', 145, 10, 198), stage('Brackle', 218, 15, 206), stage('Thornoak', 315, 21, 212)],
    special: { name: 'Leaf Whirl', color: '#5fc243' },
  },
  {
    id: 'cindle', type: 'fire', color: '#ff8a4c', motif: 'squirrel with a glowing ember tail',
    stages: [stage('Cindle', 132, 11, 208), stage('Scorrel', 198, 16, 218), stage('Blazetail', 285, 23, 228)],
    special: { name: 'Ember Toss', color: '#ff6a2b' },
  },
  {
    id: 'puddlekin', type: 'water', color: '#58b7ee', motif: 'otter with a river-shell collar',
    stages: [stage('Puddlekin', 148, 10, 196), stage('Rivulet', 222, 15, 204), stage('Torrentusk', 320, 21, 210)],
    special: { name: 'Splash Shot', color: '#2f9be8' },
  },
  {
    id: 'fizzbug', type: 'spark', color: '#ffd94a', motif: 'round beetle with crackling antennae',
    stages: [stage('Fizzbug', 126, 11, 218), stage('Staticle', 190, 16, 230), stage('Thundermite', 274, 22, 242)],
    special: { name: 'Zap Ball', color: '#ffcf1f' },
  },
  {
    id: 'glimsy', type: 'shadow', color: '#a98be8', motif: 'moth with lantern-lit dusk wings',
    stages: [stage('Glimsy', 124, 11, 216), stage('Veilwing', 188, 17, 226), stage('Duskmantle', 270, 23, 236)],
    special: { name: 'Dusk Pulse', color: '#8a5fe0' },
  },
  {
    id: 'musowl', type: 'mind', color: '#f2a5cf', motif: 'owl with a spiral-patterned face',
    stages: [stage('Musowl', 122, 12, 206), stage('Riddlewing', 184, 17, 216), stage('Oracrest', 264, 24, 226)],
    special: { name: 'Riddle Ring', color: '#e86bb4' },
  },
  {
    id: 'scruffet', type: 'brawn', color: '#c9b8a6', motif: 'badger with big wrapped paws',
    stages: [stage('Scruffet', 150, 11, 194), stage('Grapplin', 226, 16, 202), stage('Ironbrawn', 326, 23, 206)],
    special: { name: 'Power Wave', color: '#e0704a' },
  },
  {
    id: 'cobblet', type: 'stone', color: '#a7a39a', motif: 'armadillo plated with cobblestones',
    stages: [stage('Cobblet', 160, 10, 186), stage('Cragroll', 240, 15, 192), stage('Monolodon', 345, 21, 196)],
    special: { name: 'Pebble Burst', color: '#8d7f68' },
  },
  {
    id: 'breezle', type: 'sky', color: '#7fe0d2', motif: 'seahorse drifting on ribbon fins',
    stages: [stage('Breezle', 134, 10, 212), stage('Galefin', 202, 15, 224), stage('Stormcrest', 296, 22, 236)],
    special: { name: 'Gust Spiral', color: '#3ccab8' },
  },
  {
    id: 'nippet', type: 'frost', color: '#cfeaff', motif: 'mountain goat kid with icicle horns',
    stages: [stage('Nippet', 142, 10, 202), stage('Frostuft', 214, 15, 210), stage('Glacihorn', 308, 22, 218)],
    special: { name: 'Snow Puff', color: '#8fcdf7' },
  },
  {
    id: 'scintillo', type: 'water', color: '#25bfb0', motif: 'teal ball with a gold orb on an antenna, then a white tiger, then a blue dragon',
    stages: [stage('Scintillo', 138, 11, 204), stage('Scintigre', 206, 16, 214), stage('Scintidrago', 302, 24, 222)],
    special: { name: 'Bolla gigante', color: '#37aef0', giant: true },
    attacks: [
      { quick: { name: "Onda d'acqua", color: '#9fe2ff', style: 'jet' } },
      {
        quick: { name: 'Zampate', color: '#ffc27a', style: 'claws' },
        special: { name: "Ruggito d'acqua", color: '#5cc3f5', style: 'downpour' },
      },
      {
        quick: { name: 'Roccia dal cielo', color: '#d3b48c', style: 'rocks' },
        special: { name: 'Tempesta', color: '#a9a5ee', style: 'storm' },
      },
    ],
  },
];

/** How many lines there are, as a word for use in a sentence. */
export const COUNT_WORD = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][SPECIES.length]
  ?? String(SPECIES.length);

const byId = new Map(SPECIES.map((species) => [species.id, species]));

/** The line with this id, or undefined. */
export const getSpecies = (id) => byId.get(id);

/** The name a creature goes by at its stage. Takes anything with `speciesId` and `stage`. */
export const stageName = ({ speciesId, stage: number }) => getSpecies(speciesId).stages[number - 1].name;

const PLAIN_QUICK = { name: 'Attack', color: '#ffd65c' };

/** The two attacks of a creature at its stage: { quick, special }, each { name, color, giant?, style? }. */
export function attacksOf({ speciesId, stage: number }) {
  const { special, attacks } = getSpecies(speciesId);
  return { quick: PLAIN_QUICK, special, ...attacks?.[number - 1] };
}
