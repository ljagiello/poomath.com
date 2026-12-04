<script lang="ts">
	import { type RigRow } from '#lib/rigs.js';

	// Two-person event-week numbers for a list of rigs. The current rig, if
	// any, is shown in bold without a link.
	let { rows, current = null }: { rows: RigRow[]; current?: string | null } = $props();
</script>

<div class="table-scroll">
	<table class="specs specs-wide">
		<thead>
			<tr>
				<th scope="col">RV / trailer</th>
				<th scope="col">Fresh</th>
				<th scope="col">Gray</th>
				<th scope="col">Black</th>
				<th scope="col">Fills first</th>
				<th scope="col">Pump-outs</th>
				<th scope="col">Refills</th>
			</tr>
		</thead>
		<tbody>
			{#each rows as { r, s } (r.slug)}
				<tr class:current={r.slug === current}>
					<td>
						{#if r.slug === current}<strong>{r.name}</strong>{:else}<a href="/rv/{r.slug}">{r.name}</a>{/if}
					</td>
					<td>{r.fresh}</td>
					<td>{r.gray}</td>
					<td>{r.black > 0 ? r.black : '—'}</td>
					<td>{s.fillsFirst}</td>
					<td>{s.pumpOuts}</td>
					<td>{s.refills}{s.refillFloor ? '+' : ''}</td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>
