import {useEffect, useState} from 'react';
import {CURRENT_USER, DEFAULT_BOOKING_DATE, formatDateVN} from './utils.js';

const createInitialForm = (prefill) => ({
  roomId: prefill?.roomId ? String(prefill.roomId) : '1',
  owner: CURRENT_USER,
  title: '',
  date: prefill?.date || DEFAULT_BOOKING_DATE,
  startTime: '09:00',
  endTime: '10:00',
});

export default function BookingForm({prefill}) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(() => createInitialForm(prefill));
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/rooms')
      .then((response) => {
        if (!response.ok) throw new Error('Không thể tải danh sách phòng');
        return response.json();
      })
      .then((data) => {
        if (!active) return;
        setRooms(data);
        setLoadError('');
      })
      .catch(() => {
        if (!active) return;
        setLoadError('Không thể tải danh sách phòng họp');
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!prefill?.key) return;
    setForm((prev) => ({
      ...prev,
      roomId: String(prefill.roomId),
      date: prefill.date,
    }));
    setMessage('');
    setIsError(false);
  }, [prefill?.key, prefill?.roomId, prefill?.date]);

  const field = (name) => ({
    value: form[name],
    onChange: (event) => setForm((prev) => ({...prev, [name]: event.target.value})),
  });

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setMessage('');
    setIsError(false);

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (response.ok) {
        setIsError(false);
        setMessage('Đã đặt phòng');
        setForm((prev) => ({...prev, title: ''}));
      } else {
        setIsError(true);
        setMessage(result.error || 'Không thể đặt phòng, vui lòng thử lại');
      }
    } catch {
      setIsError(true);
      setMessage('Không thể kết nối đến máy chủ');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section>
      <h1 className="page-title">Đặt phòng</h1>
      {loadError && (
        <p className="status-banner status-banner-error" role="alert">
          {loadError}
        </p>
      )}
      <div className="card booking-form-card">
        <form className="booking-form" onSubmit={submit}>
          <div className="form-field">
            <label className="form-label" htmlFor="booking-room">
              Phòng
            </label>
            <select id="booking-room" className="form-control" {...field('roomId')}>
              {rooms.map((room) => (
                <option key={room.id} value={String(room.id)}>
                  {room.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="booking-title">
              Nội dung
            </label>
            <input
              id="booking-title"
              type="text"
              className="form-control"
              placeholder="Nhập nội dung cuộc họp"
              {...field('title')}
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="booking-date">
              Ngày
            </label>
            <div className="date-input-box">
              <span className="date-input-display" aria-hidden="true">
                {form.date ? formatDateVN(form.date) : 'dd/mm/yyyy'}
              </span>
              <svg
                className="date-input-icon"
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              <input
                id="booking-date"
                type="date"
                className="date-input-native"
                {...field('date')}
                onClick={(event) => {
                  try {
                    event.currentTarget.showPicker?.();
                  } catch {
                    // Bỏ qua nếu trình duyệt không hỗ trợ showPicker
                  }
                }}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label className="form-label" htmlFor="booking-start">
                Từ
              </label>
              <input id="booking-start" type="time" className="form-control" {...field('startTime')} />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="booking-end">
                Đến
              </label>
              <input id="booking-end" type="time" className="form-control" {...field('endTime')} />
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Đang đặt phòng...' : 'Đặt phòng'}
            </button>
          </div>

          {message && (
            <p
              className={`form-message ${isError ? 'form-message-error' : 'form-message-success'}`}
              role={isError ? 'alert' : 'status'}
            >
              {message}
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
