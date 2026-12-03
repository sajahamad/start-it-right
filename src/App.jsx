import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import watermarkTile from './assets/watermark-tile.png';
import Footer from './components/Footer.jsx';
import Header from './components/Header.jsx';
import ScrollToTop from './components/ScrollToTop.jsx';

// كل صفحة بملف JS منفصل بيتحمّل لما المستخدم يفتحها بس
const Home = lazy(() => import('./pages/Home.jsx'));
const Majors = lazy(() => import('./pages/Majors.jsx'));
const MajorDetail = lazy(() => import('./pages/MajorDetail.jsx'));
const Universities = lazy(() => import('./pages/Universities.jsx'));
const UniversityDetail = lazy(() => import('./pages/UniversityDetail.jsx'));
const Compare = lazy(() => import('./pages/Compare.jsx'));
const Guide = lazy(() => import('./pages/Guide.jsx'));
const Resources = lazy(() => import('./pages/Resources.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));

function PageFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center" role="status">
      <span className="h-8 w-8 animate-spin rounded-full border-4 border-border border-t-primary" aria-hidden="true" />
      <span className="sr-only">جاري التحميل...</span>
    </div>
  );
}

function App() {
  return (
    <div className="relative z-0 flex min-h-svh flex-col bg-surface font-sans text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:right-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2.5 focus:font-bold focus:text-white"
      >
        تخطَّ إلى المحتوى
      </a>
      <img
        src={watermarkTile}
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed top-1/2 left-1/2 -z-10 w-105 max-w-[75vw] -translate-x-1/2 -translate-y-1/2 opacity-25 select-none"
      />
      <ScrollToTop />
      <Header />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/majors" element={<Majors />} />
            <Route path="/majors/:id" element={<MajorDetail />} />
            <Route path="/universities" element={<Universities />} />
            <Route path="/universities/:universityId" element={<UniversityDetail />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="/guide" element={<Guide />} />
            <Route path="/resources" element={<Resources />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

export default App;
