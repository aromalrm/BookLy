import { useLibrary } from '../../lib/store';

export function LibraryCard() {
  const member = useLibrary((s) => s.member);
  const setMemberName = useLibrary((s) => s.setMemberName);
  const loans = useLibrary((s) => s.loans);
  const progress = useLibrary((s) => s.progress);
  const finished = Object.values(progress).filter((p) => p.finished).length;

  return (
    <div className="window-body">
      <div className="scroll" style={{ background: 'var(--face)' }}>
        <div className="lib-card">
          <header>
            <span>BOOKLY PUBLIC LIBRARY</span>
            <span style={{ fontSize: 18 }}>EST. 1995</span>
          </header>
          <div className="row">
            <b>Borrower</b>
            <input
              value={member.name}
              onChange={(e) => setMemberName(e.target.value)}
              placeholder="Sign your name here"
              aria-label="Your name"
              maxLength={40}
            />
          </div>
          <div className="row">
            <b>Card no.</b>
            <span>{member.number}</span>
          </div>
          <div className="row">
            <b>Member since</b>
            <span>{new Date(member.since).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</span>
          </div>
          <div className="row">
            <b>Checked out</b>
            <span>
              {Object.keys(loans).length} book(s) · {finished} finished
            </span>
          </div>
          <div className="barcode" />
          <div className="barcode-num">{member.number.replace('-', '')}</div>
          <p style={{ fontSize: 11, margin: '10px 0 0', color: '#6b5524' }}>
            This card is the property of the BookLy Public Library. Please be kind and rewind (your bookmarks).
          </p>
        </div>
      </div>
    </div>
  );
}
