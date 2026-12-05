import { useEffect, useState } from 'react';

interface Entry {
  word: string;
  phonetic?: string;
  meanings: { partOfSpeech: string; definitions: { definition: string; example?: string }[] }[];
}

export function Dictionary({ word }: { word: string }) {
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setEntries(null);
    setError(null);
    fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`)
      .then(async (r) => {
        if (!r.ok) throw new Error(r.status === 404 ? `No entry for “${word}” in this dictionary.` : 'Dictionary unavailable.');
        return r.json();
      })
      .then((d) => !cancelled && setEntries(d))
      .catch((e) => !cancelled && setError(e.message === 'Failed to fetch' ? 'Dictionary unavailable.' : e.message));
    return () => {
      cancelled = true;
    };
  }, [word]);

  return (
    <div className="window-body">
      <div className="scroll sunken" style={{ padding: 12, userSelect: 'text' }}>
        {error ? (
          <p>{error}</p>
        ) : !entries ? (
          <div className="hourglass">
            <span className="spinner" /> Consulting the dictionary…
          </div>
        ) : (
          entries.slice(0, 2).map((e, i) => (
            <div key={i}>
              <p className="def-word">
                {e.word} <span className="def-phon">{e.phonetic}</span>
              </p>
              {e.meanings.slice(0, 3).map((m, j) => (
                <div key={j}>
                  <div className="def-pos">{m.partOfSpeech}</div>
                  <ol className="def-list">
                    {m.definitions.slice(0, 3).map((d, k) => (
                      <li key={k}>
                        {d.definition}
                        {d.example && <em> — “{d.example}”</em>}
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
