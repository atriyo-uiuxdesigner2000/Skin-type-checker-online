import { useCallback, useEffect, useState } from 'react';
import { DirectoryView } from './components/DirectoryView';
import { EEATPageView } from './components/EEATPageView';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { ProductScannerView } from './components/ProductScannerView';
import { SingleCheckerView } from './components/SingleCheckerView';
import { AppRoute } from './types/skincare';
import { buildRoutePath, parseLocationPath } from './utils/routing';
import { updateHeadSeo } from './utils/seo';

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => {
    const parsed = parseLocationPath(window.location.pathname);
    return parsed.route;
  });

  // Sync canonical alias paths & SEO metadata on load and route transitions
  useEffect(() => {
    const parsed = parseLocationPath(window.location.pathname);
    if (parsed.canonicalNeeded) {
      const canonicalPath = buildRoutePath(parsed.route);
      window.history.replaceState(null, '', canonicalPath);
    }
    updateHeadSeo(route);
  }, [route]);

  // Listen to browser back/forward navigation
  useEffect(() => {
    const handlePopState = () => {
      const parsed = parseLocationPath(window.location.pathname);
      setRoute(parsed.route);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((nextRoute: AppRoute) => {
    const nextPath = buildRoutePath(nextRoute);
    if (window.location.pathname !== nextPath) {
      window.history.pushState(null, '', nextPath);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F6] text-[#1A201E]">
      <Header currentRoute={route} onNavigate={navigate} />

      <main className="flex-1">
        {route.type === 'checker' && (
          <SingleCheckerView
            ingredientSlug={route.ingredientSlug}
            conditionSlug={route.conditionSlug}
            onNavigate={navigate}
          />
        )}
        {route.type === 'scanner' && (
          <ProductScannerView onNavigate={navigate} />
        )}
        {route.type === 'directory' && (
          <DirectoryView onNavigate={navigate} />
        )}
        {route.type === 'eeat' && (
          <EEATPageView page={route.page} onNavigate={navigate} />
        )}
      </main>

      <Footer onNavigate={navigate} />
    </div>
  );
}
