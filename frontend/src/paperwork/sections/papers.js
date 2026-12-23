import { projectKey } from '../lib';
import { printoutScene } from '../press/scenes/printout';
import { tagScene } from '../press/scenes/tag';
import { mapScene } from '../press/scenes/map';
import { stripScene } from '../press/scenes/strip';
import { copiesScene } from '../press/scenes/copies';
import { leafletScene } from '../press/scenes/leaflet';

/*
 * Every project replaced a piece of paper, and is drawn as that piece of paper.
 *
 *   paper   what it replaces, as the form says it
 *   lines   how the name is set in the kit's letters
 *   stock   the colour of the sheet it lies on; hold: how long that sheet stays, in vh
 */
const PAPERS = {
    prime: { kind: 'printout', scene: printoutScene, stock: 'pink', hold: 95, paper: 'the ledger printout', hindi: 'बही', lines: ['prime', 'analyst'] },
    alpha: { kind: 'tag', scene: tagScene, stock: 'blue', hold: 55, paper: 'the quality tag on every bag', hindi: 'पर्ची', lines: ['alpha qc'] },
    geojobs: { kind: 'map', scene: mapScene, stock: 'gold', hold: 60, paper: 'the folding map', hindi: 'नक्शा', lines: ['geojobs'] },
    voice: { kind: 'strip', scene: stripScene, stock: 'green', hold: 60, paper: 'the telephone message', hindi: 'संदेश', lines: ['ai engine'] },
    forms: { kind: 'copies', scene: copiesScene, stock: 'canary', hold: 55, paper: 'the form in triplicate', hindi: 'प्रपत्र', lines: ['formsflow'] },
};

// A project the pad has never seen gets a leaflet with its own name on it.
const LEAFLET = { kind: 'leaflet', scene: leafletScene, hold: 45, paper: 'the leaflet in the post', hindi: 'पर्चा' };
const SPARE = ['blue', 'pink', 'green', 'white'];

const inLines = (title) => {
    const lines = [];
    String(title)
        .toLowerCase()
        .replace(/[^a-z0-9é.+!?\- ]+/g, ' ')
        .split(/\s+/)
        .filter(Boolean)
        .forEach((word) => {
            const last = lines[lines.length - 1];
            if (last && `${last} ${word}`.length <= 9) lines[lines.length - 1] = `${last} ${word}`;
            else lines.push(word);
        });
    return lines.slice(0, 3);
};

// What each sheet needs, with no two neighbours in the same colour.
export const withPapers = (projects) => {
    let before = 'white';
    let spare = 0;
    return projects.map((project) => {
        const known = PAPERS[project.key];
        const paper = known || { ...LEAFLET, lines: inLines(project.title) };
        let stock = paper.stock || SPARE[spare++ % SPARE.length];
        if (stock === before) stock = SPARE.find((s) => s !== before);
        before = stock;
        return { ...project, id: projectKey(project), paper: { ...paper, stock } };
    });
};
