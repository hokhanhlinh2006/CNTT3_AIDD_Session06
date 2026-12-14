import {useEffect, useState} from 'react';
import {CURRENT_USER} from './utils.js';

const empty = {
  roomId: '1',
  owner: CURRENT_USER,
  title: '',
  date: '2026-12-16',
  startTime: '09:00',
  endTime: '10:00',
};

export default function BookingForm({draft}) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(() => ({
    ...empty,
    roomId: draft?.roomId || empty.roomId,
    date: draft?.date || empty.date,
  }));
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    fetch('/api/rooms')
      .then((response) => response.json())
      .then(setRooms)
      .catch(() => {
        setIsError(true);
        setMessage('Không thể tải danh sách phòng');
      });
  }, []);

  useEffect(() => {
    if (!draft?.version) return;
    setForm((prev) => ({
      ...prev,
      roomId: draft.roomId || prev.roomId,
      date: draft.date || prev.date,
    }));
    setMessage('');
    setIsError(false);
  }, [draft]);

  const field = (name) => ({
    value: form[name],
    onChange: (event) => setForm({...form, [name]: event.target.value}),
  });

  const submit = async (event) => {
    event.preventDefault();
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
        setMessage(result.error || 'Đặt phòng thất bại');
      }
    } catch {
      setIsError(true);
      setMessage('Không thể kết nối đến máy chủ');
    }
  };

  return (
    <section aria-labelledby="booking-heading">
      <h1 id="booking-heading" className="page-title">Đặt phòng</h1>
      <form className="booking-card" onSubmit={submit}>
        <label className="form-field">
          <span>Phòng</span>
          <select {...field('roomId')}>
            {rooms.map((room) => (
              <option key={room.id} value={room.id}>{room.name}</option>
            ))}
          </select>
        </label>
        <label className="form-field">
          <span>Nội dung</span>
          <input {...field('title')} placeholder="Nhập nội dung cuộc họp" />
        </label>
        <label className="form-field">
          <span>Ngày</span>
          <input type="date" {...field('date')} />
        </label>
        <div className="form-row">
          <label className="form-field">
            <span>Từ</span>
            <input type="time" {...field('startTime')} />
          </label>
          <label className="form-field">
            <span>Đến</span>
            <input type="time" {...field('endTime')} />
          </label>
        </div>
        <button type="submit" className="btn-primary">Đặt phòng</button>
        {message && (
          <p className={isError ? 'feedback-message feedback-error' : 'feedback-message feedback-success'}>
            {message}
          </p>
        )}
      </form>
    </section>
  );
}
