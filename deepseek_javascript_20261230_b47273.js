// ============================================================
// GOOGLE APPS SCRIPT — BACKEND CHO ỨNG DỤNG QUẢN LÝ THUÊ PHÒNG
// ============================================================
// HƯỚNG DẪN:
// 1. Tạo Google Sheet mới, copy Spreadsheet ID từ URL
//    (chuỗi giữa /d/ và /edit)
// 2. Dán ID vào SHEET_ID bên dưới
// 3. (Tùy chọn) Đặt SECRET để bảo vệ
// 4. Deploy → New deployment → Web app
//    - Execute as: Me
//    - Who has access: Anyone   ← BẮT BUỘC
// 5. Copy URL kết thúc bằng /exec → dán vào app (Cài đặt)
//
// LƯU Ý QUAN TRỌNG:
// - KHÔNG gọi setHeaders()/addHeader() trên TextOutput (không tồn tại).
// - CORS do Google tự thêm khi quyền triển khai là "Anyone".
// - Sau mỗi lần sửa code phải Deploy → New version.
// ============================================================

const SHEET_ID = 'DÁN_SPREADSHEET_ID_VÀO_ĐÂY';
const SECRET = ''; // Để trống nếu không dùng, hoặc đặt 'mat-khau-cua-ban'

// ============================================================
// ENTRY POINTS
// ============================================================

function doGet(e) {
  return handleRequest(e, 'GET');
}

function doPost(e) {
  return handleRequest(e, 'POST');
}

function doOptions(e) {
  // Trả về rỗng; Google tự thêm header CORS khi quyền là "Anyone"
  return ContentService
    .createTextOutput('')
    .setMimeType(ContentService.MimeType.TEXT);
}

// ============================================================
// XỬ LÝ REQUEST CHÍNH
// ============================================================

function handleRequest(e, method) {
  try {
    const params = (e && e.parameter) || {};
    let body = {};
    if (e && e.postData && e.postData.contents) {
      try {
        body = JSON.parse(e.postData.contents);
      } catch (parseErr) {
        body = {};
      }
    }

    // Xác minh secret
    const secret = params.secret || body.secret || '';
    if (SECRET && secret !== SECRET) {
      return jsonResponse({ ok: false, error: 'Invalid secret' });
    }

    const action = params.action || body.action || 'ping';

    switch (action) {
      case 'ping':
        return jsonResponse({
          ok: true,
          message: 'pong',
          timestamp: new Date().toISOString(),
          sheetId: SHEET_ID ? 'configured' : 'missing'
        });

      case 'syncAll':
        return jsonResponse(syncAll(body));

      case 'syncBookings':
        return jsonResponse(syncBookings(body.bookings || []));

      case 'syncRooms':
        return jsonResponse(syncRooms(body.rooms || []));

      case 'syncTransactions':
        return jsonResponse(syncTransactions(body.transactions || []));

      case 'syncServices':
        return jsonResponse(syncServices(body.services || []));

      case 'getAll':
        return jsonResponse(getAll());

      case 'getBookings':
        return jsonResponse({ ok: true, bookings: getSheetData('Bookings') });

      case 'getRooms':
        return jsonResponse({ ok: true, rooms: getSheetData('Rooms') });

      case 'getTransactions':
        return jsonResponse({ ok: true, transactions: getSheetData('Transactions') });

      default:
        return jsonResponse({ ok: false, error: 'Unknown action: ' + action });
    }
  } catch (err) {
    return jsonResponse({
      ok: false,
      error: err.message || String(err),
      stack: err.stack || ''
    });
  }
}

// ============================================================
// PHẢN HỒI JSON (KHÔNG setHeaders — Google tự thêm CORS)
// ============================================================

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// ============================================================
// HELPERS — SHEET
// ============================================================

function getSpreadsheet() {
  if (!SHEET_ID || SHEET_ID === 'DÁN_SPREADSHEET_ID_VÀO_ĐÂY') {
    throw new Error('SHEET_ID chưa được cấu hình trong Code.gs');
  }
  return SpreadsheetApp.openById(SHEET_ID);
}

function getSheet(name) {
  const ss = getSpreadsheet();
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  return sheet;
}

function writeSheet(sheetName, headers, rows) {
  const sheet = getSheet(sheetName);

  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, headers.length)
      .setFontWeight('bold')
      .setBackground('#f0f0f0');
  }

  if (sheet.getLastRow() > 1) {
    sheet.getRange(2, 1, sheet.getLastRow() - 1, sheet.getMaxColumns()).clearContent();
  }

  if (rows.length > 0) {
    sheet.getRange(2, 1, rows.length, headers.length).setValues(rows);
  }

  return rows.length;
}

function getSheetData(sheetName) {
  const sheet = getSheet(sheetName);
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];

  const headers = data[0];
  return data.slice(1).map(row => {
    const obj = {};
    headers.forEach((h, i) => { obj[h] = row[i]; });
    return obj;
  });
}

// ============================================================
// SYNC — BOOKINGS
// ============================================================

function syncBookings(bookings) {
  const headers = [
    'id', 'customerName', 'phone', 'roomId', 'roomName', 'guests',
    'checkIn', 'checkOut', 'unit', 'pricePerUnit', 'weekendPrice',
    'source', 'status', 'totalPrice', 'paid', 'debt',
    'services', 'note', 'createdAt'
  ];

  const rows = bookings.map(b => [
    b.id || '',
    b.customerName || '',
    b.phone || '',
    b.roomId || '',
    b.roomName || '',
    b.guests || 1,
    b.checkIn || '',
    b.checkOut || '',
    b.unit || '',
    b.pricePerUnit || 0,
    b.weekendPrice || 0,
    b.source || '',
    b.status || '',
    b.totalPrice || 0,
    b.paid || 0,
    (b.totalPrice || 0) - (b.paid || 0),
    (b.services || []).map(s => `${s.name} x${s.qty}`).join('; '),
    b.note || '',
    b.createdAt || ''
  ]);

  const count = writeSheet('Bookings', headers, rows);
  return { ok: true, count, sheet: 'Bookings' };
}

// ============================================================
// SYNC — ROOMS
// ============================================================

function syncRooms(rooms) {
  const headers = [
    'id', 'name', 'type', 'capacity', 'floor', 'status', 'hygiene',
    'houseType', 'basePrice', 'weekendPrice', 'includedHours',
    'extraHourPrice', 'note'
  ];

  const rows = rooms.map(r => [
    r.id || '',
    r.name || '',
    r.type || '',
    r.capacity || 0,
    r.floor || '',
    r.status || '',
    r.hygiene || '',
    r.houseType ? 'Có' : 'Không',
    r.basePrice || 0,
    r.weekendPrice || 0,
    r.includedHours || 0,
    r.extraHourPrice || 0,
    r.note || ''
  ]);

  const count = writeSheet('Rooms', headers, rows);
  return { ok: true, count, sheet: 'Rooms' };
}

// ============================================================
// SYNC — TRANSACTIONS
// ============================================================

function syncTransactions(txns) {
  const headers = ['id', 'bookingId', 'type', 'category', 'amount', 'date', 'note'];

  const rows = txns.map(t => [
    t.id || '',
    t.bookingId || '',
    t.type || '',
    t.category || '',
    t.amount || 0,
    t.date || '',
    t.note || ''
  ]);

  const count = writeSheet('Transactions', headers, rows);
  return { ok: true, count, sheet: 'Transactions' };
}

// ============================================================
// SYNC — SERVICES
// ============================================================

function syncServices(services) {
  const headers = ['id', 'name', 'price', 'unit'];

  const rows = services.map(s => [
    s.id || '',
    s.name || '',
    s.price || 0,
    s.unit || ''
  ]);

  const count = writeSheet('Services', headers, rows);
  return { ok: true, count, sheet: 'Services' };
}

// ============================================================
// SYNC — TẤT CẢ
// ============================================================

function syncAll(data) {
  const results = {};
  try {
    if (data.bookings) results.bookings = syncBookings(data.bookings);
    if (data.rooms) results.rooms = syncRooms(data.rooms);
    if (data.transactions) results.transactions = syncTransactions(data.transactions);
    if (data.services) results.services = syncServices(data.services);
    return { ok: true, results };
  } catch (err) {
    return { ok: false, error: err.message, results };
  }
}

// ============================================================
// LẤY TOÀN BỘ DỮ LIỆU
// ============================================================

function getAll() {
  const toNum = v => {
    if (typeof v === 'number') return v;
    const n = parseFloat(String(v).replace(/[^\d.-]/g, ''));
    return isNaN(n) ? 0 : n;
  };

  const rooms = getSheetData('Rooms').map(r => ({
    id: r.id || '',
    name: r.name || '',
    type: r.type || '',
    capacity: toNum(r.capacity) || 2,
    floor: r.floor || '',
    status: r.status || 'Sẵn sàng',
    hygiene: r.hygiene || 'Sạch',
    houseType: r.houseType === 'Có' || r.houseType === true,
    basePrice: toNum(r.basePrice),
    weekendPrice: toNum(r.weekendPrice),
    includedHours: toNum(r.includedHours),
    extraHourPrice: toNum(r.extraHourPrice),
    note: r.note || ''
  }));

  const bookings = getSheetData('Bookings').map(b => ({
    id: b.id || '',
    customerName: b.customerName || '',
    phone: b.phone || '',
    roomId: b.roomId || '',
    guests: toNum(b.guests) || 1,
    checkIn: b.checkIn || '',
    checkOut: b.checkOut || '',
    unit: b.unit || 'Đêm',
    pricePerUnit: toNum(b.pricePerUnit),
    weekendPrice: toNum(b.weekendPrice),
    source: b.source || '',
    status: b.status || '',
    totalPrice: toNum(b.totalPrice),
    paid: toNum(b.paid),
    services: [],
    note: b.note || '',
    createdAt: b.createdAt || ''
  }));

  const transactions = getSheetData('Transactions').map(t => ({
    id: t.id || '',
    bookingId: t.bookingId || null,
    type: t.type || 'Thu',
    category: t.category || '',
    amount: toNum(t.amount),
    date: t.date || '',
    note: t.note || ''
  }));

  const services = getSheetData('Services').map(s => ({
    id: s.id || '',
    name: s.name || '',
    price: toNum(s.price),
    unit: s.unit || 'lần'
  }));

  return { ok: true, rooms, bookings, transactions, services };
}

// ============================================================
// HÀM KIỂM TRA (chạy thủ công trong Apps Script Editor)
// ============================================================

function testConnection() {
  try {
    const ss = getSpreadsheet();
    Logger.log('✅ Kết nối thành công!');
    Logger.log('Tên Sheet: ' + ss.getName());
    Logger.log('Số trang tính: ' + ss.getSheets().length);
    ss.getSheets().forEach(s => Logger.log('  - ' + s.getName()));
    return { ok: true, name: ss.getName() };
  } catch (err) {
    Logger.log('❌ Lỗi: ' + err.message);
    return { ok: false, error: err.message };
  }
}

function testPing() {
  const result = handleRequest({ parameter: { action: 'ping' } }, 'GET');
  Logger.log(result.getContent());
}