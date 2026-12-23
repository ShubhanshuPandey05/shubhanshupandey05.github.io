import { useEffect, useMemo, useState } from 'react';
import api from '../utils/api';
import * as content from './content';
import { byOrder, experienceFrom, prefaceFrom, projectsFrom, skillsFrom } from './live';

const EMPTY = { about: null, socials: [], blogs: [], projects: [], skills: [], experience: [] };

/*
 * The home page’s content for the Fathom and Mosaic designs: the curated copy renders straight away, and live
 * CMS data replaces it as it arrives (the same rules the other designs use).
 */
export const useHomeData = () => {
    const [remote, setRemote] = useState(EMPTY);

    useEffect(() => {
        let alive = true;
        Promise.allSettled([
            api.get('/about'),
            api.get('/social-links'),
            api.get('/blogs'),
            api.get('/projects'),
            api.get('/skills'),
            api.get('/experience'),
        ]).then(([about, socials, blogs, projects, skills, experience]) => {
            if (!alive) return;
            const ok = (r) => (r.status === 'fulfilled' ? r.value.data : null);
            const list = (r) => (Array.isArray(ok(r)) ? ok(r) : []);
            setRemote({
                about: ok(about),
                socials: list(socials),
                blogs: list(blogs),
                projects: list(projects),
                skills: list(skills),
                experience: list(experience),
            });
        });
        return () => {
            alive = false;
        };
    }, []);

    return useMemo(() => {
        const about = remote.about || {};
        const profile = {
            ...content.profile,
            title: about.title || content.profile.title,
            email: about.email || content.profile.email,
            location: about.location || content.profile.location,
            stats: { ...content.profile.stats, ...(about.stats || {}) },
        };
        const projects = projectsFrom(remote.projects);
        const skills = skillsFrom(remote.skills);
        const socials = remote.socials.length ? byOrder(remote.socials) : content.socials;
        const blogs = remote.blogs.filter((b) => b.published !== false);
        const github = socials.find((s) => /github/i.test(s.platform))?.url || content.socials[0].url;
        return {
            profile,
            projects,
            skills,
            socials,
            blogs,
            github,
            experience: experienceFrom(remote.experience),
            preface: prefaceFrom(remote.about),
        };
    }, [remote]);
};
