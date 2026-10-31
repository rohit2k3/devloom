// Canvas animation, synthesized audio, and recording adapted from Website_Showcase_Studio.
// Kept outside React so frame-by-frame drawing does not trigger component renders.
import { SHOWCASE_TEMPLATES } from './templates';
/** @param {HTMLElement} root */
export function initializeShowcase(root) {
    // Same-origin images keep the recording canvas safe to export.
    const LAPTOP_DATA = '/showcase-studio/laptop.png';
    const DEMO_DATA = '/showcase-studio/devloom-sample.png';
    const $ = id => root.querySelector('[id="' + id + '"]');
    const events = new AbortController();
    let disposed = false;
    const listen = (target, type, listener) => target.addEventListener(type, listener, { signal: events.signal });
    const stage = $('stage'), ctx = stage.getContext('2d', { alpha: false });
    const browserCanvas = document.createElement('canvas');
    browserCanvas.width = 1600;
    browserCanvas.height = 850;
    const b = browserCanvas.getContext('2d', { alpha: false });
    const W = 1920, H = 1080, BW = 1600, BH = 850, TOOLBAR = 104;
    const desktopCanvas = document.createElement('canvas');
    desktopCanvas.width = BW;
    desktopCanvas.height = BH;
    let desktopReady = false, viewMode = 'laptop', inspectedTime = .5;
    let selectedTemplate = SHOWCASE_TEMPLATES[0];
    let rotationDegrees = 0, tabletBezel = 32;
    const templateCopy = {
        midnight: { visible: true, label: '', badge: 'SHOWCASE' },
        editorial: { visible: true, eyebrow: 'WEBSITE / SHOWCASE', headline: 'A closer\nlook.', label: '', footerLeft: '01 / Discover', footerRight: '02 / Explore' },
    };
    let plate, siteImage, demoImage, sourceMode = 'image', capturedURL = '', captureConnected = false, working = false, playing = false;
    let captureError = 'The capture service has not been checked yet. Please retry.';
    let raf = 0, stopTimer = 0, recorder = null, recordingStream = null, audioContext = null, audioBus = null, monitor = null, audioDestination = null, audioNodes = [], exportObjectURL = null;
    let generation = 0, activeController = null, activeURL = 'https://devloom.xyz/', activeDuration = 8, activeScroll = .8, lastScene = -1;
    const clamp = x => Math.max(0, Math.min(1, x));
    const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
    const mix = (a, c, t) => a + (c - a) * t;
    function setStatus(text, kind = '') { $('status').textContent = text; $('status').className = 'status' + (kind ? ' ' + kind : ''); }
    function normalizeURL(value) {
        value = value.trim();
        if (!value)
            throw new Error('Enter a website URL.');
        const u = new URL(/^[a-z][a-z\d+.-]*:/i.test(value) ? value : 'https://' + value);
        if (!['http:', 'https:'].includes(u.protocol) || u.username || u.password)
            throw new Error('Enter a valid HTTP or HTTPS website address.');
        if (u.href.length > 2048)
            throw new Error('Please use a URL shorter than 2048 characters.');
        return u.href;
    }
    function loadImage(src) { return new Promise((resolve, reject) => { const im = new Image(); im.onload = () => resolve(im); im.onerror = () => reject(new Error('This image could not be loaded. Try a PNG or JPG screenshot.')); im.src = src; }); }
    function controls(busy) {
        working = busy;
        for (const id of ['create', 'preview', 'capture', 'url', 'duration', 'scroll', 'audio', 'autoMode', 'imageMode', 'upload', 'sample', 'showcaseRotation', 'tabletBezel', 'showTemplateText'])
            $(id).disabled = busy;
        for (const input of root.querySelectorAll('[data-copy-key]'))
            input.disabled = busy || templateCopy[selectedTemplate.id]?.visible !== true;
        for (const el of root.querySelectorAll('.scene, .view-switch button, [data-template]'))
            el.disabled = busy;
        $('stop').disabled = !busy;
    }
    function setMode(mode) { sourceMode = mode; for (const [id, m] of [['autoMode', 'auto'], ['imageMode', 'image']]) {
        $(id).classList.toggle('active', m === mode);
        $(id).setAttribute('aria-pressed', String(m === mode));
    } $('autoOptions').hidden = mode !== 'auto'; $('imageOptions').hidden = mode !== 'image'; }
    function round(c, x, y, w, h, r, fill, stroke) { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) {
        c.fillStyle = fill;
        c.fill();
    } if (stroke) {
        c.strokeStyle = stroke;
        c.lineWidth = 1.3;
        c.stroke();
    } }
    function line(c, points, color, width = 2) { c.beginPath(); c.moveTo(...points[0]); for (const p of points.slice(1))
        c.lineTo(...p); c.strokeStyle = color; c.lineWidth = width; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
    function text(c, value, x, y, size = 18, color = '#30343b', weight = 400, maxWidth) { c.font = `${weight} ${size}px "Segoe UI", Arial, sans-serif`; c.fillStyle = color; if (maxWidth) c.fillText(value, x, y, maxWidth); else c.fillText(value, x, y); }
    function arrowCursor(c, x, y, ibeam = false) {
        if (ibeam) {
            line(c, [[x, y - 12], [x, y + 12]], '#202124', 1.6);
            line(c, [[x - 4, y - 12], [x + 4, y - 12]], '#202124', 1.6);
            line(c, [[x - 4, y + 12], [x + 4, y + 12]], '#202124', 1.6);
            return;
        }
        c.save();
        c.translate(x, y);
        c.beginPath();
        c.moveTo(0, 0);
        for (const p of [[0, 29], [8, 22], [14, 34], [20, 31], [13, 19], [24, 19]])
            c.lineTo(...p);
        c.closePath();
        c.fillStyle = '#fff';
        c.strokeStyle = '#22262b';
        c.lineWidth = 1.5;
        c.shadowColor = '#0003';
        c.shadowBlur = 3;
        c.fill();
        c.stroke();
        c.restore();
    }
    function scrollEase(x) { x = clamp(x); const r = .16; if (x < r)
        return x * x / (2 * r * (1 - r)); if (x > 1 - r)
        return 1 - (1 - x) ** 2 / (2 * r * (1 - r)); return (x - r / 2) / (1 - r); }
    function drawDesktop() {
        if (desktopReady)
            return;
        const d = desktopCanvas.getContext('2d');
        const bg = d.createLinearGradient(0, 0, BW, BH);
        bg.addColorStop(0, '#111c40');
        bg.addColorStop(.5, '#263e75');
        bg.addColorStop(1, '#9986af');
        d.fillStyle = bg;
        d.fillRect(0, 0, BW, BH);
        for (const [x, y, r, color] of [[1170, 680, 800, '#777fe0'], [1280, 790, 610, '#9aa6f1'], [1300, 880, 440, '#c4c6f6']]) {
            const glow = d.createRadialGradient(x, y, r * .35, x, y, r);
            glow.addColorStop(0, color);
            glow.addColorStop(.78, color);
            glow.addColorStop(1, '#1c275b00');
            d.fillStyle = glow;
            d.beginPath();
            d.arc(x, y, r, 0, Math.PI * 2);
            d.fill();
        }
        d.fillStyle = '#10182d55';
        d.fillRect(0, 0, BW, 32);
        text(d, 'Desktop', 24, 22, 16, '#fff', 600);
        text(d, 'File     Edit     View     Window', 120, 22, 15, '#ffffffc9');
        text(d, 'Fri   9:41 AM', 1450, 22, 15, '#fff');
        round(d, 594, 759, 412, 70, 20, '#ffffff25', '#ffffff35');
        const colors = ['#5ea4f5', '#7c83ea', '#e7b882', '#78bdb0', '#dadff0', '#9c9eae'];
        colors.forEach((color, i) => { const x = 610 + i * 65; round(d, x, 771, 48, 46, 12, color); round(d, x + 11, 782, 26, 21, 5, '#ffffffa0'); if (i === 0)
            line(d, [[x + 11, 791], [x + 37, 791]], '#4383cc', 2); });
        desktopReady = true;
    }
    function drawNewTab() {
        const bg = b.createLinearGradient(0, TOOLBAR, BW, BH);
        bg.addColorStop(0, '#f7f8fc');
        bg.addColorStop(1, '#eceff8');
        b.fillStyle = bg;
        b.fillRect(0, TOOLBAR, BW, BH - TOOLBAR);
        text(b, 'Gmail', 1372, 147, 15, '#626979');
        text(b, 'Images', 1431, 147, 15, '#626979');
        for (let y = 0; y < 3; y++)
            for (let x = 0; x < 3; x++)
                round(b, 1523 + x * 7, 134 + y * 7, 3, 3, 1, '#70798b');
        let gx = 648;
        for (const [letter, color] of [['G', '#4285f4'], ['o', '#ea4335'], ['o', '#fbbc05'], ['g', '#4285f4'], ['l', '#34a853'], ['e', '#ea4335']]) {
            text(b, letter, gx, 350, 88, color, 500);
            gx += b.measureText(letter).width - 1;
        }
        b.save();
        b.shadowColor = '#34457415';
        b.shadowBlur = 20;
        b.shadowOffsetY = 4;
        round(b, 432, 396, 736, 60, 30, '#fff');
        b.restore();
        b.beginPath();
        b.arc(462, 424, 8, 0, Math.PI * 2);
        b.strokeStyle = '#8b93a4';
        b.lineWidth = 2;
        b.stroke();
        line(b, [[468, 431], [474, 437]], '#8b93a4', 2);
        text(b, 'Search Google or type a URL', 495, 433, 18, '#9097a5');
        for (const [i, label, color] of [[0, 'Your website', '#6c7bd2'], [1, 'Inspiration', '#b98c75'], [2, 'Workspace', '#5caa9c'], [3, 'Add shortcut', '#939bb2']]) {
            const x = 599 + i * 134;
            round(b, x, 502, 48, 48, 17, '#e3e7f2');
            if (i === 3) {
                line(b, [[x + 17, 526], [x + 31, 526]], color);
                line(b, [[x + 24, 519], [x + 24, 533]], color);
            }
            else {
                round(b, x + 14, 516, 20, 20, 5, color);
                line(b, [[x + 19, 526], [x + 29, 526]], '#fff', 2);
            }
            b.save();
            b.textAlign = 'center';
            text(b, label, x + 24, 578, 14, '#6d7588');
            b.restore();
        }
    }
    function drawBrowser(t) {
        b.clearRect(0, 0, BW, BH);
        b.fillStyle = '#fff';
        b.fillRect(0, 0, BW, BH);
        drawNewTab();
        b.fillStyle = '#dfe3ed';
        b.fillRect(0, 0, BW, 46);
        round(b, 12, 8, 288, 44, 12, '#fff');
        // Deterministic browser chrome is included in both preview and export.
        round(b, 28, 20, 18, 18, 6, t >= 3.62 ? '#6575d8' : '#e9edf5');
        if (t >= 3.62) {
            text(b, new URL(activeURL).hostname[0].toUpperCase(), 32, 34, 13, '#fff', 600);
        }
        else {
            b.beginPath();
            b.arc(37, 29, 6, 0, Math.PI * 2);
            b.strokeStyle = '#7e8a9d';
            b.lineWidth = 1.5;
            b.stroke();
            line(b, [[31, 29], [43, 29]], '#7e8a9d', 1);
        }
        let tab = t >= 3.62 ? new URL(activeURL).hostname : 'New Tab';
        if (tab.length > 24)
            tab = tab.slice(0, 22) + '…';
        text(b, tab, 57, 35, 16, '#465065');
        line(b, [[273, 25], [281, 33]], '#788193', 1.5);
        line(b, [[281, 25], [273, 33]], '#788193', 1.5);
        line(b, [[326, 23], [326, 35]], '#687286', 1.5);
        line(b, [[320, 29], [332, 29]], '#687286', 1.5);
        line(b, [[1472, 27], [1484, 27]], '#697286', 1);
        round(b, 1520, 21, 11, 11, 2, null, '#697286');
        line(b, [[1569, 22], [1579, 32]], '#697286', 1);
        line(b, [[1579, 22], [1569, 32]], '#697286', 1);
        b.fillStyle = '#fff';
        b.fillRect(0, 46, BW, 58);
        line(b, [[28, 68], [20, 76], [28, 84]], '#657085', 1.8);
        line(b, [[20, 76], [38, 76]], '#657085', 1.8);
        line(b, [[64, 68], [72, 76], [64, 84]], '#c1c6d2', 1.8);
        line(b, [[54, 76], [72, 76]], '#c1c6d2', 1.8);
        b.beginPath();
        b.arc(104, 76, 8, .8, 5.7);
        b.strokeStyle = '#657085';
        b.lineWidth = 1.8;
        b.stroke();
        line(b, [[111, 67], [113, 74], [106, 73]], '#657085', 1.5);
        const focused = t >= 2.035 && t < 3.5;
        if (focused) {
            round(b, 137, 53, 1303, 44, 23, '#e9edff');
        }
        round(b, 140, 56, 1297, 38, 19, focused ? '#fff' : '#f0f2f7', focused ? '#9aaaf4' : null);
        line(b, [[155, 70], [169, 70]], '#7d8799', 1.5);
        line(b, [[155, 81], [169, 81]], '#7d8799', 1.5);
        round(b, 158, 67, 5, 6, 3, '#f0f2f7', '#7d8799');
        round(b, 163, 78, 5, 6, 3, '#f0f2f7', '#7d8799');
        const chars = t >= 3.5 ? activeURL.length : Math.floor(clamp((t - 2.17) / 1.12) * (activeURL.length - 1)) + (t >= 2.17 ? 1 : 0);
        const typed = activeURL.slice(0, Math.max(0, chars));
        b.save();
        b.beginPath();
        b.rect(184, 58, 1187, 34);
        b.clip();
        // Long addresses pan inside the omnibox while typing, just as real text fields do.
        b.font = '19px "Segoe UI", Arial, sans-serif';
        const typedW = b.measureText(typed).width;
        const shift = Math.max(0, typedW - 1162);
        text(b, typed || (focused ? '' : 'Search Google or type a URL'), 187 - shift, 82, typed ? 19 : 17, typed ? '#344057' : '#949cac');
        if (focused && (Math.floor(t * 3) % 2 === 0 || (t > 2.17 && t < 3.33)))
            line(b, [[188 + typedW - shift, 64], [188 + typedW - shift, 86]], '#5362e8', 1.5);
        b.restore();
        const star = [];
        for (let i = 0; i < 10; i++) {
            const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 4 : 9;
            star.push([1408 + r * Math.cos(a), 76 + r * Math.sin(a)]);
        }
        star.push(star[0]);
        line(b, star, '#7d8799', 1.3);
        line(b, [[1467, 68], [1473, 68], [1473, 64], [1479, 64], [1479, 68], [1485, 68], [1485, 84], [1467, 84], [1467, 68]], '#7d8799', 1.5);
        round(b, 1513, 63, 26, 26, 13, '#e9ecf7');
        text(b, 'S', 1521, 81, 15, '#7785bc', 600);
        for (const y of [70, 76, 82])
            round(b, 1571, y - 1, 2.5, 2.5, 1.25, '#6d768a');
        line(b, [[0, 103.5], [BW, 103.5]], '#e5e8ef', 1);
        if (t >= 3.59 && siteImage) {
            b.fillStyle = '#fff';
            b.fillRect(0, TOOLBAR, BW, BH - TOOLBAR);
            const visibleHeight = (BH - TOOLBAR) * siteImage.width / BW;
            const maxOffset = Math.max(0, siteImage.height - visibleHeight);
            const offset = scrollEase((t - 5) / (activeDuration - 5 - .15)) * activeScroll * maxOffset;
            const alpha = ease((t - 3.59) / .2);
            b.save();
            b.globalAlpha = alpha;
            b.beginPath();
            b.rect(0, TOOLBAR, BW, BH - TOOLBAR);
            b.clip();
            // The source image is never stretched vertically. Short pages leave white space below.
            const cropH = Math.min(visibleHeight, siteImage.height - offset);
            if (cropH > 0)
                b.drawImage(siteImage, 0, offset, siteImage.width, cropH, 0, TOOLBAR, BW, cropH * BW / siteImage.width);
            b.restore();
            b.fillStyle = '#f4f5f7';
            b.fillRect(BW - 7, TOOLBAR, 7, BH - TOOLBAR);
            const thumb = Math.min(BH - TOOLBAR, Math.max(30, (BH - TOOLBAR) * visibleHeight / siteImage.height));
            const y = TOOLBAR + (BH - TOOLBAR - thumb) * (maxOffset ? offset / maxOffset : 0);
            round(b, BW - 6, y, 4, thumb, 2, '#b4bac3');
        }
        else if (t >= 3.5) {
            b.fillStyle = '#6575e8';
            b.fillRect(0, TOOLBAR, BW * clamp((t - 3.5) / .09), 2);
        }
        if (focused && typed) {
            b.save();
            b.shadowColor = '#27375920';
            b.shadowBlur = 18;
            b.shadowOffsetY = 8;
            round(b, 140, 101, 1297, 100, 14, '#fff', '#e7eaf2');
            b.restore();
            round(b, 153, 113, 1271, 44, 8, '#f0f3ff');
            text(b, '↗', 172, 143, 22, '#7181c8');
            b.save();
            b.beginPath();
            b.rect(208, 114, 1140, 42);
            b.clip();
            text(b, typed, 210 - shift, 141, 18, '#4a5877');
            b.restore();
            text(b, 'Visit website', 210, 183, 15, '#949cac');
            text(b, 'Enter ↵', 1337, 141, 14, '#8f98ad');
        }
        if (t >= 1.52 && t < 3.55) {
            const p = ease((t - 1.52) / .49);
            arrowCursor(b, mix(890, 343, p), mix(330, 76, p), t >= 2.035);
        }
        const shine = b.createLinearGradient(0, 0, BW, BH);
        shine.addColorStop(0, 'rgba(255,255,255,.025)');
        shine.addColorStop(1, 'rgba(255,255,255,.006)');
        b.fillStyle = shine;
        b.fillRect(0, 0, BW, BH);
    }
    function drawDisplay(source) {
        // Two affine triangles fit the photograph's tapered screen without stepped edges.
        const sx = W / 1672, sy = H / 941;
        const tl = [365 * sx, 127 * sy], tr = [1304 * sx, 127 * sy], bl = [356 * sx, 632 * sy], br = [1314 * sx, 632 * sy];
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(...tl);
        ctx.lineTo(...tr);
        ctx.lineTo(...br);
        ctx.lineTo(...bl);
        ctx.closePath();
        ctx.clip();
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(...tl);
        ctx.lineTo(tr[0] + 1, tr[1] + 1);
        ctx.lineTo(bl[0] + 1, bl[1] + 1);
        ctx.closePath();
        ctx.clip();
        ctx.transform((tr[0] - tl[0]) / BW, 0, (bl[0] - tl[0]) / BH, (bl[1] - tl[1]) / BH, tl[0], tl[1]);
        ctx.drawImage(source, 0, 0);
        ctx.restore();
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(...tr);
        ctx.lineTo(...br);
        ctx.lineTo(...bl);
        ctx.closePath();
        ctx.clip();
        const a = (br[0] - bl[0]) / BW;
        ctx.transform(a, 0, (br[0] - tr[0]) / BH, (br[1] - tr[1]) / BH, tr[0] - a * BW, tr[1]);
        ctx.drawImage(source, 0, 0);
        ctx.restore();
        ctx.restore();
    }
    function drawBrowserScene(t) {
        const bg = ctx.createLinearGradient(0, 0, W, H);
        bg.addColorStop(0, '#e8eaf6');
        bg.addColorStop(.5, '#f0eff7');
        bg.addColorStop(1, '#d9ddf1');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);
        const glow = ctx.createRadialGradient(1420, 230, 0, 1420, 230, 1100);
        glow.addColorStop(0, '#b5bdf24d');
        glow.addColorStop(1, '#b5bdf200');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, W, H);
        const focus = ease((t - 1) / 1) * (1 - ease((t - 3.52) / .93));
        const z = 1 + .46 * focus;
        ctx.save();
        applyPresentationRotation();
        ctx.translate(W / 2, H / 2);
        ctx.scale(z, z);
        ctx.translate(-mix(960, 800, focus), -mix(540, 350, focus));
        const x = 138, y = 112, width = 1644, height = width * BH / BW;
        ctx.save();
        ctx.shadowColor = '#333c7030';
        ctx.shadowBlur = 65;
        ctx.shadowOffsetY = 28;
        round(ctx, x, y, width, height, 18, '#fff');
        ctx.restore();
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(x, y, width, height, 18);
        ctx.clip();
        drawBrowser(t);
        ctx.drawImage(browserCanvas, x, y, width, height);
        ctx.restore();
        round(ctx, x, y, width, height, 18, null, '#ffffffb3');
        ctx.restore();
    }
    function drawTemplateBackground() {
        const background = ctx.createLinearGradient(0, 0, W, H);
        selectedTemplate.colors.forEach((color, index) => background.addColorStop(index / 2, color));
        ctx.fillStyle = background;
        ctx.fillRect(0, 0, W, H);
    }
    function glow(x, y, radius, color) {
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, color);
        gradient.addColorStop(1, color.slice(0, 7) + '00');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, W, H);
    }
    function applyPresentationRotation() {
        ctx.translate(W / 2, H / 2);
        ctx.rotate(rotationDegrees * Math.PI / 180);
        ctx.translate(-W / 2, -H / 2);
    }
    function drawEditorialHeadline(value) {
        if (!value) return;
        let size = 88, lines = [];
        while (true) {
            ctx.font = `600 ${size}px "Segoe UI", Arial, sans-serif`;
            lines = [];
            for (const paragraph of value.split('\n')) {
                let current = '';
                for (const word of paragraph.split(/\s+/)) {
                    const next = current ? `${current} ${word}` : word;
                    if (current && ctx.measureText(next).width > 480) { lines.push(current); current = word; }
                    else current = next;
                }
                lines.push(current);
            }
            if (size <= 20 || lines.length * size * 1.12 <= 260) break;
            size -= 2;
        }
        ctx.save(); ctx.beginPath(); ctx.rect(110, 270, 480, 280); ctx.clip();
        lines.forEach((value, index) => text(ctx, value, 110, 278 + size + index * size * 1.12, size, '#3b2b25', 600, 480));
        ctx.restore();
    }
    function drawFloatingTemplate(t) {
        drawTemplateBackground();
        const layout = selectedTemplate.layout;
        const copy = templateCopy[selectedTemplate.id];
        let x = 166, y = 135, width = 1588;
        if (layout === 'aurora') {
            glow(380 + Math.sin(t * .3) * 90, 200, 900, '#a5b4fcaa');
            glow(1570, 890, 850, '#5eead499');
            y += Math.sin(t * .65) * 13;
        }
        if (layout === 'midnight') {
            glow(1500, 180, 1100, '#6366f166');
            ctx.save();
            ctx.strokeStyle = '#ffffff0b';
            ctx.lineWidth = 1;
            for (let gx = 0; gx <= W; gx += 80) line(ctx, [[gx, 0], [gx, H]], '#ffffff0b', 1);
            for (let gy = 0; gy <= H; gy += 80) line(ctx, [[0, gy], [W, gy]], '#ffffff0b', 1);
            ctx.restore();
            if (copy.visible) {
                text(ctx, copy.label || new URL(activeURL).hostname.toUpperCase(), 170, 85, 21, '#c7d2fe', 500, 1200);
                if (copy.badge) {
                    ctx.font = '600 12px "Segoe UI", Arial, sans-serif';
                    const badgeWidth = Math.min(300, ctx.measureText(copy.badge).width + 28);
                    const badgeX = 1754 - badgeWidth;
                    round(ctx, badgeX, 65, badgeWidth, 25, 12, '#ffffff0a', '#818cf866');
                    text(ctx, copy.badge, badgeX + 14, 82, 12, '#c7d2fe', 600, badgeWidth - 28);
                }
            }
        }
        if (layout === 'editorial') {
            x = 650; y = 215; width = 1180;
            round(ctx, 48, 48, W - 96, H - 96, 0, null, '#b59a7b66');
            if (copy.visible) {
                text(ctx, copy.eyebrow, 115, 170, 20, '#8c6b52', 500, 480);
                drawEditorialHeadline(copy.headline);
                line(ctx, [[115, 570], [240, 570]], '#b77955', 3);
                text(ctx, copy.label || new URL(activeURL).hostname, 115, 625, 30, '#795a48', 400, 480);
                text(ctx, copy.footerLeft, 115, 935, 18, '#8c6b52', 500, 220);
                text(ctx, copy.footerRight, 360, 935, 18, '#8c6b52', 500, 220);
            }
        }
        const height = width * BH / BW;
        const focus = ease((t - 1) / 1) * (1 - ease((t - 3.52) / .93));
        ctx.save();
        applyPresentationRotation();
        ctx.translate(W / 2, H / 2);
        ctx.scale(1 + .35 * focus, 1 + .35 * focus);
        ctx.translate(-mix(W / 2, x + width * .43, focus), -mix(H / 2, y + height * .2, focus));
        ctx.save();
        ctx.shadowColor = layout === 'midnight' ? '#818cf877' : '#55413b30';
        ctx.shadowBlur = layout === 'midnight' ? 50 : 65;
        ctx.shadowOffsetY = layout === 'midnight' ? 0 : 30;
        round(ctx, x - 2, y - 2, width + 4, height + 4, 20, layout === 'midnight' ? '#818cf8' : '#ffffff');
        ctx.restore();
        ctx.save();
        ctx.beginPath(); ctx.roundRect(x, y, width, height, 18); ctx.clip();
        drawBrowser(t);
        ctx.drawImage(browserCanvas, x, y, width, height);
        ctx.restore();
        ctx.restore();
    }
    function drawDeviceTemplate(t) {
        drawTemplateBackground();
        const tablet = viewMode === 'tablet';
        glow(1450, 260, 1000, tablet ? '#ffffff99' : '#e0e7ff99');
        const focus = ease((t - 1) / 1) * (1 - ease((t - 3.52) / .93));
        const zoom = 1 + .24 * focus;
        ctx.save();
        applyPresentationRotation();
        ctx.translate(W / 2, H / 2);
        ctx.scale(zoom, zoom);
        ctx.translate(-mix(W / 2, 900, focus), -mix(H / 2, 300, focus));
        const tabletWidth = 1350, tabletScreenWidth = tabletWidth - tabletBezel * 2;
        const tabletHeight = tabletScreenWidth * BH / BW + tabletBezel * 2;
        const tabletY = (H - tabletHeight) / 2;
        const frame = tablet
            ? { x: 285, y: tabletY, width: tabletWidth, height: tabletHeight, radius: Math.min(58, tabletBezel + 28), sx: 285 + tabletBezel, sy: tabletY + tabletBezel, sw: tabletScreenWidth }
            : { x: 195, y: 70, width: 1530, height: 846, radius: 28, sx: 219, sy: 94, sw: 1482 };
        if (!tablet) {
            const metal = ctx.createLinearGradient(800, 0, 1120, 0);
            metal.addColorStop(0, '#94a3b8'); metal.addColorStop(.5, '#e2e8f0'); metal.addColorStop(1, '#94a3b8');
            round(ctx, 875, 880, 170, 128, 12, metal);
            ctx.save(); ctx.shadowColor = '#33415530'; ctx.shadowBlur = 25; ctx.shadowOffsetY = 14;
            round(ctx, 745, 995, 430, 24, 12, metal);
            ctx.restore();
        }
        ctx.save();
        ctx.shadowColor = '#1e293b40'; ctx.shadowBlur = 65; ctx.shadowOffsetY = 30;
        round(ctx, frame.x, frame.y, frame.width, frame.height, frame.radius, '#24272e', '#555963');
        ctx.restore();
        const screenHeight = frame.sw * BH / BW;
        ctx.save();
        ctx.beginPath(); ctx.roundRect(frame.sx, frame.sy, frame.sw, screenHeight, tablet ? Math.max(8, frame.radius - tabletBezel) : 8); ctx.clip();
        drawDesktop();
        ctx.drawImage(desktopCanvas, frame.sx, frame.sy, frame.sw, screenHeight);
        if (t >= 1) {
            drawBrowser(t);
            ctx.globalAlpha = ease((t - 1) / .25);
            ctx.drawImage(browserCanvas, frame.sx, frame.sy, frame.sw, screenHeight);
        }
        ctx.restore();
        if (tablet) {
            const cameraSize = Math.min(8, tabletBezel / 3);
            round(ctx, frame.x + tabletBezel / 2 - cameraSize / 2, H / 2 - cameraSize / 2, cameraSize, cameraSize, cameraSize / 2, '#0b1220', '#475569');
            round(ctx, frame.x + frame.width - tabletBezel / 2 - 2, H / 2 - 40, 4, 80, 2, '#636773');
        }
        else {
            round(ctx, 955, 78, 10, 10, 5, '#0b1220', '#475569');
            round(ctx, 945, 891, 30, 5, 3, '#64748b');
        }
        ctx.restore();
    }
    function drawFrame(t) {
        if (!plate)
            return;
        inspectedTime = t;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        if (viewMode === 'monitor' || viewMode === 'tablet') {
            drawDeviceTemplate(t);
            return;
        }
        if (viewMode === 'browser') {
            if (selectedTemplate.layout === 'classic') drawBrowserScene(t);
            else drawFloatingTemplate(t);
            return;
        }
        let z, cx, cy;
        if (t < 1) {
            z = mix(1, 1.11, ease(t));
            cx = 960;
            cy = mix(540, 465, ease(t));
        }
        else if (t < 2) {
            const p = ease(t - 1);
            z = mix(1.11, 2.25, p);
            cx = mix(960, 855, p);
            cy = mix(465, 330, p);
        }
        else if (t < 3.52) {
            z = 2.25;
            cx = 855;
            cy = 330;
        }
        else if (t < 4.45) {
            const p = ease((t - 3.52) / .93);
            z = mix(2.25, 1.47, p);
            cx = mix(855, 960, p);
            cy = mix(330, 450, p);
        }
        else {
            const p = clamp((t - 4.45) / (activeDuration - 4.45));
            z = mix(1.47, 1.50, p);
            cx = 960;
            cy = 450;
        }
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.fillStyle = '#fafafa';
        ctx.fillRect(0, 0, W, H);
        ctx.save();
        applyPresentationRotation();
        ctx.translate(W / 2, H / 2);
        ctx.scale(z, z);
        ctx.translate(-cx, -cy);
        ctx.drawImage(plate, 0, 0, W, H);
        drawDesktop();
        drawDisplay(desktopCanvas);
        if (t >= 1) {
            drawBrowser(t);
            ctx.save();
            ctx.globalAlpha = ease((t - 1) / .25);
            drawDisplay(browserCanvas);
            ctx.restore();
        }
        ctx.restore();
    }
    function updateTimeline(t) { const scene = t < 1 ? 0 : t < 2 ? 1 : t < 3.5 ? 2 : t < 5 ? 3 : 4; if (scene !== lastScene) {
        lastScene = scene;
        root.querySelectorAll('.scene').forEach((el, i) => { el.classList.toggle('active', i === scene); el.setAttribute('aria-pressed', String(i === scene)); });
    } $('clock').textContent = `${t.toFixed(1)} / ${activeDuration.toFixed(1)} s`; $('progress').style.width = `${100 * clamp(t / activeDuration)}%`; }
    function inspectScene(t) {
        if (working || !plate || !siteImage)
            return;
        try {
            activeURL = normalizeURL($('url').value);
        }
        catch (e) {
            setStatus(e.message, 'error');
            return;
        }
        activeDuration = Number($('duration').value);
        activeScroll = Number($('scroll').value) / 100;
        drawFrame(t);
        updateTimeline(t);
    }
    function invalidateExport(message) {
        if (!exportObjectURL) return;
        $('download').hidden = true;
        $('sample').hidden = false;
        $('previewTag').textContent = 'Ready to create';
        setStatus(message);
    }
    function syncTemplateOptions() {
        $('tabletOptions').hidden = viewMode !== 'tablet';
        const copy = templateCopy[selectedTemplate.id];
        $('templateTextOptions').hidden = !copy;
        $('showTemplateText').checked = copy?.visible === true;
        for (const field of root.querySelectorAll('[data-copy-field]')) {
            field.hidden = !copy || !(field.dataset.copyField in copy);
        }
        for (const input of root.querySelectorAll('[data-copy-key]')) {
            input.value = copy?.[input.dataset.copyKey] || '';
            input.disabled = working || copy?.visible !== true;
        }
    }
    function setTemplate(id) {
        if (working)
            return;
        const template = SHOWCASE_TEMPLATES.find(item => item.id === id);
        if (!template) return;
        const changed = selectedTemplate.id !== template.id;
        selectedTemplate = template;
        viewMode = template.view;
        for (const view of ['laptop', 'browser', 'monitor', 'tablet']) {
            $(`${view}View`)?.setAttribute('aria-pressed', String(viewMode === view));
        }
        root.querySelectorAll('[data-template]').forEach(button => {
            button.setAttribute('aria-pressed', String(button.dataset.template === id));
        });
        $('templateDescription').textContent = template.description;
        $('openingScene').textContent = `01 · ${{ laptop: 'Laptop', browser: 'Window', monitor: 'Monitor', tablet: 'Tablet' }[viewMode]}`;
        stage.setAttribute('aria-label', `${template.name} video preview`);
        syncTemplateOptions();
        if (changed) invalidateExport(`${template.name} selected. Create a new video to export this template.`);
        inspectScene(inspectedTime);
    }
    function setView(mode) {
        const templates = { laptop: 'studio-laptop', browser: 'classic-browser', monitor: 'desktop-monitor', tablet: 'tablet' };
        setTemplate(templates[mode]);
    }
    function chooseMime() { if (typeof MediaRecorder === 'undefined')
        return ''; return ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1', 'video/webm;codecs=vp8,opus', 'video/webm;codecs=vp9,opus', 'video/webm'].find(v => MediaRecorder.isTypeSupported(v)) || ''; }
    async function ensureAudio() {
        if (!audioContext) {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC)
                throw new Error('Audio is not supported by this browser. Turn off audio and try again.');
            audioContext = new AC();
            audioBus = audioContext.createGain();
            audioBus.gain.value = .85;
            monitor = audioContext.createGain();
            monitor.gain.value = .7;
            audioDestination = audioContext.createMediaStreamDestination();
            audioBus.connect(audioDestination);
            audioBus.connect(monitor);
            monitor.connect(audioContext.destination);
        }
        await audioContext.resume();
    }
    function stopAudio() { for (const node of audioNodes) {
        try {
            node.stop();
        }
        catch { }
    } audioNodes = []; }
    function scheduleAudio(start, length, url) {
        stopAudio();
        const ac = audioContext;
        function env(g, at, amp, attack, release) { g.gain.setValueAtTime(.00001, at); g.gain.exponentialRampToValueAtTime(Math.max(.00002, amp), at + attack); g.gain.exponentialRampToValueAtTime(.00001, at + release); }
        for (const [freq, gain] of [[130.8128, .024], [195.9977, .018], [261.6256, .012], [329.6276, .009], [392, .005]]) {
            const o = ac.createOscillator(), g = ac.createGain();
            o.type = 'sine';
            o.frequency.value = freq;
            o.connect(g);
            g.connect(audioBus);
            g.gain.setValueAtTime(.00001, start);
            g.gain.linearRampToValueAtTime(gain, start + .7);
            g.gain.setValueAtTime(gain, start + length - .65);
            g.gain.linearRampToValueAtTime(0, start + length);
            o.start(start);
            o.stop(start + length);
            audioNodes.push(o);
        }
        function click(at, type = 'key', i = 0) {
            const n = Math.floor(ac.sampleRate * .095), buffer = ac.createBuffer(1, n, ac.sampleRate), data = buffer.getChannelData(0);
            let prev = 0;
            for (let j = 0; j < n; j++) {
                const t = j / ac.sampleRate, noise = Math.random() * 2 - 1;
                data[j] = (noise - .7 * prev) * Math.exp(-t / (type === 'click' ? .0028 : .0045));
                if (type === 'key' && t > .022)
                    data[j] += .35 * noise * Math.exp(-(t - .022) / .004);
                prev = noise;
            }
            const s = ac.createBufferSource(), g = ac.createGain();
            s.buffer = buffer;
            g.gain.value = type === 'enter' ? .13 : .10;
            s.connect(g);
            g.connect(audioBus);
            s.start(at);
            audioNodes.push(s);
            const o = ac.createOscillator(), og = ac.createGain();
            o.frequency.value = type === 'enter' ? 145 : type === 'click' ? 1400 : 190 + (i % 5) * 35;
            o.connect(og);
            og.connect(audioBus);
            env(og, at, type === 'enter' ? .16 : .08, .001, type === 'enter' ? .05 : .035);
            o.start(at);
            o.stop(at + .08);
            audioNodes.push(o);
        }
        click(start + 2.035, 'click');
        for (let i = 0; i < url.length; i++)
            click(start + 2.17 + (url.length > 1 ? i / (url.length - 1) : 0) * 1.12, 'key', i);
        click(start + 3.5, 'enter');
    }
    async function checkCaptureService(signal = events.signal) {
        let responseReceived = false;
        try {
            const response = await fetch('/api/showcase/health', {
                cache: 'no-store',
                signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]),
            });
            responseReceived = true;
            if (!response.ok) {
                let detail = '';
                try {
                    const body = await response.json();
                    const message = body?.message || body?.error;
                    if (typeof message === 'string') detail = message;
                } catch { }
                throw new Error(`Capture service returned HTTP ${response.status}. ${detail || 'Check the DevLoom server and reverse-proxy logs for the underlying error.'}`);
            }
            let data;
            try { data = await response.json(); }
            catch { throw new Error(`Capture service returned HTTP ${response.status}, but its response was not valid JSON. Check the server and reverse-proxy configuration.`); }
            if (!data || typeof data !== 'object')
                throw new Error('Capture service returned invalid health data. Check the DevLoom server logs.');
            captureConnected = data.ok === true && data.service === 'showcase-local-capture';
            captureError = data.message || 'The capture service is unavailable. Check the DevLoom server and retry.';
        }
        catch (e) {
            captureConnected = false;
            captureError = responseReceived
                ? e.message || 'The capture service returned an invalid response. Check the DevLoom server logs.'
                : `Could not reach the URL capture service. Check that DevLoom is running and retry. ${e.message || ''}`;
        }
        if (disposed || signal.aborted)
            return;
        const connectionText = $('connectionText');
        if (connectionText)
            connectionText.textContent = captureConnected ? 'URL capture ready' : 'Screenshot mode';
        $('connection')?.classList.toggle('connected', captureConnected);
        $('standalone').hidden = captureConnected;
        if (!captureConnected)
            $('standalone').textContent = captureError;
    }
    async function captureWebsite(force = false) {
        const url = normalizeURL($('url').value);
        $('url').value = url;
        if (!force && capturedURL === url && siteImage)
            return;
        $('busy').classList.add('visible');
        $('busyText').textContent = 'Checking URL capture…';
        const controller = new AbortController();
        activeController = controller;
        const timeout = setTimeout(() => controller.abort(), 90000);
        try {
            if (!captureConnected)
                await checkCaptureService(controller.signal);
            if (disposed || controller.signal.aborted)
                throw new DOMException('Cancelled', 'AbortError');
            if (!captureConnected)
                throw new Error(captureError);
            $('busyText').textContent = 'Opening website & loading page images…';
            setStatus('Capturing the real website. This usually takes 10–25 seconds; complex pages may take longer.');
            const response = await fetch('/api/showcase/capture', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url }), signal: controller.signal });
            let data;
            try {
                data = await response.json();
            }
            catch {
                throw new Error('Website capture returned an invalid response. Try again or upload a screenshot.');
            }
            if (!response.ok)
                throw new Error(data.error || 'Website capture failed.');
            const image = await loadImage(data.image);
            if (disposed || controller.signal.aborted)
                throw new DOMException('Cancelled', 'AbortError');
            siteImage = image;
            capturedURL = url;
            $('imageName').textContent = `Captured ${image.width} × ${image.height} pixels`;
            activeURL = url;
            activeDuration = Number($('duration').value);
            activeScroll = Number($('scroll').value) / 100;
            drawFrame(4.6);
            updateTimeline(4.6);
            setStatus(`Website captured: ${data.title || new URL(url).hostname}. ${image.width} × ${image.height} pixels.${data.truncated ? ' Capture limited to the first 24,000 pixels.' : ''}`, 'success');
        }
        catch (e) {
            if (e.name === 'AbortError')
                throw new Error('Capture was cancelled or timed out. You can retry, or upload a screenshot.');
            throw e;
        }
        finally {
            clearTimeout(timeout);
            if (activeController === controller)
                activeController = null;
            $('busy').classList.remove('visible');
        }
    }
    function releaseRecording() { if (recordingStream) {
        recordingStream.getTracks().forEach(t => t.stop());
        recordingStream = null;
    } }
    function cleanupRun() { cancelAnimationFrame(raf); clearTimeout(stopTimer); playing = false; stopAudio(); $('previewTag').textContent = 'Ready to create'; controls(false); }
    function finish() {
        drawFrame(activeDuration);
        updateTimeline(activeDuration);
        playing = false;
        clearTimeout(stopTimer);
        cancelAnimationFrame(raf);
        stopAudio();
        if (recorder && recorder.state !== 'inactive') {
            recorder.stop();
            $('previewTag').textContent = 'Finishing video…';
        }
        else {
            cleanupRun();
            setStatus('Preview complete. Select Create video to save this sequence.', 'success');
        }
    }
    function cancelRun(reason = 'Stopped. You can preview or create a new video.') {
        generation++;
        activeController?.abort();
        cancelAnimationFrame(raf);
        clearTimeout(stopTimer);
        playing = false;
        stopAudio();
        if (recorder) {
            const cancelledRecorder = recorder;
            recorder = null;
            cancelledRecorder.ondataavailable = null;
            cancelledRecorder.onstop = null;
            cancelledRecorder.onerror = null;
            if (cancelledRecorder.state !== 'inactive')
                cancelledRecorder.stop();
        }
        releaseRecording();
        controls(false);
        $('busy').classList.remove('visible');
        $('previewTag').textContent = 'Ready to create';
        setStatus(reason);
    }
    async function startRun(record) {
        const token = ++generation;
        let startedRecorder = null;
        try {
            const url = normalizeURL($('url').value);
            $('url').value = url;
            if (!plate || !siteImage)
                throw new Error('Images are still loading. Please wait a moment.');
            if (record && (!stage.captureStream || !chooseMime()))
                throw new Error('Video recording is unavailable. Open the studio in desktop Chrome or Edge.');
            controls(true);
            const withAudio = $('audio').checked;
            // Resume audio immediately inside the click gesture, before the network request.
            if (withAudio)
                await ensureAudio();
            if (sourceMode === 'auto')
                await captureWebsite();
            if (token !== generation)
                return;
            activeURL = url;
            activeDuration = Number($('duration').value);
            activeScroll = Number($('scroll').value) / 100;
            lastScene = -1;
            drawFrame(0);
            updateTimeline(0);
            const chunks = [];
            if (record) {
                const mime = chooseMime();
                recordingStream = stage.captureStream(30);
                if (withAudio) {
                    const audioTrack = audioDestination.stream.getAudioTracks()[0];
                    if (audioTrack)
                        recordingStream.addTrack(audioTrack.clone());
                }
                startedRecorder = new MediaRecorder(recordingStream, { mimeType: mime, videoBitsPerSecond: 8000000, audioBitsPerSecond: 192000 });
                recorder = startedRecorder;
                startedRecorder.ondataavailable = e => { if (e.data.size)
                    chunks.push(e.data); };
                startedRecorder.onerror = e => { if (token === generation)
                    cancelRun(`Recording failed: ${e.error?.message || 'browser encoder error'}. Try Chrome or Edge.`); };
                startedRecorder.onstop = () => {
                    if (token !== generation)
                        return;
                    const blob = new Blob(chunks, { type: startedRecorder.mimeType || mime });
                    if (!blob.size) {
                        cleanupRun();
                        setStatus('The browser produced an empty recording. Please try again.', 'error');
                        releaseRecording();
                        recorder = null;
                        return;
                    }
                    if (exportObjectURL)
                        URL.revokeObjectURL(exportObjectURL);
                    exportObjectURL = URL.createObjectURL(blob);
                    const ext = blob.type.includes('mp4') ? 'mp4' : 'webm';
                    const a = $('download');
                    a.href = exportObjectURL;
                    a.download = `${new URL(activeURL).hostname.replace(/[^a-z0-9.-]/gi, '_')}-${selectedTemplate.id}-showcase-${activeDuration}s.${ext}`;
                    a.textContent = `↓ Download ${ext.toUpperCase()}`;
                    a.hidden = false;
                    $('sample').hidden = true;
                    releaseRecording();
                    recorder = null;
                    cleanupRun();
                    $('previewTag').textContent = 'Video ready';
                    setStatus(`Your ${activeDuration}-second 1080p video is ready (${(blob.size / 1048576).toFixed(1)} MB, ${ext.toUpperCase()}). Click Download to save it.`, 'success');
                };
            }
            playing = true;
            $('previewTag').textContent = record ? '● Recording' : 'Playing preview';
            setStatus(record ? 'Recording the scene and synchronized audio. Keep this tab visible until it finishes.' : `Playing preview with the ${selectedTemplate.name} template.`);
            const lead = .06, begin = performance.now() + lead * 1000;
            if (withAudio)
                scheduleAudio(audioContext.currentTime + lead, activeDuration, activeURL);
            // Capture starts after a short lead so the audio and camera share the same start.
            if (record) {
                await new Promise(r => setTimeout(r, lead * 1000));
                if (token !== generation)
                    return;
                startedRecorder.start(250);
            }
            function tick(now) { if (!playing || token !== generation)
                return; const t = clamp((now - begin) / 1000 / activeDuration) * activeDuration; drawFrame(t); updateTimeline(t); if (t >= activeDuration) {
                finish();
                return;
            } raf = requestAnimationFrame(tick); }
            raf = requestAnimationFrame(tick);
            stopTimer = setTimeout(() => { if (playing && token === generation)
                finish(); }, activeDuration * 1000 + (record ? 10 : lead * 1000 + 10));
        }
        catch (e) {
            if (token !== generation)
                return;
            if (startedRecorder && startedRecorder.state !== 'inactive') {
                startedRecorder.onstop = null;
                startedRecorder.stop();
            }
            releaseRecording();
            recorder = null;
            cleanupRun();
            setStatus(e.message || String(e), 'error');
        }
    }
    listen($('create'), 'click', () => startRun(true));
    listen($('preview'), 'click', () => startRun(false));
    listen($('stop'), 'click', () => cancelRun());
    listen($('capture'), 'click', async () => { const token = ++generation; controls(true); try {
        await captureWebsite(true);
    }
    catch (e) {
        if (token === generation)
            setStatus(e.message, 'error');
    }
    finally {
        if (token === generation)
            controls(false);
    } });
    listen($('autoMode'), 'click', () => setMode('auto'));
    listen($('imageMode'), 'click', () => setMode('image'));
    listen($('laptopView'), 'click', () => setView('laptop'));
    listen($('browserView'), 'click', () => setView('browser'));
    listen($('monitorView'), 'click', () => setView('monitor'));
    listen($('tabletView'), 'click', () => setView('tablet'));
    listen($('showcaseRotation'), 'input', () => {
        rotationDegrees = Math.max(-20, Math.min(20, Number($('showcaseRotation').value) || 0));
        $('rotationValue').textContent = `${rotationDegrees}°`;
        invalidateExport('Rotation changed. Create a new video to export these settings.');
        inspectScene(inspectedTime);
    });
    listen($('tabletBezel'), 'input', () => {
        tabletBezel = Math.max(8, Math.min(80, Number($('tabletBezel').value) || 32));
        $('tabletBezelValue').textContent = `${tabletBezel} px`;
        invalidateExport('Tablet bezel changed. Create a new video to export these settings.');
        inspectScene(inspectedTime);
    });
    listen($('showTemplateText'), 'change', () => {
        const copy = templateCopy[selectedTemplate.id];
        if (!copy) return;
        copy.visible = $('showTemplateText').checked;
        syncTemplateOptions();
        invalidateExport('Captions changed. Create a new video to export these settings.');
        inspectScene(inspectedTime);
    });
    root.querySelectorAll('[data-copy-key]').forEach(input => listen(input, 'input', () => {
        const copy = templateCopy[selectedTemplate.id];
        if (!copy || !(input.dataset.copyKey in copy)) return;
        copy[input.dataset.copyKey] = input.value;
        invalidateExport('Template text changed. Create a new video to export these settings.');
        inspectScene(inspectedTime);
    }));
    root.querySelectorAll('[data-template]').forEach(button => listen(button, 'click', () => setTemplate(button.dataset.template)));
    root.querySelectorAll('.scene').forEach(el => listen(el, 'click', () => {
        const times = [.5, 1.45, 2.8, 4.6, Math.min(activeDuration - .3, 6.5)];
        inspectScene(times[Number(el.dataset.scene)]);
    }));
    listen($('duration'), 'change', () => { activeDuration = Number($('duration').value); $('scrollTiming').textContent = `5–${activeDuration} s`; inspectScene(Math.min(inspectedTime, activeDuration)); });
    listen($('scroll'), 'input', () => { $('scrollValue').textContent = $('scroll').value + '%'; inspectScene(inspectedTime); });
    listen($('url'), 'change', () => inspectScene(inspectedTime));
    listen($('sample'), 'click', () => { siteImage = demoImage; capturedURL = ''; $('url').value = 'https://devloom.xyz/'; activeURL = 'https://devloom.xyz/'; setMode('image'); $('imageName').textContent = `DevLoom sample screenshot is loaded (${demoImage.naturalWidth} × ${demoImage.naturalHeight} pixels).`; inspectScene(4.6); setStatus('DevLoom sample selected. Preview it, or select Create video to record.'); });
    listen($('upload'), 'change', async () => {
        const file = $('upload').files[0];
        if (!file)
            return;
        if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
            setStatus('Please select a PNG, JPG or WebP image.', 'error');
            return;
        }
        if (file.size > 30 * 1048576) {
            setStatus('Please use an image smaller than 30 MB.', 'error');
            return;
        }
        const objectURL = URL.createObjectURL(file);
        controls(true);
        try {
            siteImage = await loadImage(objectURL);
            capturedURL = '';
            activeURL = normalizeURL($('url').value);
            $('imageName').textContent = `${file.name} · ${siteImage.width} × ${siteImage.height}`;
            drawFrame(4.6);
            updateTimeline(4.6);
            setStatus('Screenshot ready. The URL in the address bar comes from the Website address field.', 'success');
        }
        catch (e) {
            setStatus(e.message, 'error');
        }
        finally {
            URL.revokeObjectURL(objectURL);
            controls(false);
        }
    });
    listen(document, 'visibilitychange', () => { if (document.hidden && playing)
        cancelRun('Recording stopped because this tab was hidden. Keep the studio in the foreground and create it again for smooth camera motion.'); });
    listen(window, 'beforeunload', () => { activeController?.abort(); stopAudio(); if (exportObjectURL)
        URL.revokeObjectURL(exportObjectURL); });
    controls(true);
    (async () => {
        try {
            [plate, demoImage] = await Promise.all([loadImage(LAPTOP_DATA), loadImage(DEMO_DATA)]);
            if (disposed)
                return;
            siteImage = demoImage;
            $('imageName').textContent = `DevLoom sample screenshot is loaded (${demoImage.naturalWidth} × ${demoImage.naturalHeight} pixels).`;
            setMode('image');
            drawFrame(.5);
            updateTimeline(.5);
            controls(false);
            setStatus('The DevLoom example is ready. Preview it, create a video, or upload your own full-page screenshot.');
        }
        catch (e) {
            if (disposed)
                return;
            setStatus(e.message, 'error');
            return;
        }
        const mime = chooseMime();
        $('formatNote').textContent = mime ? `Export: ${mime.includes('mp4') ? 'MP4' : 'WebM'} · native browser encoder` : 'Recording unavailable in this browser';
        await checkCaptureService();
    })();
    return () => {
        disposed = true;
        events.abort();
        cancelRun();
        if (exportObjectURL)
            URL.revokeObjectURL(exportObjectURL);
        if (audioContext)
            void audioContext.close();
    };
}
