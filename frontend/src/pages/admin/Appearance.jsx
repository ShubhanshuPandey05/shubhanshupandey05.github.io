import { useEffect, useState } from 'react';
import { FiAlertTriangle, FiCheck, FiExternalLink } from 'react-icons/fi';
import { useSettings } from '../../context/SettingsContext';
import { PORTRAITS } from '../../ascii/portraits';
import PortraitPreview from '../../components/admin/PortraitPreview';
import { Card, PageHeader, SaveBar, errorText, useToast } from '../../components/admin/ui';
import asciiThumb from './assets/design-ascii.webp';
import classicThumb from './assets/design-classic.webp';
import fathomThumb from './assets/design-fathom.webp';
import mosaicThumb from './assets/design-mosaic.webp';
import kineticThumb from './assets/design-kinetic.webp';
import prismThumb from './assets/design-prism.webp';
import mainframeThumb from './assets/design-mainframe.webp';
import paperworkThumb from './assets/design-paperwork.webp';
import rickshawThumb from './assets/design-rickshaw.webp';
import villageThumb from './assets/design-village.webp';
import folioThumb from './assets/design-folio.webp';
import glanceThumb from './assets/design-glance.webp';

const DESIGN_OPTIONS = [
    {
        id: 'ascii',
        name: 'ASCII',
        thumb: asciiThumb,
        about: 'Your portrait drawn in characters. As visitors scroll, the same characters scramble and write each section.',
    },
    {
        id: 'classic',
        name: 'Classic',
        thumb: classicThumb,
        about: 'The interactive design from the main branch: particle name, playable project demos, a terminal and ambient music.',
    },
    {
        id: 'fathom',
        name: 'Fathom',
        thumb: fathomThumb,
        about: 'A dive from the surface to the sea floor. Scrolling is the depth gauge, every project is drawn as an iceberg, and the contact section sits at 10,994 m.',
    },
    {
        id: 'mosaic',
        name: 'Mosaic',
        thumb: mosaicThumb,
        about: 'Ideas from top portfolios in one layout: a bento profile, a project index with a trailing preview, case studies in a side panel, a ⌘K menu and a layout grid on G.',
    },
    {
        id: 'kinetic',
        name: 'Kinetic',
        thumb: kineticThumb,
        about: 'A title sequence you scroll: a counting iris opens on your portrait, words fly through the screen, projects turn on a 3D reel, your career stacks up in cards and the tools sit in a box you can throw around.',
    },
    {
        id: 'prism',
        name: 'Prism',
        thumb: prismThumb,
        about: 'A portfolio made of light and glass: real glass bends your name and follows the pointer, your portrait sits behind reeded glass, each project is one glass shape that melts into the next, and the contact headline floats on light you can stir.',
    },
    {
        id: 'mainframe',
        name: 'Mainframe',
        thumb: mainframeThumb,
        about: 'A rack of real equipment that visitors operate: your name on a split-flap board with a lever, your portrait on a working picture tube, projects on tape cartridges, your career on a step sequencer, and a panel that swings open to show how the work behind a button gets done.',
    },
    {
        id: 'paperwork',
        name: 'Paperwork',
        thumb: paperworkThumb,
        about: 'A pad of forms printed in see-through inks. Visitors tear off the top sheet, every project is the piece of paper it replaced (a printout, a tag, a folding map, a message tape, a form in triplicate), and dark mode is carbon paper.',
    },
    {
        id: 'rickshaw',
        name: 'Rickshaw',
        thumb: rickshawThumb,
        about: 'A small lacquered toy planet that visitors ride around in your auto-rickshaw. Scrolling drives, every project is a building you can go into, every skill is a kite, and anyone can take the wheel.',
    },
    {
        id: 'village',
        name: 'Village',
        thumb: villageThumb,
        about: 'An open valley to roam in first or third person, as you: meadows, rice paddies, a river, a lake and mountains under painted skies. Every project is a workshop to walk into. Visitors can swim, fly, drive a kei truck, take a boat, finish tasks for achievements and travel anywhere from the map.',
    },
    {
        id: 'folio',
        name: 'Folio',
        thumb: folioThumb,
        about: 'One calm page that reads like a well-set profile: your name, role, availability, contact and key facts on the first screen, then about, experience, projects, skills and education in plain words, with the dates down the left. Nothing to play or learn, light and dark modes, and it prints as a tidy résumé.',
    },
    {
        id: 'glance',
        name: 'Glance',
        thumb: glanceThumb,
        about: 'Everything a visitor needs on the first screen, in plain words and bold type: your name and what you do, then six short answers on a blue panel (what you are working on, what you have built, where you have worked, your tools, your degree, how to reach you). Below, one section per question. No games, nothing to operate.',
    },
];

// The designs that show the portrait photo.
const PORTRAIT_DESIGNS = ['ascii', 'mosaic', 'kinetic', 'prism', 'mainframe', 'paperwork', 'rickshaw', 'folio', 'glance'];

const Choice = ({ name, value, selected, onSelect, live, title, children, art, previewHref }) => (
    <label className={`cms-choice ${selected ? 'is-selected' : ''}`}>
        <input type="radio" name={name} value={value} checked={selected} onChange={() => onSelect(value)} />
        <div className={`cms-choice__art ${art.portrait ? 'cms-choice__art--portrait' : ''}`}>
            {art.node}
            <span className="cms-choice__check" aria-hidden="true">
                <FiCheck />
            </span>
        </div>
        <div className="cms-choice__body">
            <span className="cms-choice__title">
                {title}
                {live && <span className="cms-badge cms-badge--live">Live</span>}
            </span>
            <p>{children}</p>
            <span className="cms-choice__links">
                <a href={previewHref} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
                    Preview <FiExternalLink />
                </a>
            </span>
        </div>
    </label>
);

const Appearance = () => {
    const settings = useSettings();
    const toast = useToast();
    const { saved, available, ready } = settings;
    const [draft, setDraft] = useState(saved);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        document.title = 'Appearance · Studio';
    }, []);

    // Follow the server value until the owner starts changing things.
    const [lastSaved, setLastSaved] = useState(saved);
    if (saved !== lastSaved) {
        setLastSaved(saved);
        setDraft(saved);
    }

    const dirty = draft.design !== saved.design || draft.portrait !== saved.portrait;

    const publish = async () => {
        setSaving(true);
        try {
            const next = await settings.update(draft);
            setDraft(next);
            const design = DESIGN_OPTIONS.find((d) => d.id === next.design)?.name;
            // Only some designs show the portrait.
            toast(
                PORTRAIT_DESIGNS.includes(next.design)
                    ? `Published. The site now uses the ${design} design with the ${PORTRAITS[next.portrait].label} portrait.`
                    : `Published. The site now uses the ${design} design.`
            );
        } catch (error) {
            const status = error?.response?.status;
            const design = DESIGN_OPTIONS.find((d) => d.id === draft.design)?.name;
            toast(
                status === 404
                    ? 'The server has no settings endpoint yet. Deploy the backend from this branch first.'
                    : status === 400
                      ? `The server doesn’t accept the ${design} design yet. Deploy the backend from this branch first.`
                      : `Couldn’t publish: ${errorText(error)}`,
                'err'
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div>
            <PageHeader
                eyebrow="Site"
                title="Appearance"
                description="Choose how the public site looks. Changes go live for every visitor when you publish them; use Preview to try one first."
            />

            {ready && !available && (
                <div className="cms-alert" role="alert">
                    <FiAlertTriangle />
                    <div>
                        <strong>The server doesn’t support these settings yet.</strong>
                        Deploy the backend from this branch (it adds <code>/api/settings</code>), then reload this page. Until
                        then the site uses the ASCII design with the Sunset portrait.
                    </div>
                </div>
            )}

            <Card title="Site design" description="The whole public site switches: home, notes, résumé and the 404 page.">
                <div className="cms-choices cms-choices--designs" role="radiogroup" aria-label="Site design">
                    {DESIGN_OPTIONS.map((d) => (
                        <Choice
                            key={d.id}
                            name="design"
                            value={d.id}
                            selected={draft.design === d.id}
                            onSelect={(design) => setDraft((v) => ({ ...v, design }))}
                            live={saved.design === d.id && available}
                            title={d.name}
                            previewHref={`/?design=${d.id}&portrait=${draft.portrait}`}
                            art={{ node: <img src={d.thumb} alt="" loading="lazy" /> }}
                        >
                            {d.about}
                        </Choice>
                    ))}
                </div>
            </Card>

            <Card
                title="Portrait"
                description={
                    draft.design === 'ascii'
                        ? 'The photo the ASCII design draws in the hero. Hover a preview to scramble it.'
                        : draft.design === 'mosaic'
                          ? 'The photo in the Mosaic profile’s portrait tile. Visitors can tap it to see the other one.'
                          : draft.design === 'kinetic'
                            ? 'The photo in the Kinetic hero, between your first name and your surname. The other one appears in the About section.'
                            : draft.design === 'prism'
                              ? 'The photo behind the reeded glass in the Prism About section. Visitors clear the glass with the pointer to see it.'
                              : draft.design === 'mainframe'
                                ? 'The photo on channel 1 of the Mainframe monitor. The other one is on channel 2.'
                                : draft.design === 'paperwork'
                                  ? 'The photo clipped to the Paperwork About sheet, printed in dots with the three inks of the page.'
                                  : draft.design === 'rickshaw'
                                    ? 'The photo on the painted billboard by the road, at the Rickshaw About stop.'
                                    : draft.design === 'folio'
                                      ? 'The photo beside your name on the Folio first screen. Phones show a round crop of your face.'
                                      : draft.design === 'glance'
                                        ? 'The photo beside your name on the Glance first screen, in black and white.'
                                        : 'Classic, Fathom and Village don’t show the portrait; it is kept for when you switch back.'
                }
            >
                <div className="cms-choices" role="radiogroup" aria-label="Portrait">
                    {Object.entries(PORTRAITS).map(([id, p]) => (
                        <Choice
                            key={id}
                            name="portrait"
                            value={id}
                            selected={draft.portrait === id}
                            onSelect={(portrait) => setDraft((v) => ({ ...v, portrait }))}
                            live={saved.portrait === id && available}
                            title={p.label}
                            previewHref={`/?design=${PORTRAIT_DESIGNS.includes(draft.design) ? draft.design : 'ascii'}&portrait=${id}`}
                            art={{ portrait: true, node: <PortraitPreview url={p.url} rows={84} /> }}
                        >
                            {p.note}
                        </Choice>
                    ))}
                </div>
            </Card>

            <SaveBar
                dirty={dirty}
                saving={saving}
                label="Not published yet"
                action="Publish changes"
                onDiscard={() => setDraft(saved)}
                onSave={publish}
            />
        </div>
    );
};

export default Appearance;
