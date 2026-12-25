import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { SettingsProvider, useSettings } from './context/SettingsContext';
import Designed, { BootScreen, PreviewBadge } from './components/Designed';
import WorkPage from './pages/WorkPage';

// Every design for the public site; the CMS picks one (Appearance page). Each loads only when used.
const AsciiHome = lazy(() => import('./ascii/AsciiHome'));
const AsciiBlog = lazy(() => import('./ascii/pages/BlogPage'));
const AsciiPost = lazy(() => import('./ascii/pages/BlogPost'));
const AsciiResume = lazy(() => import('./ascii/pages/ResumeViewer'));
const AsciiNotFound = lazy(() => import('./ascii/pages/NotFound'));
const ClassicHome = lazy(() => import('./site/ClassicHome'));
const ClassicBlog = lazy(() => import('./site/pages/BlogPage'));
const ClassicPost = lazy(() => import('./site/pages/BlogPost'));
const ClassicResume = lazy(() => import('./site/pages/ResumeViewer'));
const ClassicNotFound = lazy(() => import('./site/pages/NotFound'));
const ClassicChrome = lazy(() => import('./site/ClassicChrome'));
const FathomHome = lazy(() => import('./fathom/FathomHome'));
const FathomBlog = lazy(() => import('./fathom/pages/BlogPage'));
const FathomPost = lazy(() => import('./fathom/pages/BlogPost'));
const FathomResume = lazy(() => import('./fathom/pages/ResumeViewer'));
const FathomNotFound = lazy(() => import('./fathom/pages/NotFound'));
const MosaicHome = lazy(() => import('./mosaic/MosaicHome'));
const MosaicBlog = lazy(() => import('./mosaic/pages/BlogPage'));
const MosaicPost = lazy(() => import('./mosaic/pages/BlogPost'));
const MosaicResume = lazy(() => import('./mosaic/pages/ResumeViewer'));
const MosaicNotFound = lazy(() => import('./mosaic/pages/NotFound'));
const KineticHome = lazy(() => import('./kinetic/KineticHome'));
const KineticBlog = lazy(() => import('./kinetic/pages/BlogPage'));
const KineticPost = lazy(() => import('./kinetic/pages/BlogPost'));
const KineticResume = lazy(() => import('./kinetic/pages/ResumeViewer'));
const KineticNotFound = lazy(() => import('./kinetic/pages/NotFound'));
const KineticChrome = lazy(() => import('./kinetic/KineticChrome'));
const PrismHome = lazy(() => import('./prism/PrismHome'));
const PrismBlog = lazy(() => import('./prism/pages/BlogPage'));
const PrismPost = lazy(() => import('./prism/pages/BlogPost'));
const PrismResume = lazy(() => import('./prism/pages/ResumeViewer'));
const PrismNotFound = lazy(() => import('./prism/pages/NotFound'));
const PrismChrome = lazy(() => import('./prism/PrismChrome'));
const MainframeHome = lazy(() => import('./mainframe/MainframeHome'));
const MainframeBlog = lazy(() => import('./mainframe/pages/BlogPage'));
const MainframePost = lazy(() => import('./mainframe/pages/BlogPost'));
const MainframeResume = lazy(() => import('./mainframe/pages/ResumeViewer'));
const MainframeNotFound = lazy(() => import('./mainframe/pages/NotFound'));
const MainframeChrome = lazy(() => import('./mainframe/MainframeChrome'));
const PaperworkHome = lazy(() => import('./paperwork/PaperworkHome'));
const PaperworkBlog = lazy(() => import('./paperwork/pages/BlogPage'));
const PaperworkPost = lazy(() => import('./paperwork/pages/BlogPost'));
const PaperworkResume = lazy(() => import('./paperwork/pages/ResumeViewer'));
const PaperworkNotFound = lazy(() => import('./paperwork/pages/NotFound'));
const PaperworkChrome = lazy(() => import('./paperwork/PaperworkChrome'));
const RickshawHome = lazy(() => import('./rickshaw/RickshawHome'));
const RickshawBlog = lazy(() => import('./rickshaw/pages/BlogPage'));
const RickshawPost = lazy(() => import('./rickshaw/pages/BlogPost'));
const RickshawResume = lazy(() => import('./rickshaw/pages/ResumeViewer'));
const RickshawNotFound = lazy(() => import('./rickshaw/pages/NotFound'));
const RickshawChrome = lazy(() => import('./rickshaw/RickshawChrome'));
const VillageHome = lazy(() => import('./village/VillageHome'));
const VillageBlog = lazy(() => import('./village/pages/BlogPage'));
const VillagePost = lazy(() => import('./village/pages/BlogPost'));
const VillageResume = lazy(() => import('./village/pages/ResumeViewer'));
const VillageNotFound = lazy(() => import('./village/pages/NotFound'));
const FolioHome = lazy(() => import('./folio/FolioHome'));
const FolioBlog = lazy(() => import('./folio/pages/BlogPage'));
const FolioPost = lazy(() => import('./folio/pages/BlogPost'));
const FolioResume = lazy(() => import('./folio/pages/ResumeViewer'));
const FolioNotFound = lazy(() => import('./folio/pages/NotFound'));
const GlanceHome = lazy(() => import('./glance/GlanceHome'));
const GlanceBlog = lazy(() => import('./glance/pages/BlogPage'));
const GlancePost = lazy(() => import('./glance/pages/BlogPost'));
const GlanceResume = lazy(() => import('./glance/pages/ResumeViewer'));
const GlanceNotFound = lazy(() => import('./glance/pages/NotFound'));

// The CMS.
const Login = lazy(() => import('./pages/admin/Login'));
const AdminLayout = lazy(() => import('./components/admin/AdminLayout'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const Visitors = lazy(() => import('./pages/admin/Visitors'));
const Appearance = lazy(() => import('./pages/admin/Appearance'));
const ManageAbout = lazy(() => import('./pages/admin/ManageAbout'));
const ManageProjects = lazy(() => import('./pages/admin/ManageProjects'));
const ManageSkills = lazy(() => import('./pages/admin/ManageSkills'));
const ManageSocials = lazy(() => import('./pages/admin/ManageSocials'));
const ManageBlogs = lazy(() => import('./pages/admin/ManageBlogs'));

// Site-wide extras that outlive a page: the classic design's cursor and music, Kinetic's
// smooth scrolling, cursor and page cuts, Prism's smooth scrolling and glass page wipes,
// Mainframe's page shutter, Paperwork's smooth scrolling and page turns, Rickshaw's page changes.
// Never in the CMS.
const CHROME = { classic: ClassicChrome, kinetic: KineticChrome, prism: PrismChrome, mainframe: MainframeChrome, paperwork: PaperworkChrome, rickshaw: RickshawChrome };

const PublicChrome = () => {
    const { pathname } = useLocation();
    const { design, ready } = useSettings();
    const Chrome = ready && !pathname.startsWith('/admin') ? CHROME[design] : null;
    if (!Chrome) return null;
    return (
        <Suspense fallback={null}>
            <Chrome />
        </Suspense>
    );
};

function App() {
    return (
        <ThemeProvider>
            <AuthProvider>
                <SettingsProvider>
                    <Router>
                        <PublicChrome />
                        <PreviewBadge />
                        <Suspense fallback={<BootScreen />}>
                            <Routes>
                                {/* Public portfolio */}
                                <Route path="/" element={<Designed ascii={AsciiHome} classic={ClassicHome} fathom={FathomHome} mosaic={MosaicHome} kinetic={KineticHome} prism={PrismHome} mainframe={MainframeHome} paperwork={PaperworkHome} rickshaw={RickshawHome} village={VillageHome} folio={FolioHome} glance={GlanceHome} />} />
                                <Route path="/work" element={<WorkPage />} />
                                <Route path="/blog" element={<Designed ascii={AsciiBlog} classic={ClassicBlog} fathom={FathomBlog} mosaic={MosaicBlog} kinetic={KineticBlog} prism={PrismBlog} mainframe={MainframeBlog} paperwork={PaperworkBlog} rickshaw={RickshawBlog} village={VillageBlog} folio={FolioBlog} glance={GlanceBlog} />} />
                                <Route path="/blog/:slug" element={<Designed ascii={AsciiPost} classic={ClassicPost} fathom={FathomPost} mosaic={MosaicPost} kinetic={KineticPost} prism={PrismPost} mainframe={MainframePost} paperwork={PaperworkPost} rickshaw={RickshawPost} village={VillagePost} folio={FolioPost} glance={GlancePost} />} />
                                <Route path="/resume" element={<Designed ascii={AsciiResume} classic={ClassicResume} fathom={FathomResume} mosaic={MosaicResume} kinetic={KineticResume} prism={PrismResume} mainframe={MainframeResume} paperwork={PaperworkResume} rickshaw={RickshawResume} village={VillageResume} folio={FolioResume} glance={GlanceResume} />} />

                                {/* CMS */}
                                <Route path="/admin/login" element={<Login />} />
                                <Route path="/admin" element={<AdminLayout />}>
                                    <Route index element={<Dashboard />} />
                                    <Route path="visitors" element={<Visitors />} />
                                    <Route path="appearance" element={<Appearance />} />
                                    <Route path="about" element={<ManageAbout />} />
                                    <Route path="projects" element={<ManageProjects />} />
                                    <Route path="skills" element={<ManageSkills />} />
                                    <Route path="socials" element={<ManageSocials />} />
                                    <Route path="blogs" element={<ManageBlogs />} />
                                </Route>

                                <Route path="*" element={<Designed ascii={AsciiNotFound} classic={ClassicNotFound} fathom={FathomNotFound} mosaic={MosaicNotFound} kinetic={KineticNotFound} prism={PrismNotFound} mainframe={MainframeNotFound} paperwork={PaperworkNotFound} rickshaw={RickshawNotFound} village={VillageNotFound} folio={FolioNotFound} glance={GlanceNotFound} />} />
                            </Routes>
                        </Suspense>
                    </Router>
                </SettingsProvider>
            </AuthProvider>
        </ThemeProvider>
    );
}

export default App;
