<script lang="ts">
	import { SITE_URL, SITE_NAME, OG_IMAGE, ldScript, RV_PAGES } from '#lib/seo.js';
	import { DEFAULT_USE } from '#lib/model.js';
	import { WEEK_LABEL, rigGroups } from '#lib/rigs.js';
	import RigTable from '#lib/components/RigTable.svelte';

	const groups = rigGroups();

	const url = `${SITE_URL}/rv`;
	const title = 'RV water & holding-tank capacities for Burning Man';
	const desc =
		'Fresh, gray, and black tank capacities for common RVs and trailers — Cruise America, El Monte, Airstream, fifth wheels and more — with pump-out and water planning for Burning Man.';
	const ld = ldScript({
		'@context': 'https://schema.org',
		'@type': 'ItemList',
		name: title,
		itemListElement: RV_PAGES.map((r, i) => ({
			'@type': 'ListItem',
			position: i + 1,
			name: r.name,
			url: `${SITE_URL}/rv/${r.slug}`
		}))
	});
</script>

<svelte:head>
	<title>{title} | {SITE_NAME}</title>
	<meta name="description" content={desc} />
	<link rel="canonical" href={url} />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:url" content={url} />
	<meta property="og:title" content={`${title} | ${SITE_NAME}`} />
	<meta property="og:description" content={desc} />
	<meta property="og:image" content={OG_IMAGE} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:image" content={OG_IMAGE} />
	{@html ld}
</svelte:head>

<article class="seo-page">
	<p class="crumbs"><a href="/">Poo Math</a> › RV water specs</p>
	<h1>RV water &amp; holding-tank capacities for Burning Man</h1>
	<p>
		Fresh, gray, and black tank sizes for common rental and tow rigs, with the pump-outs and water
		refills each needs for two people over event week ({WEEK_LABEL}). Pick yours for crews of one
		to six, then open the planner prefilled for that rig.
	</p>
	{#each groups as g (g.kind)}
		<h2>{g.label}</h2>
		<RigTable rows={g.rows} />
	{/each}
	<p class="seo-foot">All capacities in US gallons. <a href="/">Open the planner →</a></p>

	<h2 id="how">How the numbers are worked out</h2>
	<p>
		Every number on these pages comes from the planner itself, run with its default settings for
		event week only ({WEEK_LABEL}). Crews alternate women and men, so two people means one of each.
		Showers run {DEFAULT_USE.flow} gallons a minute for {DEFAULT_USE.showW} minutes a day (women) or
		{DEFAULT_USE.showM} (men), plus {DEFAULT_USE.hand} gallons of hand-washing and {DEFAULT_USE.dish}
		of dishes per person. Toilets use {DEFAULT_USE.n1} gallons per #1 and {DEFAULT_USE.n2} per #2; on
		a rig with no black tank, every toilet trip goes to the porta-potties instead.
	</p>
	<p>
		Both holding tanks are pumped the moment either one reaches {DEFAULT_USE.pumpPct}% full, which on
		a small tank with a big crew can mean more than one pump-out a day. The count includes one
		pump-out before you leave if the tanks are more than 15% full. Fresh water is topped up, up to
		{DEFAULT_USE.voucher} gallons at a time, whenever the next day would leave less than
		{DEFAULT_USE.refillLow} gallons. The planner books at most one refill a day, so where the fresh
		tank empties faster than that, the refill count is marked “+” as a minimum. Change any of these in
		the planner to match your crew.
	</p>
</article>
