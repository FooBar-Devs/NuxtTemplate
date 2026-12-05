// Fuzzy matching for the runner (and anything else that filters by typed text).
// Case- and accent-insensitive ("cvjece" finds "cvijeće"), substring matches rank above scattered ones,
// matches at word starts rank higher, and every word of the query must match.

// lower case, without diacritics (č ć ž š đ ⇒ c c z s d)
export const normalizeSearch = (text: string) =>
    text.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase();

const WORD_BREAK = /[\s\-_/.:,()[\]]/;

// score of one query word in one text: -1 = no match, higher = better
function wordScore(word: string, text: string): number {
    const index = text.indexOf(word);
    if (index !== -1) {
        const atWordStart = index === 0 || WORD_BREAK.test(text[index - 1]!);
        return 1000 + (atWordStart ? 300 : 0) - index * 2 - (text.length - word.length) * 0.5;
    }

    // characters in order, not necessarily adjacent (e.g. "tmtm" in "tamna tema")
    let from = 0;
    let previous = -2;
    let streak = 0;
    let score = 0;
    for (const char of word) {
        const found = text.indexOf(char, from);
        if (found === -1) return -1;
        streak = found === previous + 1 ? streak + 1 : 0;
        const atWordStart = found === 0 || WORD_BREAK.test(text[found - 1]!);
        score += 10 + streak * 6 + (atWordStart ? 20 : 0) - Math.min(found - from, 12);
        previous = found;
        from = found + 1;
    }
    return score;
}

// best score of the query across fields (the first field, e.g. the title, counts most); -1 = no match
export function fuzzyScore(query: string, fields: Array<string | undefined>): number {
    const words = normalizeSearch(query).split(/\s+/).filter(Boolean);
    if (!words.length) return 0;
    const texts = fields.filter((field): field is string => !!field).map(normalizeSearch);

    let total = 0;
    for (const word of words) {
        let best = -1;
        texts.forEach((text, i) => {
            const score = wordScore(word, text);
            if (score >= 0) best = Math.max(best, score * (i === 0 ? 1 : 0.6));
        });
        if (best < 0) return -1;
        total += best;
    }
    return total;
}
