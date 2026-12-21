// The six areas, in rising order of strength. Each has a boss who stands still and
// gives a badge the first time they are beaten, two treasure chests, and the weathers
// it can have ('sun', 'rain', 'snow', 'embers' or 'none'), one drawn on entering. Distances are in world units
// (one unit is one CSS pixel on screen).

const parse = (kind, r, points) => points.map(([x, y]) => ({ x, y, r, kind }));

export const AREAS = [
  {
    id: 'meadow', name: 'Meadow', strength: 1, width: 2200, height: 1500,
    camp: { x: 420, y: 760, r: 130 },
    exits: [{ x: 2125, y: 750, r: 70, to: 'forest', arriveAt: { x: 250, y: 700 } }],
    obstacles: [
      ...parse('tree', 46, [[160, 230], [760, 260], [1280, 190], [1880, 260], [980, 1260], [1620, 1290], [260, 1290]]),
      ...parse('bush', 34, [[900, 620], [1420, 560], [1180, 980], [1780, 960], [640, 1120]]),
      ...parse('rock', 38, [[1560, 820], [1060, 420]]),
    ],
    rivalStage: [1, 1],
    boss: { x: 1960, y: 1240, name: 'Rosa', speciesId: 'fernip', stage: 2, badge: 'leaf' },
    chests: [{ x: 251, y: 240 }, { x: 1371, y: 200 }],
    weather: ['sun', 'sun', 'rain'],
  },
  {
    id: 'forest', name: 'Forest', strength: 2, width: 2200, height: 1500,
    camp: { x: 1100, y: 330, r: 130 },
    exits: [
      { x: 75, y: 700, r: 70, to: 'meadow', arriveAt: { x: 1950, y: 750 } },
      { x: 2125, y: 900, r: 70, to: 'beach', arriveAt: { x: 250, y: 600 } },
    ],
    obstacles: [
      ...parse('pine', 48, [[300, 220], [620, 180], [1540, 200], [1920, 320], [240, 1100], [560, 1300], [980, 1180],
        [1400, 1320], [1820, 1260], [700, 640], [1480, 700]]),
      ...parse('mushroom', 30, [[480, 900], [1160, 820], [1740, 620], [1260, 1060]]),
      ...parse('rock', 38, [[880, 900], [1960, 600]]),
    ],
    rivalStage: [1, 2],
    boss: { x: 1680, y: 960, name: 'Bram', speciesId: 'musowl', stage: 3, badge: 'acorn' },
    chests: [{ x: 393, y: 230 }, { x: 1633, y: 210 }],
    weather: ['sun', 'rain'],
  },
  {
    id: 'beach', name: 'Beach', strength: 3, width: 2200, height: 1500,
    camp: { x: 720, y: 1000, r: 130 },
    exits: [
      { x: 75, y: 600, r: 70, to: 'forest', arriveAt: { x: 1950, y: 900 } },
      { x: 1700, y: 75, r: 70, to: 'cave', arriveAt: { x: 500, y: 1240 } },
    ],
    obstacles: [
      ...parse('palm', 38, [[320, 250], [840, 200], [1340, 260], [2020, 420], [260, 1020], [1180, 700], [1560, 900]]),
      ...parse('shell', 32, [[620, 560], [1080, 1120], [1820, 760]]),
      ...parse('rock', 44, [[1380, 1180], [1940, 1100], [960, 440]]),
    ],
    rivalStage: [2, 2],
    boss: { x: 1520, y: 560, name: 'Marisol', speciesId: 'puddlekin', stage: 3, badge: 'shell' },
    chests: [{ x: 403, y: 260 }, { x: 1157, y: 1130 }],
    weather: ['sun', 'sun', 'rain'],
  },
  {
    id: 'cave', name: 'Cave', strength: 4, width: 2200, height: 1500,
    camp: { x: 1720, y: 420, r: 130 },
    exits: [
      { x: 300, y: 1425, r: 70, to: 'beach', arriveAt: { x: 1700, y: 250 } },
      { x: 2125, y: 1040, r: 70, to: 'snow', arriveAt: { x: 250, y: 760 } },
    ],
    obstacles: [
      ...parse('stalagmite', 44, [[220, 300], [640, 240], [1180, 180], [2040, 780], [860, 1300], [1500, 1320], [2000, 1280]]),
      ...parse('crystal', 38, [[520, 700], [980, 620], [1340, 900], [1720, 1040], [760, 980]]),
      ...parse('rock', 42, [[1280, 480], [300, 860]]),
    ],
    rivalStage: [2, 3],
    boss: { x: 1200, y: 1200, name: 'Flint', speciesId: 'cobblet', stage: 4, badge: 'crystal' },
    chests: [{ x: 309, y: 310 }, { x: 1269, y: 190 }],
    weather: ['none'],
    gentleTrainers: 2, // at least this many are kept at the lowest stage
  },
  {
    id: 'snow', name: 'Snowy Hills', strength: 5, width: 2200, height: 1500,
    camp: { x: 1100, y: 1120, r: 130 },
    exits: [
      { x: 75, y: 760, r: 70, to: 'cave', arriveAt: { x: 1930, y: 1040 } },
      { x: 2125, y: 620, r: 70, to: 'embers', arriveAt: { x: 250, y: 900 } },
    ],
    obstacles: [
      ...parse('snowpine', 48, [[260, 250], [640, 200], [1040, 280], [1480, 210], [1900, 270], [420, 1290], [740, 1340], [1560, 1330], [1960, 1180]]),
      ...parse('snowman', 34, [[560, 1010], [1700, 960], [880, 560]]),
      ...parse('icepond', 72, [[500, 500], [1380, 560]]),
      ...parse('rock', 38, [[1760, 440], [1260, 860]]),
    ],
    rivalStage: [2, 4],
    boss: { x: 1680, y: 680, name: 'Yuki', speciesId: 'nippet', stage: 5, badge: 'snowflake' },
    chests: [{ x: 353, y: 260 }, { x: 1133, y: 290 }],
    weather: ['sun', 'snow', 'snow'],
    gentleTrainers: 1,
  },
  {
    id: 'embers', name: 'Ember Springs', strength: 6, width: 2200, height: 1500,
    camp: { x: 1180, y: 400, r: 130 },
    exits: [{ x: 75, y: 900, r: 70, to: 'snow', arriveAt: { x: 1930, y: 620 } }],
    obstacles: [
      ...parse('maple', 46, [[220, 280], [640, 240], [1760, 220], [2020, 520], [320, 1290], [900, 1330], [1500, 1300], [2000, 1250]]),
      ...parse('spring', 72, [[560, 600], [1580, 860], [1080, 1090]]),
      ...parse('lavastone', 42, [[1840, 780], [620, 1120], [1300, 760]]),
      ...parse('lantern', 24, [[920, 300], [1440, 300], [380, 740], [1320, 1180]]),
    ],
    rivalStage: [2, 5],
    boss: { x: 1760, y: 1120, name: 'Soleil', speciesId: 'tizzo', stage: 5, badge: 'flame' },
    chests: [{ x: 311, y: 290 }, { x: 1851, y: 230 }],
    weather: ['sun', 'embers'],
    gentleTrainers: 1,
  },
];

const byId = new Map(AREAS.map((area) => [area.id, area]));

/** The area with this id, or undefined. */
export const getArea = (id) => byId.get(id);
