import {useEffect, useState} from 'react';
import BookingForm from './BookingForm.jsx';
import RoomsView from './RoomsView.jsx';
import MyBookingsView from './MyBookingsView.jsx';

const NAV_ITEMS = [
  {id: 'booking', label: 'Đặt phòng'},
  {id: 'rooms', label: 'Phòng họp'},
  {id: 'my-bookings', label: 'Lịch của tôi'},
];

const VALID_PAGES = new Set(NAV_ITEMS.map((item) => item.id));

function getInitialPage() {
  const hash = window.location.hash.replace(/^#/, '');
  return VALID_PAGES.has(hash) ? hash : 'booking';
}

export default function App() {
  const [page, setPage] = useState(getInitialPage);
  const [draft, setDraft] = useState(null);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace(/^#/, '');
      if (VALID_PAGES.has(hash)) setPage(hash);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (nextPage) => {
    setPage(nextPage);
    if (window.location.hash !== `#${nextPage}`) {
      window.history.replaceState(null, '', `#${nextPage}`);
    }
  };

  const handleBookRoom = (roomId, date) => {
    setDraft({roomId, date, version: Date.now()});
    navigate('booking');
  };

  return (
    <div className="app-shell">
      <header className="top-header">
        <div className="container top-header-inner">
          <span className="brand-title">Đặt phòng họp</span>
          <nav className="top-nav" aria-label="Điều hướng chính">
            {NAV_ITEMS.map((item) => {
              const active = page === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={active ? 'nav-link nav-link-active' : 'nav-link'}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => navigate(item.id)}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="container main-content">
        {page === 'booking' && <BookingForm draft={draft} />}
        {page === 'rooms' && <RoomsView onBookRoom={handleBookRoom} />}
        {page === 'my-bookings' && <MyBookingsView />}
      </main>
    </div>
  );
}
