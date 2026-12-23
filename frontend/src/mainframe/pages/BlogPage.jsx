import Page from './Page';
import Log, { useNotes } from '../sections/Log';
import { Unit } from '../Rack';
import { Arrow, Key } from '../controls';
import { TLink } from '../Shutter';
import { useTitle } from '../lib';

const BlogPage = () => {
    const { notes, loading } = useNotes();
    useTitle('Notes');

    return (
        <Page>
            <Unit id="log" model="SP-606" name="Message centre" finish="black" fill early labelledby="log-title" watch={`${loading}-${notes.length}`}>
                <div className="mf-log__main">
                    <div className="mf-log__top">
                        <h1 id="log-title" className="mf-title">
                            Messages.
                        </h1>
                        <p>Queues, scrapers, real-time systems and the occasional production fire, written down so the next one goes faster.</p>
                        {!loading && !notes.length && (
                            <Key as={TLink} to={{ pathname: '/', hash: '#work' }} label="Work">
                                See the work instead <Arrow />
                            </Key>
                        )}
                    </div>
                    <Log notes={notes} loading={loading} />
                </div>
            </Unit>
        </Page>
    );
};

export default BlogPage;
