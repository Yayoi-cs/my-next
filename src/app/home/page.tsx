"use client";

import { useEffect, useState } from "react";
import { FaChevronDown } from "react-icons/fa";

import HeaderComponent from "@/app/components/header";
import WorldMap from "@/app/components/splash/worldMap";
import BlogCard from "@/app/components/blogCard";
import ProfileComponent from "@/app/components/profile";
import {
    BlogEntry,
    descriptionFor,
    fetchBlogEntries,
} from "@/app/components/blog";

export default function Home() {
    // ---- live blog feed ----
    const [entries, setEntries] = useState<BlogEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const ctrl = new AbortController();
        fetchBlogEntries(ctrl.signal)
            .then((e) => {
                setEntries(e);
                setError(null);
            })
            .catch((err) => {
                if (err?.name !== "AbortError") setError(err.message ?? "unknown error");
            })
            .finally(() => setLoading(false));
        return () => ctrl.abort();
    }, []);

    return (
        <main className="min-h-screen w-full text-emerald-100">
            <HeaderComponent />

            {/* ================= HERO ================= */}
            <section className="relative h-screen w-full overflow-hidden flex flex-col items-center justify-center">
                <WorldMap className="absolute inset-0 h-full w-full" />
                {/* vignette */}
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,#05080a_95%)]" />

                <div className="relative z-10 flex flex-col items-center px-4 text-center">
                    <h1
                        data-text="pwned by tsune"
                        className="glitch flicker select-none font-extrabold leading-none text-5xl sm:text-7xl md:text-8xl lg:text-9xl"
                    >
                        pwned by tsune
                    </h1>
                </div>

                <a
                    href="#whoami"
                    className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 text-emerald-400/70 hover:text-emerald-300 transition-colors"
                    aria-label="scroll down"
                >
                    <FaChevronDown className="bob" />
                </a>
            </section>

            {/* ================= WHOAMI ================= */}
            <section id="whoami" className="relative w-full px-4 py-24 scroll-mt-20">
                <ProfileComponent />
            </section>

            <div className="mx-auto w-3/4 border-t border-emerald-500/10" />

            {/* ================= BLOG ================= */}
            <section
                id="blog"
                className="relative w-full pb-28 pt-16 scroll-mt-20"
            >
                {/* heading */}
                <div className="flex flex-col items-center">
                    <p className="font-sans font-semibold md:text-3xl text-2xl text-white">Blog</p>
                </div>

                <div className="mt-6 border-t-2 border-t-emerald-500/40" />

                {/* states */}
                {loading && (
                    <div className="flex flex-col items-center mt-6">
                        {Array.from({ length: 4 }).map((_, i) => (
                            <div
                                key={i}
                                className="m-5 h-40 w-4/5 lg:w-1/2 md:w-2/3 animate-pulse rounded-2xl border border-emerald-500/10 bg-emerald-500/5"
                            />
                        ))}
                    </div>
                )}

                {error && !loading && (
                    <div className="mx-auto mt-8 w-4/5 lg:w-1/2 rounded-2xl border border-red-500/30 bg-red-500/5 p-5 font-mono text-sm text-red-300">
                        <p>[!] failed to read blog feed</p>
                        <p className="mt-1 text-red-400/70">{error}</p>
                        <button
                            type="button"
                            onClick={() => window.location.reload()}
                            className="mt-3 rounded border border-red-400/40 px-3 py-1 text-red-200 hover:bg-red-500/10"
                        >
                            ./retry
                        </button>
                    </div>
                )}

                {!loading && !error && (
                    <div className="flex flex-col items-center mt-2" id="blogList">
                        {entries.map((entry, index) => (
                            <div
                                key={entry.topic + index}
                                className="flex w-full justify-center rise"
                                style={{ animationDelay: `${Math.min(index, 12) * 60}ms` }}
                            >
                                <BlogCard
                                    title={entry.title}
                                    description={descriptionFor(entry)}
                                    link={entry.link}
                                    category={entry.category}
                                    topic={entry.topic}
                                    index={index}
                                />
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </main>
    );
}