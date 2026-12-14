import {useCallback, useEffect, useState} from 'react';
import {CURRENT_USER, formatDateVN} from './utils.js';

export default function MyBookingsView() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/bookings?owner=${encodeURIComponent(CURRENT_USER)}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Không thể tải lịch đặt phòng');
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
    if (!confirmTarget) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !cancelling) {
        setConfirmTarget(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmTarget, cancelling]);

  const confirmCancel = async () => {
    if (!confirmTarget) return;
    setCancelling(true);
    setError('');
    setFeedback('');
    try {
      const response = await fetch(`/api/bookings/${confirmTarget.id}/cancel`, {
        method: 'PATCH',
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || 'Không thể hủy lịch đặt phòng');
      }
      setBookings((prev) =>
        prev.map((item) =>
          item.id === confirmTarget.id ? {...item, status: 'cancelled'} : item,
        ),
      );
      setFeedback(`Đã hủy lịch "${confirmTarget.title}".`);
      setConfirmTarget(null);
    } catch (err) {
      setError(err.message || 'Không thể kết nối đến máy chủ');
      setConfirmTarget(null);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <section aria-labelledby="my-bookings-heading">
      <h1 id="my-bookings-heading" className="page-title">Lịch của tôi</h1>

      {feedback && <p className="feedback-message feedback-success" role="status">{feedback}</p>}
      {error && <p className="feedback-message feedback-error" role="alert">{error}</p>}

      {loading ? (
        <p className="status-message">Đang tải lịch đặt phòng...</p>
      ) : bookings.length === 0 ? (
        <p className="status-message">Bạn chưa có lịch đặt phòng nào.</p>
      ) : (
        <div className="card-grid">
          {bookings.map((booking) => {
            const isCancelled = booking.status === 'cancelled';
            return (
              <article className="card" key={booking.id}>
                <h2 className="card-title">{booking.title}</h2>
                <p className="card-meta">{booking.roomName}</p>
                <p className="card-meta">
                  {formatDateVN(booking.date)} · {booking.startTime}–{booking.endTime}
                </p>
                <div className="card-status">
                  <span className={isCancelled ? 'status-badge status-cancelled' : 'status-badge status-booked'}>
                    {isCancelled ? 'Đã hủy' : 'Đã đặt'}
                  </span>
                </div>
                {!isCancelled && (
                  <div className="card-actions">
                    <button
                      type="button"
                      className="btn-outline-danger"
                      onClick={() => setConfirmTarget(booking)}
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

      {confirmTarget && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={() => !cancelling && setConfirmTarget(null)}
        >
          <div
            className="modal-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-dialog-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="cancel-dialog-title" className="modal-title">Xác nhận hủy lịch</h2>
            <p className="modal-body">
              Bạn có chắc chắn muốn hủy lịch &ldquo;{confirmTarget.title}&rdquo; ({confirmTarget.roomName},{' '}
              {formatDateVN(confirmTarget.date)} · {confirmTarget.startTime}–{confirmTarget.endTime})?
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn-secondary"
                disabled={cancelling}
                onClick={() => setConfirmTarget(null)}
              >
                Không, giữ lại
              </button>
              <button
                type="button"
                className="btn-primary"
                disabled={cancelling}
                onClick={confirmCancel}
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
