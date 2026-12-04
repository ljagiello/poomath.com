import { SITE_URL, RV_PAGES, GUIDES, UPDATED_ISO, RIGS_UPDATED_ISO } from '#lib/seo.js';

export const prerender = true;

// [url, lastmod]. Pages that show the rig tables (home links every rig) change
// with RIGS_UPDATED_ISO; the rest with the yearly UPDATED_ISO.
const urls: [string, string][] = [
	[`${SITE_URL}/`, RIGS_UPDATED_ISO],
	[`${SITE_URL}/rv`, RIGS_UPDATED_ISO],
	[`${SITE_URL}/guides`, UPDATED_ISO],
	...RV_PAGES.map((r): [string, string] => [`${SITE_URL}/rv/${r.slug}`, RIGS_UPDATED_ISO]),
	...GUIDES.map((g): [string, string] => [
		`${SITE_URL}/guides/${g.slug}`,
		g.rigTable ? RIGS_UPDATED_ISO : UPDATED_ISO
	])
];

export function GET() {
	const body =
		'<?xml version="1.0" encoding="UTF-8"?>\n' +
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
		urls.map(([u, d]) => `\t<url><loc>${u}</loc><lastmod>${d}</lastmod></url>`).join('\n') +
		'\n</urlset>\n';
	return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
}
