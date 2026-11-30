'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { parseVoiceCommand } = require('./lib/intentEngine');

const PORT = parseInt(process.env.PORT || '3000', 10);
const PUBLIC_DIR = path.join(__dirname, 'public');
const HAS_GEMINI_KEY = Boolean(process.env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY.startsWith('your_'));

const phoneState = {
  battery: 84,
  wifi: true,
  mobileData: true,
  torch: false,
  brightness: 80,
  volume: 85,
  contacts: [
    { id: 'rahul', name: 'Rahul', relationLabel: 'Bada Beta', phone: '+91 98450 11234', aliases: ['beta', 'son', 'bada beta'], initials: 'R', color: '#15803d' },
    { id: 'aman', name: 'Aman', relationLabel: 'Chhota Beta', phone: '+91 98450 55678', aliases: ['beta', 'son', 'chhota beta'], initials: 'A', color: '#1d4ed8' },
    { id: 'mummy', name: 'Mummy', relationLabel: 'Home', phone: '+91 98450 99001', aliases: ['mummy', 'maa', 'mom'], initials: 'M', color: '#9333ea' },
    { id: 'papa', name: 'Papa', relationLabel: 'Home', phone: '+91 98450 99002', aliases: ['papa', 'dad'], initials: 'P', color: '#0369a1' },
    { id: 'ramesh', name: 'Ramesh', relationLabel: 'Kirana Store', phone: '+91 98201 44512', aliases: ['dukaan', 'kirana', 'shop'], initials: 'RM', color: '#b45309' },
    { id: 'doctor', name: 'Dr. Sharma', relationLabel: 'Family Doctor', phone: '+91 98111 22334', aliases: ['doctor', 'doctor saab', 'clinic'], initials: 'DS', color: '#0f766e' }
  ],
  messages: [
    {
      id: 'sms-1',
      sender: 'SBI-BANK',
      time: 'subah 10 baje',
      isScam: false,
      rawText: 'Rs. 1,200.00 debited from A/c XX4821 for BESCOM Electricity Bill via UPI. Avl Bal Rs. 24,850.',
      simpleHindi: '1,200 rupaye bijli bill ke liye kate hain. Khate mein 24,850 rupaye bache hain. Yeh asli bank message hai.'
    },
    {
      id: 'sms-2',
      sender: 'VK-KYCALT',
      time: '11:30 AM',
      isScam: true,
      rawText: 'URGENT: Your bank KYC expired! Click http://bit.ly/fake-kyc-99 and share OTP within 10 mins or account blocked.',
      simpleHindi: 'Savdhaan! Yeh nakli scam message hai. Link par click na karein aur OTP kisi ko na dein.'
    }
  ],
  medicines: [
    { id: 'med-1', name: 'Amlodipine 5mg (BP)', time: 'Subah 8:30 AM', note: 'Nashte ke baad 1 goli', taken: false },
    { id: 'med-2', name: 'Metformin 500mg (Sugar)', time: 'Raat 8:30 PM', note: 'Khane ke baad 1 goli', taken: false }
  ],
  activityLog: [
    { time: '10:02 AM', label: 'Bank SMS received (₹1,200 Bijli Bill)' },
    { time: '11:30 AM', label: 'Suspicious KYC SMS flagged by Scam Shield' }
  ]
};

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png'
};

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 1e6) {
        req.destroy();
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch (err) {
        reject(err);
      }
    });
  });
}

function applyAction(payload) {
  if (!payload || !payload.action) return;
  const now = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  switch (payload.action) {
    case 'brightness':
      phoneState.brightness = payload.value;
      phoneState.activityLog.unshift({ time: now, label: `Brightness → ${payload.value}%` });
      break;
    case 'wifi':
      phoneState.wifi = Boolean(payload.value);
      phoneState.activityLog.unshift({ time: now, label: `Wi-Fi → ${phoneState.wifi ? 'ON' : 'OFF'}` });
      break;
    case 'mobile_data':
      phoneState.mobileData = Boolean(payload.value);
      phoneState.activityLog.unshift({ time: now, label: `Mobile Data → ${phoneState.mobileData ? 'ON' : 'OFF'}` });
      break;
    case 'torch':
      phoneState.torch = Boolean(payload.value);
      phoneState.activityLog.unshift({ time: now, label: `Torch → ${phoneState.torch ? 'ON' : 'OFF'}` });
      break;
    case 'volume':
      phoneState.volume = payload.value;
      phoneState.activityLog.unshift({ time: now, label: `Volume → ${payload.value}%` });
      break;
    case 'alarm':
      phoneState.activityLog.unshift({ time: now, label: `Alarm set → ${payload.value}` });
      break;
    case 'call':
      phoneState.activityLog.unshift({ time: now, label: `${payload.isVideo ? 'WhatsApp Video Call' : 'Call'} → ${payload.contactName}` });
      break;
    case 'upi_pay':
      phoneState.activityLog.unshift({ time: now, label: `UPI Paid ₹${payload.amount} → ${payload.receiverName}` });
      break;
    case 'read_sms':
      phoneState.activityLog.unshift({ time: now, label: 'Read safe SBI Bank SMS aloud' });
      break;
    case 'scam_check':
      phoneState.activityLog.unshift({ time: now, label: 'Scam Shield warned about fake KYC SMS' });
      break;
    case 'medicine_check':
      phoneState.activityLog.unshift({ time: now, label: 'Read daily medicine reminder aloud' });
      break;
    case 'camera':
      phoneState.activityLog.unshift({ time: now, label: 'Opened voice Camera mode' });
      break;
    case 'media':
      phoneState.activityLog.unshift({ time: now, label: 'Started Morning Bhajan & News' });
      break;
    default:
      break;
  }
  phoneState.activityLog = phoneState.activityLog.slice(0, 8);
}

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = urlObj.pathname;

  if (pathname === '/api/health' && req.method === 'GET') {
    return sendJson(res, 200, {
      status: 'ok',
      app: 'VaaniOS v3.0',
      aiMode: HAS_GEMINI_KEY ? 'hybrid-cloud-local' : 'local-zero-key',
      keyNotice: HAS_GEMINI_KEY ? 'Gemini key active' : 'Zero-Key Multi-Script Engine Active'
    });
  }

  if (pathname === '/api/state' && req.method === 'GET') {
    return sendJson(res, 200, { state: phoneState, aiMode: HAS_GEMINI_KEY ? 'hybrid-cloud-local' : 'local-zero-key' });
  }

  if (pathname === '/api/parse' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const result = parseVoiceCommand({
        transcript: body.transcript || '',
        lang: body.lang || 'hi-IN',
        state: phoneState,
        pendingAction: body.pendingAction || null,
        noiseLevel: body.noiseLevel || 'normal'
      });

      if (!result.needsConfirm && result.executePayload) {
        applyAction(result.executePayload);
      }

      return sendJson(res, 200, { result, state: phoneState });
    } catch (err) {
      return sendJson(res, 400, { error: 'Invalid JSON request' });
    }
  }

  const safePath = pathname === '/' ? '/index.html' : pathname;
  const fullPath = path.normalize(path.join(PUBLIC_DIR, safePath));
  if (!fullPath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  fs.readFile(fullPath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Not Found');
    }
    const ext = path.extname(fullPath);
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(content);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`VaaniOS v3.0 running at http://localhost:${PORT}`);
});
