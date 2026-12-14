import {useCallback, useEffect, useState} from 'react';
import {CURRENT_USER, formatDateVN, formatTimeRange} from './utils.js';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [pendingCancel, setPendingCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState('');

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/bookings?owner=${encodeURIComponent(CURRENT_USER)}`);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Không thể tải danh sách lịch đã đặt');
      }
      setBookings(data);
    } catch (err) {
      setError(err.message || 'Không thể kết nối đến máy chủ');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  useEffect(() => {
    if (!pendingCancel) return;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !cancelling) {
        setPendingCancel(null);
        setCancelError('');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pendingCancel, cancelling]);

  const openCancelDialog = (booking) => {
    setNotice('');
    setCancelError('');
    setPendingCancel(booking);
  };

  const closeCancelDialog = () => {
    if (cancelling) return;
    setPendingCancel(null);
    setCancelError('');
  };

  const confirmCancel = async () => {
    if (!pendingCancel) return;
    setCancelling(true);
    setCancelError('');

    try {
      const response = await fetch(`/api/bookings/${pendingCancel.id}/cancel`, {
        method: 'PATCH',
      });
      const result = await response.json();
      if (!response.ok) {
        setCancelError(result.error || 'Không thể hủy lịch, vui lòng thử lại');
        return;
      }

      setBookings((prev) =>
        prev.map((item) =>
          item.id === pendingCancel.id ? {...item, status: 'cancelled'} : item,
        ),
      );
      setPendingCancel(null);
      setNotice('Đã hủy lịch thành công');
    } catch {
      setCancelError('Không thể kết nối đến máy chủ');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <section>
      <h1 className="page-title">Lịch của tôi</h1>

      {notice && (
        <p className="status-banner status-banner-success" role="status">
          {notice}
        </p>
      )}

      {loading && <p className="state-message">Đang tải lịch đã đặt...</p>}

      {!loading && error && (
        <div className="state-box" role="alert">
          <p className="state-error">{error}</p>
          <button type="button" className="btn-outline-danger" onClick={loadBookings}>
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && bookings.length === 0 && (
        <p className="state-message">Bạn chưa có lịch đặt phòng nào.</p>
      )}

      {!loading && !error && bookings.length > 0 && (
        <div className="card-grid">
          {bookings.map((booking) => {
            const isCancelled = booking.status === 'cancelled';
            return (
              <article key={booking.id} className="card booking-card">
                <div className="card-body">
                  <h2 className="card-title">{booking.title}</h2>
                  <p className="card-meta">{booking.roomName}</p>
                  <p className="card-meta">
                    {formatDateVN(booking.date)} · {formatTimeRange(booking.startTime, booking.endTime)}
                  </p>
                  <div className="status-row">
                    <span
                      className={`status-badge ${isCancelled ? 'status-cancelled' : 'status-booked'}`}
                    >
                      {isCancelled ? 'Đã hủy' : 'Đã đặt'}
                    </span>
                  </div>
                </div>

                {!isCancelled && (
                  <div className="card-actions">
                    <button
                      type="button"
                      className="btn-outline-danger"
                      onClick={() => openCancelDialog(booking)}
                    >
                      Hủy lịch
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {pendingCancel && (
        <div
          className="modal-backdrop"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              closeCancelDialog();
            }
          }}
        >
          <div
            className="modal-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-dialog-title"
          >
            <h2 id="cancel-dialog-title" className="modal-title">
              Xác nhận hủy lịch
            </h2>
            <p className="modal-message">
              Bạn có chắc chắn muốn hủy lịch &ldquo;{pendingCancel.title}&rdquo; tại{' '}
              {pendingCancel.roomName} ({formatDateVN(pendingCancel.date)} ·{' '}
              {formatTimeRange(pendingCancel.startTime, pendingCancel.endTime)}) không?
            </p>
            {cancelError && (
              <p className="modal-error" role="alert">
                {cancelError}
              </p>
            )}
            <div className="modal-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={closeCancelDialog}
                disabled={cancelling}
              >
                Không
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={confirmCancel}
                disabled={cancelling}
              >
                {cancelling ? 'Đang hủy...' : 'Xác nhận hủy'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
