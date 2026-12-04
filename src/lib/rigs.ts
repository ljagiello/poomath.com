// Per-rig numbers for the /rv pages, the rig tables and the tank-sizes guide.
// Every figure is a simulate() run with the planner's default settings for
// event week, so a page says what the planner shows for that rig and crew.
import {
	simulate,
	DEFAULT_USE,
	DEFAULT_GATES_ISO,
	DEFAULT_CLOSE_ISO,
	parseD,
	fmt,
	plural,
	type Person,
	type RigKind
} from '#lib/model.js';
import { RV_PAGES, UPDATED_LABEL, type RvPage } from '#lib/seo.js';

export const KIND_LABEL: Record<RigKind, string> = {
	'class-c': 'Class C motorhomes',
	trailer: 'Travel trailers',
	'fifth-wheel': 'Fifth wheels and toy haulers',
	'class-a': 'Class A motorhomes',
	van: 'Campervans and truck campers'
};
const KIND_ORDER: RigKind[] = ['class-c', 'trailer', 'fifth-wheel', 'class-a', 'van'];

export const CREW_SIZES = [1, 2, 3, 4, 5, 6];

/** Event week as the planner models it by default, e.g. "Aug 29 – Sep 6, 2027". */
export const WEEK_LABEL = `${fmt(parseD(DEFAULT_GATES_ISO))} – ${fmt(parseD(DEFAULT_CLOSE_ISO))}, ${DEFAULT_CLOSE_ISO.slice(0, 4)}`;

export interface RigStats {
	crew: number;
	nights: number;
	grayDays: number; // days until gray reaches the pump-out line
	blackDays: number | null; // the same for black; null when the rig has none
	freshDays: number; // days a full fresh tank lasts
	pumpOuts: number; // includes the pre-departure pump-out, as in the planner
	refills: number;
	refillFloor: boolean; // the fresh tank empties in under a day, so refills is a minimum
	fillsFirst: 'gray' | 'black';
}

export interface RigRow {
	r: RvPage;
	s: RigStats;
}

// The planner's default crew is one woman and one man; bigger crews keep alternating.
const crewOf = (n: number): Person[] =>
	Array.from(
		{ length: n },
		(_, i): Person => ({
			id: `person-${i + 1}`,
			name: `Person ${i + 1}`,
			gender: i % 2 === 0 ? 'W' : 'M',
			arr: DEFAULT_GATES_ISO,
			dep: DEFAULT_CLOSE_ISO,
			use: 1
		})
	);

export function rigStats(r: RvPage, crew: number): RigStats {
	const sim = simulate({
		...DEFAULT_USE,
		freshCap: r.fresh,
		grayCap: r.gray,
		blackCap: r.black,
		gatesISO: DEFAULT_GATES_ISO,
		closeISO: DEFAULT_CLOSE_ISO,
		includeBuild: false,
		includeStrike: false,
		people: crewOf(crew),
		events: []
	});
	if (!sim) throw new Error(`simulate() returned nothing for ${r.slug}`);
	const perDay = (k: 'grayPD' | 'blackPD' | 'freshPD') => sim.ppl.reduce((a, p) => a + p[k], 0);
	const grayDays = sim.grayTrig / perDay('grayPD');
	const blackDays = r.black > 0 ? sim.blackTrig / perDay('blackPD') : null;
	const freshDays = r.fresh / perDay('freshPD');
	return {
		crew,
		nights: sim.nights,
		grayDays,
		blackDays,
		freshDays,
		pumpOuts: sim.pumpN,
		refills: sim.refillN,
		// simulate() refills at most once a day.
		refillFloor: freshDays < 1,
		fillsFirst: blackDays != null && blackDays < grayDays ? 'black' : 'gray'
	};
}

const capacity = (r: RvPage) => r.fresh + r.gray + r.black;

/** The `n` rigs closest in total capacity, same kind first. */
export function similarRigs(r: RvPage, n = 4): RvPage[] {
	const byDistance = (a: RvPage, b: RvPage) =>
		Math.abs(capacity(a) - capacity(r)) - Math.abs(capacity(b) - capacity(r));
	const others = RV_PAGES.filter((o) => o.slug !== r.slug);
	const same = others.filter((o) => o.kind === r.kind).sort(byDistance);
	const rest = others.filter((o) => o.kind !== r.kind).sort(byDistance);
	return [...same, ...rest].slice(0, n);
}

/** Every rig with its two-person numbers, grouped by kind. */
export function rigGroups(): { kind: RigKind; label: string; rows: RigRow[] }[] {
	return KIND_ORDER.map((kind) => ({
		kind,
		label: KIND_LABEL[kind],
		rows: RV_PAGES.filter((r) => r.kind === kind).map((r) => ({ r, s: rigStats(r, 2) }))
	}));
}

/** "2.8 days" for tables. */
export function daysShort(d: number | null, nights: number): string {
	if (d == null) return '—';
	if (d >= nights) return `${nights}+ days`;
	if (d < 1) return 'under a day';
	return `${d.toFixed(1)} days`;
}

/** "about 2.5 days" for prose: tenths under three days, half days above. */
function daysLong(d: number, nights: number): string {
	if (d >= nights) return 'the whole week';
	if (d < 1) return 'less than a day';
	const v = d < 3 ? Math.round(d * 10) / 10 : Math.round(d * 2) / 2;
	return `about ${v} ${v === 1 ? 'day' : 'days'}`;
}

const count = (n: number, floor: boolean, word: string) => `${floor ? 'at least ' : ''}${plural(n, word)}`;

export function rigDescription(r: RvPage, two: RigStats): string {
	const tanks =
		r.black > 0
			? `${r.fresh} gal fresh, ${r.gray} gal gray and ${r.black} gal black`
			: `${r.fresh} gal fresh and ${r.gray} gal gray, with no black tank`;
	return `The ${r.name} holds ${tanks}. For two people at ${UPDATED_LABEL} that’s ${plural(two.pumpOuts, 'pump-out')} and ${count(two.refills, two.refillFloor, 'water refill')}, with numbers for crews of one to six.`;
}

/** The page's opening paragraphs, written from the two- and four-person runs. */
export function rigSummary(r: RvPage, two: RigStats, four: RigStats): string[] {
	const n = two.nights;
	const opening = `For two people on playa for event week (${WEEK_LABEL}, ${n} nights)`;
	const pumps = plural(two.pumpOuts, 'pump-out');
	let tanks: string;
	if (two.blackDays == null) {
		tanks = `${opening}, the ${r.gray}-gallon gray tank in the ${r.name} needs pumping after ${daysLong(two.grayDays, n)}. With no black tank, every toilet trip goes to the porta-potties, so gray is the only tank to empty: plan on ${pumps} for the week.`;
	} else if (two.fillsFirst === 'black') {
		tanks = `${opening}, the ${r.black}-gallon black tank in the ${r.name} fills first, after ${daysLong(two.blackDays, n)}, while the ${r.gray}-gallon gray tank would take ${daysLong(two.grayDays, n)}. On most rigs gray fills first; here the small black tank sets the schedule, at ${pumps} for the week.`;
	} else {
		const black =
			two.blackDays >= n ? 'would last the whole week' : `would take ${daysLong(two.blackDays, n)}`;
		tanks = `${opening}, the ${r.gray}-gallon gray tank in the ${r.name} reaches the pump-out line after ${daysLong(two.grayDays, n)}, and the ${r.black}-gallon black tank ${black}. Gray sets the schedule: plan on ${pumps} for the week.`;
	}
	if (r.grayTanks > 1) {
		tanks += ` The gray capacity is split across ${r.grayTanks} tanks, so each pump-out drains ${r.grayTanks + r.blackTanks} valves.`;
	}

	// simulate() tops the tank up whenever the next day would leave it under
	// refillLow gallons, so say that rule rather than imply refills follow
	// from the tank size alone.
	let fresh = `A full ${r.fresh}-gallon fresh tank lasts two people ${daysLong(two.freshDays, n)}.`;
	fresh +=
		two.refills === 0
			? ' That covers the week without a water refill.'
			: ` Topping it up whenever the next day would leave less than ${DEFAULT_USE.refillLow} gallons takes ${count(two.refills, two.refillFloor, 'water refill')} over the week.`;
	if (two.freshDays < Math.min(two.grayDays, two.blackDays ?? Infinity)) {
		fresh += ' Water runs low before any holding tank fills, so on this rig you’ll call for water before you call for a pump-out.';
	}

	const scale = `With four people it’s ${plural(four.pumpOuts, 'pump-out')} and ${count(four.refills, four.refillFloor, 'refill')}. The table below runs crews of one to six.`;
	return [tanks, fresh, scale];
}
