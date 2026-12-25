import Section, { Row } from './Section';

// The bio, in the first person: the résumé's summary once a sync has run, the curated paragraphs until then.
const About = ({ paragraphs }) => {
    if (!paragraphs?.length) return null;
    const [lead, ...rest] = paragraphs;
    return (
        <Section id="about" title="About">
            <Row className="fo-about" side={null}>
                <p className="fo-about__lead">{lead}</p>
                {rest.map((p) => (
                    <p key={p.slice(0, 40)}>{p}</p>
                ))}
            </Row>
        </Section>
    );
};

export default About;
