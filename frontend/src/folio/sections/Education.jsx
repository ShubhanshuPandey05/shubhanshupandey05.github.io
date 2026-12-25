import Section, { Row } from './Section';

// "2022 to 2026" reads as a range on the page.
const range = (years = '') => years.replace(/\s+to\s+/i, ' – ');

const Education = ({ education }) => {
    if (!education?.length) return null;
    return (
        <Section id="education" title="Education">
            {education.map((e) => (
                <Row key={`${e.school}-${e.degree}`} className="fo-school" side={<p className="fo-when">{range(e.years)}</p>}>
                    <h3 className="fo-item__title">{e.degree}</h3>
                    <p className="fo-item__meta">
                        <span className="fo-item__org">{e.school}</span>
                    </p>
                    {(e.grade || e.note) && <p className="fo-item__summary">{e.grade ? `${e.grade}.` : e.note}</p>}
                </Row>
            ))}
        </Section>
    );
};

export default Education;
