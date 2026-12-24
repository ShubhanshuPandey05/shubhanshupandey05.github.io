/*
 * The two or three facts a visitor should take from each project at a glance.
 * Every one restates something the project's own copy already says (src/data/content.js
 * and the CMS); nothing here is new. Keyed by the curated project key, so a project
 * the CMS adds later simply shows without highlights until it gets some.
 */
export const highlights = {
    prime: ['1,000+ automated tests', 'Each company’s books sealed with AWS KMS', 'Tally is never exposed to the internet'],
    alpha: ['Built for a plant recycling 3B+ bottles a year', '10 workflows, from QC to purchasing', '74 releases since April 2026'],
    geojobs: ['Every open role pinned to a map', 'The whole crawl re-runs twice a day', 'New jobs are searchable the moment they land'],
    voice: [
        'Phone, SMS and web chat in one assistant',
        'The conversation follows you across channels',
        'LLM and voice providers swap at runtime',
    ],
    forms: ['Any website form, one endpoint', 'An email alert on every submission', 'A dashboard to track and filter responses'],
};
