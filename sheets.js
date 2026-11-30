const { google } = require('googleapis');

const scopes = ['https://www.googleapis.com/auth/spreadsheets'];

const auth = new google.auth.GoogleAuth(
  process.env.GOOGLE_CREDENTIALS
    ? { credentials: JSON.parse(process.env.GOOGLE_CREDENTIALS), scopes }
    : { keyFile: 'credentials.json', scopes }
);

const sheets = google.sheets({ version: 'v4', auth });
const SPREADSHEET_ID = '1fkbxlMRw5lxMBuTeyvL9XVIhDrH5ouuseUuwXEzPjPw';

async function getSheetNames() {
  const res = await sheets.spreadsheets.get({ spreadsheetId: SPREADSHEET_ID });
  return res.data.sheets.map(s => s.properties.title);
}

async function readRows(range) {
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range,
  });
  return res.data.values || [];
}

async function appendRow(range, row) {
  await sheets.spreadsheets.values.append({
    spreadsheetId: SPREADSHEET_ID,
    range,
    valueInputOption: 'USER_ENTERED',
    requestBody: { values: [row] },
  });
}

// Buyurtmani ID bo'yicha topib yangilaydi, topilmasa yangi qator qo'shadi
async function upsertOrder(row) {
  const ids = await readRows('Buyurtmalar!B2:B');
  const idx = ids.findIndex(r => String(r[0]) === String(row[1]));
  if (idx === -1) return appendRow('Buyurtmalar!A:J', row);
  const n = idx + 2;
  await sheets.spreadsheets.values.update({
    spreadsheetId: SPREADSHEET_ID,
    range: `Buyurtmalar!A${n}:J${n}`,
    valueInputOption: 'USER_ENTERED',
    requestBody: { values: [row] },
  });
}

module.exports = { getSheetNames, readRows, appendRow, upsertOrder };
