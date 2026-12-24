import { blogData } from "@/app/components/blogData";

export interface BlogEntry {
    /** humanized post title */
    title: string;
    /** absolute url to the rendered post */
    link: string;
    /** top-level section the post lives under */
    category: string;
    /** raw topic file name, e.g. "GreyCTF-2025.md" */
    topic: string;
}

export const BLOG_XML_URL =
    "https://raw.githubusercontent.com/Yayoi-cs/blog/refs/heads/master/Writerside/tsune.tree";

export const BLOG_BASE = "https://blog.reg.rip";

/** "Midnight-CTF-2025-Final.md" -> "Midnight CTF 2025 Final" */
const humanize = (topic: string): string =>
    topic
        .replace(/\.md$/i, "")
        .replace(/-/g, " ")
        .trim();

/** "GreyCTF-2025.md" -> "https://blog.reg.rip/greyctf-2025.html" */
const topicToLink = (topic: string): string =>
    `${BLOG_BASE}/${topic.replace(/\.md$/i, "").toLowerCase()}.html`;

/** static, hand-written descriptions keyed by link (the "nice" copy) */
const descByLink: Record<string, string[]> = blogData.reduce((acc, d) => {
    acc[d.link] = d.description;
    return acc;
}, {} as Record<string, string[]>);

/** hand-written copy if there is any, otherwise the parent section */
export const descriptionFor = (entry: BlogEntry): string | null => {
    const known = descByLink[entry.link];
    if (known?.length) return known.join(" · ");
    return entry.category === entry.title ? null : entry.category;
};

/**
 * Fetch the Writerside .tree XML and flatten it into a newest-first list of
 * blog entries. Each entry is tagged with its top-level section as category.
 */
export const fetchBlogEntries = async (
    signal?: AbortSignal,
): Promise<BlogEntry[]> => {
    const res = await fetch(BLOG_XML_URL, { signal });
    if (!res.ok) throw new Error(`feed unreachable :: HTTP ${res.status}`);

    const xml = await res.text();
    const doc = new DOMParser().parseFromString(xml, "text/xml");

    if (doc.querySelector("parsererror")) {
        throw new Error("feed corrupted :: XML parse failed");
    }

    const root = doc.querySelector("instance-profile");
    if (!root) throw new Error("feed empty :: no instance-profile");

    const entries: BlogEntry[] = [];

    const walk = (el: Element, category: string) => {
        const topic = el.getAttribute("topic");
        if (topic && topic.toLowerCase().endsWith(".md")) {
            entries.push({
                topic,
                title: humanize(topic),
                link: topicToLink(topic),
                category,
            });
        }
        Array.from(el.children)
            .filter((c) => c.tagName === "toc-element")
            .forEach((child) => walk(child, category));
    };

    // top-level elements define the categories
    Array.from(root.children)
        .filter((c) => c.tagName === "toc-element")
        .forEach((top) => {
            const topic = top.getAttribute("topic");
            const category = topic ? humanize(topic) : "misc";
            walk(top, category);
        });

    // feed appends newest at the end -> reverse for newest-first
    return entries.reverse();
};
