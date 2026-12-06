import { useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MiniPlayer } from './components/MiniPlayer';
import { Sidebar, TabBar } from './components/Nav';
import { Toasts } from './components/Toasts';
import { useStore } from './lib/store';
import { Cards } from './pages/Cards';
import { Explore } from './pages/Explore';
import { Home } from './pages/Home';
import { Insights } from './pages/Insights';
import { Library } from './pages/Library';
import { Onboarding } from './pages/Onboarding';
import { Profile } from './pages/Profile';
import { Reader } from './pages/Reader';
import { AiBook, SummaryPage } from './pages/SummaryPage';

/** Screens that take over the whole viewport (no sidebar or tab bar). */
const FULL = /^\/(welcome|read|insights)/;

function Shell() {
  const loc = useLocation();
  const onboarded = useStore((s) => s.profile.onboarded);
  const full = FULL.test(loc.pathname);

  useEffect(() => {
    if (!loc.pathname.startsWith('/read')) window.scrollTo(0, 0);
  }, [loc.pathname]);

  if (!onboarded && loc.pathname !== '/welcome') return <Navigate to="/welcome" replace />;

  return (
    <div className={`app ${full ? 'full' : 'with-nav'}`}>
      {!full && <Sidebar />}
      <div className="app-main">
        <Routes>
          <Route path="/welcome" element={<Onboarding />} />
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/book/:id" element={<SummaryPage />} />
          <Route path="/ai/:gid" element={<AiBook />} />
          <Route path="/read/:id" element={<Reader />} />
          <Route path="/insights" element={<Insights />} />
          <Route path="/cards" element={<Cards />} />
          <Route path="/library" element={<Library />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      {!loc.pathname.startsWith('/insights') && !loc.pathname.startsWith('/welcome') && <MiniPlayer />}
      {!full && <TabBar />}
      <Toasts />
    </div>
  );
}

export function App() {
  return (
    <HashRouter>
      <Shell />
    </HashRouter>
  );
}
