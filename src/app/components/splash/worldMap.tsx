"use client";

import React, { useEffect, useRef } from "react";
import nextConfig from "../../../../next.config.mjs";

const BasePath = nextConfig.basePath || "";

// lon/lat of the attack origin + targets
const TOKYO = { lon: 139.69, lat: 35.68 };
const TARGETS: { lon: number; lat: number }[] = [
    { lon: -74.0, lat: 40.7 }, // New York
    { lon: -0.12, lat: 51.5 }, // London
    { lon: 37.6, lat: 55.75 }, // Moscow
    { lon: 151.2, lat: -33.87 }, // Sydney
    { lon: -46.63, lat: -23.55 }, // Sao Paulo
    { lon: 18.42, lat: -33.92 }, // Cape Town
    { lon: 116.4, lat: 39.9 }, // Beijing
    { lon: 13.4, lat: 52.52 }, // Berlin
    { lon: -118.24, lat: 34.05 }, // Los Angeles
    { lon: 103.82, lat: 1.35 }, // Singapore
    { lon: 55.27, lat: 25.2 }, // Dubai
    { lon: 77.21, lat: 28.61 }, // New Delhi
    { lon: -99.13, lat: 19.43 }, // Mexico City
    { lon: -58.38, lat: -34.6 }, // Buenos Aires
    { lon: 2.35, lat: 48.86 }, // Paris
    { lon: -3.7, lat: 40.42 }, // Madrid
    { lon: 28.98, lat: 41.01 }, // Istanbul
    { lon: 31.24, lat: 30.04 }, // Cairo
    { lon: 3.38, lat: 6.52 }, // Lagos
    { lon: 72.88, lat: 19.08 }, // Mumbai
    { lon: 121.47, lat: 31.23 }, // Shanghai
    { lon: 126.98, lat: 37.57 }, // Seoul
    { lon: 100.5, lat: 13.76 }, // Bangkok
    { lon: 106.85, lat: -6.21 }, // Jakarta
    { lon: -123.12, lat: 49.28 }, // Vancouver
    { lon: -43.2, lat: -22.91 }, // Rio
    { lon: 174.76, lat: -36.85 }, // Auckland
    { lon: 24.94, lat: 60.17 }, // Helsinki
    { lon: -157.86, lat: 21.31 }, // Honolulu
    { lon: 39.28, lat: -6.79 }, // Dar es Salaam
];

const projU = (lon: number) => (lon + 180) / 360;
const projV = (lat: number) => (90 - lat) / 180;

/**
 * "I hacked the world" — a dotted equirectangular world map with glowing
 * attack arcs and traveling packets radiating out of Tokyo, with ping rings
 * landing on each target city.
 */
const WorldMap: React.FC<{ className?: string }> = ({ className }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        // land points as normalized [u,v] coordinates, computed once
        let land: { u: number; v: number }[] = [];
        type Ping = { x: number; y: number; r: number; life: number };
        let pings: Ping[] = [];

        // each arc carries many in-flight pulses (packets)
        const arcs = TARGETS.map((t, i) => ({
            target: t,
            speed: 0.006 + (i % 4) * 0.0012,
            pulses: [i / TARGETS.length], // seed one, staggered
        }));

        const resize = () => {
            canvas.width = canvas.offsetWidth;
            canvas.height = canvas.offsetHeight;
        };
        resize();

        // sample the land/ocean mask into a dot grid
        const img = new Image();
        const sample = () => {
            if (!img.naturalWidth) return;
            const cols = 360;
            const rows = 180;
            const off = document.createElement("canvas");
            off.width = img.naturalWidth;
            off.height = img.naturalHeight;
            const octx = off.getContext("2d");
            if (!octx) return;
            octx.drawImage(img, 0, 0);
            const data = octx.getImageData(0, 0, off.width, off.height).data;
            const pts: { u: number; v: number }[] = [];
            for (let c = 0; c < cols; c++) {
                for (let r = 0; r < rows; r++) {
                    const u = (c + 0.5) / cols;
                    const v = (r + 0.5) / rows;
                    const ix = Math.floor(u * off.width);
                    const iy = Math.floor(v * off.height);
                    const idx = (iy * off.width + ix) * 4;
                    const lum = (data[idx] + data[idx + 1] + data[idx + 2]) / 3;
                    // specular map: ocean bright, land dark
                    if (lum < 100) pts.push({ u, v });
                }
            }
            land = pts;
        };
        img.onload = sample;
        img.src = BasePath + "/images/earthspec.jpg";
        if (img.complete) sample(); // already cached -> onload won't fire

        const bezier = (
            p0: number,
            p1: number,
            p2: number,
            t: number,
        ): number => {
            const mt = 1 - t;
            return mt * mt * p0 + 2 * mt * t * p1 + t * t * p2;
        };

        let raf = 0;
        const draw = () => {
            raf = requestAnimationFrame(draw);
            const w = canvas.width;
            const h = canvas.height;
            ctx.clearRect(0, 0, w, h);

            // dotted land (neutral grey so the green arcs stand out)
            ctx.fillStyle = "rgba(214, 224, 232, 0.92)";
            for (const p of land) {
                ctx.fillRect(p.u * w, p.v * h, 2, 2);
            }

            const ox = projU(TOKYO.lon) * w;
            const oy = projV(TOKYO.lat) * h;

            // randomly launch new packets so the whole map stays busy
            for (let k = 0; k < 2; k++) {
                if (Math.random() > 0.45) {
                    const arc = arcs[Math.floor(Math.random() * arcs.length)];
                    if (arc.pulses.length < 6) arc.pulses.push(0);
                }
            }

            for (const arc of arcs) {
                const tx = projU(arc.target.lon) * w;
                const ty = projV(arc.target.lat) * h;
                // control point lifted above the chord for an arc
                const cxp = (ox + tx) / 2;
                const cyp = (oy + ty) / 2 - Math.hypot(tx - ox, ty - oy) * 0.32;

                // faint full arc
                ctx.strokeStyle = "rgba(0, 255, 156, 0.1)";
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(ox, oy);
                ctx.quadraticCurveTo(cxp, cyp, tx, ty);
                ctx.stroke();

                // advance every pulse on this arc
                const survivors: number[] = [];
                for (let p of arc.pulses) {
                    p += arc.speed;
                    if (p >= 1) {
                        pings.push({ x: tx, y: ty, r: 0, life: 1 });
                        continue; // packet consumed on impact
                    }
                    survivors.push(p);

                    // bright leading trail behind the head
                    const tail = Math.max(0, p - 0.12);
                    ctx.beginPath();
                    for (let s = tail; s <= p; s += 0.02) {
                        const x = bezier(ox, cxp, tx, s);
                        const y = bezier(oy, cyp, ty, s);
                        if (s === tail) ctx.moveTo(x, y);
                        else ctx.lineTo(x, y);
                    }
                    ctx.strokeStyle = "rgba(0, 255, 156, 0.85)";
                    ctx.lineWidth = 1.6;
                    ctx.shadowColor = "#00ff9c";
                    ctx.shadowBlur = 8;
                    ctx.stroke();
                    ctx.shadowBlur = 0;

                    // packet head
                    const hx = bezier(ox, cxp, tx, p);
                    const hy = bezier(oy, cyp, ty, p);
                    ctx.fillStyle = "#d7ffe9";
                    ctx.beginPath();
                    ctx.arc(hx, hy, 2, 0, Math.PI * 2);
                    ctx.fill();
                }
                arc.pulses = survivors;
            }

            // ping rings at impact
            pings = pings.filter((p) => p.life > 0);
            for (const p of pings) {
                p.r += 0.7;
                p.life -= 0.02;
                ctx.strokeStyle = `rgba(0, 255, 156, ${p.life})`;
                ctx.lineWidth = 1.4;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.stroke();
            }

            // Tokyo origin marker
            ctx.fillStyle = "#d7ffe9";
            ctx.shadowColor = "#00ff9c";
            ctx.shadowBlur = 14;
            ctx.beginPath();
            ctx.arc(ox, oy, 3.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
        };
        raf = requestAnimationFrame(draw);

        window.addEventListener("resize", resize);
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener("resize", resize);
        };
    }, []);

    return <canvas ref={canvasRef} className={className} />;
};

export default WorldMap;
