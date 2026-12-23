// Rickshaw's type, loaded only with this design: Shrikhand, a display face drawn from the
// hand-painted lettering of Gujarat, for names and headlines, and Anek Latin (from Ek
// Type's family for all of India's scripts) for everything you read.
import '@fontsource/shrikhand/400.css';
import '@fontsource-variable/anek-latin/wdth.css';

// The world paints signs with these on canvases, so they have to be there first.
export const fontsReady = () => {
    if (typeof document === 'undefined' || !document.fonts) return Promise.resolve();
    const wait = Promise.all([
        document.fonts.load('40px Shrikhand', 'Shubhanshu'),
        document.fonts.load('40px Shrikhand', 'ચા'),
        document.fonts.load('700 40px "Anek Latin Variable"'),
        document.fonts.load('800 40px "Anek Latin Variable"'),
    ]);
    return Promise.race([wait, new Promise((r) => setTimeout(r, 4000))]).catch(() => {});
};
