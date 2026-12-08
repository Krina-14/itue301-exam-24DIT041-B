import { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '../utils/gsapSetup';

// Four sequential dispatch stages matching backend FLOW rules.
const JOURNEY_STAGES = [
  {
    code: '01',
    status: 'booked',
    title: 'Counter Stamp',
    note: 'Weighed on brass scales, tariff stamped, tracking slip issued.',
    color: 'var(--mustard)',
  },
  {
    code: '02',
    status: 'in-transit',
    title: 'Linehaul Bag',
    note: 'Sealed in canvas mail sacks and routed between regional hubs.',
    color: 'var(--transit)',
  },
  {
    code: '03',
    status: 'out-for-delivery',
    title: 'Local Carrier',
    note: 'Sorted onto the morning street ledger for doorstep dispatch.',
    color: 'var(--plum)',
    lightText: true,
  },
  {
    code: '04',
    status: 'delivered',
    title: 'Forest Seal',
    note: 'Signed on the delivery sheet and marked closed in the archive.',
    color: 'var(--forest)',
    lightText: true,
  },
];

// Scroll-driven SVG route drawing + traveling parcel icon + pinned horizontal 4-stage strip.
export default function RouteJourney() {
  const containerRef = useRef(null);
  const pathRef = useRef(null);
  const parcelIconRef = useRef(null);
  const pinWrapRef = useRef(null);
  const trackRef = useRef(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) {
        return;
      }

      const pathEl = pathRef.current;
      const parcelEl = parcelIconRef.current;

      // 1. Animate SVG route line and move the parcel icon along the path as the user scrolls.
      if (pathEl && parcelEl) {
        const totalLength = pathEl.getTotalLength();
        gsap.set(pathEl, {
          strokeDasharray: totalLength,
          strokeDashoffset: totalLength,
        });

        // Position parcel at the path origin before scroll begins.
        const startPt = pathEl.getPointAtLength(0);
        parcelEl.setAttribute('transform', `translate(${startPt.x}, ${startPt.y})`);

        ScrollTrigger.create({
          trigger: '.route-svg-wrap',
          start: 'top 80%',
          end: 'bottom 30%',
          scrub: 0.8,
          onUpdate: (self) => {
            const drawLen = totalLength * self.progress;
            pathEl.style.strokeDashoffset = String(totalLength - drawLen);
            const pt = pathEl.getPointAtLength(drawLen);
            parcelEl.setAttribute('transform', `translate(${pt.x}, ${pt.y})`);
          },
        });
      }

      // 2. Pin the 4-stage horizontal strip on desktop viewports while scrolling vertically.
      const mm = gsap.matchMedia();
      mm.add('(min-width: 768px)', () => {
        const track = trackRef.current;
        const wrap = pinWrapRef.current;
        if (!track || !wrap) return;

        const scrollDistance = () => Math.max(0, track.scrollWidth - wrap.clientWidth + 48);

        gsap.to(track, {
          x: () => -scrollDistance(),
          ease: 'none',
          scrollTrigger: {
            trigger: wrap,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            end: () => `+=${scrollDistance() + 300}`,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: containerRef }
  );

  return (
    <section ref={containerRef} className="journey-section" aria-label="Parcel dispatch journey">
      <div style={{ marginBottom: '1.5rem' }}>
        <span className="eyebrow">Dispatch Ledger &amp; Route Map</span>
        <h2
          className="display-title"
          style={{ fontSize: 'clamp(1.9rem, 4vw, 3rem)', marginTop: '0.35rem' }}
        >
          From counter scale to <em>front door</em>
        </h2>
      </div>

      {/* Scroll-drawn dashed SVG route with traveling parcel marker */}
      <div className="route-svg-wrap">
        <div
          className="mono"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '0.78rem',
            marginBottom: '0.5rem',
          }}
        >
          <span>ORIGIN HUB (380001)</span>
          <span>DESTINATION DOORSTEP</span>
        </div>

        <svg
          viewBox="0 0 800 160"
          width="100%"
          height="140"
          role="img"
          aria-label="Illustrated courier route from origin hub to destination"
        >
          {/* Faint guide track underneath */}
          <path
            d="M 35 120 C 175 20, 290 140, 420 75 C 550 10, 650 135, 765 45"
            fill="none"
            stroke="rgba(43, 29, 20, 0.2)"
            strokeWidth="3"
            strokeDasharray="8 8"
          />

          {/* Active ink path revealed on scroll */}
          <path
            ref={pathRef}
            d="M 35 120 C 175 20, 290 140, 420 75 C 550 10, 650 135, 765 45"
            fill="none"
            stroke="#E4472B"
            strokeWidth="4"
            strokeLinecap="round"
          />

          {/* Hub & destination postmark pins */}
          <circle cx="35" cy="120" r="8" fill="#F2B632" stroke="#2B1D14" strokeWidth="3" />
          <circle cx="420" cy="75" r="7" fill="#EADBC3" stroke="#2B1D14" strokeWidth="3" />
          <circle cx="765" cy="45" r="8" fill="#2F6B4F" stroke="#2B1D14" strokeWidth="3" />

          {/* Small parcel crate icon positioned dynamically via getPointAtLength */}
          <g ref={parcelIconRef} transform="translate(35, 120)">
            <rect
              x="-14"
              y="-12"
              width="28"
              height="24"
              fill="#C89B6A"
              stroke="#2B1D14"
              strokeWidth="2.5"
            />
            <line x1="-14" y1="0" x2="14" y2="0" stroke="#F2B632" strokeWidth="4" />
            <line x1="0" y1="-12" x2="0" y2="12" stroke="#2B1D14" strokeWidth="1.5" />
          </g>
        </svg>
      </div>

      {/* Pinned horizontal 4-stage journey strip */}
      <div ref={pinWrapRef} className="journey-pin-wrapper">
        <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="mono" style={{ fontSize: '0.78rem', fontWeight: 500 }}>
            FOUR-STAGE DISPATCH PROTOCOL
          </span>
          <span className="stamp-badge" style={{ color: 'var(--ink)' }}>
            SCROLL TO ADVANCE
          </span>
        </div>

        <div ref={trackRef} className="journey-track">
          {JOURNEY_STAGES.map((stage) => (
            <article key={stage.status} className="journey-stage">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                <span className="mono" style={{ fontSize: '0.85rem', fontWeight: 500 }}>
                  STAGE {stage.code}
                </span>
                <span
                  className="status-pill"
                  style={{
                    backgroundColor: stage.color,
                    color: stage.lightText ? 'var(--paper)' : 'var(--ink)',
                  }}
                >
                  {stage.status}
                </span>
              </div>
              <h3
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.5rem',
                  margin: '0 0 0.45rem',
                }}
              >
                {stage.title}
              </h3>
              <p style={{ margin: 0, fontSize: '0.96rem' }}>{stage.note}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
