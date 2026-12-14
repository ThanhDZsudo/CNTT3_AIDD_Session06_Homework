import {createServer} from 'node:http';
import {db} from './db.js';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{2}:\d{2}$/;
const CURRENT_USER = 'Nam';

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

const readJsonBody = async (request) => {
  let raw = '';
  for await (const chunk of request) raw += chunk;
  if (!raw.trim()) return {};
  return JSON.parse(raw);
};

createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost');

    if (request.method === 'GET' && url.pathname === '/api/rooms') {
      const date = url.searchParams.get('date');
      const rooms = db.prepare('SELECT id, name, capacity FROM rooms ORDER BY id ASC').all();
      if (!date) {
        return send(response, 200, rooms);
      }
      if (!DATE_RE.test(date)) {
        return send(response, 400, {error: 'Ngày không hợp lệ'});
      }
      const activeBookings = db
        .prepare(
          `SELECT id, room_id AS roomId, start_time AS startTime, end_time AS endTime
           FROM bookings
           WHERE date = ? AND status = 'active'
           ORDER BY start_time ASC, end_time ASC, id ASC`,
        )
        .all(date);

      const slotsByRoom = new Map();
      for (const booking of activeBookings) {
        if (!slotsByRoom.has(booking.roomId)) slotsByRoom.set(booking.roomId, []);
        slotsByRoom.get(booking.roomId).push({
          id: booking.id,
          startTime: booking.startTime,
          endTime: booking.endTime,
        });
      }

      const result = rooms.map((room) => ({
        ...room,
        bookings: slotsByRoom.get(room.id) || [],
      }));
      return send(response, 200, result);
    }

    if (request.method === 'GET' && url.pathname === '/api/bookings') {
      const owner = url.searchParams.get('owner') || CURRENT_USER;
      const bookings = db
        .prepare(
          `SELECT
             b.id,
             b.room_id AS roomId,
             r.name AS roomName,
             b.owner,
             b.title,
             b.date,
             b.start_time AS startTime,
             b.end_time AS endTime,
             b.status
           FROM bookings b
           JOIN rooms r ON r.id = b.room_id
           WHERE b.owner = ?
           ORDER BY b.date ASC, b.start_time ASC, b.id ASC`,
        )
        .all(owner);
      return send(response, 200, bookings);
    }

    if (request.method === 'POST' && url.pathname === '/api/bookings') {
      let body;
      try {
        body = await readJsonBody(request);
      } catch {
        return send(response, 400, {error: 'Dữ liệu gửi lên không hợp lệ'});
      }

      const roomId = Number(body.roomId);
      const owner = String(body.owner || CURRENT_USER).trim();
      const title = String(body.title || '').trim();
      const date = String(body.date || '').trim();
      const startTime = String(body.startTime || '').trim();
      const endTime = String(body.endTime || '').trim();

      if (
        !Number.isInteger(roomId) ||
        roomId <= 0 ||
        !owner ||
        !title ||
        !DATE_RE.test(date) ||
        !TIME_RE.test(startTime) ||
        !TIME_RE.test(endTime) ||
        endTime <= startTime
      ) {
        return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
      }

      const room = db.prepare('SELECT id FROM rooms WHERE id = ?').get(roomId);
      if (!room) {
        return send(response, 404, {error: 'Phòng họp không tồn tại'});
      }

      const clash = db
        .prepare(
          `SELECT id FROM bookings
           WHERE room_id = ? AND date = ? AND status = 'active' AND start_time < ? AND end_time > ?`,
        )
        .get(roomId, date, endTime, startTime);
      if (clash) {
        return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});
      }

      const inserted = db
        .prepare(
          `INSERT INTO bookings (room_id, owner, title, date, start_time, end_time, status)
           VALUES (?, ?, ?, ?, ?, ?, 'active')`,
        )
        .run(roomId, owner, title, date, startTime, endTime);

      return send(response, 201, {ok: true, id: Number(inserted.lastInsertRowid)});
    }

    const cancelMatch = url.pathname.match(/^\/api\/bookings\/(\d+)\/cancel$/);
    if ((request.method === 'PATCH' || request.method === 'POST') && cancelMatch) {
      const bookingId = Number(cancelMatch[1]);
      const booking = db
        .prepare('SELECT id, owner, status FROM bookings WHERE id = ?')
        .get(bookingId);

      if (!booking) {
        return send(response, 404, {error: 'Không tìm thấy lịch đặt'});
      }
      if (booking.owner !== CURRENT_USER) {
        return send(response, 403, {error: 'Bạn chỉ có thể hủy lịch của mình'});
      }
      if (booking.status === 'cancelled') {
        return send(response, 409, {error: 'Lịch này đã được hủy trước đó'});
      }

      db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(bookingId);

      const updated = db
        .prepare(
          `SELECT
             b.id,
             b.room_id AS roomId,
             r.name AS roomName,
             b.owner,
             b.title,
             b.date,
             b.start_time AS startTime,
             b.end_time AS endTime,
             b.status
           FROM bookings b
           JOIN rooms r ON r.id = b.room_id
           WHERE b.id = ?`,
        )
        .get(bookingId);

      return send(response, 200, {ok: true, booking: updated});
    }

    return send(response, 404, {error: 'Không tìm thấy'});
  } catch (error) {
    console.error('Lỗi máy chủ:', error);
    return send(response, 500, {error: 'Đã xảy ra lỗi trên máy chủ'});
  }
}).listen(5191, () => console.log('API: http://localhost:5191'));
