<script lang="ts">
	import { SITE_URL, SITE_NAME, OG_IMAGE, ldScript, RV_PAGES } from '#lib/seo.js';
	import { KIND_LABEL, WEEK_LABEL, daysShort, rigDescription, rigSummary } from '#lib/rigs.js';
	import RigTable from '#lib/components/RigTable.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	const p = $derived(data.page);
	const two = $derived(data.crew[1]);

	const url = $derived(`${SITE_URL}/rv/${p.slug}`);
	const title = $derived(`${p.name} — RV water & tank capacity for Burning Man`);
	const desc = $derived(rigDescription(p, two));
	const summary = $derived(rigSummary(p, two, data.crew[3]));
	const anyFloor = $derived(data.crew.some((s) => s.refillFloor));
	const ld = $derived(
		ldScript({
			'@context': 'https://schema.org',
			'@type': 'BreadcrumbList',
			itemListElement: [
				{ '@type': 'ListItem', position: 1, name: 'Poo Math', item: `${SITE_URL}/` },
				{ '@type': 'ListItem', position: 2, name: 'RV water specs', item: `${SITE_URL}/rv` },
				{ '@type': 'ListItem', position: 3, name: p.name, item: url }
			]
		})
	);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={desc} />
	<link rel="canonical" href={url} />
	<meta property="og:type" content="article" />
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:url" content={url} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={desc} />
	<meta property="og:image" content={OG_IMAGE} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={desc} />
	<meta name="twitter:image" content={OG_IMAGE} />
	{@html ld}
</svelte:head>

<article class="seo-page">
	<p class="crumbs"><a href="/">Poo Math</a> › <a href="/rv">RV water specs</a> › {p.name}</p>
	<h1>{p.name}: water &amp; holding-tank capacity for Burning Man</h1>

	<table class="specs">
		<tbody>
			<tr><th scope="row">Type</th><td>{KIND_LABEL[p.kind]}</td></tr>
			<tr><th scope="row">Fresh water</th><td>{p.fresh} gal</td></tr>
			<tr
				><th scope="row">Gray tank</th><td
					>{p.gray} gal{p.grayTanks > 1 ? ` (${p.grayTanks} tanks)` : ''}</td
				></tr
			>
			<tr><th scope="row">Black tank</th><td>{p.black > 0 ? `${p.black} gal` : 'none'}</td></tr>
			<tr><th scope="row">Shore power</th><td>{p.amp} amp</td></tr>
		</tbody>
	</table>

	{#each summary as para, i (i)}
		<p>{para}</p>
	{/each}

	<a class="cta" href="/?rv={p.key}">Plan the {p.name} in the calculator →</a>

	<h2>Pump-outs and refills by crew size</h2>
	<div class="table-scroll">
		<table class="specs specs-wide">
			<thead>
				<tr>
					<th scope="col">Crew</th>
					<th scope="col">Gray full</th>
					<th scope="col">Black full</th>
					<th scope="col">Fresh lasts</th>
					<th scope="col">Pump-outs</th>
					<th scope="col">Refills</th>
				</tr>
			</thead>
			<tbody>
				{#each data.crew as s (s.crew)}
					<tr>
						<td>{s.crew === 1 ? '1 person' : `${s.crew} people`}</td>
						<td>{daysShort(s.grayDays, s.nights)}</td>
						<td>{daysShort(s.blackDays, s.nights)}</td>
						<td>{daysShort(s.freshDays, s.nights)}</td>
						<td>{s.pumpOuts}</td>
						<td>{s.refills}{s.refillFloor ? '+' : ''}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<p class="seo-note">
		Event week ({WEEK_LABEL}) at the planner’s default water use{p.black > 0
			? ''
			: ', with every toilet trip going to the porta-potties'}.{anyFloor
			? ' A “+” marks a minimum: the fresh tank empties faster than one refill a day.'
			: ''}
		<a href="/rv#how">How these numbers are worked out →</a>
	</p>

	<h2>How it compares</h2>
	<RigTable rows={data.similar} current={p.slug} />
	<p class="seo-note">
		The closest rigs by total capacity, for two people. <a href="/rv">All {RV_PAGES.length} rigs →</a>
	</p>
</article>
