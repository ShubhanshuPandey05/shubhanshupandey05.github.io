import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiCpu, FiEdit3, FiExternalLink, FiFileText, FiFolder, FiLayout, FiLink, FiPlus, FiUser, FiUsers } from 'react-icons/fi';
import api from '../../utils/api';
import { TIME_ZONE, summarise } from '../../utils/visitors';
import { useSettings } from '../../context/SettingsContext';
import { PORTRAITS } from '../../ascii/portraits';
import PortraitPreview from '../../components/admin/PortraitPreview';
import { Card, PageHeader, Spinner, errorText, useToast } from '../../components/admin/ui';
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

const DESIGNS = {
    ascii: { badge: 'ASCII design', line: 'The ASCII design is live: your portrait in characters, rewritten by scrolling.' },
    classic: { badge: 'Classic design', line: 'The classic design is live: particle name, playable demos and the terminal.' },
    fathom: { badge: 'Fathom design', line: 'The Fathom design is live: a dive from the surface to the sea floor, with every project drawn as an iceberg.' },
    mosaic: { badge: 'Mosaic design', line: 'The Mosaic design is live: a bento profile, a project index with trailing previews and a ⌘K menu.' },
    kinetic: { badge: 'Kinetic design', line: 'The Kinetic design is live: a scroll-driven title sequence with flying type, a 3D project reel and a physics box of tools.' },
    prism: { badge: 'Prism design', line: 'The Prism design is live: real glass over your name, a reeded-glass portrait, projects as one glass shape that morphs, and light you can stir.' },
    mainframe: { badge: 'Mainframe design', line: 'The Mainframe design is live: a rack of equipment to operate, with your name on a split-flap board, projects on tapes and a panel that opens.' },
    paperwork: { badge: 'Paperwork design', line: 'The Paperwork design is live: a pad of forms you can tear through, with every project printed as the piece of paper it replaced.' },
    rickshaw: { badge: 'Rickshaw design', line: 'The Rickshaw design is live: a toy planet to ride around in your auto-rickshaw, with a building for every project and a kite for every skill.' },
    village: { badge: 'Village design', line: 'The Village design is live: a valley to roam as you, with a workshop for every project, vehicles, tasks and a map to travel anywhere.' },
    folio: { badge: 'Folio design', line: 'The Folio design is live: one calm page that reads like a well-set profile, with your experience, projects, skills and contact in plain words.' },
    glance: { badge: 'Glance design', line: 'The Glance design is live: your name, what you do and six plain answers on the first screen, with a section for each one below.' },
};

const greeting = () => {
    const h = new Date().getHours();
    return h < 5 ? 'Working late' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

const Stat = ({ to, icon: Icon, label, value, note }) => (
    <Link to={to} className="cms-stat">
        <span className="cms-stat__top">
            {label}
            <Icon aria-hidden="true" />
        </span>
        <span className="cms-stat__value">{value ?? '–'}</span>
        <span className="cms-stat__note">{note}</span>
    </Link>
);

const Dashboard = () => {
    const settings = useSettings();
    const toast = useToast();
    const [data, setData] = useState(null);
    const [fixing, setFixing] = useState(false);

    useEffect(() => {
        document.title = 'Dashboard · Studio';
        let alive = true;
        Promise.allSettled([
            api.get('/projects'),
            api.get('/skills'),
            api.get('/social-links'),
            api.get('/blogs/all'),
            api.get('/about'),
            api.get('/visits', { params: { tz: TIME_ZONE } }),
        ]).then(
            ([projects, skills, socials, blogs, about, visits]) => {
                if (!alive) return;
                const list = (r) => (r.status === 'fulfilled' && Array.isArray(r.value.data) ? r.value.data : null);
                setData({
                    projects: list(projects),
                    skills: list(skills),
                    socials: list(socials),
                    blogs: list(blogs),
                    about: about.status === 'fulfilled' ? about.value.data : null,
                    visitors: list(visits) && summarise(list(visits), 30).visitors,
                });
            }
        );
        return () => {
            alive = false;
        };
    }, []);

    const blogs = data?.blogs || [];
    const published = blogs.filter((b) => b.published).length;
    const title = data?.about?.title || '';
    const suggested = 'Software Engineer';

    // One click to bring an older profile title in line with the rest of the site.
    const fixTitle = async () => {
        setFixing(true);
        try {
            const { data: about } = await api.put('/about', { title: suggested });
            setData((d) => ({ ...d, about }));
            toast(`Profile title is now “${about.title}”`);
        } catch (error) {
            toast(`Couldn’t update the title: ${errorText(error)}`, 'err');
        } finally {
            setFixing(false);
        }
    };

    const design = settings.saved.design;
    const live = DESIGNS[design] || DESIGNS.ascii;
    const portrait = PORTRAITS[settings.saved.portrait];

    return (
        <div>
            <PageHeader
                eyebrow="Overview"
                title={`${greeting()}, Shubhanshu`}
                description="Everything on the public site is managed from here."
                actions={
                    <a className="cms-btn" href="/" target="_blank" rel="noreferrer">
                        <FiExternalLink /> View site
                    </a>
                }
            />

            {/developer|back[\s-]?end/i.test(title) && (
                <div className="cms-alert" role="status">
                    <FiUser />
                    <div style={{ flex: 1 }}>
                        <strong>Your profile title still says “{title}”.</strong>
                        The site shows this title in the hero. Switch it to “{suggested}”?
                    </div>
                    <button type="button" className="cms-btn cms-btn--sm" onClick={fixTitle} disabled={fixing}>
                        {fixing && <Spinner />}
                        Use “{suggested}”
                    </button>
                </div>
            )}

            <section className="cms-hero">
                <div className="cms-hero__text">
                    <h2>Your site</h2>
                    <p>{live.line}</p>
                    <div className="cms-hero__live">
                        <span className="cms-badge cms-badge--live">{live.badge}</span>
                        {['ascii', 'mosaic', 'kinetic', 'prism', 'mainframe', 'paperwork', 'rickshaw', 'folio', 'glance'].includes(design) && <span className="cms-badge">{portrait.label} portrait</span>}
                        {!settings.available && <span className="cms-badge cms-badge--warn">Settings API not deployed</span>}
                    </div>
                    <Link to="/admin/appearance" className="cms-btn cms-btn--primary">
                        <FiLayout /> Change appearance
                    </Link>
                </div>
                <div className="cms-hero__art">
                    {design === 'ascii' ? (
                        <PortraitPreview url={portrait.url} rows={64} />
                    ) : (
                        <img
                            src={{ fathom: fathomThumb, mosaic: mosaicThumb, kinetic: kineticThumb, prism: prismThumb, mainframe: mainframeThumb, paperwork: paperworkThumb, rickshaw: rickshawThumb, village: villageThumb, folio: folioThumb, glance: glanceThumb }[design] || classicThumb}
                            alt=""
                            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                        />
                    )}
                </div>
            </section>

            <div className="cms-grid cms-grid--5" style={{ marginBottom: 18 }}>
                <Stat to="/admin/visitors" icon={FiUsers} label="Visitors" value={data?.visitors?.toLocaleString()} note="In the last 30 days" />
                <Stat to="/admin/projects" icon={FiFolder} label="Projects" value={data?.projects?.length} note="In the Work section" />
                <Stat to="/admin/skills" icon={FiCpu} label="Skills" value={data?.skills?.length} note="Grouped into the stack" />
                <Stat to="/admin/socials" icon={FiLink} label="Social links" value={data?.socials?.length} note="In the contact section" />
                <Stat
                    to="/admin/blogs"
                    icon={FiEdit3}
                    label="Notes"
                    value={data ? published : null}
                    note={data ? `${blogs.length - published} draft${blogs.length - published === 1 ? '' : 's'}` : 'Loading…'}
                />
            </div>

            <Card title="Quick actions">
                <div className="cms-quick">
                    <Link to="/admin/projects?new=1">
                        <FiPlus />
                        <span>
                            Add a project<small>Title, links, tech stack</small>
                        </span>
                    </Link>
                    <Link to="/admin/blogs?new=1">
                        <FiEdit3 />
                        <span>
                            Write a note<small>Markdown with live preview</small>
                        </span>
                    </Link>
                    <Link to="/admin/about">
                        <FiFileText />
                        <span>
                            Update résumé<small>Upload a new PDF</small>
                        </span>
                    </Link>
                    <Link to="/admin/appearance">
                        <FiLayout />
                        <span>
                            Switch design<small>Nine to choose from</small>
                        </span>
                    </Link>
                    <Link to="/admin/about">
                        <FiUser />
                        <span>
                            Edit profile<small>Title, email, stats</small>
                        </span>
                    </Link>
                    <a href="/" target="_blank" rel="noreferrer">
                        <FiArrowRight />
                        <span>
                            Open the site<small>In a new tab</small>
                        </span>
                    </a>
                </div>
            </Card>
        </div>
    );
};

export default Dashboard;
