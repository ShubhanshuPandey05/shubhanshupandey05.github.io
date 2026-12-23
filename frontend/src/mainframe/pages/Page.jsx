import Shell from '../Shell';
import { Unit } from '../Rack';
import { Arrow, Key } from '../controls';
import { TLink } from '../Shutter';
import { NAME, ROLE } from '../lib';

/* A page of its own: a shorter rack, with a plate at the bottom that leads back to the front. */
const Page = ({ children, className }) => (
    <Shell className={className}>
        <main id="main">{children}</main>
        <Unit id="foot" as="footer" bare finish="steel" u={1} early className="mf-missing mf-foot">
            <div className="mf-missing__row">
                <span className="mf-handle" aria-hidden="true" />
                <p className="mf-foot__name">
                    <b>{NAME}</b>
                    <span>{ROLE}</span>
                </p>
                <Key as={TLink} to="/" label="Front panel">
                    <Arrow dir="left" /> Front panel
                </Key>
                <span className="mf-handle" aria-hidden="true" />
            </div>
        </Unit>
    </Shell>
);

export default Page;
