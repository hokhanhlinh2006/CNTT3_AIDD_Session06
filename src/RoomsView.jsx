import {useEffect, useState} from 'react';
import {DEFAULT_ROOMS_DATE, formatDateVN} from './utils.js';

export default function RoomsView({onBookRoom}) {
  const [selectedDate, setSelectedDate] = useState(DEFAULT_ROOMS_DATE);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError('');
    fetch(`/api/rooms?date=${encodeURIComponent(selectedDate)}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Không thể tải danh sách phòng');
        return data;
      })
      .then((data) => {
        if (!ignore) {
          setRooms(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(err.message || 'Không thể kết nối đến máy chủ');
          setLoading(false);
        }
      });
    return () => {
      ignore = true;
    };
  }, [selectedDate]);

  return (
    <section aria-labelledby="rooms-heading">
      <h1 id="rooms-heading" className="page-title">Phòng họp</h1>

      <div className="toolbar">
        <label className="date-picker-pill">
          <span>Ngày: {formatDateVN(selectedDate)}</span>
          <input
            type="date"
            aria-label="Ngày xem phòng"
            className="date-picker-native"
            value={selectedDate}
            onChange={(event) => {
              if (event.target.value) setSelectedDate(event.target.value);
            }}
            onClick={(event) => {
              try {
                event.currentTarget.showPicker?.();
              } catch {
                // Ignore if showPicker is restricted
              }
            }}
          />
        </label>
      </div>

      {error && <p className="feedback-message feedback-error" role="alert">{error}</p>}

      {loading ? (
        <p className="status-message">Đang tải danh sách phòng...</p>
      ) : rooms.length === 0 ? (
        <p className="status-message">Không có phòng họp nào.</p>
      ) : (
        <div className="card-grid">
          {rooms.map((room) => (
            <article className="card" key={room.id}>
              <h2 className="card-title">{room.name}</h2>
              <p className="card-meta">Sức chứa: {room.capacity} người</p>
              <div className="room-slots">
                {room.bookings && room.bookings.length > 0 ? (
                  room.bookings.map((booking) => (
                    <p className="card-meta" key={booking.id}>
                      {booking.startTime}–{booking.endTime} đã đặt
                    </p>
                  ))
                ) : (
                  <p className="card-meta">Còn trống cả ngày</p>
                )}
              </div>
              <div className="card-actions">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => onBookRoom(String(room.id), selectedDate)}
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
