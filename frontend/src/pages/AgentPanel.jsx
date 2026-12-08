// Minimal AgentPanel for Task 1 (imported statically in App.jsx; lazy-loaded and wired in Task 2).
export default function AgentPanel() {
  return (
    <main className="page-shell">
      <span className="eyebrow">Restricted Desk • Hub Operations</span>
      <h1
        className="display-title"
        style={{ fontSize: 'clamp(2.1rem, 4.5vw, 3.4rem)', marginTop: '0.35rem' }}
      >
        Agent <em>dispatch</em> console
      </h1>

      <section className="dispatch-card" style={{ marginTop: '2rem', maxWidth: '680px' }}>
        <span className="tape-strip" aria-hidden="true" />
        <h2 style={{ fontFamily: 'var(--font-display)', marginTop: 0 }}>
          Status Updates &amp; Hub Toggles
        </h2>
        <p style={{ marginBottom: 0 }}>
          Placeholder desk for advancing parcel stages (<code>booked</code> →{' '}
          <code>in-transit</code> → <code>out-for-delivery</code> → <code>delivered</code>) and
          toggling operational hubs. Live controls will be wired in Task 2.
        </p>
      </section>
    </main>
  );
}
