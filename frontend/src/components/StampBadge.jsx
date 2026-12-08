import { useRef } from 'react';
import { gsap, useGSAP, prefersReducedMotion } from '../utils/gsapSetup';

// Rubber-stamp double-bordered seal with optional GSAP "stamp slam" entrance animation.
export default function StampBadge({
  text = 'APPROVED',
  color = 'var(--stamp)',
  rotate = -3,
  slamKey = null,
}) {
  const stampRef = useRef(null);

  // Play scale 2 -> 1 + settle shake whenever slamKey updates (skipped under reduced motion).
  useGSAP(
    () => {
      if (!slamKey || prefersReducedMotion() || !stampRef.current) {
        return;
      }

      const tl = gsap.timeline();
      tl.fromTo(
        stampRef.current,
        { scale: 2.1, opacity: 0, rotation: rotate - 12 },
        {
          scale: 1,
          opacity: 1,
          rotation: rotate,
          duration: 0.34,
          ease: 'power3.in',
        }
      ).to(stampRef.current, {
        x: 3,
        duration: 0.04,
        yoyo: true,
        repeat: 3,
        clearProps: 'x',
      });
    },
    { dependencies: [slamKey], scope: stampRef }
  );

  return (
    <span
      ref={stampRef}
      className="stamp-badge"
      style={{ color, transform: `rotate(${rotate}deg)` }}
    >
      {text}
    </span>
  );
}
