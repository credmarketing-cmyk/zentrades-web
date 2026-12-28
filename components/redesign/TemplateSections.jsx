'use client';
// Article blocks for the template pages (TemplateDesign). Styles follow the
// "ZenFire Fire Systems Price List Template" design; the content of each
// page comes from lib/template-pages.ts.
import React from 'react';

const mono = "'Geist Mono',monospace";
const ICONS = ['M20 6 9 17l-5-5', 'M4 4h16v16H4z M4 9h16 M9 9v11', 'M7 2h10v20H7z M11 18h2', 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v5l3 2', 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M20 20l-4-4', 'M6 3h9l4 4v14H6z M9 12h6 M9 16h4'];
const FLOW = ['Price list', 'Estimate', 'Work order', 'Invoice'];

export function TemplateIntro({ intro, v }) {
  if (!intro.length) return null;
  const [first, ...rest] = intro;
  return (
    <>
      <p style={v.lead}>{first}</p>
      {rest.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 'clamp(18px,2.4vw,26px)', borderRadius: 22, background: '#FAF8F6', boxShadow: 'inset 3px 0 0 #EE5566' }}>
          {rest.map((t, i) => (
            <React.Fragment key={i}>
              <p style={v.para}>{t}</p>
              {i === Math.min(1, rest.length - 1) && (
                <div aria-hidden="true" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, padding: '6px 0' }}>
                  {FLOW.map((f, k) => (
                    <React.Fragment key={k}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', height: 32, padding: '0 12px', borderRadius: 10, background: '#FFFFFF', boxShadow: 'inset 0 0 0 1px #ECE8E4', fontSize: 13, fontWeight: 600 }}>{f}</span>
                      {k < 3 && <span style={{ color: '#EE5566', fontSize: 14 }}>→</span>}
                    </React.Fragment>
                  ))}
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      )}
    </>
  );
}

function Block({ b, v }) {
  if (b.k === 'p') return <p style={v.para}>{b.t}</p>;
  if (b.k === 'h3') return <h3 style={{ margin: '8px 0 0', fontSize: 'clamp(20px,1.8vw,24px)', fontWeight: 600, letterSpacing: '-.03em', lineHeight: 1.2 }}>{b.t}</h3>;
  if (b.k === 'proscons') {
    const card = (title, items, bg, fg, dot, ink, line, sign) => (
      <div data-rv style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: 22, borderRadius: 22, background: bg }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontFamily: mono, fontSize: 12, letterSpacing: '.08em', color: fg }}>
          <span style={{ width: 28, height: 28, borderRadius: 9, background: dot, color: '#FFFFFF', display: 'grid', placeItems: 'center', fontSize: 15 }}>{sign}</span>{title}
        </span>
        {items.map((t, i) => <p key={i} style={{ margin: 0, paddingTop: 12, borderTop: '1px solid ' + line, fontSize: 16, lineHeight: 1.6, color: ink }}>{t}</p>)}
      </div>
    );
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,280px),1fr))', gap: 12 }}>
        {card('PROS', b.pros, '#E7F8EF', '#1F7A45', '#1F9D55', '#1C3A2A', 'rgba(31,122,69,.15)', '+')}
        {card('CONS', b.cons, '#FDF1F2', '#C93347', '#EE5566', '#4A1F26', 'rgba(201,51,71,.15)', '−')}
      </div>
    );
  }
  if (b.k === 'chips') return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,220px),1fr))', gap: 8, marginTop: 6 }}>
      {b.items.map((t, i) => (
        <div key={i} data-rv style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', borderRadius: 16, background: '#FFFFFF', boxShadow: 'inset 0 0 0 1px #ECE8E4', fontSize: 15, fontWeight: 500, lineHeight: 1.4, transition: 'all .25s' }} className="zt-h3">
          <span style={{ width: 32, height: 32, borderRadius: 10, background: '#FDF1F2', color: '#C93347', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={ICONS[i % ICONS.length]} /></svg>
          </span>{t}
        </div>
      ))}
    </div>
  );
  if (b.k === 'numbered') return (
    <div style={{ display: 'flex', flexDirection: 'column', borderRadius: 22, background: '#FAF8F6', padding: '6px 20px' }}>
      {b.items.map((t, i) => (
        <div key={i} style={{ display: 'flex', gap: 14, padding: '16px 0', borderTop: i ? '1px solid #ECE8E4' : 'none' }}>
          <span style={{ fontFamily: mono, fontSize: 11, color: '#C93347', paddingTop: 4, minWidth: 22 }}>{String(i + 1).padStart(2, '0')}</span>
          <p style={{ margin: 0, fontSize: 16, lineHeight: 1.65, color: '#3A3532' }}>{t}</p>
        </div>
      ))}
    </div>
  );
  if (b.k === 'steps') return (
    <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 10 }}>
      <span aria-hidden="true" style={{ position: 'absolute', left: 21, top: 24, bottom: 24, width: 2, background: 'linear-gradient(180deg,#EE5566,#F3D6DA)' }} />
      {b.items.map((s, i) => (
        <div key={i} data-rv style={{ position: 'relative', display: 'flex', gap: 18, alignItems: 'flex-start' }}>
          <span style={{ position: 'relative', zIndex: 1, width: 44, height: 44, borderRadius: 14, background: '#010101', color: '#FFFFFF', display: 'grid', placeItems: 'center', flexShrink: 0, fontFamily: mono, fontSize: 13, boxShadow: '0 0 0 6px #FFFFFF' }}>{String(i + 1).padStart(2, '0')}</span>
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 8, padding: '18px 20px', borderRadius: 20, background: '#FFFFFF', boxShadow: 'inset 0 0 0 1px #ECE8E4', transition: 'box-shadow .25s' }} className="zt-h4">
            <span style={{ fontSize: 'clamp(18px,1.6vw,21px)', fontWeight: 600, letterSpacing: '-.025em' }}>{s.h}</span>
            {s.t && <p style={{ margin: 0, fontSize: 16, lineHeight: 1.65, color: '#5A5450' }}>{s.t}</p>}
          </div>
        </div>
      ))}
    </div>
  );
  return null;
}

export function TemplateSections({ sections, cta, demo, v }) {
  return (
    <>
      {sections.map((sec, i) => (
        <div key={sec.id} id={sec.id} style={{ display: 'flex', flexDirection: 'column', gap: 20, scrollMarginTop: 90 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontFamily: mono, fontSize: 12, letterSpacing: '.08em', color: '#C93347' }}>
            <span style={{ width: 30, height: 30, borderRadius: 9, background: '#FDF1F2', display: 'grid', placeItems: 'center' }}>{String(i + 1).padStart(2, '0')}</span>
            {sec.label.toUpperCase()}
            <span style={{ flex: 1, height: 1, background: '#F0EDEA' }} />
          </span>
          <h2 style={v.h2}>{sec.h[0]}<span style={{ color: '#EE5566' }}>{sec.h[1]}</span></h2>
          {sec.blocks.map((b, k) => <Block key={k} b={b} v={v} />)}
        </div>
      ))}
      <div data-rv style={{ position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column', gap: 14, padding: 'clamp(22px,3vw,32px)', borderRadius: 24, background: '#010101', color: '#FFFFFF' }}>
        <span aria-hidden="true" style={{ position: 'absolute', width: 320, height: 320, right: -120, top: -160, borderRadius: '50%', background: 'radial-gradient(closest-side,rgba(238,85,102,.45),transparent)' }} />
        {(cta.length ? cta : ['Templates are a great start. With ZenTrades, your price book, estimates, work orders and invoices live in one place, so nothing gets typed twice.']).map((t, i, a) => (
          <p key={i} style={{ position: 'relative', margin: 0, fontSize: 17, lineHeight: 1.65, color: i === a.length - 1 ? '#FFFFFF' : '#E6E1DC', fontWeight: i === a.length - 1 ? 500 : 400 }}>{t}</p>
        ))}
        <a href={demo} style={{ position: 'relative', alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', gap: 10, height: 48, padding: '0 20px', borderRadius: 13, background: '#EE5566', color: '#FFFFFF', fontSize: 15, fontWeight: 600, marginTop: 4 }} className="zt-h5">Book a demo <span>→</span></a>
      </div>
    </>
  );
}
