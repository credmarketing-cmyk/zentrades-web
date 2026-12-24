'use client';
// ZenFire landing page: "asset tracking" spotlight (dark section). The visual is
// a 15-second muted loop built in HTML/CSS from the motion storyboard:
// spreadsheet scroll -> which one is due? -> building view -> unit 47 overdue ->
// scanned and inspected -> logo and button. It only runs while on screen, and
// holds on the final "inspected" frame for people who prefer reduced motion.
import React, { useEffect, useRef, useState } from 'react';

const STAGES = [
  { ms: 3000, cap: '600 extinguishers. 12 buildings.' },
  { ms: 2000, cap: 'Which one is due?' },
  { ms: 3000, cap: 'Every unit, floor by floor.' },
  { ms: 3000, cap: 'Unit 47. Overdue.' },
  { ms: 2000, cap: 'Scanned. Inspected. Next due date set.' },
  { ms: 2000, cap: 'Every unit keeps its own due date. Book a demo.' },
];
const ALT =
  'ZenFire fire extinguisher tracking software showing each unit’s due date by floor, with an overdue unit scanned and inspected.';

const MONO = "'Geist Mono', ui-monospace, monospace";
const PINK = '#EE5566';
const GREEN = '#3FB37F';
const AMBER = '#F5A524';
const RED = '#E5484D';

// Spreadsheet rows (deterministic, so server and client render the same).
const BLDS = ['Harbor Tower', 'Elm St Clinic', 'Northgate Mall', 'Pier 9 Lofts', 'Westfield HS', 'Civic Center'];
const ROWS = Array.from({ length: 36 }, (_, i) => {
  const n = 11 + i * 17;
  return [`EXT-${String(n).padStart(3, '0')}`, BLDS[i % BLDS.length], `Floor ${(i % 6) + 1}`, `${((i * 7) % 12) + 1}/${((i * 11) % 27) + 1}`, i === 21 ? '??' : `${((i * 5) % 12) + 1}/${((i * 13) % 27) + 1}`];
});
const SHEET_STOP = 21; // the row the scroll stops on

// Building view: 4 floors x 8 units. Floor 3 (index 1 from the top), unit 4 is unit 47.
const FLOORS = 4;
const PER_FLOOR = 8;
const AMBERS = new Set([3, 10, 22, 29]);
const U47 = PER_FLOOR * 1 + 4;

function useInView(ref) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setOn(true); return; }
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return on;
}

function Loop() {
  const box = useRef(null);
  const visible = useInView(box);
  const [stage, setStage] = useState(4);
  const [cycle, setCycle] = useState(0);
  const [still, setStill] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const upd = () => setStill(mq.matches);
    upd();
    mq.addEventListener?.('change', upd);
    return () => mq.removeEventListener?.('change', upd);
  }, []);

  useEffect(() => {
    if (still || !visible) return;
    const t = setTimeout(() => {
      setStage((s) => {
        const next = (s + 1) % STAGES.length;
        if (next === 0) setCycle((c) => c + 1);
        return next;
      });
    }, STAGES[stage].ms);
    return () => clearTimeout(t);
  }, [stage, visible, still]);

  // Start each viewing from the first beat.
  useEffect(() => { if (visible && !still) { setStage(0); setCycle((c) => c + 1); } }, [visible, still]);

  const s = stil(stage, still);
  const sheet = s <= 1;
  const building = s >= 2 && s <= 4;
  const tileColor = (i) => {
    if (i === U47) return s === 3 ? RED : s >= 4 ? GREEN : s === 2 ? AMBER : '#2A2726';
    return AMBERS.has(i) ? AMBER : GREEN;
  };

  return (
    <div ref={box} className="zfa-frame" role="img" aria-label={ALT}>
      <div className="zfa-bar" aria-hidden="true">
        <span className="zfa-dots"><i /><i /><i /></span>
        <span className="zfa-crumb">ZenFire · Assets · {sheet ? 'All units' : 'Harbor Tower'}</span>
      </div>

      <div className="zfa-stage" aria-hidden="true">
        {/* Beat 1-2: the spreadsheet */}
        <div className="zfa-sheet" style={{ opacity: sheet ? 1 : 0 }}>
          <div className="zfa-row zfa-head"><span>Unit</span><span>Building</span><span>Floor</span><span>Last</span><span>Due</span></div>
          <div className="zfa-rows-clip">
            <div key={'sheet' + cycle} className={'zfa-rows' + (s === 0 ? ' zfa-scrolling' : '')} style={s === 0 ? undefined : { transform: `translateY(${-SHEET_STOP * 26 + 78}px)` }}>
              {ROWS.map((r, i) => (
                <div key={i} className={'zfa-row' + (s === 1 && i === SHEET_STOP ? ' zfa-q' : '')} style={s === 1 && i !== SHEET_STOP ? { filter: 'blur(1.6px)', opacity: 0.45 } : undefined}>
                  {r.map((c, j) => <span key={j}>{c}</span>)}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Beat 3-5: the building, floor by floor */}
        <div className="zfa-bldg" style={{ opacity: building ? 1 : 0, transform: building ? 'none' : 'scale(.96)' }}>
          {Array.from({ length: FLOORS }, (_, f) => (
            <div key={f} className="zfa-floor">
              <span className="zfa-fl">Floor {FLOORS - f}</span>
              <div className="zfa-tiles">
                {Array.from({ length: PER_FLOOR }, (_, k) => {
                  const i = f * PER_FLOOR + k;
                  const is47 = i === U47;
                  return (
                    <span
                      key={k + '-' + cycle}
                      className={'zfa-tile' + (is47 && s === 3 ? ' zfa-pulse' : '')}
                      style={{ background: building ? tileColor(i) : '#2A2726', transitionDelay: s === 2 ? `${i * 45}ms` : '0ms' }}
                    >
                      {is47 && s >= 3 ? '47' : ''}
                      {is47 && s === 4 && <i key={'scan' + cycle} className="zfa-scan" />}
                    </span>
                  );
                })}
              </div>
            </div>
          ))}
          <div className={'zfa-card' + (s >= 3 && s <= 4 ? ' zfa-card-in' : '')} style={{ borderColor: s >= 4 ? GREEN : RED }}>
            <div className="zfa-card-top">
              <strong>Unit 47</strong>
              <span className="zfa-pill" style={{ background: s >= 4 ? 'rgba(63,179,127,.16)' : 'rgba(229,72,77,.16)', color: s >= 4 ? GREEN : '#FF8A8E' }}>{s >= 4 ? 'Inspected' : 'Overdue'}</span>
            </div>
            <div className="zfa-meta">5 lb ABC · Floor 3, east stair</div>
            <div className="zfa-line"><span>Due</span><b>{s >= 4 ? 'Next due in 30 days' : 'Last Tuesday'}</b></div>
            <div className="zfa-line"><span>Deficiency</span><b style={{ color: s >= 4 ? GREEN : '#FF8A8E' }}>{s >= 4 ? 'Gauge replaced ✓' : 'Gauge reads low'}</b></div>
          </div>
        </div>

        {/* Beat 6: end card */}
        <div className="zfa-end" style={{ opacity: s === 5 ? 1 : 0 }}>
          <img src="/redesign/logo-zf-white.webp" alt="" width="132" height="26" loading="lazy" />
          <span className="zfa-endbtn">Book a demo →</span>
        </div>
      </div>

      <div className="zfa-cap" aria-hidden="true">
        <span key={s + '-' + cycle} className="zfa-captxt">{STAGES[s].cap}</span>
        {!still && <span key={'p' + s + '-' + cycle} className="zfa-prog" style={{ animationDuration: STAGES[s].ms + 'ms', animationPlayState: visible ? 'running' : 'paused' }} />}
      </div>
    </div>
  );
}
// Reduced motion: hold the "scanned and inspected" frame.
function stil(stage, still) { return still ? 4 : stage; }

const CSS = `
#asset-tracking.zfa { padding: 0 var(--zt-gutter) clamp(72px, 9vw, 120px); }
#asset-tracking .zfa-in { max-width: 1250px; margin: 0 auto; background: #010101; color: #fff; border-radius: 36px; padding: clamp(36px,5vw,72px) clamp(20px,4vw,64px); display: flex; flex-wrap: wrap; gap: clamp(32px,4vw,64px); align-items: center; position: relative; overflow: hidden; }
#asset-tracking .zfa-in::before { content: ''; position: absolute; right: -160px; top: -220px; width: 560px; height: 520px; background: radial-gradient(closest-side, rgba(238,85,102,.22), transparent); pointer-events: none; }
#asset-tracking .zfa-copy { flex: 1 1 400px; min-width: 0; position: relative; }
#asset-tracking .zfa-eyebrow { font-family: ${MONO}; font-size: 12px; font-weight: 400; line-height: 1.4; letter-spacing: .1em; text-transform: uppercase; color: ${PINK}; display: inline-flex; align-items: center; gap: 8px; margin: 0 0 18px; }
#asset-tracking .zfa-eyebrow::before { content: ''; width: 7px; height: 7px; border-radius: 50%; background: ${PINK}; box-shadow: 0 0 0 4px rgba(238,85,102,.18); }
#asset-tracking .zfa-hook { font-size: clamp(30px,3.2vw,44px); font-weight: 600; letter-spacing: -.045em; line-height: 1.08; margin: 0 0 18px; color: #fff; }
#asset-tracking .zfa-sub { font-size: 17px; line-height: 1.6; color: #B8B1AB; margin: 0 0 28px; max-width: 540px; }
#asset-tracking .zfa-proof { list-style: none; margin: 0 0 32px; padding: 0; display: flex; flex-direction: column; gap: 14px; }
#asset-tracking .zfa-proof li { display: flex; gap: 14px; align-items: flex-start; font-size: 15px; line-height: 1.55; color: #B8B1AB; }
#asset-tracking .zfa-proof b { color: #fff; font-weight: 600; }
#asset-tracking .zfa-ico { flex-shrink: 0; width: 34px; height: 34px; border-radius: 10px; display: grid; place-items: center; background: #1C1A19; box-shadow: inset 0 0 0 1px #2E2B29; color: ${PINK}; }
#asset-tracking .zfa-ico svg { width: 18px; height: 18px; }
#asset-tracking .zfa-cta { display: flex; flex-wrap: wrap; align-items: center; gap: 14px 22px; }
#asset-tracking .zfa-btn { display: inline-flex; align-items: center; gap: 8px; height: 50px; padding: 0 22px; border-radius: 14px; background: ${PINK}; color: #fff; font-weight: 600; font-size: 15px; text-decoration: none; transition: background .2s, transform .2s; }
#asset-tracking .zfa-btn:hover { background: #D93F51; transform: translateY(-1px); }
#asset-tracking .zfa-link { color: #fff; font-weight: 500; font-size: 15px; text-decoration: none; border-bottom: 1px solid #4A4542; padding-bottom: 2px; transition: border-color .2s, color .2s; }
#asset-tracking .zfa-link:hover { color: ${PINK}; border-color: ${PINK}; }
#asset-tracking .zfa-vis { flex: 1 1 500px; min-width: 0; position: relative; margin: 0; }
#asset-tracking .zfa-note { margin: 14px 2px 0; font-size: 13px; color: #8F8984; }
#asset-tracking .zfa-frame { position: relative; background: #141312; border-radius: 22px; box-shadow: inset 0 0 0 1px #2A2726, 0 30px 60px rgba(0,0,0,.45); overflow: hidden; }
#asset-tracking .zfa-bar { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-bottom: 1px solid #2A2726; font-family: ${MONO}; font-size: 11px; color: #8F8984; }
#asset-tracking .zfa-dots { display: flex; gap: 6px; } #asset-tracking .zfa-dots i { width: 9px; height: 9px; border-radius: 50%; background: #2E2B29; display: block; }
#asset-tracking .zfa-stage { position: relative; height: clamp(270px, 30vw, 340px); }
#asset-tracking .zfa-sheet, #asset-tracking .zfa-bldg, #asset-tracking .zfa-end { position: absolute; inset: 0; transition: opacity .5s, transform .5s; }
#asset-tracking .zfa-sheet { padding: 10px 14px; display: flex; flex-direction: column; }
#asset-tracking .zfa-row { display: grid; grid-template-columns: 1fr 1.5fr .9fr .8fr .8fr; gap: 8px; height: 26px; align-items: center; padding: 0 10px; font-family: ${MONO}; font-size: 11px; color: #A8A29D; border-bottom: 1px solid #1F1D1C; white-space: nowrap; overflow: hidden; }
#asset-tracking .zfa-row span { overflow: hidden; text-overflow: ellipsis; }
#asset-tracking .zfa-head { color: #6F6964; text-transform: uppercase; letter-spacing: .06em; font-size: 10px; border-bottom-color: #2A2726; }
#asset-tracking .zfa-rows-clip { position: relative; flex: 1; overflow: hidden; -webkit-mask-image: linear-gradient(transparent, #000 12%, #000 88%, transparent); mask-image: linear-gradient(transparent, #000 12%, #000 88%, transparent); }
#asset-tracking .zfa-rows { transition: transform .4s ease-out; }
#asset-tracking .zfa-scrolling { animation: zfa-scroll 3s cubic-bezier(.3,0,.6,1) forwards; }
@keyframes zfa-scroll { from { transform: translateY(0); } to { transform: translateY(${-SHEET_STOP * 26 + 78}px); } }
#asset-tracking .zfa-q { background: rgba(245,165,36,.12); box-shadow: inset 0 0 0 1.5px ${AMBER}; border-radius: 8px; color: #fff; }
#asset-tracking .zfa-q span:last-child { color: ${AMBER}; font-weight: 700; }
#asset-tracking .zfa-bldg { padding: 18px calc(min(40%, 230px) + 32px) 18px 18px; display: flex; flex-direction: column; justify-content: center; gap: 10px; }
#asset-tracking .zfa-floor { display: flex; align-items: center; gap: 12px; }
#asset-tracking .zfa-fl { width: 54px; flex-shrink: 0; font-family: ${MONO}; font-size: 10px; color: #6F6964; text-transform: uppercase; letter-spacing: .05em; }
#asset-tracking .zfa-tiles { flex: 1; display: grid; grid-template-columns: repeat(${PER_FLOOR}, 1fr); gap: 6px; max-width: 340px; }
#asset-tracking .zfa-tile { position: relative; aspect-ratio: 1; border-radius: 8px; transition: background .35s; display: grid; place-items: center; font-size: 11px; font-weight: 700; color: #fff; overflow: hidden; }
#asset-tracking .zfa-pulse { animation: zfa-pulse 1s ease-in-out infinite; }
@keyframes zfa-pulse { 0%,100% { box-shadow: 0 0 0 0 rgba(229,72,77,.7); } 50% { box-shadow: 0 0 0 7px rgba(229,72,77,0); } }
#asset-tracking .zfa-scan { position: absolute; left: -10%; right: -10%; height: 3px; top: 0; background: #fff; box-shadow: 0 0 10px 3px rgba(255,255,255,.8); animation: zfa-scan .9s ease-in-out 2; }
@keyframes zfa-scan { 0% { top: 0; } 50% { top: 100%; } 100% { top: 0; } }
#asset-tracking .zfa-card { position: absolute; right: 16px; top: 50%; width: min(40%, 230px); background: #1C1A19; border: 1.5px solid ${RED}; border-radius: 16px; padding: 14px; display: flex; flex-direction: column; gap: 8px; transform: translate(130%, -50%); opacity: 0; transition: transform .55s cubic-bezier(.2,.8,.2,1), opacity .4s, border-color .35s; }
#asset-tracking .zfa-card-in { transform: translate(0, -50%); opacity: 1; }
#asset-tracking .zfa-card-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 15px; }
#asset-tracking .zfa-pill { font-size: 11px; font-weight: 600; padding: 3px 8px; border-radius: 99px; transition: all .35s; }
#asset-tracking .zfa-meta { font-size: 11px; color: #8F8984; }
#asset-tracking .zfa-line { display: flex; flex-direction: column; gap: 1px; font-size: 11px; color: #8F8984; }
#asset-tracking .zfa-line b { font-size: 12px; color: #fff; font-weight: 600; transition: color .35s; }
#asset-tracking .zfa-end { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; background: radial-gradient(closest-side, rgba(238,85,102,.18), #141312); }
#asset-tracking .zfa-end img { height: 26px; width: auto; }
#asset-tracking .zfa-endbtn { background: ${PINK}; color: #fff; font-weight: 600; font-size: 14px; padding: 10px 18px; border-radius: 12px; }
#asset-tracking .zfa-cap { position: relative; padding: 13px 16px 15px; border-top: 1px solid #2A2726; font-size: 14px; font-weight: 600; color: #fff; min-height: 48px; }
#asset-tracking .zfa-captxt { display: block; animation: zfa-fade .4s ease-out; }
@keyframes zfa-fade { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
#asset-tracking .zfa-prog { position: absolute; left: 0; bottom: 0; height: 2px; width: 100%; background: ${PINK}; transform-origin: left; animation-name: zfa-grow; animation-timing-function: linear; animation-fill-mode: forwards; }
@keyframes zfa-grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@media (max-width: 560px) {
  #asset-tracking .zfa-tiles { max-width: none; gap: 4px; }
  #asset-tracking .zfa-fl { width: 46px; font-size: 9px; white-space: nowrap; }
  #asset-tracking .zfa-card { left: 14px; right: 14px; width: auto; top: auto; bottom: 12px; transform: translateY(130%); }
  #asset-tracking .zfa-card-in { transform: none; }
  #asset-tracking .zfa-bldg { justify-content: flex-start; padding: 14px 14px 18px; }
  #asset-tracking .zfa-row { grid-template-columns: 1fr 1.5fr .9fr .8fr; } #asset-tracking .zfa-row span:nth-child(4) { display: none; }
}
@media (prefers-reduced-motion: reduce) { #asset-tracking .zfa-scrolling, #asset-tracking .zfa-pulse, #asset-tracking .zfa-scan, #asset-tracking .zfa-captxt { animation: none; } }
`;

const icon = (d) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d.map((p, i) => <path key={i} d={p} />)}
  </svg>
);
const PROOF = [
  [icon(['M3 7V5a2 2 0 0 1 2-2h2', 'M17 3h2a2 2 0 0 1 2 2v2', 'M21 17v2a2 2 0 0 1-2 2h-2', 'M7 21H5a2 2 0 0 1-2-2v-2', 'M7 8v8', 'M10.5 8v8', 'M14 8v8', 'M17 8v8']), 'Scan it.', 'The barcode pulls up the unit’s full history in the ZenFire app, even with no signal.'],
  [icon(['M3 21h18', 'M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16', 'M9 7h1', 'M14 7h1', 'M9 11h1', 'M14 11h1', 'M9 15h1', 'M14 15h1']), 'Find it.', 'Every unit is sorted by building and floor, so techs know where to go next.'],
  [icon(['M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4 2.6-2.6z']), 'Fix it.', 'A deficiency stays with the unit until it’s fixed, across every visit.'],
];

export default function ZfAssetSpotlight({ demoHref = '/zenfire/book-demo' }) {
  return (
    <section className="zfa" id="asset-tracking" aria-labelledby="zfa-h2">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="zfa-in">
        <div className="zfa-copy">
          <h2 className="zfa-eyebrow" id="zfa-h2">New in ZenFire · Asset tracking</h2>
          <h3 className="zfa-hook">Unit 47, third floor, was due last Tuesday. ZenFire knew.</h3>
          <p className="zfa-sub">
            Your techs don’t have to remember 600 due dates across 12 buildings. ZenFire’s fire extinguisher inspection software gives every unit its own schedule, and sets the next inspection from the day it was actually done.
          </p>
          <ul className="zfa-proof">
            {PROOF.map(([ico, b, t]) => (
              <li key={b}><span className="zfa-ico">{ico}</span><span><b>{b}</b> {t}</span></li>
            ))}
          </ul>
          <div className="zfa-cta">
            <a className="zfa-btn" href={demoHref}>Show me my unit 47 <span aria-hidden="true">→</span></a>
            <a className="zfa-link" href="/zenfire/features/asset-tracking">Learn more about asset tracking</a>
          </div>
        </div>
        <figure className="zfa-vis">
          <Loop />
          <figcaption className="zfa-note">See the work by unit or by job with asset-based reports.</figcaption>
        </figure>
      </div>
    </section>
  );
}
