// WhatsApp collector for "המשרד של עוזי": linked-device connection (Baileys).
// - First run shows a QR (qr.png, opened automatically). Scan it: WhatsApp > Linked devices > Link a device.
// - Session is kept in ./auth (secret: never commit or share).
// - Every incoming/outgoing message is appended to <OUT>/<YYYY-MM-DD>.jsonl; voice notes are saved to <OUT>/קוליות
//   (the transcription job picks them up). Never sends messages, never marks anything as read.
import makeWASocket, {
  useMultiFileAuthState, DisconnectReason, downloadMediaMessage, Browsers,
  fetchLatestBaileysVersion, getContentType,
} from 'baileys';
import QRCode from 'qrcode';
import pino from 'pino';
import { appendFileSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { exec } from 'node:child_process';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = process.env.WA_OUT || 'G:\\האחסון שלי\\המשרד של עוזי\\00 נכנסים\\וואטסאפ';
const VOICE = join(OUT, 'קוליות');
const LOG = join(HERE, 'logs');
for (const d of [OUT, VOICE, LOG]) mkdirSync(d, { recursive: true });

const log = (...a) => {
  const line = `${new Date().toISOString()} ${a.join(' ')}`;
  console.log(line);
  appendFileSync(join(LOG, 'collector.log'), line + '\n', 'utf8');
};

let qrOpened = false;
const groupNames = new Map();
async function chatName(sock, jid) {
  if (!jid?.endsWith('@g.us')) return null;
  if (groupNames.has(jid)) return groupNames.get(jid);
  try { const m = await sock.groupMetadata(jid); groupNames.set(jid, m.subject); return m.subject; }
  catch { groupNames.set(jid, null); return null; }
}

function textOf(msg) {
  const m = msg.message || {};
  const inner = m.ephemeralMessage?.message || m.viewOnceMessage?.message || m.documentWithCaptionMessage?.message || m;
  const t = getContentType(inner);
  const c = inner[t] || {};
  const text = inner.conversation || c.text || c.caption || c.fileName || '';
  return { type: t, text, inner };
}

async function handle(sock, msg) {
  if (!msg.message || msg.key.remoteJid === 'status@broadcast') return;
  const { type, text, inner } = textOf(msg);
  if (!type || type === 'protocolMessage' || type === 'senderKeyDistributionMessage' || type === 'reactionMessage') return;
  const ts = Number(msg.messageTimestamp || 0) * 1000 || Date.now();
  const day = new Date(ts).toISOString().slice(0, 10);
  const rec = {
    id: msg.key.id,
    at: new Date(ts).toISOString(),
    chat: msg.key.remoteJid,
    chatAlt: msg.key.remoteJidAlt || null,
    group: await chatName(sock, msg.key.remoteJid),
    from: msg.key.fromMe ? 'me' : (msg.key.participant || msg.key.remoteJid),
    fromAlt: msg.key.participantAlt || null,
    name: msg.pushName || null,
    type,
    text,
  };
  if (type === 'audioMessage') {
    try {
      const buf = await downloadMediaMessage({ ...msg, message: inner }, 'buffer', {}, { reuploadRequest: sock.updateMediaMessage });
      const who = (rec.name || rec.from || '').replace(/[\\/:*?"<>|@.]/g, '_').slice(0, 40);
      const f = join(VOICE, `${day}_${msg.key.id}_${who}.ogg`);
      if (!existsSync(f)) writeFileSync(f, buf);
      rec.voiceFile = f;
    } catch (e) { rec.voiceError = String(e).slice(0, 200); }
  }
  appendFileSync(join(OUT, `${day}.jsonl`), JSON.stringify(rec) + '\n', 'utf8');
}

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState(join(HERE, 'auth'));
  const { version } = await fetchLatestBaileysVersion();
  const sock = makeWASocket({
    version,
    auth: state,
    browser: Browsers.windows('Desktop'),
    markOnlineOnConnect: false,
    syncFullHistory: false,
    logger: pino({ level: 'silent' }),
  });
  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('connection.update', async ({ connection, lastDisconnect, qr }) => {
    if (qr) {
      // One page, opened once; it reloads itself every 5s so the QR stays current without new windows.
      const page = join(HERE, 'qr.html');
      const img = await QRCode.toDataURL(qr, { width: 480, margin: 2 });
      writeFileSync(page, `<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="5"><title>ברקוד וואטסאפ</title><body style="text-align:center;font-family:Arial;direction:rtl"><h2>סרוק מהטלפון: וואטסאפ › מכשירים מקושרים › קישור מכשיר</h2><img src="${img}"></body>`, 'utf8');
      if (!qrOpened) { qrOpened = true; exec(`start "" "${page}"`); log('QR page opened:', page); }
    }
    if (connection === 'open') {
      log('connected as', sock.user?.id || '?');
      writeFileSync(join(HERE, 'qr.html'), '<!doctype html><meta charset="utf-8"><body style="text-align:center;font-family:Arial;direction:rtl"><h1>מחובר ✔ אפשר לסגור את הדף</h1></body>', 'utf8');
    }
    if (connection === 'close') {
      const code = lastDisconnect?.error?.output?.statusCode;
      if (code === DisconnectReason.loggedOut) { log('logged out: delete ./auth and run again to re-link'); process.exit(2); }
      log('connection closed, code', code, '- reconnecting');
      setTimeout(start, 5000);
    }
  });
  sock.ev.on('messages.upsert', async ({ messages }) => {
    for (const m of messages) {
      try { await handle(sock, m); } catch (e) { log('message error', String(e).slice(0, 200)); }
    }
  });
}

start().catch((e) => { log('fatal', String(e)); process.exit(1); });
