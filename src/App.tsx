import { useEffect, useState } from 'react';
import { Desktop } from './components/desktop/Desktop';
import { useShutdown } from './lib/shutdown';
import { openers } from './lib/windows';
import { useLibrary } from './lib/store';
import { OPEN_KEY } from './components/reader/Reader';

const SPLASH_KEY = 'bookly95:booted';

function Splash({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 2200);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <div className="splash" onClick={onDone} role="button" aria-label="Skip startup">
      <div className="logo">
        Book<b>Ly</b>
        <br />
        95
      </div>
      <div className="sub">Starting up the stacks…</div>
      <div className="bar" />
      <div className="hint">click to skip</div>
    </div>
  );
}

export function App() {
  const [booting, setBooting] = useState(() => !sessionStorage.getItem(SPLASH_KEY) && !navigator.webdriver);
  const off = useShutdown((s) => s.off);
  const setOff = useShutdown((s) => s.set);

  // First-run: open the stacks so there's something to browse right away.
  useEffect(() => {
    if (booting) return;
    const params = new URLSearchParams(location.search);
    const read = Number(params.get('read') ?? localStorage.getItem(OPEN_KEY));
    const { books, loans } = useLibrary.getState();
    if (read && books[read]) openers.reader(read, books[read].title);
    else if (Object.keys(loans).length === 0) openers.search();
  }, [booting]);

  return (
    <>
      <Desktop />
      {booting && (
        <Splash
          onDone={() => {
            sessionStorage.setItem(SPLASH_KEY, '1');
            setBooting(false);
          }}
        />
      )}
      {off && (
        <div className="shutdown" onClick={() => setOff(false)} role="button">
          <p>
            It's now safe to close
            <br />
            your library book.
          </p>
        </div>
      )}
    </>
  );
}
