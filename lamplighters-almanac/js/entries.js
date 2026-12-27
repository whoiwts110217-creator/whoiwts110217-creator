// The words of the Almanac. Every place, person and joke in here is original to this book.
// pane = the colour of glass this page lights on the cover. hidden = ink that shows only with the lamp out.
export const J = { ink: '#2b1a10', night: '#0a0f4a', cobalt: '#0f45d6', sky: '#1fb4f0', teal: '#08a3a0', emerald: '#0fa353', leaf: '#5cc72f', gold: '#ffb515', amber: '#ff7f11', ruby: '#d80f2f', rose: '#ff3f86', violet: '#7b22dd', plum: '#3d0f86', cream: '#fff1c4', moss: '#4c6b2a', bark: '#5f3a1e' };

export const TITLE = {
  id: 'title', name: 'Frontispiece', world: 'compass',
  hint: 'Spin the brass compass and the book picks somewhere for you.',
  text: 'The Lamplighter’s Almanac of Elsewhere. A pocket companion for the pleasantly lost. Nineteenth printing. The first eighteen wandered off.',
  hidden: ['Put the lamp out more often.', 'Every page has a second one', 'underneath, for the patient.']
};

export const ENTRIES = [
  { id: 'tumblewick', name: 'Tumblewick', world: 'tumblewick', pane: J.cobalt, tint: ['#7fa6d8', '#c9b28a'],
    text: 'Rain in Tumblewick starts in the puddles and climbs, with great patience, into the clouds. When the weather turns heavy the houses put up their umbrellas, let go of the ground and drift about until it clears. This is how a town of nine houses has come to have eleven High Streets, none of them for long.',
    facts: [['Getting there', 'Stand in any puddle and look disappointed.'], ['Pack', 'Dry hems. Your hat will be fine.'], ['Avoid', 'Giving anybody directions.']],
    hand: ['My aunt’s house came down', 'in somebody’s orchard.', 'She has kept the orchard.'],
    hint: 'Tap the cloud and let it pour.', done: 'The town goes visiting.',
    hidden: ['The cloud is ticklish', 'on its left side.'] },
  { id: 'reef', name: 'The Paper Reef', world: 'reef', pane: J.teal, tint: ['#58b9b0', '#d9b36a'],
    text: 'Nobody knows who left the first book in the shallows off Merrow Deep, only that it did well there. The shelves have been growing ever since. The fish are folded from loose pages and they school by subject: verse swims in lines, sums swim in squares, and gossip goes everywhere at once.',
    facts: [['Getting there', 'Read until the room goes quiet, then further.'], ['Pack', 'One long breath, a pencil.'], ['Avoid', 'Folding the corners. They bite.']],
    hand: ['Returned a book here', 'forty years late. It had', 'grown a balcony.'],
    hint: 'Drag through the water and the shoal follows. Tap for a new subject.', done: 'The shoal knows you now.',
    hidden: ['Third shelf down is', 'a chapter about you.'] },
  { id: 'express', name: 'The Eventual Express', world: 'express', pane: J.leaf, tint: ['#8fb565', '#c79a5b'],
    text: 'The Express left Little Harrow three hundred years ago and is expected shortly. It is a snail of enormous dignity, with a dining car, eleven sleeping berths and a stationmaster who has stopped looking at the clock. Passengers board as strangers and get off as grandparents. The scenery is excellent. You will have time to learn its name.',
    facts: [['Getting there', 'Slowly.'], ['Pack', 'A trade you have always meant to learn.'], ['Avoid', 'Saying “are we nearly”.']],
    hand: ['Met your mother in the', 'dining car. Soup had only', 'just been served.'],
    hint: 'Ring the station bell, then wave the snail along.', done: 'A record: four minutes early.',
    hidden: ['The snail can hear you.', 'The snail is pleased.'] },
  { id: 'choir', name: 'The Choir of Small Moons', world: 'choir', pane: J.violet, tint: ['#8f86c9', '#d8c9a0'],
    text: 'These nine moons were too small for tides, so they took up singing. Each knows one note and has spent four billion years getting it right. They are shy about starting. Touch one and it will go first. Touch several and, whether you meant to or not, you are conducting.',
    facts: [['Getting there', 'Follow the humming upward.'], ['Pack', 'A handkerchief. The low ones do something to people.'], ['Avoid', 'Clapping between movements.']],
    hand: ['The littlest one is flat.', 'Nobody has told it.', 'Nobody will.'],
    hint: 'Touch the moons to play them. Hold one and they all join in.', done: 'You have been asked back.',
    hidden: ['They practise when', 'the book is shut.'] },
  { id: 'aubrey', name: 'Mount Aubrey', world: 'aubrey', pane: J.amber, tint: ['#d98a4e', '#8fa35a'],
    text: 'Mount Aubrey has not erupted in anger since it learned there was any other way. Say something kind and it goes pink about the summit. Say three kind things and it loses its composure entirely, in flowers. The valley below is the best gardened for nine systems around, and everyone who lives there has beautiful manners.',
    facts: [['Getting there', 'Take the polite path. The rude one is longer.'], ['Pack', 'Sincere remarks, at least three.'], ['Avoid', 'The word “hill”.']],
    hand: ['Told it about my day.', 'It rumbled for an hour.', 'Slept like a stone.'],
    hint: 'Tap the mountain to pay it a compliment.', done: 'Aubrey is quite overcome.',
    hidden: ['It keeps every kind', 'thing ever said to it,', 'in a cave.'] },
  { id: 'fleet', name: 'The Dandelion Fleet', world: 'fleet', pane: J.gold, tint: ['#c9c06a', '#7fa35a'],
    text: 'The slowest navy anywhere has never lost a battle, having not yet arrived at one. Every ship is a single seed with one captain, one kettle and no particular plan. The fleet puts out whenever somebody, somewhere, makes a wish and breathes out. So be a little careful what you sigh at.',
    facts: [['Getting there', 'You won’t. It comes to you.'], ['Pack', 'A wish with some give in it.'], ['Avoid', 'Sneezing near the harbour.']],
    hand: ['Captain Odd lodged in my', 'sleeve all winter. Paid', 'his rent in weather.'],
    hint: 'Sweep across the clocks to blow the fleet out to sea.', done: 'Fair wind, and a kettle on.',
    hidden: ['The wish you kept', 'left on the first boat.'] },
  { id: 'door', name: 'The Door to Last Tuesday', world: 'door', pane: J.rose, tint: ['#a886b8', '#c9a27a'],
    text: 'A perfectly ordinary door, and it opens on last Tuesday. You may look, you may wave, and you may shout advice, though you will remember not having listened. Things do come through now and then: a warm breeze, an odd glove, the end of a sentence. Please close it after you. Wednesday gets in.',
    facts: [['Getting there', 'You were there. Think back.'], ['Pack', 'Nothing you mind having lost already.'], ['Avoid', 'Leaning on the frame.']],
    hand: ['Waved at myself.', 'Did not wave back.', 'Typical.'],
    hint: 'Knock. Then drag around the frame to look through it.', done: 'It was a lovely Tuesday, actually.',
    hidden: ['There is a Thursday too.', 'It is not for sale.'] },
  { id: 'lighthouse', name: 'The Last Lighthouse', world: 'lighthouse', pane: J.ruby, tint: ['#5d86b5', '#cdbb92'],
    text: 'Past this page the mapmakers ran out of ink and, shortly afterwards, of nerve. The light is kept by the woman who draws the next bit. Each night she turns the lamp outward, and whatever it touches decides to be there by morning: a reef, a star, a small town with opinions. Point it somewhere. We are always short of somewhere.',
    facts: [['Getting there', 'Go to the end. Go on a little.'], ['Pack', 'A name for something.'], ['Avoid', 'Straight lines. They upset the sea.']],
    hand: ['She let me hold the pen.', 'If you find a crooked', 'island, that one is mine.'],
    hint: 'Drag to swing the beam and wake the sleeping stars.', done: 'There is a bit more world now.',
    hidden: ['Beyond the edge', 'it says: your turn.'] }
];

export const BLANK = {
  id: 'blank', name: 'The Unwritten Pages', world: 'blank',
  hint: 'Tap Ask, name anywhere at all, and the quill will write it in.',
  text: 'These pages are blank because nobody has asked yet.',
  hidden: ['Go on, then.']
};

export const KIND_WORDS = ['“What a distinguished slope.”', '“You make the whole valley look taller.”', '“I came for the view and stayed for the company.”', '“That is a very good colour on you.”', '“They don’t make summits like that now.”', '“You hold up the sky beautifully.”'];

/* ---------- worlds the book makes up by itself when Claude cannot be reached ---------- */
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); return h >>> 0; };
export function rng(seed) { let s = seed >>> 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const GROWS = ['trees', 'crystals', 'mushrooms', 'towers', 'books', 'lanterns', 'flowers'];
export const SKIES = ['rain', 'snow', 'petals', 'sparks', 'none'];
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

export function inventWorld(asked) {
  const q = asked.trim().replace(/\s+/g, ' ').slice(0, 60) || 'nowhere much', r = rng(hash(q.toLowerCase())), pick = a => a[Math.floor(r() * a.length)];
  const it = q.replace(/^(a|an|the|my|some)\s+/i, ''), hue = r() * 360, c = (h, s, l) => hslHex((h + 720) % 360, s, l);
  const grows = pick(GROWS);
  const big = it.replace(/(^|\s)(\p{L})(?=\p{L}*)/gu, (m, a, b, i, all) => /^(of|for|the|a|an|and|by|to|in|on|with|that|who|where)\b/i.test(all.slice(i + a.length)) && i ? m : a + b.toUpperCase()), clause = /^(where|when|how|what|why|who)\b/i.test(it), name = clause ? pick([big, `${big}, Mostly`]) : /\b(moon|planet|world|city|town|island|land|sea|house|inside|garden|forest|star|kingdom|library|village|place)\b/i.test(it) ? pick([`The ${big}`, `The Other ${big}`]) : pick([`The Commonwealth of ${big}`, `${big}, Lower and Upper`, `The Moon of ${big}`, `Greater ${big}`, `${big}-under-Lyra`]);
  const th = clause ? 'the place ' + it : q.replace(/^(a|an|the|my|some)\b/i, m => m.toLowerCase());
  const text = pick([
    `Astronomers logged ${th} as a smudge on the glass until it waved. It is a small world, about an afternoon around, and it is entirely devoted to the subject. The ${grows} came up by themselves. Visitors are met at the landing stage by someone who has been waiting to talk about it for years.`,
    `Somebody once wished for ${th} and was not specific about the size. The result has weather, a harbour and a brass band. The ${grows} are harvested by moonlight, of which there is plenty, and every road leads politely back to where you began.`,
    `There is a world for everything, and this one was made for ${th}. It turns the wrong way on purpose. Its people measure time in ${grows} and distance in good conversations, and the capital is wherever the kettle is.`]);
  return { name, text, asked: q,
    facts: [['Getting there', pick(['Second star along, then ask.', 'Fall asleep facing east.', 'Follow the smell of toast.'])], ['Pack', pick(['A coat with too many pockets.', 'Something to trade for a story.', 'Your second-best shoes.'])], ['Avoid', pick(['Hurrying.', 'The gift shop on Sundays.', 'Winning at cards.'])]],
    hidden: pick(['It was here before you asked.', 'Come back when it is older.', 'It has written a page about you, too.']),
    planet: { land: c(hue, 45, 42), sea: c(hue + 150 + r() * 60, 60, 34), accent: c(hue + 40 + r() * 80, 85, 58), grows, sky: pick(SKIES), rings: r() > .45, moons: Math.floor(r() * 4), rough: .3 + r() * .6 } };
}
function hslHex(h, s, l) { s /= 100; l /= 100; const f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); }

export const askPrompt = asked => `You are the quill of "The Lamplighter's Almanac of Elsewhere", an old, warm, dryly funny guidebook to imaginary places. A reader asked for a page about: ${JSON.stringify(asked.slice(0, 200))}

Invent one small world that answers it. Everything must be original: do not use or imitate characters, places, names, catchphrases or passages from existing books, films, shows or games, even if the reader names one; make something new in the spirit of what they asked for. Keep it kind and suitable for all ages. Plain, confident sentences, gentle jokes, concrete odd details. No puns in the name.

Reply with JSON only:
{"name": "2 to 5 words, under 30 characters",
 "text": "50 to 65 words describing the place",
 "facts": [["Getting there","under 9 words"],["Pack","under 9 words"],["Avoid","under 9 words"]],
 "hidden": "a secret under 9 words, written in invisible ink",
 "planet": {"land":"#rrggbb","sea":"#rrggbb","accent":"#rrggbb","grows":one of ${JSON.stringify(GROWS)},"sky":one of ${JSON.stringify(SKIES)},"rings":true or false,"moons":0 to 4,"rough":0.2 to 1}}`;

// Whatever comes back, only plain, checked values reach the page.
export function tidyWorld(v, asked) {
  const base = inventWorld(asked), s = (x, n, d) => typeof x === 'string' && x.trim() ? x.trim().replace(/\s+/g, ' ').slice(0, n) : d, p = v && v.planet || {}, hex = (x, d) => /^#[0-9a-f]{6}$/i.test(x) ? x : d;
  return { name: s(v && v.name, 40, base.name), text: s(v && v.text, 520, base.text), asked: base.asked, hidden: s(v && v.hidden, 70, base.hidden),
    facts: ['Getting there', 'Pack', 'Avoid'].map((k, i) => [k, s(v && v.facts && v.facts[i] && v.facts[i][1], 80, base.facts[i][1])]),
    planet: { land: hex(p.land, base.planet.land), sea: hex(p.sea, base.planet.sea), accent: hex(p.accent, base.planet.accent), grows: GROWS.includes(p.grows) ? p.grows : base.planet.grows, sky: SKIES.includes(p.sky) ? p.sky : base.planet.sky, rings: !!p.rings, moons: Math.max(0, Math.min(4, p.moons | 0)), rough: Math.max(.2, Math.min(1, +p.rough || .5)) } };
}
