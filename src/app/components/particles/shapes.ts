import { LAND_COLS, LAND_MASK, LAND_ROWS } from "./landMask";

/** One point of a shape: position, tone (0 = light, 1 = dark), arc parameter. */
type Point = [x: number, y: number, z: number, tone: number, arc: number];

/** Marks a point that is not part of an attack arc. */
const NO_ARC = -1;

/** Tone of a surplus particle that is not drawn. */
const HIDDEN = -1;

const TOKYO: [number, number] = [139.69, 35.68];
const TARGETS: [lon: number, lat: number][] = [
    [-74.0, 40.7], // New York
    [-0.12, 51.5], // London
    [37.6, 55.75], // Moscow
    [151.2, -33.87], // Sydney
    [18.42, -33.92], // Cape Town
    [116.4, 39.9], // Beijing
    [13.4, 52.52], // Berlin
    [-118.24, 34.05], // Los Angeles
    [103.82, 1.35], // Singapore
    [55.27, 25.2], // Dubai
    [77.21, 28.61], // New Delhi
    [2.35, 48.86], // Paris
    [28.98, 41.01], // Istanbul
    [31.24, 30.04], // Cairo
    [72.88, 19.08], // Mumbai
    [121.47, 31.23], // Shanghai
    [126.98, 37.57], // Seoul
    [100.5, 13.76], // Bangkok
    [106.85, -6.21], // Jakarta
    [174.76, -36.85], // Auckland
    [24.94, 60.17], // Helsinki
    [-157.86, 21.31], // Honolulu
    [39.28, -6.79], // Dar es Salaam
];

/** Longitude that faces the viewer when the globe is at rest. */
const FRONT_LON = 142;

const toSphere = (lon: number, lat: number): [number, number, number] => {
    const a = ((lon - FRONT_LON) * Math.PI) / 180;
    const b = (lat * Math.PI) / 180;
    return [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)];
};

/** Unit globe: evenly spread land dots plus dotted arcs leaving Tokyo. */
const globe = (count: number): Point[] => {
    const points: Point[] = [];

    const perArc = Math.floor((count * 0.14) / TARGETS.length);
    const from = toSphere(...TOKYO);
    TARGETS.forEach((target, i) => {
        const to = toSphere(...target);
        const angle = Math.acos(from[0] * to[0] + from[1] * to[1] + from[2] * to[2]);
        for (let k = 0; k < perArc; k++) {
            const t = k / (perArc - 1);
            const a = Math.sin((1 - t) * angle) / Math.sin(angle);
            const b = Math.sin(t * angle) / Math.sin(angle);
            const lift = 1 + 0.16 * angle * Math.sin(Math.PI * t);
            points.push([
                (from[0] * a + to[0] * b) * lift,
                (from[1] * a + to[1] * b) * lift,
                (from[2] * a + to[2] * b) * lift,
                1,
                // integer part: arc index (de-syncs the pulses), fraction: position
                i + t * 0.999,
            ]);
        }
    });

    const bits = atob(LAND_MASK);
    const isLand = (lon: number, lat: number) => {
        const c = Math.min(LAND_COLS - 1, Math.floor(((lon + 180) / 360) * LAND_COLS));
        const r = Math.min(LAND_ROWS - 1, Math.floor(((90 - lat) / 180) * LAND_ROWS));
        const i = r * LAND_COLS + c;
        return (bits.charCodeAt(i >> 3) >> (i & 7)) & 1;
    };

    // Fibonacci lattice; roughly a third of the sphere passes the land test.
    const want = count - points.length;
    const total = Math.floor(want / 0.34);
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < total; i++) {
        const y = 1 - (2 * (i + 0.5)) / total;
        const lon = (((i * golden * 180) / Math.PI) % 360) - 180;
        const lat = (Math.asin(y) * 180) / Math.PI;
        if (isLand(lon, lat)) points.push([...toSphere(lon, lat), 0.45, NO_ARC]);
    }
    return points;
};

/**
 * Open laptop, two units wide: keyboard deck in the xz plane and a screen
 * leaning back from the hinge. `s` is the dot spacing.
 */
const laptopAt = (s: number): Point[] => {
    const points: Point[] = [];
    const range = (a: number, b: number, step: number) => {
        const n = Math.max(1, Math.round((b - a) / step));
        return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
    };
    type Plot = (u: number, v: number, tone: number) => void;

    const HINGE = -0.68;
    const LEAN = 0.3;
    const deck =
        (y: number): Plot =>
        (u, v, tone) =>
            points.push([u, y, v, tone, NO_ARC]);
    // u runs across the screen, v up from the hinge
    const screen =
        (back: number): Plot =>
        (u, v, tone) =>
            points.push([
                u,
                0.03 + v * Math.cos(LEAN) + back * Math.sin(LEAN),
                HINGE - v * Math.sin(LEAN) - back * Math.cos(LEAN),
                tone,
                NO_ARC,
            ]);

    const fill = (plot: Plot, u0: number, u1: number, v0: number, v1: number, step: number, tone: number) => {
        for (const u of range(u0, u1, step)) for (const v of range(v0, v1, step)) plot(u, v, tone);
    };
    /** Outline of a rectangle with rounded corners. */
    const frame = (plot: Plot, u0: number, u1: number, v0: number, v1: number, r: number, tone: number) => {
        const step = s * 0.7;
        for (const u of range(u0 + r, u1 - r, step)) {
            plot(u, v0, tone);
            plot(u, v1, tone);
        }
        for (const v of range(v0 + r, v1 - r, step)) {
            plot(u0, v, tone);
            plot(u1, v, tone);
        }
        for (const t of range(0, Math.PI / 2, step / r)) {
            const c = r * (1 - Math.cos(t));
            const d = r * (1 - Math.sin(t));
            plot(u0 + c, v0 + d, tone);
            plot(u1 - c, v0 + d, tone);
            plot(u0 + c, v1 - d, tone);
            plot(u1 - c, v1 - d, tone);
        }
    };

    // deck: top face, rim and underside
    const top = deck(0);
    fill(top, -0.96, 0.96, -0.62, 0.64, s * 2.2, 0.1);
    for (const y of range(-0.07, 0, s)) frame(deck(y), -1, 1, HINGE, 0.7, 0.07, 0.8);

    // keyboard: four rows of keys, then a row with the space bar
    const KEYS = 13;
    const PITCH = 1.76 / KEYS;
    const GAP = 0.03;
    for (let row = 0; row < 5; row++) {
        const v = -0.55 + row * 0.145;
        const key = (from: number, span: number) => {
            const u = -0.88 + from * PITCH;
            fill(top, u + GAP / 2, u + span * PITCH - GAP / 2, v, v + 0.145 - GAP, s, 0.75);
        };
        if (row < 4) for (let k = 0; k < KEYS; k++) key(k, 1);
        else {
            for (const k of [0, 1, 2, 9, 10, 11, 12]) key(k, 1);
            key(3, 6);
        }
    }
    frame(top, -0.32, 0.32, 0.25, 0.62, 0.04, 0.9); // trackpad

    // lid: bezel, back and display
    const front = screen(0);
    for (const back of range(0, 0.04, s)) frame(screen(back), -1, 1, 0.02, 1.32, 0.07, 0.9);
    frame(front, -0.93, 0.93, 0.1, 1.25, 0.03, 0.6);
    fill(front, -0.9, 0.9, 0.13, 1.22, s * 2.2, 0.1);

    // a shell prompt: chevron and cursor
    const thick = [-0.024, -0.012, 0, 0.012, 0.024];
    for (const t of range(0, 1, s * 3))
        for (const d of thick) {
            front(-0.66 + t * 0.24 + d, 0.98 - t * 0.2, 1);
            front(-0.66 + t * 0.24 + d, 0.58 + t * 0.2, 1);
        }
    fill(front, -0.3, 0.06, 0.56, 0.61, s * 0.7, 1);

    return points.map(([x, y, z, tone, arc]) => [x, y - 0.42, z + 0.1, tone, arc]);
};

/**
 * Graphics card seen from the fan side: shroud with two fans, slot bracket on
 * the left and the edge connector below.
 */
const graphicsCard = (): Point[] => {
    const s = 0.026;
    const points: Point[] = [];
    const add = (x: number, y: number, z: number, tone: number) =>
        points.push([x, y, z, tone, NO_ARC]);
    /** Evenly spaced positions from a to b, both included. */
    const range = (a: number, b: number, step: number) => {
        const n = Math.max(1, Math.round((b - a) / step));
        return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
    };
    const circle = (cx: number, cy: number, r: number, z: number, step: number, tone: number) => {
        const n = Math.max(1, Math.round((2 * Math.PI * r) / step));
        for (let i = 0; i < n; i++) {
            const t = (i / n) * 2 * Math.PI;
            add(cx + Math.cos(t) * r, cy + Math.sin(t) * r, z, tone);
        }
    };
    const outline = (w: number, h: number, z: number, step: number, tone: number) => {
        for (const x of range(-w, w, step)) {
            add(x, -h, z, tone);
            add(x, h, z, tone);
        }
        for (const y of range(-h, h, step).slice(1, -1)) {
            add(-w, y, z, tone);
            add(w, y, z, tone);
        }
    };

    const W = 0.98;
    const H = 0.46;
    const FRONT = 0.13;
    const FANS = [-0.475, 0.475];
    const FAN_R = 0.38;

    // shroud: front face around the fans, and its sides
    for (const x of range(-W, W, s * 1.5).slice(1, -1))
        for (const y of range(-H, H, s * 1.5).slice(1, -1))
            if (FANS.every((cx) => Math.hypot(x - cx, y) > FAN_R + s)) add(x, y, FRONT, 0.25);
    outline(W, H, FRONT, s * 0.7, 1);
    for (const z of range(-FRONT, FRONT, s * 1.8).slice(1, -1)) outline(W, H, z, s * 1.2, 0.5);
    outline(W, H, -FRONT, s * 0.8, 0.8);

    // fans
    const BLADES = 9;
    for (const cx of FANS) {
        circle(cx, 0, FAN_R, FRONT, s * 0.6, 1);
        circle(cx, 0, FAN_R - 0.025, FRONT - 0.02, s, 0.6);
        for (const r of range(0, 0.1, s * 0.8)) circle(cx, 0, r, FRONT, s * 0.8, 0.9);
        for (let b = 0; b < BLADES; b++)
            for (const r of range(0.135, 0.335, s * 0.75)) {
                // swept back towards the tip, with a clear gap between blades
                const start = (b / BLADES) * 2 * Math.PI - (r - 0.135) * 3;
                const span = ((2 * Math.PI) / BLADES) * 0.62;
                for (const t of range(0, span, (s * 0.75) / r)) {
                    const a = start + t;
                    add(cx + Math.cos(a) * r, Math.sin(a) * r, FRONT - 0.03, 0.7);
                }
            }
    }

    // slot bracket
    for (const y of range(-H - 0.14, H + 0.06, s))
        for (const z of range(-FRONT - 0.02, FRONT + 0.04, s)) add(-W - 0.05, y, z, 0.75);

    // edge connector: gold fingers with a key notch
    const FINGERS = 15;
    for (let i = 0; i < FINGERS; i++) {
        if (i === 3) continue;
        const x = -0.72 + i * 0.062;
        for (const dx of [-0.017, 0, 0.017])
            for (const y of range(-H - 0.11, -H - 0.02, s * 0.7)) add(x + dx, y, -FRONT + 0.04, 0.9);
    }

    return points;
};

/** Widen the dot spacing until a shape fits the particle budget. */
const fit = (shapeAt: (spacing: number) => Point[], spacing: number, count: number): Point[] => {
    let points = shapeAt(spacing);
    while (points.length > count) {
        spacing *= 1.05;
        points = shapeAt(spacing);
    }
    return points;
};

export const FLOATS_PER_VERTEX = 14;

/**
 * Interleaved vertex data, one row per particle:
 * globe.xyz laptop.xyz card.xyz  tone(globe, laptop, card)  arc  random
 */
export const buildVertices = (count: number): Float32Array => {
    const shapes = [globe(count), fit(laptopAt, 0.011, count), graphicsCard()].map((points) => {
        // Spread any surplus particles evenly over the shape, hidden so that they
        // don't darken the dot they share. Then order by x so that each particle
        // travels a short way instead of crossing the screen.
        let previous = -1;
        const filled = Array.from({ length: count }, (_, i): Point => {
            const at = Math.floor((i * points.length) / count);
            const [x, y, z, tone, arc] = points[at];
            const surplus = at === previous;
            previous = at;
            return [x, y, z, surplus ? HIDDEN : tone, arc];
        });
        return filled.sort((a, b) => a[0] - b[0]);
    });

    const data = new Float32Array(count * FLOATS_PER_VERTEX);
    for (let i = 0; i < count; i++) {
        const o = i * FLOATS_PER_VERTEX;
        shapes.forEach((points, k) => {
            const p = points[i];
            data.set([p[0], p[1], p[2]], o + k * 3);
            data[o + 9 + k] = p[3];
        });
        data[o + 12] = shapes[0][i][4];
        data[o + 13] = Math.random();
    }
    return data;
};
