(() => {
  const loading = document.getElementById('loading-screen');
  const envelope = document.getElementById('envelope-screen');
  const card = document.getElementById('invitation-card');
  const open = document.getElementById('open-invitation');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const music = document.getElementById('birthday-music');
  const musicToggle = document.getElementById('music-toggle');
  function updateMusicControl() {
    musicToggle.setAttribute('aria-label', music.paused ? 'Reproducir música' : 'Pausar música');
    musicToggle.setAttribute('aria-pressed', String(!music.paused));
    musicToggle.textContent = music.paused ? '♫' : 'Ⅱ';
  }
  function playMusic() {
    try {
      const playing = music.play();
      if (playing && typeof playing.catch === 'function') playing.catch(updateMusicControl);
    } catch { updateMusicControl(); }
  }
  music.addEventListener('play', updateMusicControl);
  music.addEventListener('pause', updateMusicControl);
  music.addEventListener('ended', updateMusicControl);
  musicToggle.addEventListener('click', () => {
    if (music.paused) playMusic();
    else music.pause();
  });
  let stage = 'loading';
  function showEnvelope() {
    if (stage !== 'loading') return;
    stage = 'envelope';
    loading.hidden = true;
    envelope.hidden = false;
    document.title = 'Tienes una invitación · Zoe';
    open.focus({ preventScroll: true });
  }
  const lane = document.getElementById('car-lane');
  const car = document.getElementById('loading-car');
  const progress = document.getElementById('loading-progress');
  const percent = document.getElementById('loading-percent');
  const fill = document.getElementById('loading-fill');
  let started = false;
  function startDrive() {
    if (started) return;
    started = true;
    const deadline = reduced ? 1850 : 2000;
    const duration = deadline - 450;
    const remaining = deadline - performance.now();
    if (remaining <= 0) {
      showEnvelope();
      return;
    }
    setTimeout(showEnvelope, remaining);
    function frame(now) {
      if (stage !== 'loading') return;
      const ratio = Math.min(1, Math.max(0, now / duration));
      const value = Math.floor(ratio * 100);
      percent.textContent = `${value} %`;
      fill.style.transform = `scaleX(${ratio})`;
      progress.setAttribute('aria-valuenow', String(value));
      if (!reduced) car.style.transform = `translateX(${Math.max(0, lane.clientWidth - car.offsetWidth) * ratio}px)`;
      if (ratio < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  function showCard() {
    loading.hidden = true;
    envelope.hidden = true;
    card.hidden = false;
    document.body.classList.remove('in-entry');
    document.title = 'Zoe · ¡Mis 5 añitos!';
    stage = 'card';
    document.getElementById('card-title').focus({ preventScroll: true });
  }

  const cardParams = new URLSearchParams(location.hash.slice(1));
  if (cardParams.get('tarjeta') === '1') {
    const guest = (cardParams.get('invitado') || '').trim().slice(0, 60);
    if (guest) {
      const message = document.createElement('p');
      message.id = 'rsvp';
      message.className = 'whatsapp guest-welcome';
      message.textContent = `Estás invitado, ${guest}. ¡Te esperamos!`;
      document.getElementById('rsvp').replaceWith(message);
    }
    updateMusicControl();
    showCard();
    music.volume = 0.65;
    function resumeOnTap(event) {
      if (music.paused && !musicToggle.contains(event.target)) playMusic();
    }
    document.addEventListener('click', resumeOnTap, { once: true });
    music.addEventListener('play', () => {
      document.removeEventListener('click', resumeOnTap);
    }, { once: true });
    playMusic();
    return;
  }

  startDrive();
  async function playOpeningChime() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    let context;
    try {
      context = new AudioContext();
      await context.resume();
      const start = context.currentTime;
      const notes = [660, 880, 1047];
      notes.forEach((frequency, index) => {
        const tone = context.createOscillator();
        const volume = context.createGain();
        const time = start + index * 0.065;
        tone.frequency.value = frequency;
        volume.gain.setValueAtTime(0.001, time);
        volume.gain.exponentialRampToValueAtTime(0.09, time + 0.012);
        volume.gain.exponentialRampToValueAtTime(0.001, time + 0.17);
        tone.connect(volume);
        volume.connect(context.destination);
        tone.start(time);
        tone.stop(time + 0.18);
        if (index === notes.length - 1) {
          tone.addEventListener('ended', () => context.close().catch(() => {}), { once: true });
        }
      });
    } catch {
      if (context) context.close().catch(() => {});
    }
  }

  open.addEventListener('click', () => {
    if (stage !== 'envelope') return;
    stage = 'opening';
    playOpeningChime();
    // Start from the visitor's tap so mobile browsers allow audio playback.
    music.volume = 0.65;
    playMusic();
    open.disabled = true;
    envelope.classList.add('opening');
    setTimeout(() => {
      showCard();
      const celebrate = document.getElementById('magic');
      // Reuse the card's confetti without moving visitors away from its top.
      if (matchMedia('(max-width:600px)').matches && !reduced) celebrate.click();
    }, reduced ? 0 : 650);
  });
})();
