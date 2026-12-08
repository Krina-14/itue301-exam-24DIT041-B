import React, { Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Lenis from 'lenis';
import { gsap, ScrollTrigger, prefersReducedMotion } from './utils/gsapSetup';
import { AuthProvider } from './context/AuthContext';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';

// Lazy-loaded staff pages emit separate JS bundle chunks.
const AgentPanel = React.lazy(() => import('./pages/AgentPanel'));
const CustomersPage = React.lazy(() => import('./pages/CustomersPage'));

export default function App() {
  // Initialize Lenis smooth scrolling synced to GSAP ScrollTrigger unless reduced motion is set.
  useEffect(() => {
    if (prefersReducedMotion()) {
      return undefined;
    }

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return (
    <AuthProvider>
      <BrowserRouter>
        <NavBar />
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route
            path="/book"
            element={
              <ProtectedRoute allowedRoles={['customer']}>
                <BookParcelPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-parcels"
            element={
              <ProtectedRoute allowedRoles={['customer']}>
                <MyParcelsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/agent"
            element={
              <ProtectedRoute allowedRoles={['agent', 'admin']}>
                <Suspense
                  fallback={
                    <main className="page-shell">
                      <div className="dispatch-card mono" role="status">
                        Loading agent tools…
                      </div>
                    </main>
                  }
                >
                  <AgentPanel />
                </Suspense>
              </ProtectedRoute>
            }
          />
          <Route
            path="/customers"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Suspense
                  fallback={
                    <main className="page-shell">
                      <div className="dispatch-card mono" role="status">
                        Loading customer ledger…
                      </div>
                    </main>
                  }
                >
                  <CustomersPage />
                </Suspense>
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
