import { FiArrowUp } from 'react-icons/fi';
import '../css/backing.css';
import Kit from '../kit/Kit';
import Sheet from '../Sheet';
import { External } from '../ui';
import { NAME, ROLE } from '../lib';
import { scrollTo } from '../motion';

/* The cardboard at the back of the pad, when every sheet is off. */
const Backing = ({ github, order }) => (
    <Sheet stock="board" order={order} last className="backing" label="End of the pad">
        <div className="backing__in">
            <div className="backing__line" data-in="print">
                <Kit tight>that is</Kit>
                <Kit tight>all</Kit>
            </div>
            <button type="button" className="pw-btn backing__top" onClick={() => scrollTo(0)}>
                <FiArrowUp aria-hidden="true" /> Start a new pad
            </button>
            <footer className="backing__imprint">
                <p>
                    <b>{NAME}</b>
                    <br />
                    {ROLE}, Surat, India
                </p>
                <p>
                    Printed in four inks on six papers. The big letters were drawn for this pad; the forms are set in Anek from Ek Type, Mumbai, filled in with Courier Prime and corrected in Nanum Pen.
                </p>
                <p>
                    © {new Date().getFullYear()} {NAME}
                    <br />
                    <External href={github}>GitHub</External>
                </p>
            </footer>
        </div>
    </Sheet>
);

export default Backing;
