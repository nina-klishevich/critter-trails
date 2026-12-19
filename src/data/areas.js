// The four areas, in rising order of strength. Distances are in world units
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
  },
  {
    id: 'cave', name: 'Cave', strength: 4, width: 2200, height: 1500,
    camp: { x: 1720, y: 420, r: 130 },
    exits: [{ x: 300, y: 1425, r: 70, to: 'beach', arriveAt: { x: 1700, y: 250 } }],
    obstacles: [
      ...parse('stalagmite', 44, [[220, 300], [640, 240], [1180, 180], [2040, 780], [860, 1300], [1500, 1320], [2000, 1280]]),
      ...parse('crystal', 38, [[520, 700], [980, 620], [1340, 900], [1720, 1040], [760, 980]]),
      ...parse('rock', 42, [[1280, 480], [300, 860]]),
    ],
    rivalStage: [2, 3],
    gentleTrainers: 2, // at least this many are kept at the lowest stage
  },
];

const byId = new Map(AREAS.map((area) => [area.id, area]));

/** The area with this id, or undefined. */
export const getArea = (id) => byId.get(id);
