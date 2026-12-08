import { useRef, useState } from 'react';
import { gsap, useGSAP, prefersReducedMotion } from '../utils/gsapSetup';
import ParcelCard from '../components/ParcelCard';

// Preview parcels so all status pill colours, EXPRESS badge, and cancel button can be inspected in Task 1.
const INITIAL_PREVIEW_PARCELS = [
  {
    trackingId: 'SP1796718647116849',
    destinationCity: 'Bengaluru',
    weightKg: 2,
    serviceType: 'express',
    status: 'booked',
    charge: 135,
  },
  {
    trackingId: 'SP1796718510023412',
    destinationCity: 'Pune',
    weightKg: 3.5,
    serviceType: 'standard',
    status: 'in-transit',
    charge: 120,
  },
  {
    trackingId: 'SP1796718300912771',
    destinationCity: 'Jaipur',
    weightKg: 1.5,
    serviceType: 'express',
    status: 'out-for-delivery',
    charge: 120,
  },
  {
    trackingId: 'SP1796718100441908',
    destinationCity: 'Delhi',
    weightKg: 4,
    serviceType: 'standard',
    status: 'delivered',
    charge: 130,
  },
  {
    trackingId: 'SP1796717900112233',
    destinationCity: 'Kochi',
    weightKg: 1,
    serviceType: 'standard',
    status: 'cancelled',
    charge: 70,
  },
];

// Customer parcel ledger showing luggage-tag ParcelCards with staggered entrance.
export default function MyParcelsPage() {
  const gridRef = useRef(null);
  const [parcels, setParcels] = useState(INITIAL_PREVIEW_PARCELS);

  useGSAP(
    () => {
      if (prefersReducedMotion()) {
        return;
      }

      gsap.from('.parcel-tag', {
        y: 30,
        opacity: 0,
        rotation: (i) => (i % 2 === 0 ? -4 : 4),
        duration: 0.55,
        stagger: 0.09,
        ease: 'power2.out',
        clearProps: 'opacity,y',
      });
    },
    { scope: gridRef }
  );

  // Task 1 local handler; Task 2 wires this to PATCH /parcels/:id/cancel.
  function handleCancel(trackingId) {
    console.log('[Task 1 stub] cancel parcel:', trackingId);
    setParcels((prev) =>
      prev.map((item) =>
        item.trackingId === trackingId ? { ...item, status: 'cancelled' } : item
      )
    );
  }

  return (
    <main className="page-shell">
      <div>
        <span className="eyebrow">Sender Archive • Luggage Tags</span>
        <h1
          className="display-title"
          style={{ fontSize: 'clamp(2.1rem, 4.5vw, 3.4rem)', marginTop: '0.35rem' }}
        >
          Your dispatched <em>parcels</em>
        </h1>
      </div>

      <section ref={gridRef} className="parcels-grid" aria-label="My parcels list">
        {parcels.map((parcel, idx) => (
          <div
            key={parcel.trackingId}
            style={{ '--tag-tilt': idx % 2 === 0 ? '-1.2deg' : '1.1deg' }}
          >
            <ParcelCard
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          </div>
        ))}
      </section>
    </main>
  );
}
