import { Fragment, useMemo, useState } from 'react';
import { useStore } from './store';

/*
 * Typographic building blocks. Text is split by React itself (not by a DOM-rewriting
 * splitter), so React stays in charge of every node and GSAP only moves them.
 */

// "*APIs,* the rest": words, with the marked ones flagged for the italic serif.
const tokenize = (text = '') => {
    const out = [];
    String(text)
        .split(/(\*[^*]+\*)/g)
        .filter(Boolean)
        .forEach((part) => {
            const em = part.length > 2 && part.startsWith('*') && part.endsWith('*');
            const body = em ? part.slice(1, -1) : part;
            body.split(/(\s+)/).forEach((w) => {
                if (!w) return;
                if (/^\s+$/.test(w)) out.push({ space: true });
                else out.push({ word: w, em });
            });
        });
    return out;
};

const plainOf = (text = '') => String(text).replace(/\*/g, '');

/*
 * Text split into masked words (by="words") or masked characters (by="chars").
 * Screen readers get the sentence once; the pieces are hidden from them.
 */
export const Split = ({ text, by = 'words', as: Tag = 'span', className = '', charClass = '', ...rest }) => {
    const tokens = useMemo(() => tokenize(text), [text]);
    let c = 0;
    let w = 0;
    return (
        <Tag className={`kn-split kn-split--${by} ${className}`} {...rest}>
            <span className="kn-sr">{plainOf(text)}</span>
            <span className="kn-split__vis" aria-hidden="true">
                {tokens.map((t, i) => {
                    if (t.space) return <Fragment key={i}> </Fragment>;
                    const Word = t.em ? 'em' : 'span';
                    const wi = w++;
                    if (by === 'chars') {
                        return (
                            <Word key={i} className="kn-w" style={{ '--w': wi }}>
                                {[...t.word].map((ch, j) => (
                                    <span key={j} className={`kn-c ${charClass}`} style={{ '--c': c++ }}>
                                        <span className="kn-c__in">{ch}</span>
                                    </span>
                                ))}
                            </Word>
                        );
                    }
                    return (
                        <Word key={i} className="kn-w" style={{ '--w': wi }}>
                            <span className="kn-w__in">{t.word}</span>
                        </Word>
                    );
                })}
            </span>
        </Tag>
    );
};

// The words of a split block, grouped by the line they landed on.
export const linesOf = (root) => {
    const words = [...(root?.querySelectorAll('.kn-w') || [])];
    const lines = [];
    let top = null;
    words.forEach((el) => {
        const t = el.offsetTop;
        if (top === null || Math.abs(t - top) > 4) {
            lines.push([]);
            top = t;
        }
        lines[lines.length - 1].push(el.querySelector('.kn-w__in') || el);
    });
    return lines;
};

/*
 * A label whose letters roll up one after another on hover, the next copy rising from
 * below (the text roll seen across Awwwards portfolios). The host link or button
 * needs the kn-roll-host class.
 */
export const Roll = ({ children, className = '', wrap = false }) => {
    const text = String(children ?? '');
    if (wrap) {
        // Long labels (note titles) roll word by word so the line can still break.
        let i = 0;
        return (
            <span className={`kn-roll kn-roll--wrap ${className}`}>
                <span className="kn-sr">{text}</span>
                <span aria-hidden="true">
                    {text
                        .split(/\s+/)
                        .filter(Boolean)
                        .map((word, wi) => (
                            <Fragment key={wi}>
                                {wi > 0 && ' '}
                                <span className="kn-roll__word">
                                    {[...word].map((ch) => {
                                        const k = i++;
                                        return (
                                            <span key={k} className="kn-roll__c" style={{ '--i': k }} data-c={ch}>
                                                {ch}
                                            </span>
                                        );
                                    })}
                                </span>
                            </Fragment>
                        ))}
                </span>
            </span>
        );
    }
    return (
        <span className={`kn-roll ${className}`}>
            <span className="kn-sr">{text}</span>
            <span className="kn-roll__track" aria-hidden="true">
                {[...text].map((ch, i) => {
                    const c = ch === ' ' ? ' ' : ch;
                    return (
                        <span key={i} className="kn-roll__c" style={{ '--i': i }} data-c={c}>
                            {c}
                        </span>
                    );
                })}
            </span>
        </span>
    );
};

/*
 * True once this page may play its entrances. It latches: a later page cut turning the
 * shared flag off again must not rewind what has already been shown.
 */
export const useRevealed = () => {
    const revealed = useStore((s) => s.revealed);
    const [seen, setSeen] = useState(revealed);
    if (revealed && !seen) setSeen(true);
    return seen;
};
