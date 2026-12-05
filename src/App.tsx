import { useEffect } from 'react';
import { useRoute } from './lib/router';
import { useUi } from './lib/ui';
import { currentTimeOfDay, useLibrary } from './lib/store';
import { Nav } from './components/Nav';
import { PetLayer } from './components/PetLayer';
import { BookSheet } from './components/BookSheet';
import { OrderModal } from './components/OrderModal';
import { VibeMixer } from './components/VibeMixer';
import { Toasts } from './components/Toasts';
import { Dictionary } from './components/reader/Dictionary';
import { Reader } from './components/reader/Reader';
import { Cafe } from './pages/Cafe';
import { Shelves } from './pages/Shelves';
import { Corner } from './pages/Corner';

export function App() {
  const route = useRoute();
  const { bookSheet, orderOpen, mixerOpen, define } = useUi();
  const timePref = useLibrary((s) => s.prefs.timeOfDay);
  const time = currentTimeOfDay(timePref);

  // Late night and golden hour dim the whole café.
  useEffect(() => {
    document.documentElement.dataset.time = time;
  }, [time]);

  return (
    <>
      {route.page !== 'read' && <Nav route={route} />}
      {route.page === 'cafe' && <Cafe />}
      {route.page === 'shelves' && <Shelves q={route.q} vibe={route.vibe} />}
      {route.page === 'corner' && <Corner tab={route.tab} />}
      {route.page === 'read' && <Reader key={route.id} bookId={route.id} />}
      <PetLayer sleepy={route.page === 'read'} reserveRight={route.page === 'read' ? 580 : 0} />
      {bookSheet !== null && <BookSheet id={bookSheet} />}
      {orderOpen && <OrderModal />}
      {mixerOpen && <VibeMixer />}
      {define && <Dictionary word={define} />}
      <Toasts />
    </>
  );
}
