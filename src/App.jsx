import {useEffect, useState} from 'react';
import BookingForm from './BookingForm.jsx';
import RoomsPage from './RoomsPage.jsx';
import MyBookingsPage from './MyBookingsPage.jsx';
import {DEFAULT_ROOMS_DATE} from './utils.js';

const HASH_TO_TAB = {
  '#dat-phong': 'book',
  '#phong-hop': 'rooms',
  '#lich-cua-toi': 'my-bookings',
};

const TAB_TO_HASH = {
  book: '#dat-phong',
  rooms: '#phong-hop',
  'my-bookings': '#lich-cua-toi',
};

const NAV_ITEMS = [
  {id: 'book', label: 'Đặt phòng', href: '#dat-phong'},
  {id: 'rooms', label: 'Phòng họp', href: '#phong-hop'},
  {id: 'my-bookings', label: 'Lịch của tôi', href: '#lich-cua-toi'},
];

const getTabFromHash = () => HASH_TO_TAB[window.location.hash] || 'book';

export default function App() {
  const [activeTab, setActiveTab] = useState(getTabFromHash);
  const [selectedRoomsDate, setSelectedRoomsDate] = useState(DEFAULT_ROOMS_DATE);
  const [bookingPrefill, setBookingPrefill] = useState(null);

  useEffect(() => {
    const handleHashChange = () => {
      setActiveTab(getTabFromHash());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = (tab) => {
    setActiveTab(tab);
    const nextHash = TAB_TO_HASH[tab];
    if (nextHash && window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
  };

  const handleBookRoom = (roomId, date) => {
    setBookingPrefill((prev) => ({
      roomId: String(roomId),
      date,
      key: (prev?.key || 0) + 1,
    }));
    navigate('book');
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-inner">
          <a
            href="#dat-phong"
            className="app-brand"
            onClick={(event) => {
              event.preventDefault();
              navigate('book');
            }}
          >
            Đặt phòng họp
          </a>
          <nav className="app-nav" aria-label="Điều hướng chính">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  className={`nav-link${isActive ? ' active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    navigate(item.id);
                  }}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="app-main">
        <div className="page-container">
          {activeTab === 'book' && <BookingForm prefill={bookingPrefill} />}
          {activeTab === 'rooms' && (
            <RoomsPage
              selectedDate={selectedRoomsDate}
              onDateChange={setSelectedRoomsDate}
              onBookRoom={handleBookRoom}
            />
          )}
          {activeTab === 'my-bookings' && <MyBookingsPage />}
        </div>
      </main>
    </div>
  );
}
