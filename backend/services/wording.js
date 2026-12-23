import About from '../models/About.js';

// The site introduces Shubhanshu as a software engineer. His résumé and the older profile
// say "backend engineer", so the text that introduces him goes through here: the profile's
// title and bio, and the summary of every résumé that syncs. Job titles, skills and project
// descriptions don't, because there "backend" is a fact about the work.

const BACKEND = 'back[\\s-]?end';

// Gives `word` the capitals of `sample`: "Backend" makes "Software", "BACKEND" makes "SOFTWARE".
const like = (sample, word) => {
    if (sample === sample.toUpperCase()) return word.toUpperCase();
    return sample[0] === sample[0].toUpperCase() ? word[0].toUpperCase() + word.slice(1) : word;
};

export const asSoftwareEngineer = (text) =>
    String(text || '')
        // "backend engineer", "Back-end Developer", "backend software engineers". Not
        // "Backend Engineer Intern", which is a job he held under that title.
        .replace(
            new RegExp(`\\b(${BACKEND}) (?:software )?(engineer|developer)(s?)\\b(?! intern)`, 'gi'),
            (_, backend, noun, plural) => `${like(backend, 'software')} ${like(noun, 'engineer')}${plural}`
        )
        // "backend roles", "backend and forward-deployed engineering roles"
        .replace(
            new RegExp(`\\b${BACKEND}(?=(?:(?:,? |/)(?:(?:and|or|&) )?[\\w-]+){0,4} (?:roles?|positions?)\\b)`, 'gi'),
            (backend) => like(backend, 'software')
        );

const OLD_SUBTITLES = ['Building scalable & robust server-side architectures', 'Building scalable server-side solutions'];

// Rewords the stored profile and returns how it read before. Text written by hand stays as
// it is, apart from the phrases above.
export const rewordProfile = async () => {
    const about = await About.findOne();
    if (!about) return null;
    const before = { title: about.title, subtitle: about.subtitle, bio: about.bio };

    about.title = asSoftwareEngineer(about.title);
    if (OLD_SUBTITLES.includes(about.subtitle)) about.subtitle = new About().subtitle;
    about.bio = asSoftwareEngineer(about.bio).replace(
        'I work in Python (FastAPI) and Node.js, PostgreSQL and MongoDB',
        'I work across the stack: Python (FastAPI) and Node.js, React and Flutter, PostgreSQL and MongoDB'
    );
    await about.save();
    return before;
};
