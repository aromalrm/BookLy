import { useEffect, useState } from 'react';
import { useUi } from '../../lib/ui';
import { Modal } from '../Modal';

interface Entry {
  word: string;
  phonetic?: string;
  meanings: { partOfSpeech: string; definitions: { definition: string; example?: string }[] }[];
}

export function Dictionary({ word }: { word: string }) {
  const setDefine = useUi((s) => s.setDefine);
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setEntries(null);
    setError(null);
    fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`)
      .then(async (r) => {
        if (!r.ok) throw new Error(r.status === 404 ? `no entry for “${word}”, it might be a little too vintage.` : 'dictionary is on a break.');
        return r.json();
      })
      .then((d) => !cancelled && setEntries(d))
      .catch((e) => !cancelled && setError(e.message === 'Failed to fetch' ? 'dictionary is on a break.' : e.message));
    return () => {
      cancelled = true;
    };
  }, [word]);

  return (
    <Modal onClose={() => setDefine(null)} label={`Definition of ${word}`} className="define-sheet">
      <p className="eyebrow">word nerd</p>
      {error ? (
        <p>{error}</p>
      ) : !entries ? (
        <p className="loading">flipping through the dictionary…</p>
      ) : (
        entries.slice(0, 1).map((e, i) => (
          <div key={i}>
            <h2>
              {e.word} <span className="muted phon">{e.phonetic}</span>
            </h2>
            {e.meanings.slice(0, 3).map((m, j) => (
              <div key={j} className="def">
                <span className="tag">{m.partOfSpeech}</span>
                <ol>
                  {m.definitions.slice(0, 3).map((d, k) => (
                    <li key={k}>
                      {d.definition}
                      {d.example && <em> “{d.example}”</em>}
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        ))
      )}
    </Modal>
  );
}
