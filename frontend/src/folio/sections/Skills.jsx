import Section, { Row } from './Section';
import { slug } from '../lib';

// Plain names for the CMS categories; anything new falls back to the shared labels, then to its own name.
const LABELS = {
    Backend: 'Backend',
    Frontend: 'Frontend & mobile',
    Database: 'Databases',
    DevOps: 'Cloud & DevOps',
    Other: 'AI & integrations',
    Tools: 'Tools',
};

// Every skill once, under the group the CMS gives it, in the CMS's order. Groups the
// curated list doesn't know about go last.
const groupSkills = (skills, groups) => {
    const known = new Map(groups.map((g) => [g.key, { key: g.key, label: LABELS[g.key] || g.label, items: [] }]));
    const extra = new Map();
    for (const skill of skills) {
        const key = skill.category || 'Other';
        let group = known.get(key) || extra.get(key);
        if (!group) {
            group = { key, label: LABELS[key] || key, items: [] };
            extra.set(key, group);
        }
        group.items.push(skill.name);
    }
    return [...known.values(), ...extra.values()].filter((g) => g.items.length);
};

const Skills = ({ skills, groups }) => {
    const list = groupSkills(skills, groups);
    if (!list.length) return null;
    return (
        <Section id="skills" title="Skills" meta={`${skills.length} tools and technologies`}>
            {list.map((group) => {
                const id = `fo-skills-${slug(group.key)}`;
                return (
                    <Row
                        key={group.key}
                        className="fo-skillrow"
                        side={
                            <h3 className="fo-side-title" id={id}>
                                {group.label}
                            </h3>
                        }
                    >
                        <ul className="fo-skilllist" aria-labelledby={id}>
                            {group.items.map((name) => (
                                <li key={name}>{name}</li>
                            ))}
                        </ul>
                    </Row>
                );
            })}
        </Section>
    );
};

export default Skills;
