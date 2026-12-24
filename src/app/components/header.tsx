"use client";

import { useEffect, useState } from "react";

const LINKS = [
    { id: "whoami", label: "whoami" },
    { id: "blog", label: "Blog" },
];

const HeaderComponent: React.FC = () => {
    const [current, setCurrent] = useState("top");

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                // one batch can hold several changes in order; the last one is current
                const seen = entries.filter((e) => e.isIntersecting).pop();
                if (seen) setCurrent(seen.target.id);
            },
            // only the section crossing the middle of the screen counts
            { rootMargin: "-50% 0px -50% 0px" },
        );
        document.querySelectorAll("main > section").forEach((el) => observer.observe(el));
        return () => observer.disconnect();
    }, []);

    return (
        <header className="site-header gutter z-40 flex h-16 w-full items-center justify-between md:h-20">
            <a
                href="#top"
                className="-ml-2 px-2 py-3 text-lg font-bold text-brand"
            >
                tsune
            </a>
            <nav className="-mr-3 flex">
                {LINKS.map(({ id, label }) => (
                    <a
                        key={id}
                        href={`#${id}`}
                        aria-current={current === id ? "true" : undefined}
                        className="px-3 py-3 decoration-2 underline-offset-8 hover:text-brand aria-[current]:text-brand aria-[current]:underline"
                    >
                        {label}
                    </a>
                ))}
            </nav>
        </header>
    );
};

export default HeaderComponent;
