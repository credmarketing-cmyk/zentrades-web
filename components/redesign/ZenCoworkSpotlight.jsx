'use client';
// "ZenCowork" section on the trade landing pages (ZenFire, ZenHVAC,
// ZenPlumbing, ZenElectrical), placed right after the hero. Each trade has its
// own story, ticks and product screen; the layout is shared.
import React, { useEffect, useRef, useState } from 'react';

const MONO = "'Geist Mono', ui-monospace, monospace";

const TRADES = {
  fire: {
    h3: 'AI for fire inspection reports',
    story: 'Harbor Tower’s inspection found six deficiencies. ZenCowork drafted the estimate.',
    body: 'Upload the inspection report and ask ZenCowork for an estimate. It reads the deficiencies, drafts the estimate in the customer’s record, and your team reviews every line before it goes out.',
    ticks: [
      ['Read it.', 'It picks out every deficiency from the uploaded report.'],
      ['Draft it.', 'It builds the estimate in the customer’s ZenFire record.'],
      ['Send it.', 'Your team checks each line and price, then sends it.'],
    ],
  },
  hvac: {
    h3: 'AI for HVAC companies',
    story: '“AC’s not cooling at the bakery.” ZenCowork turned that email into a ticket.',
    body: 'Ask ZenCowork to find new service requests in your Gmail. It sets up the customer, asks for anything missing, and creates the ticket once you approve.',
    ticks: [
      ['Find it.', 'It pulls the request from your Gmail.'],
      ['Fill it.', 'It asks for the address, contact and time if they’re missing.'],
      ['Book it.', 'It creates the ticket and assigns a tech after your OK.'],
    ],
    job: { from: 'Oak Street Bakery', mail: 'Hi, the AC in the front of the shop isn’t cooling. Can someone come by tomorrow morning?', title: 'AC not cooling', customer: 'Oak Street Bakery', address: '118 Oak St.', when: 'Tomorrow, 9:00 AM', who: 'Mike R.', whoLabel: 'Technician' },
  },
  plumbing: {
    h3: 'AI for plumbers',
    story: 'A leak email came in at lunch. The job was waiting for your OK.',
    body: 'ZenCowork reads the request in your Gmail, fills in the customer and job details, and assigns the plumber once you approve.',
    ticks: [
      ['Find it.', 'It pulls the request from your Gmail.'],
      ['Fill it.', 'It asks for the address, contact and time if they’re missing.'],
      ['Book it.', 'It creates the job and assigns a plumber after your OK.'],
    ],
    job: { from: 'Dana Whitfield', mail: 'There’s water pooling under our kitchen sink. Could a plumber come out today?', title: 'Leak under kitchen sink', customer: 'Dana Whitfield', address: '42 Maple Ave.', when: 'Today, 3:00 PM', who: 'Carlos M.', whoLabel: 'Plumber' },
  },
  electrical: {
    h3: 'AI for electrical contractors',
    story: '“Breaker keeps tripping.” ZenCowork had the job ready before you retyped a word.',
    body: 'ZenCowork finds the request in your Gmail, asks for the details that are missing, and creates the job when you approve.',
    ticks: [
      ['Find it.', 'It pulls the request from your Gmail.'],
      ['Fill it.', 'It asks for the address, contact and time if they’re missing.'],
      ['Book it.', 'It creates the job and assigns an electrician after your OK.'],
    ],
    job: { from: 'Northside Dental', mail: 'The breaker for our back office keeps tripping. Can you send someone this week?', title: 'Breaker keeps tripping', customer: 'Northside Dental', address: '905 Pine Rd.', when: 'Thu, 10:30 AM', who: 'Jordan K.', whoLabel: 'Electrician' },
  },
};

const DEFICIENCIES = [
  ['Replace extinguisher, Floor 3 east stair', '$185'],
  ['Replace sprinkler head, P2 garage', '$240'],
  ['Replace exit sign battery, Lobby', '$65'],
  ['Repair fire door closer, Floor 7', '$310'],
  ['Replace smoke detector, Unit 12B', '$120'],
  ['Re-test fire alarm pull station, Floor 1', '$95'],
];

const CSS = `
#zencowork .zcs-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:clamp(32px,5vw,72px);align-items:center}
@media (max-width:900px){#zencowork .zcs-grid{grid-template-columns:minmax(0,1fr)}}
#zencowork .zcs-in{opacity:0;transform:translateY(10px);transition:opacity .5s ease,transform .5s ease}
#zencowork.zcs-on .zcs-in{opacity:1;transform:none}
#zencowork .zcs-btn{transition:background .2s,color .2s,box-shadow .2s}
#zencowork .zcs-btn:hover{background:#EE5566 !important;color:#FFFFFF !important}
#zencowork .zcs-link:hover{color:#EE5566 !important}
@keyframes zcs-pulse{0%,100%{box-shadow:0 0 0 0 rgba(238,85,102,.45)}50%{box-shadow:0 0 0 8px rgba(238,85,102,0)}}
@media (prefers-reduced-motion: reduce){#zencowork .zcs-in{opacity:1;transform:none;transition:none}#zencowork *{animation:none !important}}
`;

function Chip({ children, tone = 'pink' }) {
  const t = tone === 'pink' ? ['#FDF1F2', '#C93347'] : tone === 'green' ? ['#E7F8EF', '#1F7A45'] : ['#F6F3F1', '#5A5450'];
  return <span style={{ display: 'inline-flex', alignItems: 'center', height: 22, padding: '0 8px', borderRadius: 999, background: t[0], color: t[1], fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap' }}>{children}</span>;
}

function FireScreen({ on }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 14, background: '#FAF8F6', boxShadow: 'inset 0 0 0 1px #F0EDEA' }}>
        <span style={{ width: 30, height: 36, borderRadius: 6, background: '#FDF1F2', color: '#C93347', display: 'grid', placeItems: 'center', fontFamily: MONO, fontSize: 8, fontWeight: 700, flexShrink: 0 }}>PDF</span>
        <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <span style={{ fontSize: 13.5, fontWeight: 600 }}>Annual inspection report.pdf</span>
          <span style={{ fontSize: 12, color: '#7A736E' }}>Harbor Tower · 6 deficiencies found</span>
        </span>
      </div>
      <div style={{ borderRadius: 16, background: '#FFFFFF', boxShadow: 'inset 0 0 0 1px #ECE8E4', overflow: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, padding: '10px 14px', background: '#010101', color: '#FFFFFF' }}>
          <span style={{ fontFamily: MONO, fontSize: 10.5, letterSpacing: '.08em' }}>DRAFT ESTIMATE</span>
          <span style={{ fontSize: 12.5, fontWeight: 600 }}>Harbor Tower</span>
        </div>
        {DEFICIENCIES.map(([t, p], i) => (
          <div key={i} className="zcs-in" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderTop: i ? '1px solid #F3F0ED' : 'none', transitionDelay: on ? `${0.25 + i * 0.12}s` : '0s' }}>
            <span style={{ fontFamily: MONO, fontSize: 10.5, color: '#A8A29D', width: 18 }}>{String(i + 1).padStart(2, '0')}</span>
            <span style={{ flex: 1, minWidth: 0, fontSize: 13, color: '#3A3532', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t}</span>
            <span style={{ fontFamily: MONO, fontSize: 11.5, color: '#3A3532' }}>{p}</span>
            <Chip>Review</Chip>
          </div>
        ))}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', borderTop: '1px dashed #E6E1DC', background: '#FAF8F6' }}>
          <span style={{ fontSize: 12.5, color: '#5A5450' }}>Your team reviews every line before it’s sent</span>
          <span style={{ fontFamily: MONO, fontSize: 12, fontWeight: 600 }}>$1,015</span>
        </div>
      </div>
    </div>
  );
}

function JobScreen({ job, on }) {
  const rows = [['Customer', job.customer], ['Service address', job.address], ['Scheduled', job.when], [job.whoLabel, job.who]];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', gap: 10, padding: '12px 14px', borderRadius: 14, background: '#FAF8F6', boxShadow: 'inset 0 0 0 1px #F0EDEA' }}>
        <span style={{ width: 30, height: 30, borderRadius: 9, background: '#FFFFFF', boxShadow: 'inset 0 0 0 1px #ECE8E4', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#EE5566" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 6h16v12H4z M4 7l8 6 8-6" /></svg>
        </span>
        <span style={{ display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0 }}>
          <span style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 12, color: '#7A736E' }}><b style={{ color: '#010101', fontWeight: 600 }}>{job.from}</b>· Gmail · New service request</span>
          <span style={{ fontSize: 13.5, lineHeight: 1.5, color: '#3A3532' }}>“{job.mail}”</span>
        </span>
      </div>
      <div style={{ borderRadius: 16, background: '#FFFFFF', boxShadow: 'inset 0 0 0 1px #ECE8E4', overflow: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, padding: '10px 14px', background: '#010101', color: '#FFFFFF' }}>
          <span style={{ fontFamily: MONO, fontSize: 10.5, letterSpacing: '.08em' }}>NEW TICKET · DRAFT</span>
          <span style={{ fontSize: 12.5, fontWeight: 600 }}>{job.title}</span>
        </div>
        {rows.map(([k, val], i) => (
          <div key={k} className="zcs-in" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '11px 14px', borderTop: i ? '1px solid #F3F0ED' : 'none', transitionDelay: on ? `${0.25 + i * 0.15}s` : '0s' }}>
            <span style={{ width: 120, flexShrink: 0, fontSize: 12.5, color: '#7A736E' }}>{k}</span>
            <span style={{ flex: 1, minWidth: 0, fontSize: 13.5, fontWeight: 500 }}>{val}</span>
            <Chip tone="green">✓ Filled</Chip>
          </div>
        ))}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, padding: '12px 14px', borderTop: '1px dashed #E6E1DC', background: '#FAF8F6' }}>
          <span style={{ fontSize: 12.5, color: '#5A5450' }}>Nothing is booked until you approve</span>
          <span className="zcs-in" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 34, padding: '0 14px', borderRadius: 10, background: '#EE5566', color: '#FFFFFF', fontSize: 13, fontWeight: 600, animation: 'zcs-pulse 2.4s 1.4s ease-in-out infinite', transitionDelay: on ? '.9s' : '0s' }}>Approve ✓</span>
        </div>
      </div>
    </div>
  );
}

export default function ZenCoworkSpotlight({ trade, demoHref }) {
  const t = TRADES[trade];
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setOn(true); return; }
    const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  if (!t) return null;
  return (
    <section id="zencowork" ref={ref} className={on ? 'zcs-on' : ''} style={{ padding: 'clamp(56px,7vw,96px) 16px 0', scrollMarginTop: 90 }}>
      <style>{CSS}</style>
      <div style={{ maxWidth: 1400, margin: '0 auto', padding: 'clamp(28px,4vw,56px) clamp(20px,4vw,56px)', borderRadius: 'clamp(24px,3vw,36px)', background: '#FDF6F7', backgroundImage: 'radial-gradient(rgba(238,85,102,.10) 1px,transparent 1px)', backgroundSize: '20px 20px', boxShadow: 'inset 0 0 0 1px #F6E3E6' }}>
        <div className="zcs-grid">
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 18 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, height: 32, padding: '0 14px 0 6px', borderRadius: 999, background: '#FFFFFF', boxShadow: '0 0 0 1px #F3CFD5', fontSize: 13, fontWeight: 500, color: '#C93347' }}>
              <span style={{ height: 22, padding: '0 9px', borderRadius: 999, background: '#EE5566', color: '#FFFFFF', display: 'inline-flex', alignItems: 'center', fontSize: 10.5, fontWeight: 600, letterSpacing: '.08em' }}>NEW</span>ZenCowork, inside ZenTrades
            </span>
            <h3 style={{ margin: 0, fontFamily: MONO, fontSize: 13, fontWeight: 500, letterSpacing: '.08em', textTransform: 'uppercase', color: '#C93347' }}>{t.h3}</h3>
            <p style={{ margin: 0, fontSize: 'clamp(28px,3.2vw,44px)', fontWeight: 600, letterSpacing: '-.045em', lineHeight: 1.08, color: '#010101', textWrap: 'balance' }}>{t.story}</p>
            <p style={{ margin: 0, fontSize: 'clamp(16px,1.3vw,18px)', lineHeight: 1.65, color: '#5A5450', maxWidth: 560 }}>{t.body}</p>
            <ul style={{ listStyle: 'none', margin: '4px 0 0', padding: 0, display: 'flex', flexDirection: 'column', gap: 10, width: '100%', maxWidth: 560 }}>
              {t.ticks.map(([a, b], i) => (
                <li key={i} className="zcs-in" style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '12px 14px', borderRadius: 14, background: '#FFFFFF', boxShadow: 'inset 0 0 0 1px #F0EDEA', fontSize: 15, lineHeight: 1.5, transitionDelay: on ? `${0.15 + i * 0.15}s` : '0s' }}>
                  <span style={{ width: 22, height: 22, borderRadius: 7, background: '#1F9D55', color: '#FFFFFF', display: 'grid', placeItems: 'center', fontSize: 12, flexShrink: 0, marginTop: 1 }}>✓</span>
                  <span><b style={{ fontWeight: 600 }}>{a}</b> <span style={{ color: '#5A5450' }}>{b}</span></span>
                </li>
              ))}
            </ul>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', marginTop: 6 }}>
              <a href={demoHref} className="zcs-btn" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, height: 50, padding: '0 22px', borderRadius: 14, background: '#010101', color: '#FFFFFF', fontSize: 15, fontWeight: 500, textDecoration: 'none' }}>Book a demo <span>→</span></a>
              <a href="/zencowork" className="zcs-link" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 600, color: '#C93347', textDecoration: 'none' }}>See how ZenCowork works <span>→</span></a>
            </div>
          </div>
          <div style={{ position: 'relative', padding: 'clamp(14px,2vw,22px)', borderRadius: 26, background: '#FFFFFF', boxShadow: '0 50px 90px -50px rgba(1,1,1,.45), 0 0 0 1px #ECE8E4' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingBottom: 12, marginBottom: 12, borderBottom: '1px solid #F3F0ED' }}>
              <span style={{ width: 26, height: 26, borderRadius: 8, background: '#EE5566', color: '#FFFFFF', display: 'grid', placeItems: 'center', fontSize: 13 }}>✦</span>
              <span style={{ fontSize: 13.5, fontWeight: 600 }}>ZenCowork</span>
              <span style={{ marginLeft: 'auto', fontFamily: MONO, fontSize: 10, letterSpacing: '.08em', color: '#1F9D55' }}>● WORKING</span>
            </div>
            {trade === 'fire' ? <FireScreen on={on} /> : <JobScreen job={t.job} on={on} />}
          </div>
        </div>
      </div>
    </section>
  );
}
