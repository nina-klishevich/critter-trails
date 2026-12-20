// The creature lines, all original to this game.
// `motif` describes what the creature is, for whoever draws it; `color` is its main tint.
// Attacks: a line has one `special` for all its stages, unless `attacks` gives a stage its own
// { quick?, special? }. Read them through `attacksOf`. What an attack does and looks like:
// `giant` grows the creature and throws a big ball of water; `style` is 'jet' (a spurt of water),
// 'claws', 'rocks' (from the sky), 'downpour' (a roar, then water from above), 'storm',
// 'fireballs', 'whirl' (a flying fire tornado), 'wings' (two blades of fire), 'dive' (it flies up
// and comes down on the spot), 'embers' (from the sky) or 'sun' (a small one that shines down).
// Without either it is a plain touch or a plain flying special.

const stage = (name, maxHp, attack, speed) => ({ name, maxHp, attack, speed });

export const SPECIES = [
  {
    id: 'fernip', type: 'leaf', color: '#97c67e', motif: 'hedgehog with leaves for spines',
    stages: [stage('Fernip', 145, 10, 198), stage('Brackle', 218, 15, 206), stage('Thornoak', 315, 21, 212)],
    special: { name: 'Leaf Whirl', color: '#82bd6c' },
  },
  {
    id: 'cindle', type: 'fire', color: '#eca279', motif: 'squirrel with a glowing ember tail',
    stages: [stage('Cindle', 132, 11, 208), stage('Scorrel', 198, 16, 218), stage('Blazetail', 285, 23, 228)],
    special: { name: 'Ember Toss', color: '#e88b62' },
  },
  {
    id: 'puddlekin', type: 'water', color: '#85bddc', motif: 'otter with a river-shell collar',
    stages: [stage('Puddlekin', 148, 10, 196), stage('Rivulet', 222, 15, 204), stage('Torrentusk', 320, 21, 210)],
    special: { name: 'Splash Shot', color: '#67a7d3' },
  },
  {
    id: 'fizzbug', type: 'spark', color: '#ecd278', motif: 'round beetle with crackling antennae',
    stages: [stage('Fizzbug', 126, 11, 218), stage('Staticle', 190, 16, 230), stage('Thundermite', 274, 22, 242)],
    special: { name: 'Zap Ball', color: '#e7c759' },
  },
  {
    id: 'glimsy', type: 'shadow', color: '#bba7dd', motif: 'moth with lantern-lit dusk wings',
    stages: [stage('Glimsy', 124, 11, 216), stage('Veilwing', 188, 17, 226), stage('Duskmantle', 270, 23, 236)],
    special: { name: 'Dusk Pulse', color: '#a386d3' },
  },
  {
    id: 'musowl', type: 'mind', color: '#ecbbd2', motif: 'owl with a spiral-patterned face',
    stages: [stage('Musowl', 122, 12, 206), stage('Riddlewing', 184, 17, 216), stage('Oracrest', 264, 24, 226)],
    special: { name: 'Riddle Ring', color: '#df90ba' },
  },
  {
    id: 'scruffet', type: 'brawn', color: '#cfc2b4', motif: 'badger with big wrapped paws',
    stages: [stage('Scruffet', 150, 11, 194), stage('Grapplin', 226, 16, 202), stage('Ironbrawn', 326, 23, 206)],
    special: { name: 'Power Wave', color: '#d58f75' },
  },
  {
    id: 'cobblet', type: 'stone', color: '#b5b0a8', motif: 'armadillo plated with cobblestones',
    stages: [stage('Cobblet', 160, 10, 186), stage('Cragroll', 240, 15, 192), stage('Monolodon', 345, 21, 196)],
    special: { name: 'Pebble Burst', color: '#9e9280' },
  },
  {
    id: 'breezle', type: 'sky', color: '#a0d9cd', motif: 'seahorse drifting on ribbon fins',
    stages: [stage('Breezle', 134, 10, 212), stage('Galefin', 202, 15, 224), stage('Stormcrest', 296, 22, 236)],
    special: { name: 'Gust Spiral', color: '#6dc2b4' },
  },
  {
    id: 'nippet', type: 'frost', color: '#dcebf5', motif: 'mountain goat kid with icicle horns',
    stages: [stage('Nippet', 142, 10, 202), stage('Frostuft', 214, 15, 210), stage('Glacihorn', 308, 22, 218)],
    special: { name: 'Snow Puff', color: '#aed1e8' },
  },
  {
    id: 'scintillo', type: 'water', color: '#55beb1', motif: 'teal ball with a gold orb on an antenna, then a white tiger, then a blue dragon',
    stages: [stage('Scintillo', 138, 11, 204), stage('Scintigre', 206, 16, 214), stage('Scintidrago', 302, 24, 222)],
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
    ],
  },
  {
    id: 'tizzo', type: 'fire', color: '#f2a672', motif: 'round fire owlet with a flame tuft, then a big fire owl, then a phoenix',
    stages: [stage('Tizzo', 132, 11, 208), stage('Gufiamma', 210, 16, 218), stage('Fenifiamma', 308, 23, 228)],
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

const PLAIN_QUICK = { name: 'Attack', color: '#f6d38b' };

/** The two attacks of a creature at its stage: { quick, special }, each { name, color, giant?, style? }. */
export function attacksOf({ speciesId, stage: number }) {
  const { special, attacks } = getSpecies(speciesId);
  return { quick: PLAIN_QUICK, special, ...attacks?.[number - 1] };
}
