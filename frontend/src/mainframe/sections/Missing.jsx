import { Unit } from '../Rack';
import { Key } from '../controls';
import { TLink } from '../Shutter';

/* A blanking plate where the SP-404 should be. It leads to the page for lost things. */
const Missing = () => (
    <Unit id="sp-404" as="aside" bare finish="steel" u={1} className="mf-missing">
        <div className="mf-missing__row">
            <span className="mf-handle" aria-hidden="true" />
            <p>
                <b>SP-404</b>
                <span>not found</span>
            </p>
            <Key as={TLink} tone="black" to="/sp-404" label="SP-404">
                Look for it
            </Key>
            <span className="mf-handle" aria-hidden="true" />
        </div>
    </Unit>
);

export default Missing;
