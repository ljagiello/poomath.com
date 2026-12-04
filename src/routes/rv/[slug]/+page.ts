import { error } from '@sveltejs/kit';
import { RV_PAGES, rvBySlug } from '#lib/seo.js';
import { CREW_SIZES, rigStats, similarRigs } from '#lib/rigs.js';
import type { EntryGenerator, PageLoad } from './$types';

export const prerender = true;

export const entries: EntryGenerator = () => RV_PAGES.map((r) => ({ slug: r.slug }));

export const load: PageLoad = ({ params }) => {
	const page = rvBySlug(params.slug);
	if (!page) error(404, 'RV model not found');
	const crew = CREW_SIZES.map((n) => rigStats(page, n));
	const similar = [page, ...similarRigs(page)].map((r) => ({ r, s: rigStats(r, 2) }));
	return { page, crew, similar };
};
