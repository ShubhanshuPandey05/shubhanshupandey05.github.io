import { FiArrowDown } from 'react-icons/fi';
import '../css/work.css';
import Kit from '../kit/Kit';
import Sheet from '../Sheet';
import { TLink } from '../Turn';
import { Cell, FormHead } from '../ui';
import { PROJECT_HASH, inWords, pad } from '../lib';

/*
 * The delivery note: every project on one sheet. The paper on the left is struck off, the
 * software that took its place is printed on the right, and each line leads to its sheet.
 */
const Work = ({ projects, sheet, order }) => (
    <Sheet id="work" stock="white" order={order} hold={12} className="work" labelledby="work-title">
        <div className="pw-wrap">
            <div className="form">
                <FormHead id="work-title" code="SP‑3" title="Delivery note" hindi="कार्य सूची" copy="White copy: goods received" sheet={sheet} />
                <Cell className="work__lead">
                    <p data-in="rise">
                        {inWords(projects.length)} {projects.length === 1 ? 'kind' : 'kinds'} of paper withdrawn from use, and software supplied in {projects.length === 1 ? 'its' : 'their'} place.
                    </p>
                </Cell>
                <ol className="work__rows">
                    {projects.map((p, i) => (
                        <li key={p.id} data-stock={p.paper.stock} style={{ '--i': i }}>
                            <TLink to={{ pathname: '/', hash: `${PROJECT_HASH}${p.id}` }} className="work__row" data-in="row">
                                <span className="work__no pw-label">{pad(i + 1)}</span>
                                <span className="work__paper pw-typed">
                                    <span className="work__was">{p.paper.paper.replace(/^the /, '')}</span>
                                </span>
                                <span className="work__name">
                                    <span className="pw-sr">
                                        {p.title}. {p.kicker}
                                    </span>
                                    <Kit sr={false} tight>
                                        {p.paper.lines.join(' ')}
                                    </Kit>
                                </span>
                                <span className="work__what">{p.kicker}</span>
                                <span className="work__year pw-typed">{p.year}</span>
                                <FiArrowDown className="work__go" aria-hidden="true" />
                            </TLink>
                        </li>
                    ))}
                </ol>
            </div>
        </div>
    </Sheet>
);

export default Work;
