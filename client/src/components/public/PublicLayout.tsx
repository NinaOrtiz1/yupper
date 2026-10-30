import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { ScrollToTop } from '@/components/ScrollToTop';

export function PublicLayout() {
  return (
    <div className="min-h-screen bg-mist dark:bg-ink-900">
      <ScrollToTop />
      <a
        href="#main-content"
        className="fixed left-4 top-3 z-[100] -translate-y-20 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-navy-900 shadow-lg transition focus:translate-y-0"
      >
        Saltar al contenido
      </a>
      <Header />
      <main id="main-content">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
