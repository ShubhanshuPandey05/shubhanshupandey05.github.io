// How a profile is named on the page. The CMS keeps whatever was typed ("Leet Code"); the
// well-known ones are shown the way the services spell themselves.
const KNOWN = [
    [/^git\s*hub$/i, 'GitHub'],
    [/^linked\s*in$/i, 'LinkedIn'],
    [/^leet\s*code$/i, 'LeetCode'],
    [/^(x|twitter)$/i, 'X (Twitter)'],
    [/^stack\s*overflow$/i, 'Stack Overflow'],
];

export const platformName = (platform = '') => {
    const name = String(platform).trim();
    const hit = KNOWN.find(([re]) => re.test(name));
    return hit ? hit[1] : name;
};
