"use client";
import { useEffect, useRef } from "react";
import { initializeShowcase } from "@/lib/showcase-studio/engine";
import "./website-showcase-studio.css";
export function WebsiteShowcaseStudio() {
    const root = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (!root.current)
            return;
        return initializeShowcase(root.current);
    }, []);
    return (<div ref={root} className="showcase-studio">
      <div className="studio-toolbar">
        {/* <span className="spec">1920 × 1080 · 16:9 · 30 FPS</span> */}
        {/* <div id="connection" className="connection"><span className="dot"/><span id="connectionText">Preparing studio…</span></div> */}
      </div>
    <div className="grid">
            <aside className="card settings">
                <h2>Set up your showcase</h2>
                <div className="field"><label htmlFor="url">Website address</label>
                    <div className="input-wrap"><span className="globe" aria-hidden="true">◎</span><input id="url" type="url" defaultValue="https://devloom.xyz/" placeholder="https://your-website.com" spellCheck="false" autoComplete="url" maxLength={2048}/></div>
                </div>
                <div className="source-tabs" role="group" aria-label="Website source"><button id="autoMode" type="button" aria-pressed="false">Automatic URL</button><button id="imageMode" className="active" type="button" aria-pressed="true">Screenshot</button></div>
                <div id="autoOptions" className="field" hidden>
                    <div className="row"><span className="label">Capture the real
                            page</span><button id="capture" className="small-button" type="button">Capture now ↗</button>
                    </div>
                    <p className="helper">A fresh browser captures the page and loads its images. No iframe or manual screen
                        recording.</p>
                </div>
                <div id="imageOptions" className="field"><label htmlFor="upload">Full-page screenshot</label>
                    <div className="upload-box"><input id="upload" type="file" accept="image/png,image/jpeg,image/webp"/>
                        <p className="helper">Use a tall desktop screenshot. PNG, JPG or WebP, up to 30 MB.</p>
                    </div>
                    <p className="helper" id="imageName">DevLoom sample screenshot is loaded.</p>
                </div>
                <div className="field"><label htmlFor="duration">Video length</label><select id="duration" defaultValue="8">
                        <option value="8">8 seconds · original sequence</option>
                        <option value="12">12 seconds · smoother tour</option>
                        <option value="16">16 seconds · relaxed scroll</option>
                        <option value="24">24 seconds · detailed tour</option>
                    </select></div>
                <div className="field">
                    <div className="row"><label htmlFor="scroll">Scroll through
                            page</label><output id="scrollValue" htmlFor="scroll">80%</output></div><input id="scroll" type="range" min="0" max="100" defaultValue="80" step="5"/>
                    <p className="helper">Long pages move quickly in 8 seconds. Choose a longer video for a slower scroll.
                    </p>
                </div>
                <label className="audio-row"><input id="audio" type="checkbox" defaultChecked/>Ambient music &amp; typing
                    sounds</label>
                <div className="divider"></div>
                <button id="create" className="primary" type="button">Create video <span aria-hidden="true">→</span></button>
                {/* <p className="helper">The animation and recording run automatically. Keep this tab in the foreground.</p> */}
                <div id="standalone" className="standalone" hidden>Checking URL capture availability…</div>
            </aside>
            <section className="workspace" aria-label="Video workspace">
                <div className="card preview-panel">
                    <div className="preview-head"><strong className="preview-title">Live preview</strong>
                        <div className="view-switch" role="group" aria-label="Video presentation">
                            <button id="laptopView" type="button" aria-pressed="true" title="Show the website on a laptop">
                                <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="3" y="3" width="14" height="10" rx="1.5"/><path d="M3 13 1 16h18l-2-3M8 16h4"/></svg>Laptop</button>
                            <button id="browserView" type="button" aria-pressed="false" title="Show a standalone browser window">
                                <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2" y="3" width="16" height="14" rx="2"/><path d="M2 7h16M5 5h.01M8 5h.01"/></svg>Browser</button>
                        </div>
                        <span id="previewTag" className="live-tag">Ready to create</span></div>
                    <div className="canvas-wrap"><canvas id="stage" width="1920" height="1080" aria-label="Cinematic laptop video preview"></canvas>
                        <div id="busy" className="busy-indicator" role="status"><span className="spinner"></span><span id="busyText">Preparing website…</span></div>
                    </div>
                    <div className="progress-track">
                        <div id="progress"></div>
                    </div>
                    <div className="preview-foot">
                        <div className="transport"><button id="preview" className="secondary" type="button">▶
                                Preview</button><button id="stop" className="secondary" type="button" disabled>Stop</button><span className="clock" id="clock">0.0 / 8.0 s</span></div><a id="download" className="download" hidden>↓ Download video</a><button id="sample" className="sample" type="button">Use DevLoom example</button>
                    </div>
                </div>
                <div className="timeline-label"><span>Your sequence</span><span>Click a scene to inspect</span></div>
                <div className="timeline" role="group" aria-label="Scene timeline">
                    <button type="button" className="scene" data-scene="0" aria-pressed="false"><b id="openingScene">01 · Laptop</b><span>0–1 s</span></button>
                    <button type="button" className="scene" data-scene="1" aria-pressed="false"><b>02 · Browser</b><span>1–2 s</span></button>
                    <button type="button" className="scene" data-scene="2" aria-pressed="false"><b>03 · Type URL</b><span>2–3.5 s</span></button>
                    <button type="button" className="scene" data-scene="3" aria-pressed="false"><b>04 · Homepage</b><span>3.5–5 s</span></button>
                    <button type="button" className="scene" data-scene="4" aria-pressed="false"><b>05 · Scroll</b><span id="scrollTiming">5–8 s</span></button>
                </div>
                <div id="status" className="status" role="status" aria-live="polite">Loading the example and preparing your preview…</div>

            </section>
        </div>
        <div className="footer"><span>Screenshot uploads, animation, and recording stay in your browser.</span><span id="formatNote">Export: checking browser support…</span></div>
    
    </div>);
}
