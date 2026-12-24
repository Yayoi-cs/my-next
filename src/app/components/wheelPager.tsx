"use client";

import { useEffect } from "react";

/** Wheel events closer together than this belong to one gesture (ms). */
const GESTURE_GAP = 150;

/**
 * One wheel gesture turns one page. CSS scroll snapping alone pulls the page
 * back when a mouse wheel moves it by less than half a screen. Touch input
 * never gets here and keeps the native snapping.
 */
const WheelPager: React.FC = () => {
    useEffect(() => {
        const sections = Array.from(document.querySelectorAll<HTMLElement>("main > section"));
        let lastEvent = -Infinity;
        // what the current gesture has done so far; it never does both
        let used: "list" | "page" | null = null;

        const onWheel = (e: WheelEvent) => {
            if (e.ctrlKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
            // Pages only exist while every section fits on the screen.
            if (innerHeight < 560 || sections.some((s) => s.offsetHeight > innerHeight + 2)) return;

            if (e.timeStamp - lastEvent > GESTURE_GAP) used = null;
            lastEvent = e.timeStamp;

            const list = (e.target as Element).closest(".blog-scroll");
            if (list && used !== "page") {
                const room =
                    e.deltaY < 0
                        ? list.scrollTop
                        : list.scrollHeight - list.clientHeight - list.scrollTop;
                if (room > 1) {
                    used = "list";
                    return;
                }
            }

            e.preventDefault();
            if (used || (e.deltaMode === 0 && Math.abs(e.deltaY) < 4)) return;
            used = "page";

            const tops = sections.map((s) => Math.abs(s.getBoundingClientRect().top));
            const current = tops.indexOf(Math.min(...tops));
            sections[current + Math.sign(e.deltaY)]?.scrollIntoView();
        };

        addEventListener("wheel", onWheel, { passive: false });
        return () => removeEventListener("wheel", onWheel);
    }, []);

    return null;
};

export default WheelPager;
