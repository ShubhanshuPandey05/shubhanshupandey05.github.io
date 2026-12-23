import { useState } from 'react';
import { FiCopy } from 'react-icons/fi';
import { linkName, sourceOf } from '../../utils/visitors';
import { Card, Field, useToast } from './ui';

const PLACES = ['Résumé', 'LinkedIn', 'WhatsApp', 'Email', 'Instagram', 'GitHub'];

// Makes a link to the site that carries the name of the place it is shared in.
const ShareLinks = () => {
    const toast = useToast();
    const [place, setPlace] = useState(PLACES[0]);
    const name = linkName(place);
    const link = `${window.location.origin}/${name && `?ref=${encodeURIComponent(name)}`}`;

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(link);
            toast('Link copied');
        } catch {
            toast('Couldn’t copy. Select the link and copy it by hand.', 'err');
        }
    };

    return (
        <Card
            className="cms-share"
            title="Links to share"
            description="Links opened from WhatsApp, email or a PDF mostly count as Direct. Share a named link there instead, and it gets its own line in the list."
        >
            <div className="cms-grid cms-grid--2">
                <Field label="Where will you share it?" htmlFor="share-place">
                    <input
                        id="share-place"
                        className="cms-input"
                        value={place}
                        onChange={(e) => setPlace(e.target.value)}
                        placeholder="A name for the place"
                        maxLength={60}
                    />
                    <div className="cms-suggest" role="group" aria-label="Common places">
                        {PLACES.map((p) => (
                            <button key={p} type="button" aria-pressed={p === place} onClick={() => setPlace(p)}>
                                {p}
                            </button>
                        ))}
                    </div>
                </Field>
                <Field label="Your link" htmlFor="share-link" hint={`Visitors who use it are listed under ${sourceOf(name).name}.`}>
                    <div className="cms-copy">
                        <output id="share-link" className="cms-input">
                            {link}
                        </output>
                        <button type="button" className="cms-btn cms-btn--primary" onClick={copy}>
                            <FiCopy /> Copy
                        </button>
                    </div>
                </Field>
            </div>
        </Card>
    );
};

export default ShareLinks;
