"use client";

import { useCallback, useEffect, useState } from "react";
import { BLOG_BASE, BlogEntry, descriptionFor, fetchBlogEntries } from "@/app/components/blog";

const BlogList: React.FC = () => {
    const [entries, setEntries] = useState<BlogEntry[] | null>(null);
    const [failed, setFailed] = useState(false);

    const load = useCallback((signal?: AbortSignal) => {
        setFailed(false);
        fetchBlogEntries(signal)
            .then(setEntries)
            .catch((err) => {
                if (signal?.aborted) return;
                console.error(err);
                setFailed(true);
            });
    }, []);

    useEffect(() => {
        const ctrl = new AbortController();
        load(ctrl.signal);
        return () => ctrl.abort();
    }, [load]);

    if (failed) {
        return (
            <div className="p-6 md:p-8" role="alert">
                <p>The post list could not be loaded from GitHub.</p>
                <p className="mt-4 flex flex-wrap gap-x-6">
                    <button type="button" onClick={() => load()} className="text-link">
                        Try again
                    </button>
                    <a href={BLOG_BASE} target="_blank" rel="noopener noreferrer" className="text-link">
                        Open blog.reg.rip
                    </a>
                </p>
            </div>
        );
    }

    if (!entries) {
        return (
            <p className="p-6 text-ash md:p-8" role="status">
                Loading posts…
            </p>
        );
    }

    return (
        <div
            className="blog-scroll h-full overflow-y-auto"
            tabIndex={0}
            role="region"
            aria-label="Blog posts, newest first"
        >
            <ul>
                {entries.map((entry) => {
                    const note = descriptionFor(entry);
                    return (
                        <li key={entry.link} className="blog-row border-b border-mist last:border-0">
                            <a
                                href={entry.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block px-5 py-4 hover:bg-petal md:px-8"
                            >
                                <span className="block break-words text-lg font-semibold leading-snug">
                                    {entry.title}
                                </span>
                                {note && <span className="mt-1 block text-sm text-ash">{note}</span>}
                            </a>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
};

export default BlogList;
