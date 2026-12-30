const PATTERN = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+.*)?$/;

/**
 * @param {string} version - A version such as 2.25.0 or 2.26.0-beta.5.
 * @returns {{ numbers: number[], pre: string[] }|null} Its parts, or null if it is not a version.
 */
function parse(version) {
    const match = PATTERN.exec(version ?? '');
    return match && {
        numbers: [Number(match[1]), Number(match[2]), Number(match[3])],
        pre: match[4] ? match[4].split('.') : []
    };
}

/**
 * Orders two versions as semver does: a prerelease comes before its release.
 *
 * @param {string} a - The first version.
 * @param {string} b - The second version.
 * @returns {number} Negative, zero or positive.
 */
function compareVersions(a, b) {
    const x = parse(a);
    const y = parse(b);
    if (!x || !y) {
        throw new Error(`playcanvas-jolt: "${x ? b : a}" is not a version.`);
    }
    for (let i = 0; i < 3; i++) {
        if (x.numbers[i] !== y.numbers[i]) {
            return x.numbers[i] - y.numbers[i];
        }
    }
    if (!x.pre.length || !y.pre.length) {
        return y.pre.length - x.pre.length;
    }
    for (let i = 0; i < Math.max(x.pre.length, y.pre.length); i++) {
        const p = x.pre[i];
        const q = y.pre[i];
        if (p === q) continue;
        if (p === undefined) return -1;
        if (q === undefined) return 1;
        const pNumber = /^\d+$/.test(p);
        const qNumber = /^\d+$/.test(q);
        if (pNumber && qNumber) return Number(p) - Number(q);
        if (pNumber !== qNumber) return pNumber ? -1 : 1;
        return p < q ? -1 : 1;
    }
    return 0;
}

/**
 * @param {string} version - The version to check.
 * @param {{ min: string, max: string }} range - The range, both ends included.
 * @returns {boolean} True if the version is in the range.
 */
function inRange(version, range) {
    return compareVersions(version, range.min) >= 0 && compareVersions(version, range.max) <= 0;
}

export { compareVersions, inRange, parse };
