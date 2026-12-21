// Day and night follow the iPad's own clock; weather is drawn when an area is entered.
// Both give some types of creature a small lift, and the night brings rare colours more often.

/** 'day' 6:00–17:00, 'evening' 17:00–19:00, 'night' the rest. */
export function phaseOf(date) {
  const hour = date.getHours();
  if (hour >= 6 && hour < 17) return 'day';
  return hour >= 17 && hour < 19 ? 'evening' : 'night';
}

const pick = (list, rng) => list[Math.min(list.length - 1, Math.floor(rng() * list.length))];

/** One of the area's weathers. */
export const pickWeather = (area, rng) => pick(area.weather ?? ['none'], rng);

const LIFT = 1.1;
/** What lifts which types: `attack` or `speed`. */
export const LIFTS = {
  night: { types: ['shadow', 'mind'], what: 'attack' },
  rain: { types: ['water', 'sky'], what: 'speed' },
  snow: { types: ['frost'], what: 'speed' },
  embers: { types: ['fire'], what: 'attack' },
};

/** Multipliers for a creature of `type`: { attack, speed }, 1 when nothing applies. */
export function liftOf(type, phase, weather) {
  const lift = { attack: 1, speed: 1 };
  for (const key of [phase, weather]) {
    const rule = LIFTS[key];
    if (rule?.types.includes(type)) lift[rule.what] = LIFT;
  }
  return lift;
}

const RARE_BY_DAY = 1 / 40;
const RARE_AT_NIGHT = 1 / 25;
const CHARM = 5;
/** The chance that a new trainer's creature has its rare colour. `charmed` while a chest's charm lasts. */
export const rareChance = (phase, charmed) => Math.min(1, (phase === 'night' ? RARE_AT_NIGHT : RARE_BY_DAY) * (charmed ? CHARM : 1));
