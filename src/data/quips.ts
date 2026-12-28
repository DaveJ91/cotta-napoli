export const FAST_SWIPE_QUIPS = [
  "Under a second. You did not read the bio. The bio noticed.",
  "That swipe had the confidence of someone who already ordered.",
  "Blink and you matched. Or rejected. Hard to say, you were a blur.",
  "Under a second. It finished in 60 seconds, so honestly you two are a match.",
  "Instant yes. It gets dangerously hot in under a minute, and so did you.",
];

export const LEFT_STREAK_QUIPS = [
  "Three cold slices in a row. The deck is starting to take it personally.",
  "Picky. Respect. Also, it is pizza. Lower the bar one centimetre.",
  "Another left. At this rate you will date a salad.",
  "Passing again. Maybe you just fear commitment to 75% hydration.",
];

export const RIGHT_STREAK_QUIPS = [
  "Three yeses in a row. Carb optimism is a beautiful condition.",
  "You would fold a parking ticket if it came out of a wood oven.",
  "Desperate? No. Thorough. Very thorough. About every Margherita.",
  "Yes streak. Careful, some of these finish in 60 seconds. Don't act surprised.",
];

export const SUPER_QUIPS = [
  "Super Like deployed. Somewhere a cornicione just stood up straighter.",
  "485°C. Subtle as a scooter in a vicolo.",
  "Must Eat. The tribunal of your stomach has ruled.",
  "485°C and already blushing. Must Eat, obviously.",
  "Super Like. 75% hydration, emotionally and physically.",
];

export const BLIND_ON_QUIPS = [
  "Blind Mode on. Names hidden. Bias politely asked to wait outside.",
  "Mystery Margherita. No pizzeria, no prejudice, no excuses.",
];

export const BLIND_OFF_QUIPS = [
  "Blind Mode off. The names are back, and so are your opinions.",
  "Reveal complete. Try not to swipe based on the queue reputation.",
];

export const LOOP_QUIPS = [
  "Deck looped. They are back, slightly warmer, still not texting first.",
  "Round two. Same pizzas, new excuses.",
  "You finished the deck. The deck did not finish you. Swipe again.",
];

export const HESITATION_QUIPS = [
  "Eight seconds. This is not a museum. It is a Margherita.",
  "Still staring. The pizza has started a situationship with the timer.",
  "Take your time. The cheese already did.",
  "Eight seconds of staring. It was baked in 60 to 90 seconds max. Peak Neapolitan stamina.",
  "Still deciding? High moisture fior di latte, bring napkins.",
  "At this pace the queue at Via dei Tribunali moved faster than your thumb.",
  "You have stared at this crust longer than most Naples waiters stare at a menu.",
];

export const REPORT_REASONS = [
  "Catfishing: actually a Roman pinsa",
  "Photo is clearly from 2019",
  "Too much basil",
  "Tried to charge me €4 coperto",
  "Said no drama, then brought a 90-minute queue",
  "Cornicione shorter than advertised",
  "Suspected pineapple sympathizer",
  "Cash-only energy, no ATM nearby",
];

export const REPORT_DONE = "Thank you. The AVPN Tribunal has been notified.";

export const GOLD_COPY =
  "Upgrade to Cotta Gold: see which Margheritas are staring at your crust, unlimited Super Likes, priority oven queue. €0.00/mo. Just kidding, keep swiping.";

export const CHAT_PREVIEWS = [
  "Seen 14m ago",
  "Typing...",
  "Sorry I was in a 485°C oven",
  "Hey stranger, still thinking about my crust?",
  "Read 2h ago. Probably folding.",
  "Online, but emotionally in the queue",
  "Left you on read, not on the plate",
  "Typing... then closed on Monday",
  "Bring cash, card machine is 'broken'",
  "Active near a Vespa horn",
];

export const UNMATCH_LINES = [
  "Fine. I was too hydrated for you anyway.",
  "Enjoy your frozen supermarket pizza.",
  "My nonna said you weren't ready for bufala.",
  "Unmatched. The basil leaf stays with me.",
  "Cool. I will be in the oven if you change your mind.",
  "Removed. Please return the imaginary napkin.",
  "Ghosting a wood-fired Margherita? Brave.",
  "Blocked. Enjoy your €4 airport slice.",
];

const COMPAT_TAILS = [
  "both of you peak at 11 PM and get defensive about crust",
  "shared belief that the cornicione is not optional",
  "neither of you has ever ordered ranch, and it shows",
  "you both hesitate, then commit like a wood oven",
  "compatible schedules: hungry now, reflective later",
  "you agree the last slice is a personality test",
  "both suspicious of anyone who photographs the bill",
  "aligned on basil placement and emotional availability",
  "you both say no drama and then queue anyway",
  "mutual respect for a centre that yields",
  "you would both rather fold than explain yourselves",
  "same stance on coperto, opposite stance on sharing",
];

export function compatFor(id: string, name = "this Margherita"): { pct: number; line: string } {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  const pct = 71 + (h % 28);
  const tail = COMPAT_TAILS[h % COMPAT_TAILS.length];
  return { pct, line: tail + ", according to " + name + "." };
}

export function chatFor(id: string): string {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 17 + id.charCodeAt(i)) >>> 0;
  return CHAT_PREVIEWS[h % CHAT_PREVIEWS.length];
}

export const OVEN_QUIPS = [
  "Finished in 60 seconds, don't act surprised.",
  "60 to 90 seconds max, peak Neapolitan stamina.",
  "Gets dangerously hot in under a minute.",
  "High moisture fior di latte, bring napkins.",
  "75% hydration, emotionally and physically.",
  "Blushing at 485°C. It says it is just the oven.",
  "It warned you: quick in the oven, quicker on the plate.",
  "Moisture levels: concerning. Napkins: mandatory.",
  "Well hydrated and not afraid to show it.",
  "Hot, fast, and gone before the bill arrives.",
];

export const OPENING_LINES = [
  "Hey, are you cash only?",
  "How do you feel about being folded in half in a crowded alley?",
  "Do you come here often, or only for 90 seconds at 485°C?",
  "I noticed you from across the queue. You were the one with basil.",
  "Is that a cornicione in your pocket, or are you just happy to see me?",
];

export const REVEAL_LEFT_LINES = [
  "Cold slice. It will be fine. It has other plans.",
  "Rejected in under a minute. Very efficient.",
  "It worked a full 90 seconds for this?",
];

export const REVEAL_RIGHT_LINES = [
  "Would fold. It would also fold for you.",
  "A yes. Somewhere a cornicione feels seen.",
  "Noted. It is already telling the marinara.",
];

export const REVEAL_UP_LINES = [
  "485°C. That is not a crush, that is a commitment.",
  "Must Eat. Clear your evening and your conscience.",
  "Straight to the top of the list. No notes.",
];

export const OUT_OF_SUPERS = "Out of 485°C Super Likes. Settle down, you only have one stomach.";

export interface QuipBank {
  fastSwipe: string[];
  leftStreak: string[];
  rightStreak: string[];
  superLike: string[];
  blindOn: string[];
  blindOff: string[];
  loop: string[];
  hesitation: string[];
  oven: string[];
  reportReasons: string[];
  chatPreviews: string[];
  unmatch: string[];
  compatTails: string[];
  openingLines: string[];
  revealLeft: string[];
  revealRight: string[];
  revealUp: string[];
  goldCopy: string;
  reportDone: string;
  outOfSupers: string;
}

export const DEFAULT_QUIPS: QuipBank = {
  fastSwipe: FAST_SWIPE_QUIPS,
  leftStreak: LEFT_STREAK_QUIPS,
  rightStreak: RIGHT_STREAK_QUIPS,
  superLike: SUPER_QUIPS,
  blindOn: BLIND_ON_QUIPS,
  blindOff: BLIND_OFF_QUIPS,
  loop: LOOP_QUIPS,
  hesitation: HESITATION_QUIPS,
  oven: OVEN_QUIPS,
  reportReasons: REPORT_REASONS,
  chatPreviews: CHAT_PREVIEWS,
  unmatch: UNMATCH_LINES,
  compatTails: COMPAT_TAILS,
  openingLines: OPENING_LINES,
  revealLeft: REVEAL_LEFT_LINES,
  revealRight: REVEAL_RIGHT_LINES,
  revealUp: REVEAL_UP_LINES,
  goldCopy: GOLD_COPY,
  reportDone: REPORT_DONE,
  outOfSupers: OUT_OF_SUPERS,
};

export function compatForWith(id: string, name = "this Margherita", tails: string[] = COMPAT_TAILS): { pct: number; line: string } {
  const pool = tails.length ? tails : COMPAT_TAILS;
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  const pct = 71 + (h % 28);
  const tail = pool[h % pool.length];
  return { pct, line: tail + ", according to " + name + "." };
}

export function chatForWith(id: string, previews: string[] = CHAT_PREVIEWS): string {
  const pool = previews.length ? previews : CHAT_PREVIEWS;
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 17 + id.charCodeAt(i)) >>> 0;
  return pool[h % pool.length];
}
