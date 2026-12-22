import * as about from './places/about';
import * as alpha from './places/alpha';
import * as chai from './places/chai';
import * as forms from './places/forms';
import * as geojobs from './places/geojobs';
import * as home from './places/home';
import * as kites from './places/kites';
import * as milestone from './places/milestone';
import * as prime from './places/prime';
import * as round from './places/round';
import * as school from './places/school';
import * as stand from './places/stand';
import * as voice from './places/voice';
import * as workshop from './places/workshop';

/*
 * The road, in the order the page tells the story. Every stop takes the length of road it
 * needs, and the planet is made just big enough for one trip round to pass them all: add
 * a project in the CMS and the world grows.
 */
export const WORKS = { prime, alpha, geojobs, voice, forms };

export const stopsFor = (content) => [
    { id: 'home', make: home },
    { id: 'about', make: about },
    ...content.projects.map((item, index) => ({ id: `project:${item.id}`, make: WORKS[item.key] || workshop, item, index, sky: item.key })),
    ...content.jobs.map((item, index) => ({ id: `job:${index}`, make: milestone, item, index })),
    ...(content.education?.length ? [{ id: 'school', make: school }] : []),
    { id: 'stack', make: kites },
    ...(content.notes ? [{ id: 'notes', make: chai }] : []),
    { id: 'contact', make: stand },
    { id: 'end', make: round },
];

const SMALLEST = 16;

export const planRoute = (content) => {
    const stops = stopsFor(content).map((s) => ({ ...s, span: s.make.SPAN }));
    const total = stops.reduce((sum, s) => sum + s.span, 0);
    const R = Math.max(SMALLEST, total / (Math.PI * 2));
    const stretch = (Math.PI * 2 * R) / total;
    let at = -stops[0].span / 2;
    stops.forEach((s, i) => {
        s.span *= stretch;
        // The last look at the planet is taken from just past the auto stand.
        s.angle = s.make.whole ? stops[i - 1].angle + 0.5 : (at * stretch + s.span / 2) / R;
        at += s.make.SPAN;
    });
    return { stops, R, total: total * stretch };
};
