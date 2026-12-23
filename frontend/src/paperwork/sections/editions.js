import { PARTS } from '../kit/alphabet';

/*
 * The pad in the hero. Every sheet is the same form with a different print over it. Shapes
 * are the kit's own parts, blown up; positions are in per cent of the sheet and sizes in
 * vmin, so they crop the same way on any screen.
 */
const { ring, circle, arc, arch, bowl, R } = PARTS;

const DISC = circle(0, 0, 1);
const RING = ring(0, 0, R);
const HALF = arc(0, 0, 0, 180, R);
const QUARTER = arc(0, 0, 0, 90, R);
const ARCH = arch(-R);
const BOWL = bowl(-R);

// [outline, plate, left %, top %, size (vmin per unit), turn]. The words are on plates 0 and
// 1, so a shape that lies over them has to be on plate 2.
export const EDITIONS = [
    {
        id: 'name',
        stock: 'white',
        lines: ['shubhanshu', 'pandey'],
        narrow: ['shubh', 'anshu', 'pandey'],
        labels: [
            ['Given name', 'दिया गया नाम'],
            ['Surname', 'उपनाम'],
        ],
        shapes: [[DISC, 2, 80, 27, 27, 0]],
        narrowShapes: [[DISC, 2, 74, 30, 44, 0]],
    },
    {
        id: 'role',
        stock: 'canary',
        lines: ['software', 'engineer'],
        labels: [
            ['Occupation', 'व्यवसाय'],
            ['Grade', ''],
        ],
        shapes: [[RING, 2, 87.5, 25, 11, 0]],
        narrowShapes: [[RING, 2, 84, 17, 13, 0]],
    },
    {
        id: 'hello',
        stock: 'pink',
        lines: ['hello', 'namaste'],
        labels: [
            ['Greeting', ''],
            ['Same again, at home', ''],
        ],
        shapes: [
            [HALF, 2, 62, 34, 17, 0.35],
            [DISC, 1, 84, 27, 21, 0],
        ],
        narrowShapes: [[HALF, 2, 70, 36, 24, 0.6]],
    },
    {
        id: 'ship',
        stock: 'blue',
        lines: ['build it', 'ship it'],
        labels: [
            ['Instructions', ''],
            ['And then', ''],
        ],
        shapes: [
            [DISC, 2, 66, 56, 34, 0],
            [QUARTER, 1, 95, 8, 16, Math.PI],
        ],
        narrowShapes: [[DISC, 2, 70, 40, 46, 0]],
    },
    {
        id: 'mend',
        stock: 'green',
        lines: ['run it', 'mend it'],
        labels: [
            ['After delivery', ''],
            ['As needed', ''],
        ],
        shapes: [
            [ARCH, 2, 83, 40, 14, 0],
            [BOWL, 1, 60, 62, 14, 0],
        ],
        narrowShapes: [[ARCH, 2, 74, 40, 20, 0]],
    },
    {
        id: 'more',
        stock: 'gold',
        lines: ['one', 'more?'],
        labels: [
            ['Quantity', ''],
            ['Remarks', 'टिप्पणी'],
        ],
        shapes: [
            [RING, 2, 76, 25, 11.5, 0],
            [DISC, 1, 62, 25, 20, 0],
        ],
        narrowShapes: [[RING, 2, 80, 40, 7.5, 0]],
    },
];

export const editionAt = (n) => EDITIONS[((n % EDITIONS.length) + EDITIONS.length) % EDITIONS.length];
