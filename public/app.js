(() => {
  'use strict';

  const els = {
    phoneShell: document.getElementById('phoneShell'),
    clockText: document.getElementById('clockText'),
    batteryText: document.getElementById('batteryText'),
    wifiPill: document.getElementById('wifiPill'),
    brightPill: document.getElementById('brightPill'),
    torchPill: document.getElementById('torchPill'),
    langSelect: document.getElementById('langSelect'),
    ttsToggle: document.getElementById('ttsToggle'),
    micButton: document.getElementById('micButton'),
    micLabel: document.getElementById('micLabel'),
    micStatusPill: document.getElementById('micStatusPill'),
    waveBars: document.getElementById('waveBars'),
    phoneInput: document.getElementById('phoneInput'),
    phoneSend: document.getElementById('phoneSend'),
    replyCard: document.getElementById('replyCard'),
    heardLine: document.getElementById('heardLine'),
    replyTitle: document.getElementById('replyTitle'),
    replyBody: document.getElementById('replyBody'),
    confirmPanel: document.getElementById('confirmPanel'),
    confirmTitle: document.getElementById('confirmTitle'),
    confirmBody: document.getElementById('confirmBody'),
    btnYes: document.getElementById('btnYes'),
    btnNo: document.getElementById('btnNo'),
    disambiguatePanel: document.getElementById('disambiguatePanel'),
    candidateCards: document.getElementById('candidateCards'),
    btnCancelPick: document.getElementById('btnCancelPick'),
    fallbackPanel: document.getElementById('fallbackPanel'),
    btnCloseFallback: document.getElementById('btnCloseFallback'),
    successBanner: document.getElementById('successBanner'),
    successTitle: document.getElementById('successTitle'),
    successBody: document.getElementById('successBody'),
    engineBadge: document.getElementById('engineBadge'),
    micDiagBox: document.getElementById('micDiagBox'),
    nluDebug: document.getElementById('nluDebug'),
    activityLog: document.getElementById('activityLog')
  };

  let ttsEnabled = true;
  let isListening = false;
  let activeRecognition = null;
  let pendingAction = null;
  let consecutiveFailures = 0;

  function setDiag(msg, isError = false) {
    els.micDiagBox.innerHTML = msg;
    els.micDiagBox.className = isError ? 'diag-box error' : 'diag-box';
  }

  function updateClock() {
    const now = new Date();
    els.clockText.textContent = now.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function speak(text) {
    if (!ttsEnabled || !('speechSynthesis' in window) || !text) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = els.langSelect.value || 'hi-IN';
    utter.rate = 0.9;
    utter.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const prefix = utter.lang.slice(0, 2).toLowerCase();
    const preferred = voices.find((v) => v.lang.toLowerCase().startsWith(prefix))
      || voices.find((v) => v.lang.toLowerCase().includes('in'));
    if (preferred) utter.voice = preferred;

    window.speechSynthesis.speak(utter);
  }

  function renderState(state) {
    if (!state) return;
    els.batteryText.textContent = `Battery ${state.battery}%`;
    els.wifiPill.textContent = state.wifi ? 'Wi-Fi ON' : 'Wi-Fi OFF';
    els.wifiPill.className = `pill ${state.wifi ? 'pill-on' : 'pill-off'}`;
    els.brightPill.textContent = `Bright ${state.brightness}%`;

    els.torchPill.textContent = state.torch ? 'Torch ON' : 'Torch OFF';
    els.torchPill.className = state.torch ? 'pill pill-torch' : 'pill';
    els.phoneShell.classList.toggle('torch-on', Boolean(state.torch));

    const brightnessFilter = 0.62 + (state.brightness / 100) * 0.48;
    els.phoneShell.style.filter = `brightness(${brightnessFilter.toFixed(2)})`;

    els.activityLog.innerHTML = '';
    (state.activityLog || []).forEach((item) => {
      const li = document.createElement('li');
      li.textContent = `[${item.time}] ${item.label}`;
      els.activityLog.appendChild(li);
    });
  }

  function hideOverlays() {
    els.confirmPanel.classList.add('hidden');
    els.disambiguatePanel.classList.add('hidden');
    els.fallbackPanel.classList.add('hidden');
  }

  function showSuccess(title, body, speechText) {
    hideOverlays();
    els.successTitle.textContent = title;
    els.successBody.textContent = body;
    els.successBanner.classList.remove('hidden');
    speak(speechText);
    setTimeout(() => {
      els.successBanner.classList.add('hidden');
    }, 3000);
  }

  async function processTranscript(transcript, noiseLevel = 'normal') {
    els.heardLine.innerHTML = `Aapne kaha: <strong>"${transcript}"</strong>`;
    els.replyCard.classList.remove('scam-mode');

    try {
      const resp = await fetch('/api/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript,
          lang: els.langSelect.value,
          pendingAction,
          noiseLevel
        })
      });
      const data = await resp.json();
      const result = data.result;
      renderState(data.state);

      els.nluDebug.textContent = JSON.stringify({
        heard: transcript,
        normalized: result.normalized,
        intent: result.intent,
        needsConfirm: result.needsConfirm,
        lang: els.langSelect.value
      }, null, 2);

      if (result.intent === 'unknown') {
        consecutiveFailures += 1;
        els.replyTitle.textContent = result.displayTitle;
        els.replyBody.textContent = result.displayBody;
        speak(result.speakText);
        if (consecutiveFailures >= 2) {
          consecutiveFailures = 0;
          hideOverlays();
          els.fallbackPanel.classList.remove('hidden');
        }
        return;
      }

      if (result.intent === 'noise_retry') {
        els.replyTitle.textContent = result.displayTitle;
        els.replyBody.textContent = result.displayBody;
        speak(result.speakText);
        return;
      }

      consecutiveFailures = 0;

      if (result.intent === 'scam_alert') {
        pendingAction = null;
        hideOverlays();
        els.replyCard.classList.add('scam-mode');
        els.replyTitle.textContent = result.displayTitle;
        els.replyBody.textContent = result.displayBody;
        speak(result.speakText);
        return;
      }

      if (result.intent === 'disambiguate_contact') {
        pendingAction = result.pendingAction;
        hideOverlays();
        els.candidateCards.innerHTML = '';
        (result.data.candidates || []).forEach((c) => {
          const card = document.createElement('button');
          card.type = 'button';
          card.className = 'candidate-card';
          card.innerHTML = `
            <span class="avatar" style="background:${c.color}">${c.initials}</span>
            <div>
              <div class="candidate-name">${c.name}</div>
              <div class="candidate-meta">${c.relationLabel} • ${c.phone}</div>
            </div>
          `;
          card.addEventListener('click', () => processTranscript(c.name));
          els.candidateCards.appendChild(card);
        });
        els.disambiguatePanel.classList.remove('hidden');
        speak(result.speakText);
        return;
      }

      if (result.needsConfirm && result.confirmPayload) {
        pendingAction = result.confirmPayload;
        hideOverlays();
        els.confirmTitle.textContent = result.displayTitle;
        els.confirmBody.textContent = result.displayBody;
        els.confirmPanel.classList.remove('hidden');
        speak(result.speakText);
        return;
      }

      if (result.intent === 'confirm_yes') {
        pendingAction = null;
        showSuccess(result.displayTitle, result.displayBody, result.speakText);
        els.replyTitle.textContent = result.displayTitle;
        els.replyBody.textContent = result.displayBody;
        return;
      }

      if (result.intent === 'confirm_no') {
        pendingAction = null;
        hideOverlays();
        els.replyTitle.textContent = result.displayTitle;
        els.replyBody.textContent = result.displayBody;
        speak(result.speakText);
        return;
      }

      pendingAction = null;
      hideOverlays();
      els.replyTitle.textContent = result.displayTitle;
      els.replyBody.textContent = result.displayBody;
      speak(result.speakText);
    } catch (err) {
      els.replyTitle.textContent = 'Connection check karein';
      els.replyBody.textContent = 'Server se jawaab nahi mila. Kripya node server.js check karein.';
    }
  }

  function resetMicUI() {
    isListening = false;
    activeRecognition = null;
    els.micButton.classList.remove('listening');
    els.micLabel.textContent = 'Boliye (Tap to Speak)';
    els.micStatusPill.textContent = 'Mic Ready';
    els.micStatusPill.classList.remove('live');
    els.waveBars.classList.remove('active');
  }

  function startListening() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setDiag('<strong>Browser Mic Unsupported:</strong> Open in <strong>Google Chrome</strong> or <strong>Microsoft Edge</strong>, or dictate via Wispr Flow into the phone input bar.', true);
      return;
    }

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    if (isListening && activeRecognition) {
      try { activeRecognition.stop(); } catch (e) {}
      return;
    }

    const rec = new SpeechRec();
    activeRecognition = rec;
    rec.lang = els.langSelect.value || 'hi-IN';
    rec.continuous = false;
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    let finalTranscript = '';
    let lastInterim = '';
    let alreadyProcessed = false;

    const finalizeAndProcess = () => {
      if (alreadyProcessed) return;
      const captured = (finalTranscript || lastInterim).trim();
      resetMicUI();
      if (captured) {
        alreadyProcessed = true;
        processTranscript(captured);
      }
    };

    rec.onstart = () => {
      isListening = true;
      els.micButton.classList.add('listening');
      els.micLabel.textContent = 'Sun rahi hoon... (Speak)';
      els.micStatusPill.textContent = 'LIVE MIC ON';
      els.micStatusPill.classList.add('live');
      els.waveBars.classList.add('active');
      els.heardLine.innerHTML = 'Listening... <em>(Speak clearly now)</em>';
      setDiag(`<strong>Listening (${rec.lang}):</strong> Speak now—words stream live and process automatically when you pause.`);
    };

    rec.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const piece = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += piece + ' ';
        } else {
          interim += piece;
        }
      }
      if (interim.trim()) lastInterim = interim.trim();
      const liveText = (finalTranscript || lastInterim).trim();
      if (liveText) {
        els.heardLine.innerHTML = `Hearing: <strong>"${liveText}"</strong>`;
      }
    };

    rec.onerror = (event) => {
      const code = event.error;
      resetMicUI();
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        setDiag('<strong>Mic Blocked:</strong> Click the lock/tune icon next to <code>localhost:3000</code> in Chrome → allow <strong>Microphone</strong> → refresh.', true);
      } else if (code === 'audio-capture') {
        setDiag('<strong>No Mic Found:</strong> Check Windows Sound Settings to make sure your microphone is enabled.', true);
      } else if (code === 'network') {
        setDiag('<strong>Chrome Speech Network Blocked:</strong> Your Wi-Fi/firewall blocked Google Web Speech. Use <strong>Wispr Flow</strong> inside the phone input bar or switch to mobile hotspot.', true);
      } else if (code === 'no-speech') {
        els.heardLine.innerHTML = '<em>Kuch sunai nahi diya — mic dabakar phir bolein.</em>';
        setDiag('<strong>No Speech Heard:</strong> Tap the green mic and speak immediately closer to the microphone.');
      }
    };

    rec.onend = () => {
      finalizeAndProcess();
    };

    try {
      rec.start();
    } catch (e) {
      resetMicUI();
    }
  }

  els.micButton.addEventListener('click', () => startListening());

  els.ttsToggle.addEventListener('click', () => {
    ttsEnabled = !ttsEnabled;
    els.ttsToggle.textContent = ttsEnabled ? 'Speaker: ON' : 'Speaker: OFF';
    els.ttsToggle.setAttribute('aria-pressed', String(ttsEnabled));
  });

  els.btnYes.addEventListener('click', () => processTranscript('Haan'));
  els.btnNo.addEventListener('click', () => processTranscript('Nahi'));
  els.btnCancelPick.addEventListener('click', () => {
    pendingAction = null;
    hideOverlays();
  });
  els.btnCloseFallback.addEventListener('click', () => hideOverlays());

  document.querySelectorAll('.sample-btn, .fallback-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cmd = btn.getAttribute('data-cmd');
      const noise = btn.getAttribute('data-noise') || 'normal';
      processTranscript(cmd, noise);
    });
  });

  els.phoneSend.addEventListener('click', () => {
    const val = els.phoneInput.value.trim();
    if (!val) return;
    els.phoneInput.value = '';
    processTranscript(val);
  });

  els.phoneInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') els.phoneSend.click();
  });

  async function init() {
    updateClock();
    setInterval(updateClock, 30000);
    try {
      const [healthRes, stateRes] = await Promise.all([
        fetch('/api/health').then((r) => r.json()),
        fetch('/api/state').then((r) => r.json())
      ]);
      els.engineBadge.textContent = healthRes.keyNotice || 'Zero-Key Engine';
      renderState(stateRes.state);
    } catch (err) {
      els.engineBadge.textContent = 'Offline Preview';
    }
  }

  init();
})();
