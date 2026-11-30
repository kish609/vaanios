'use strict';

/**
 * VaaniOS v3.0 — Multi-Script Indic Voice OS Engine
 * Supports Devanagari Hindi, Romanized Hinglish, Kannada, and Indian English.
 * Zero external dependencies and zero secret API keys required.
 */

const INDIC_DIGITS = {
  '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
  '५': '5', '६': '6', '७': '7', '८': '8', '९': '9',
  '೦': '0', '೧': '1', '೨': '2', '೩': '3', '೪': '4',
  '೫': '5', '೬': '6', '೭': '7', '೮': '8', '೯': '9'
};

const PHONETIC_REPLACEMENTS = [
  [/[०-९೦-೯]/g, (d) => INDIC_DIGITS[d] || d],
  [/\bbhatsapp\b|\bwatsapp\b|\bwhatsap\b|\bwatsap\b|व्हाट्सएप|व्हाट्सऐप|वाट्सएप|ವಾಟ್ಸಾಪ್/gi, ' whatsapp '],
  [/\bbijli\b|\bbijlee\b|\belectricity\b|बिजली|ಕರೆಂಟ್/gi, ' bijli '],
  [/\brupaye\b|\brupaiye\b|\brupees\b|\brs\.?\b|₹|रुपये|रुपए|रुपया|ರೂಪಾಯಿ/gi, ' rupaye '],
  [/\bvaifai\b|\bwaifai\b|\bwi-fi\b|\bwifi\b|वाई-फाई|वाईफाई|वाइफाई|ವೈಫೈ/gi, ' wifi '],
  [/\bbrightnes\b|\broshni\b|\bujala\b|ब्राइटनेस|रोशनी|उजाला|ಬೆಳಕು|ಬ್ರೈಟ್ನೆಸ್/gi, ' brightness '],
  [/\bawaaz\b|\bavaz\b|\bvolume\b|\bsound\b|आवाज़|आवाज|वॉल्यूम|ಶಬ್ದ|ವಾಲ್ಯೂಮ್/gi, ' volume '],
  [/\bmessege\b|\bmassage\b|\bmsg\b|\bsms\b|\bsandesh\b|मैसेज|संदेश|एसएमएस|ಮೆಸೇಜ್/gi, ' sms '],
  [/\bvdo\b|\bvidio\b|\bvideo\b|वीडियो|ವಿಡಿಯೋ/gi, ' video '],
  [/बैंक|ಬ್ಯಾಂಕ್/g, ' bank '],
  [/स्कैम|फ्रॉड|फेक|नकली|सेफ|सुरक्षित|ಮೋಸ|ನಕಲಿ/g, ' scam '],
  [/कॉल|फोन|फ़ोन|लगाओ|मिलाओ|ಕಾಲ್|ಫೋನ್|ಮಾಡು/g, ' call '],
  [/बेटा|बेटे|लड़का|ಮಗ|ಮಗನಿಗೆ/g, ' beta '],
  [/मम्मी|माँ|मां|अम्मा|ಅಮ್ಮ/g, ' mummy '],
  [/पापा|पिताजी|अप्पा|ಅಪ್ಪ/g, ' papa '],
  [/राहुल|ರಾಹುಲ್/g, ' rahul '],
  [/अमन|ಅಮನ್/g, ' aman '],
  [/रमेश|ರಮೇಶ್/g, ' ramesh '],
  [/डॉक्टर|शर्मा|ಡಾಕ್ಟರ್/g, ' doctor '],
  [/भेज|भेजो|भेजने|पेमेंट|पैसे|पैसा|ಹಣ|ಕಳುಹಿಸು/g, ' pay '],
  [/दवाई|दवा|गोली|मेडिसिन|ಮಾತ್ರೆ|ಔಷಧಿ/g, ' medicine '],
  [/बैटरी|चार्ज|ಬ್ಯಾಟರಿ/g, ' battery '],
  [/डेटा|इंटरनेट|नेट|ಡೇಟಾ/g, ' data '],
  [/टॉर्च|फ्लैशलाइट|लाइट|ಟಾರ್ಚ್/g, ' torch '],
  [/अलार्म|बजे|ಅಲಾರಂ/g, ' alarm '],
  [/टाइम|समय|वक्त|ಸಮಯ/g, ' time '],
  [/यूट्यूब|भजन|गाना|समाचार|न्यूज़|ನ್ಯೂಸ್/g, ' media '],
  [/कैमरा|फोटो|ಫೋಟೋ/g, ' camera '],
  [/नमस्ते|हेलो|हाय|ನಮಸ್ಕಾರ/g, ' hello '],
  [/बढ़ाओ|बढ़ा|ज्यादा|तेज|ಹೆಚ್ಚು|ಜಾಸ್ತಿ/g, ' increase '],
  [/कम|घटाओ|धीमा|ಕಡಿಮೆ/g, ' decrease '],
  [/बंद|ऑफ|ಬಂದ್|ಆಫ್/g, ' off '],
  [/चालू|ऑन|खोलो|ಚಾಲು|ಆನ್/g, ' on '],
  [/हाँ|हां|हा|जी|ठीक है|कर दो|ಹೌದು|ಸರಿ/g, ' haan '],
  [/नहीं|नही|ना|मत करो|रद्द|कैंसल|ಬೇಡ|ಇಲ್ಲ/g, ' nahi '],
  [/\b(haan|han|haa|yes|yeah|yep|haudu|sari|theek hai|ok|confirm)\b/gi, ' haan '],
  [/\b(nahi|nahin|no|nope|cancel|beda|illa|stop|mat karo)\b/gi, ' nahi '],
  [/\b(badhao|badha|zyada|high|up|bright|louder|hechhu|jasti)\b/gi, ' increase '],
  [/\b(kam|ghatao|low|down|dim|dheema|kadime)\b/gi, ' decrease '],
  [/\b(band|off|close|bandh)\b/gi, ' off '],
  [/\b(chalu|on|start|open|kholo)\b/gi, ' on '],
  [/\b(maga|maganige|son)\b/gi, ' beta '],
  [/\b(mom|maa|amma|mother)\b/gi, ' mummy '],
  [/\b(dad|appa|father)\b/gi, ' papa '],
  [/\b(dawai|dawa|goli|tablet|pills|medicine|matre)\b/gi, ' medicine '],
  [/\b(scam|fraud|fake|nakli|safe|kyc|suspicious|alert)\b/gi, ' scam '],
  [/\b(bhej|bhejo|bhejne|send|transfer|upi|pay|payment|paisa|paise|hana)\b/gi, ' pay '],
  [/\b(torch|flashlight|flash)\b/gi, ' torch '],
  [/\b(alarm|wake me)\b/gi, ' alarm '],
  [/\b(youtube|bhajan|song|music|news|samachar)\b/gi, ' media '],
  [/\b(camera|photo|selfie)\b/gi, ' camera '],
  [/\b(hello|hi|hey|namaste|namaskar|good morning|good evening|kaise ho|how are you)\b/gi, ' hello ']
];

function normalizeTranscript(rawText) {
  let text = String(rawText || '').trim().toLowerCase();
  if (/^(hey\s+|ok\s+|hello\s+|नमस्ते\s+)?(vaani|vani|baani|वाणी|वानी|suno|सुनो)\s*$/i.test(text)) { return 'hello'; } text = text.replace(/^(hey\s+|ok\s+|hello\s+|नमस्ते\s+)?(vaani|vani|baani|वाणी|वानी|suno|सुनो)\s*,?\s+/i, '');
  for (const [pattern, replacement] of PHONETIC_REPLACEMENTS) {
    text = text.replace(pattern, replacement);
  }
  return text.replace(/\s+/g, ' ').trim();
}

function getLangFamily(langCode) {
  const code = String(langCode || 'hi-IN').toLowerCase();
  if (code.startsWith('kn')) return 'kn';
  if (code.startsWith('en')) return 'en';
  return 'hi';
}

function pickMsg(lang, hi, en, kn) {
  if (lang === 'en') return en;
  if (lang === 'kn') return kn || en;
  return hi;
}

function extractAmount(text) {
  const match = text.match(/(\d{1,6})/);
  if (match) return parseInt(match[1], 10);
  if (/panch sau|paanch sau|five hundred|पांच सौ|ಐನೂರು/.test(text)) return 500;
  if (/hazar|hazaar|thousand|हजार|ಸಾವಿರ/.test(text)) return 1000;
  if (/do sau|two hundred|दो सौ|ಇನ್ನೂರು/.test(text)) return 200;
  return null;
}

function extractCustomName(rawText) {
  const cleaned = String(rawText || '').trim();
  const patterns = [
    /(?:call|video call|pay|send|transfer|bhej\w*)\s+(?:to\s+)?([a-zA-Z]{3,16})/i,
    /^([a-zA-Z]{3,16})\s+ko\b/i
  ];
  const stopWords = new Set(['whatsapp', 'video', 'phone', 'rupaye', 'rupees', 'beta', 'bank', 'message', 'sms', 'screen', 'wifi', 'data', 'mera', 'mere', 'aaj', 'naya']);
  for (const re of patterns) {
    const m = cleaned.match(re);
    if (m && !stopWords.has(m[1].toLowerCase())) {
      const name = m[1].charAt(0).toUpperCase() + m[1].slice(1).toLowerCase();
      return { id: name.toLowerCase(), name, relationLabel: 'Phone Contact', phone: '+91 98XXX XXXXX' };
    }
  }
  return null;
}

function findMatchingContacts(text, contacts) {
  const exact = contacts.filter((c) => {
    const first = c.name.toLowerCase().split(' ')[0];
    return text.includes(first) || text.includes(c.name.toLowerCase());
  });
  if (exact.length > 0) return exact;

  return contacts.filter((c) =>
    c.aliases.some((alias) => text.includes(alias.toLowerCase()))
  );
}

function isNoisyOrUnclear(rawText, normalized, noiseLevel) {
  if (noiseLevel === 'high') return true;
  if (!normalized || normalized.length < 2) return true;
  if (/^\[noise\]|^\[unclear\]|^\.+$|^(uh|um|hmm|aaa|shh|\s)+$/i.test(rawText.trim())) {
    return true;
  }
  return false;
}

function parseVoiceCommand({ transcript, lang = 'hi-IN', state, pendingAction = null, noiseLevel = 'normal' }) {
  const raw = String(transcript || '').trim();
  const text = normalizeTranscript(raw);
  const L = getLangFamily(lang);

  // 1. Background noise guard
  if (isNoisyOrUnclear(raw, text, noiseLevel)) {
    return {
      intent: 'noise_retry',
      normalized: text,
      needsConfirm: false,
      speakText: pickMsg(
        L,
        'Thoda shor zyada hai, aap phir se aaram se bol sakte hain?',
        'There is too much background noise. Please speak again clearly.',
        'Swalpa shabda jaasti ide, dayavittu mattomme heli.'
      ),
      displayTitle: pickMsg(L, 'Shor zyada hai (High Noise)', 'High Background Noise', 'Shabda Jaasti Ide'),
      displayBody: pickMsg(
        L,
        'Aawaz saaf nahi sunai di. Kripya mic dabakar phir se bolein.',
        'Speech was unclear due to background noise. Tap the mic and try again.',
        'Dhvani spashtavagilla. Mic tap maadi mattomme heli.'
      ),
      data: {}
    };
  }

  // 2. Active Confirmation (Haan / Nahi)
  if (pendingAction && pendingAction.type === 'confirm') {
    if (/\bhaan\b/.test(text)) {
      return {
        intent: 'confirm_yes',
        normalized: text,
        needsConfirm: false,
        executePayload: pendingAction.executePayload,
        speakText: pendingAction.successSpeech,
        displayTitle: pendingAction.successTitle,
        displayBody: pendingAction.successBody,
        data: pendingAction.executePayload
      };
    }
    if (/\bnahi\b/.test(text)) {
      return {
        intent: 'confirm_no',
        normalized: text,
        needsConfirm: false,
        speakText: pickMsg(L, 'Theek hai, maine isse cancel kar diya hai.', 'Okay, I have cancelled that action.', 'Sari, cancel maadiddene.'),
        displayTitle: pickMsg(L, 'Cancel kar diya gaya', 'Action Cancelled', 'Cancel Maadalaagide'),
        displayBody: pickMsg(L, 'Koi bhi action nahi liya gaya. Aap naya sawaal bol sakte hain.', 'No action was taken.', 'Yaavude karya nadeyalilla.'),
        data: {}
      };
    }
  }

  // 3. Contact Disambiguation follow-up
  if (pendingAction && pendingAction.type === 'disambiguate_contact') {
    const picked = findMatchingContacts(text, pendingAction.candidates);
    if (picked.length === 1) {
      const target = picked[0];
      const callLabel = pendingAction.isVideo ? 'WhatsApp video call' : 'phone call';
      return {
        intent: 'call_confirm',
        normalized: text,
        needsConfirm: true,
        confirmPayload: {
          type: 'confirm',
          executePayload: { action: 'call', contactId: target.id, contactName: target.name, isVideo: pendingAction.isVideo },
          successTitle: `${target.name} — ${callLabel}`,
          successBody: `${target.name} ko ${callLabel} connect ho rahi hai (${target.phone}).`,
          successSpeech: pickMsg(L, `Theek hai, ${target.name} ko ${callLabel} laga rahi hoon.`, `Okay, calling ${target.name} now.`, `Sari, ${target.name} avarige call maaduttiddene.`)
        },
        speakText: pickMsg(L, `Kya aap ${target.name} ko ${callLabel} lagana chahte hain? Boliye Haan ya Nahi.`, `Do you want to call ${target.name}? Say Yes or No.`, `Neevu ${target.name} avarige call maadabeke? Haudu athava Beda heli.`),
        displayTitle: `${target.name} ko ${callLabel}?`,
        displayBody: `${target.relationLabel} • ${target.phone}`,
        data: { contact: target, isVideo: pendingAction.isVideo }
      };
    }
  }

  // 4. Greeting
  if (/^hello(\s+vaani)?$/.test(text) || /\bhello\b/.test(text) && text.split(' ').length <= 4) {
    return {
      intent: 'greeting',
      normalized: text,
      needsConfirm: false,
      speakText: pickMsg(
        L,
        'Namaste! Main Vaani hoon. Aap mujhse call lagane, bank message padhne, scam check karne, torch ya dawai ka time pooch sakte hain.',
        'Hello! I am Vaani. You can ask me to make calls, read bank SMS, check scams, turn on the torch, or send UPI safely.',
        'Namaskara! Naanu Vaani. Call maadalu, bank message odalu, scam check maadalu athava torch on maadalu heli.'
      ),
      displayTitle: pickMsg(L, 'Namaste! Main Vaani hoon', 'Hello! I am Vaani', 'Namaskara! Naanu Vaani'),
      displayBody: 'Aap bolkar call, bank SMS, scam check, torch, alarm ya UPI kar sakte hain.',
      data: {}
    };
  }

  // 5. Scam-SMS Shield
  if (/\bscam\b/.test(text)) {
    const scamMsg = state.messages.find((m) => m.isScam) || state.messages[1];
    return {
      intent: 'scam_alert',
      normalized: text,
      needsConfirm: false,
      executePayload: { action: 'scam_check', messageId: scamMsg.id },
      speakText: pickMsg(
        L,
        'Savdhaan! Aapke phone mein aaya naya KYC message nakli scam hai. Link par click mat karein aur apna OTP kisi ko mat batayein.',
        'Warning! The new KYC message is a fake scam. Do not click the link and never share your OTP.',
        'Echharike! Banda hosa KYC message nakali scam aagide. Link click maadabedi mattu OTP helabedi.'
      ),
      displayTitle: 'SCAM ALERT — Nakli Message!',
      displayBody: `Asli SMS (${scamMsg.sender}): "${scamMsg.rawText}" — Link par click na karein.`,
      data: { message: scamMsg, isScam: true }
    };
  }

  // 6. Medicine Reminder
  if (/\bmedicine\b/.test(text)) {
    const nextMed = state.medicines.find((m) => !m.taken) || state.medicines[0];
    return {
      intent: 'medicine_reminder',
      normalized: text,
      needsConfirm: false,
      executePayload: { action: 'medicine_check', medId: nextMed.id },
      speakText: pickMsg(
        L,
        `Aapki agli dawai ${nextMed.name} hai, jo ${nextMed.time} khane ke baad leni hai.`,
        `Your next medicine is ${nextMed.name} at ${nextMed.time} after food.`,
        `Nimma mundina maatre ${nextMed.name}, ${nextMed.time} ootada nantara tegedukolli.`
      ),
      displayTitle: `Dawai Reminder: ${nextMed.name}`,
      displayBody: `${nextMed.time} • ${nextMed.note}`,
      data: { medicine: nextMed }
    };
  }

  // 7. UPI Payment (Always requires confirmation)
  if (/\b(pay|rupaye)\b/.test(text)) {
    const amount = extractAmount(text) || 500;
    const matches = findMatchingContacts(text, state.contacts);
    const receiver = matches[0] || extractCustomName(raw) || state.contacts.find((c) => c.id === 'ramesh');

    return {
      intent: 'upi_payment',
      normalized: text,
      needsConfirm: true,
      confirmPayload: {
        type: 'confirm',
        executePayload: { action: 'upi_pay', receiverName: receiver.name, amount },
        successTitle: `₹${amount} Paid to ${receiver.name}`,
        successBody: `${receiver.name} ko ₹${amount} ka UPI payment safaltapoorvak ho gaya.`,
        successSpeech: pickMsg(L, `Ho gaya! ${receiver.name} ko ${amount} rupaye bhej diye gaye hain.`, `Done! ${amount} rupees sent to ${receiver.name}.`, `Aayitu! ${receiver.name} avarige ${amount} roopaayi kaluhisalaagide.`)
      },
      speakText: pickMsg(L, `Kya aap ${receiver.name} ko ${amount} rupaye bhejna chahte hain? Boliye Haan ya Nahi.`, `Do you want to send ${amount} rupees to ${receiver.name}? Say Yes or No.`, `Neevu ${receiver.name} avarige ${amount} roopaayi kaluhisabeke? Haudu athava Beda heli.`),
      displayTitle: `${receiver.name} ko ₹${amount} bhejein?`,
      displayBody: 'Suraksha jaanch: Payment se pehle Haan ya Nahi bolein ya button dabayein.',
      data: { receiver, amount }
    };
  }

  // 8. Calls (WhatsApp / Voice + Contact Disambiguation + Dynamic Names)
  if (/\b(call|whatsapp|video|beta|rahul|aman|mummy|papa|doctor)\b/.test(text)) {
    const isVideo = /\b(video|whatsapp)\b/.test(text);
    const callLabel = isVideo ? 'WhatsApp video call' : 'phone call';
    const matches = findMatchingContacts(text, state.contacts);

    if (matches.length > 1) {
      const topTwo = matches.slice(0, 2);
      return {
        intent: 'disambiguate_contact',
        normalized: text,
        needsConfirm: false,
        pendingAction: { type: 'disambiguate_contact', candidates: topTwo, isVideo },
        speakText: pickMsg(L, `Kya aap ${topTwo[0].name} ko call karna chahte hain ya ${topTwo[1].name} ko?`, `Would you like to call ${topTwo[0].name} or ${topTwo[1].name}?`, `Neevu ${topTwo[0].name} avarige call maadabeke athava ${topTwo[1].name} avarige?`),
        displayTitle: 'Kisko call lagani hai?',
        displayBody: 'Aapke phone mein do naam mile hain. Naam bolein ya card tap karein.',
        data: { candidates: topTwo, isVideo }
      };
    }

    const target = matches[0] || extractCustomName(raw);
    if (target) {
      return {
        intent: 'call_confirm',
        normalized: text,
        needsConfirm: true,
        confirmPayload: {
          type: 'confirm',
          executePayload: { action: 'call', contactId: target.id, contactName: target.name, isVideo },
          successTitle: `${target.name} — ${callLabel}`,
          successBody: `${callLabel} connect ho rahi hai (${target.phone}).`,
          successSpeech: pickMsg(L, `Theek hai, ${target.name} ko ${callLabel} laga rahi hoon.`, `Okay, calling ${target.name} now.`, `Sari, ${target.name} avarige call maaduttiddene.`)
        },
        speakText: pickMsg(L, `Kya aap ${target.name} ko ${callLabel} lagana chahte hain? Boliye Haan ya Nahi.`, `Do you want to call ${target.name}? Say Yes or No.`, `Neevu ${target.name} avarige call maadabeke? Haudu athava Beda heli.`),
        displayTitle: `${target.name} ko ${callLabel}?`,
        displayBody: `${target.relationLabel} • ${target.phone}`,
        data: { contact: target, isVideo }
      };
    }
  }

  // 9. Bank SMS Reader
  if (/\b(sms|bank|bijli|bill|read|padh|sunao)\b/.test(text)) {
    const latest = state.messages.find((m) => !m.isScam) || state.messages[0];
    return {
      intent: 'read_sms',
      normalized: text,
      needsConfirm: false,
      executePayload: { action: 'read_sms', messageId: latest.id },
      speakText: pickMsg(
        L,
        `Aapke bank se ${latest.time} message aaya hai. ${latest.simpleHindi}`,
        `Bank SMS from 10 AM: 1,200 rupees paid for electricity bill. Balance is 24,850 rupees. Safe official message.`,
        `Bank message: 1,200 roopaayi current bill cut aagide. Balance 24,850 roopaayi ide.`
      ),
      displayTitle: `Safe Bank SMS (${latest.sender})`,
      displayBody: `${latest.simpleHindi} (Asli SMS: "${latest.rawText}")`,
      data: { message: latest }
    };
  }

  // 10. Torch / Flashlight
  if (/\btorch\b/.test(text)) {
    const nextTorch = /\boff\b/.test(text) ? false : (/\bon\b/.test(text) ? true : !state.torch);
    return {
      intent: 'toggle_torch',
      normalized: text,
      needsConfirm: false,
      executePayload: { action: 'torch', value: nextTorch },
      speakText: pickMsg(L, nextTorch ? 'Phone ki torch chalu kar di hai.' : 'Phone ki torch band kar di hai.', nextTorch ? 'Flashlight turned on.' : 'Flashlight turned off.', nextTorch ? 'Torch on aagide.' : 'Torch off aagide.'),
      displayTitle: nextTorch ? 'Torch ON (Flashlight Chalu)' : 'Torch OFF',
      displayBody: nextTorch ? 'Phone ki flashlight ab jal rahi hai.' : 'Flashlight band kar di gayi hai.',
      data: { torch: nextTorch }
    };
  }

  // 11. Alarm
  if (/\balarm\b/.test(text)) {
    const hrMatch = text.match(/(\d{1,2})/);
    const timeLabel = hrMatch ? `${hrMatch[1]}:00 AM` : '6:00 AM';
    return {
      intent: 'set_alarm',
      normalized: text,
      needsConfirm: false,
      executePayload: { action: 'alarm', value: timeLabel },
      speakText: pickMsg(L, `Subah ${timeLabel} ka alarm laga diya hai.`, `Alarm set for ${timeLabel}.`, `Beligge ${timeLabel} ge alarm set maadalaagide.`),
      displayTitle: `Alarm Set: ${timeLabel}`,
      displayBody: `VaaniOS aapko ${timeLabel} par aawaz dekar utha degi.`,
      data: { alarm: timeLabel }
    };
  }

  // 12. Time & Date
  if (/\btime\b/.test(text) || /kitne baje|kya baja/.test(text)) {
    const nowStr = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    return {
      intent: 'tell_time',
      normalized: text,
      needsConfirm: false,
      speakText: pickMsg(L, `Abhi samay ${nowStr} hua hai.`, `The current time is ${nowStr}.`, `Eega samaya ${nowStr} aagide.`),
      displayTitle: `Abhi Samay: ${nowStr}`,
      displayBody: new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
      data: { time: nowStr }
    };
  }

  // 13. Brightness
  if (/\bbrightness\b/.test(text)) {
    const decrease = /\bdecrease\b/.test(text);
    const nextVal = Math.max(30, Math.min(100, state.brightness + (decrease ? -25 : 25)));
    return {
      intent: 'set_brightness',
      normalized: text,
      needsConfirm: false,
      executePayload: { action: 'brightness', value: nextVal },
      speakText: pickMsg(L, `Screen ki brightness ${nextVal} percent kar di hai.`, `Screen brightness set to ${nextVal} percent.`, `Screen brightness ${nextVal} percent aagide.`),
      displayTitle: `Brightness ${nextVal}%`,
      displayBody: decrease ? 'Screen ki roshni kam kar di gayi hai.' : 'Screen ki roshni badha di gayi hai.',
      data: { brightness: nextVal }
    };
  }

  // 14. Wi-Fi
  if (/\bwifi\b/.test(text)) {
    const nextWifi = /\boff\b/.test(text) ? false : (/\bon\b/.test(text) ? true : !state.wifi);
    return {
      intent: 'toggle_wifi',
      normalized: text,
      needsConfirm: false,
      executePayload: { action: 'wifi', value: nextWifi },
      speakText: pickMsg(L, nextWifi ? 'Wi-Fi chalu kar diya gaya hai.' : 'Wi-Fi band kar diya gaya hai.', nextWifi ? 'Wi-Fi turned on.' : 'Wi-Fi turned off.', nextWifi ? 'Wi-Fi on aagide.' : 'Wi-Fi off aagide.'),
      displayTitle: nextWifi ? 'Wi-Fi Chalu Hai (ON)' : 'Wi-Fi Band Hai (OFF)',
      displayBody: nextWifi ? 'Phone Wi-Fi se jud gaya hai.' : 'Phone ka Wi-Fi band kar diya gaya hai.',
      data: { wifi: nextWifi }
    };
  }

  // 15. Mobile Data
  if (/\bdata\b/.test(text)) {
    const nextData = /\boff\b/.test(text) ? false : (/\bon\b/.test(text) ? true : !state.mobileData);
    return {
      intent: 'toggle_data',
      normalized: text,
      needsConfirm: false,
      executePayload: { action: 'mobile_data', value: nextData },
      speakText: pickMsg(L, nextData ? 'Mobile data chalu kar diya hai.' : 'Mobile data band kar diya hai.', nextData ? 'Mobile data on.' : 'Mobile data off.', nextData ? 'Mobile data on aagide.' : 'Mobile data off aagide.'),
      displayTitle: nextData ? 'Mobile Data ON' : 'Mobile Data OFF',
      displayBody: nextData ? 'Internet data ab chalu hai.' : 'Internet data band kar diya gaya hai.',
      data: { mobileData: nextData }
    };
  }

  // 16. Volume
  if (/\bvolume\b/.test(text)) {
    const decrease = /\bdecrease\b/.test(text);
    const nextVol = Math.max(20, Math.min(100, state.volume + (decrease ? -20 : 20)));
    return {
      intent: 'set_volume',
      normalized: text,
      needsConfirm: false,
      executePayload: { action: 'volume', value: nextVol },
      speakText: pickMsg(L, `Phone ki awaaz ${nextVol} percent kar di hai.`, `Volume set to ${nextVol} percent.`, `Volume ${nextVol} percent aagide.`),
      displayTitle: `Volume ${nextVol}%`,
      displayBody: `Awaaz ab ${nextVol}% par set hai.`,
      data: { volume: nextVol }
    };
  }

  // 17. Battery
  if (/\bbattery\b/.test(text)) {
    return {
      intent: 'check_battery',
      normalized: text,
      needsConfirm: false,
      speakText: pickMsg(L, `Aapke phone mein abhi ${state.battery} percent battery bachi hai.`, `Battery is at ${state.battery} percent.`, `Battery ${state.battery} percent ide.`),
      displayTitle: `Battery ${state.battery}%`,
      displayBody: 'Phone aaram se shaam tak chal jayega.',
      data: { battery: state.battery }
    };
  }

  // 18. Media / YouTube / News / Camera
  if (/\b(media|camera)\b/.test(text)) {
    const isCam = /\bcamera\b/.test(text);
    return {
      intent: isCam ? 'open_camera' : 'open_media',
      normalized: text,
      needsConfirm: false,
      executePayload: { action: isCam ? 'camera' : 'media' },
      speakText: isCam
        ? pickMsg(L, 'Camera khol diya hai. Photo kheenchne ke liye button dabayein.', 'Camera opened.', 'Camera open aagide.')
        : pickMsg(L, 'Subah ke bhajan aur taaza samachar chala rahi hoon.', 'Playing morning bhajans and Hindi news.', 'Beliggina bhajane mattu suddi play maaduttiddene.'),
      displayTitle: isCam ? 'Camera Ready' : 'Playing: Morning Bhajan & News',
      displayBody: isCam ? 'High-contrast big capture mode active.' : 'YouTube voice audio mode active.',
      data: {}
    };
  }

  // 19. Unknown / Fallback
  return {
    intent: 'unknown',
    normalized: text,
    needsConfirm: false,
    speakText: pickMsg(
      L,
      'Maaf kijiye, main samajh nahi paayi. Aap call, bank SMS, scam check, torch, alarm, dawai ya payment bol sakte hain.',
      'Sorry, I did not catch that. Try saying call, bank SMS, scam check, torch, alarm, or brightness.',
      'Kshamisi, artha aagalilla. Call, bank message, torch, alarm athava maatre bagge heli.'
    ),
    displayTitle: 'Samajh nahi aaya',
    displayBody: 'Kripya phir se bolein, jaise "Beta ko call lagao", "Torch on", ya "Bank SMS padho".',
    data: {}
  };
}

module.exports = { parseVoiceCommand, normalizeTranscript };
