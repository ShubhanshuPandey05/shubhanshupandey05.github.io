// Paperwork's type, loaded only with this design. Anek (by Ek Type, Mumbai) prints the forms
// in English and Hindi, Courier Prime fills them in, and Nanum Pen corrects them. The big
// lettering is not a font at all: see kit/alphabet.js.
import '@fontsource-variable/anek-latin/wdth.css';
import '@fontsource/courier-prime/latin-400.css';
import '@fontsource/courier-prime/latin-700.css';
import '@fontsource/nanum-pen-script/latin-400.css';
import './fonts/fonts.css';

export const FORM_FONT = '"Anek Latin Variable", "Paperwork Hindi", "Anek Latin", system-ui, sans-serif';
export const TYPED_FONT = '"Courier Prime", "Courier New", monospace';
export const PEN_FONT = '"Nanum Pen Script", "Segoe Print", cursive';

const FACES = [
    '500 20px "Anek Latin Variable"',
    '700 20px "Anek Latin Variable"',
    '400 20px "Courier Prime"',
    '700 20px "Courier Prime"',
    '400 20px "Nanum Pen Script"',
];

let ready = null;
// Canvases can only print in a typeface that has arrived. Never wait for long, though.
export const fontsReady = () => {
    if (!ready) {
        const wanted = [...FACES.map((f) => document.fonts.load(f, 'Ag1')), document.fonts.load('500 20px "Paperwork Hindi"', 'नाम')];
        ready = Promise.race([Promise.allSettled(wanted), new Promise((r) => setTimeout(r, 2500))]);
    }
    return ready;
};
