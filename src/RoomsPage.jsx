import {useCallback, useEffect, useState} from 'react';
import {formatDateVN, formatTimeRange} from './utils.js';

export default function RoomsPage({selectedDate, onDateChange, onBookRoom}) {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadRooms = useCallback(async (date) => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/rooms?date=${encodeURIComponent(date)}`);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Không thể tải danh sách phòng họp');
      }
      setRooms(data);
    } catch (err) {
      setError(err.message || 'Không thể kết nối đến máy chủ');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    fetch(`/api/rooms?date=${encodeURIComponent(selectedDate)}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Không thể tải danh sách phòng họp');
        return data;
      })
      .then((data) => {
        if (cancelled) return;
        setRooms(data);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || 'Không thể kết nối đến máy chủ');
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedDate]);

  return (
    <section>
      <h1 className="page-title">Phòng họp</h1>

      <div className="rooms-toolbar">
        <label className="date-pill" htmlFor="rooms-date">
          <span className="date-pill-text">Ngày: {formatDateVN(selectedDate)}</span>
          <input
            id="rooms-date"
            type="date"
            className="date-pill-input"
            value={selectedDate}
            onChange={(event) => {
              if (event.target.value) {
                onDateChange(event.target.value);
              }
            }}
            onClick={(event) => {
              try {
                event.currentTarget.showPicker?.();
              } catch {
                // Bỏ qua nếu trình duyệt không hỗ trợ showPicker
              }
            }}
          />
        </label>
      </div>

      {loading && <p className="state-message">Đang tải danh sách phòng họp...</p>}

      {!loading && error && (
        <div className="state-box" role="alert">
          <p className="state-error">{error}</p>
          <button type="button" className="btn-outline-danger" onClick={() => loadRooms(selectedDate)}>
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && rooms.length === 0 && (
        <p className="state-message">Chưa có phòng họp nào.</p>
      )}

      {!loading && !error && rooms.length > 0 && (
        <div className="card-grid">
          {rooms.map((room) => (
            <article key={room.id} className="card room-card">
              <div className="card-body">
                <h2 className="card-title">{room.name}</h2>
                <p className="card-meta">Sức chứa: {room.capacity} người</p>
                <div className="room-slots">
                  {room.bookings && room.bookings.length > 0 ? (
                    room.bookings.map((slot) => (
                      <p key={slot.id} className="slot-line">
                        {formatTimeRange(slot.startTime, slot.endTime)} đã đặt
                      </p>
                    ))
                  ) : (
                    <p className="slot-line">Còn trống cả ngày</p>
                  )}
                </div>
              </div>
              <div className="card-actions">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => onBookRoom(room.id, selectedDate)}
                >
                  Đặt phòng này
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
