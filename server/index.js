import {createServer} from 'node:http';
import {db} from './db.js';

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

const readJsonBody = async (request) => {
  let raw = '';
  for await (const chunk of request) raw += chunk;
  return raw ? JSON.parse(raw) : {};
};

const cancelBooking = (id, response) => {
  if (!Number.isInteger(id) || id <= 0) {
    return send(response, 400, {error: 'Mã lịch đặt phòng không hợp lệ'});
  }
  const existing = db.prepare('SELECT id, status FROM bookings WHERE id = ?').get(id);
  if (!existing) {
    return send(response, 404, {error: 'Không tìm thấy lịch đặt phòng'});
  }
  if (existing.status !== 'cancelled') {
    db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(id);
  }
  return send(response, 200, {ok: true, id, status: 'cancelled'});
};

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');

  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    const rooms = db.prepare('SELECT id, name, capacity FROM rooms ORDER BY id ASC').all();
    const date = url.searchParams.get('date');
    if (!date) {
      return send(response, 200, rooms);
    }
    const activeBookings = db
      .prepare(
        `SELECT id, room_id AS roomId, owner, title, date, start_time AS startTime, end_time AS endTime, status
         FROM bookings
         WHERE date = ? AND status != 'cancelled'
         ORDER BY start_time ASC, id ASC`,
      )
      .all(date);
    const byRoom = new Map();
    for (const booking of activeBookings) {
      if (!byRoom.has(booking.roomId)) byRoom.set(booking.roomId, []);
      byRoom.get(booking.roomId).push(booking);
    }
    return send(
      response,
      200,
      rooms.map((room) => ({...room, bookings: byRoom.get(room.id) ?? []})),
    );
  }

  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    const owner = url.searchParams.get('owner');
    const date = url.searchParams.get('date');
    const conditions = [];
    const params = [];
    if (owner) {
      conditions.push('b.owner = ?');
      params.push(owner);
    }
    if (date) {
      conditions.push('b.date = ?');
      params.push(date);
    }
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const bookings = db
      .prepare(
        `SELECT b.id, b.room_id AS roomId, r.name AS roomName, b.owner, b.title,
                b.date, b.start_time AS startTime, b.end_time AS endTime, b.status
         FROM bookings b
         JOIN rooms r ON r.id = b.room_id
         ${whereClause}
         ORDER BY b.date ASC, b.start_time ASC, b.id ASC`,
      )
      .all(...params);
    return send(response, 200, bookings);
  }

  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    let payload;
    try {
      payload = await readJsonBody(request);
    } catch {
      return send(response, 400, {error: 'Dữ liệu gửi lên không hợp lệ'});
    }
    const {roomId, owner, title, date, startTime, endTime} = payload;
    const numericRoomId = Number(roomId);
    const trimmedTitle = typeof title === 'string' ? title.trim() : '';
    const trimmedOwner = typeof owner === 'string' ? owner.trim() : '';
    if (
      !Number.isInteger(numericRoomId) ||
      numericRoomId <= 0 ||
      !trimmedOwner ||
      !trimmedTitle ||
      !date ||
      !startTime ||
      !endTime ||
      endTime <= startTime
    ) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }
    const room = db.prepare('SELECT id FROM rooms WHERE id = ?').get(numericRoomId);
    if (!room) {
      return send(response, 404, {error: 'Không tìm thấy phòng họp'});
    }
    const clash = db
      .prepare(
        `SELECT id FROM bookings
         WHERE room_id = ? AND date = ? AND status != 'cancelled' AND start_time < ? AND end_time > ?`,
      )
      .get(numericRoomId, date, endTime, startTime);
    if (clash) return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});
    const result = db
      .prepare(
        "INSERT INTO bookings (room_id, owner, title, date, start_time, end_time, status) VALUES (?, ?, ?, ?, ?, ?, 'booked')",
      )
      .run(numericRoomId, trimmedOwner, trimmedTitle, date, startTime, endTime);
    return send(response, 201, {ok: true, id: Number(result.lastInsertRowid)});
  }

  const cancelMatch = url.pathname.match(/^\/api\/bookings\/(\d+)\/cancel$/);
  if (cancelMatch && (request.method === 'PATCH' || request.method === 'POST')) {
    return cancelBooking(Number(cancelMatch[1]), response);
  }

  return send(response, 404, {error: 'Không tìm thấy'});
}).listen(5191, () => console.log('API: http://localhost:5191'));
