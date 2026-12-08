import { Suspense, lazy, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Landing from './pages/Landing';

const Play = lazy(() => import('./pages/Play'));

function ScrollOnRoute() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollOnRoute />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route
          path="/play"
          element={
            <Suspense fallback={<main className="play-loading" aria-busy="true" />}>
              <Play />
            </Suspense>
          }
        />
        <Route path="*" element={<Landing />} />
      </Routes>
    </>
  );
}
