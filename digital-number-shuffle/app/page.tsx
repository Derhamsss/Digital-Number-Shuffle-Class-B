 "use client";
import { useEffect, useRef, useState } from "react";

const GROUPS = [
  { code: "G1", company: "HIBISCUS PETROLEUM BERHAD" },
  { code: "G2", company: "COUNTRY VIEW BERHAD" },
  { code: "G3", company: "SIME DARBY BERHAD" },
  { code: "G4", company: "KIM LOONG RESOURCES BERHAD" },
  { code: "G5", company: "SCIENTAX BERHAD" },
];
const CODES = GROUPS.map(g => g.code);
const companyFor = (code: string) => GROUPS.find(g => g.code === code)?.company ?? "";

export default function Home() {
  const [remaining, setRemaining] = useState<string[]>(CODES);
  const [selected, setSelected] = useState<string[]>([]);
  const [current, setCurrent] = useState("G?");
  const [isRunning, setIsRunning] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [hasCompleted, setHasCompleted] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const audioContextRef = useRef<AudioContext | null>(null);
  const soundTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const remainingRef = useRef(remaining);
  const runningRef = useRef(isRunning);
  const selectedRef = useRef(selected);

  useEffect(() => { remainingRef.current = remaining; }, [remaining]);
  useEffect(() => { runningRef.current = isRunning; }, [isRunning]);
  useEffect(() => { selectedRef.current = selected; }, [selected]);


  function playTone(frequency: number, duration = 0.16, type: OscillatorType = "sine", volume = 0.13, delay = 0, force = false) {
    if ((!soundOn && !force) || typeof window === "undefined") return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = audioContextRef.current ?? new AudioContextClass();
      audioContextRef.current = ctx;
      if (ctx.state === "suspended") void ctx.resume();
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      const startAt = ctx.currentTime + delay;
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, startAt);
      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start(startAt);
      oscillator.stop(startAt + duration + 0.03);
    } catch {
      // Audio is optional. The shuffle still works if browser audio is unavailable.
    }
  }

  function playTestSound() {
    playTone(660, 0.22, "sine", 0.16, 0, true);
    playTone(880, 0.28, "sine", 0.16, 0.2, true);
  }

  function stopSoundTimer() {
    if (soundTimerRef.current) clearInterval(soundTimerRef.current);
    soundTimerRef.current = null;
  }

  function playSelectedSound(isFinal: boolean) {
    stopSoundTimer();
    if (isFinal) {
      playTone(660, 0.22, "sine", 0.16);
      playTone(880, 0.28, "sine", 0.16, 0.16);
      playTone(1100, 0.42, "sine", 0.17, 0.34);
    } else {
      playTone(740, 0.18, "sine", 0.15);
      playTone(990, 0.26, "sine", 0.15, 0.13);
    }
  }

  function clearTimers() {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    intervalRef.current = null;
    timeoutRef.current = null;
    stopSoundTimer();
  }

  function finishShuffle() {
    if (!runningRef.current) return;
    clearTimers();
    const pool = remainingRef.current;
    if (!pool.length) { setIsRunning(false); runningRef.current = false; return; }
    const winner = pool[Math.floor(Math.random() * pool.length)];
    const nextSelected = [...selectedRef.current, winner];
    const nextRemaining = pool.filter(g => g !== winner);
    setCurrent(winner);
    setSelected(nextSelected);
    selectedRef.current = nextSelected;
    setRemaining(nextRemaining);
    remainingRef.current = nextRemaining;
    setIsRunning(false);
    runningRef.current = false;
    setShowResult(true);
    if (!nextRemaining.length) setHasCompleted(true);
    playSelectedSound(!nextRemaining.length);
  }

  function startShuffle() {
    if (runningRef.current || !remainingRef.current.length) return;
    setShowResult(false);
    setHasCompleted(false);
    setIsRunning(true);
    runningRef.current = true;
    playTone(260, 0.2, "sawtooth", 0.10);
    playTone(420, 0.24, "sawtooth", 0.10, 0.12);
    let ticks = 0;
    stopSoundTimer();
    soundTimerRef.current = setInterval(() => {
      ticks += 1;
      if (ticks <= 3) playTone(520 + ticks * 80, 0.1, "square", 0.10);
    }, 1000);
    intervalRef.current = setInterval(() => {
      const pool = remainingRef.current;
      if (pool.length) setCurrent(pool[Math.floor(Math.random() * pool.length)]);
    }, 90);
    timeoutRef.current = setTimeout(finishShuffle, 4000);
  }

  function resetAll() {
    clearTimers();
    setRemaining(CODES); remainingRef.current = CODES;
    setSelected([]); selectedRef.current = [];
    setCurrent("G?");
    setIsRunning(false); runningRef.current = false;
    setShowResult(false); setHasCompleted(false);
    playTone(330, 0.14, "sine", 0.10);
  }

  useEffect(() => () => { clearTimers(); if (audioContextRef.current) void audioContextRef.current.close(); }, []);
  const labels = ["1st | First Presenter", "2nd | Second Presenter", "3rd | Third Presenter", "4th | Fourth Presenter", "5th | Last Presenter"];

  return (
    <main className="page-shell">
      <div className="market-strip">
        <span><i className="live-dot" /> MARKET STYLE RANDOM SELECTOR</span>
        <span className="market-tag">TECHNICAL ANALYSIS THEME</span>
      </div>
      <section className="main-card">
        <div className="chart-watermark" aria-hidden="true">
          <span className="candle candle-up c1" /><span className="candle candle-down c2" />
          <span className="candle candle-up c3" /><span className="candle candle-up c4" />
          <span className="candle candle-down c5" /><span className="candle candle-up c6" />
          <span className="candle candle-down c7" /><span className="candle candle-up c8" />
          <span className="trend-line" />
        </div>
        <div className="eyebrow">BURSA MALAYSIA | STOCK PRESENTATION</div>
        <h1>DIGITAL NUMBER SHUFFLE - CLASS B</h1>
        <p className="tagline">Random Presentation Order <span>|</span> No Repetition</p>
        <div className="sound-control">
          <span className="sound-label">SOUND EFFECTS</span>
          <button type="button" className={`sound-toggle ${soundOn ? "sound-enabled" : ""}`} onClick={() => { const next = !soundOn; setSoundOn(next); if (next) playTestSound(); }} aria-pressed={soundOn}>
            {soundOn ? "SOUND ON | TEST" : "SOUND OFF"}
          </button>
        </div>

        <div className={`display ${isRunning ? "is-spinning" : ""}`} aria-live="polite">
          <div className="display-label">{hasCompleted ? "ALL GROUPS COMPLETED" : isRunning ? "SELECTING GROUP..." : showResult ? "SELECTED GROUP" : "READY TO START"}</div>
          <div className="current-number">{current}</div>
          {showResult && !isRunning && <div className="current-company">{companyFor(current)}</div>}
          {isRunning && <div className="scan-line" />}
        </div>

        <div className="section-label"><span>01</span> GROUP LIST <small>| 5 PARTICIPATING COMPANIES</small></div>
        <div className="group-grid">
          {GROUPS.map(group => {
            const done = selected.includes(group.code);
            const active = isRunning && current === group.code;
            return <div key={group.code} className={`group-tile ${done ? "done" : ""} ${active ? "active" : ""}`}>
              <strong>{group.code}</strong>
              <span className="company-name">{group.company}</span>
              <span className="tile-status">{done ? "SELECTED" : "WAITING"}</span>
            </div>;
          })}
        </div>

        <div className="progress-heading"><span>SELECTION PROGRESS</span><strong>{selected.length}/5</strong></div>
        <div className="progress-track"><div className="progress-fill" style={{ width: `${selected.length * 20}%` }} /></div>

        <div className="controls">
          <button className="btn btn-shuffle" onClick={startShuffle} disabled={isRunning || remaining.length === 0}>SHUFFLE</button>
          <button className="btn btn-stop" onClick={finishShuffle} disabled={!isRunning}>STOP</button>
          <button className="btn btn-reset" onClick={resetAll}>RESET</button>
        </div>
        <p className="timer-note">AUTO STOP: 4 SECONDS</p>
        <p className="status" aria-live="polite">
          {hasCompleted ? "All five companies have been selected. The final presentation order is ready below."
            : isRunning ? "Shuffling among groups not yet selected. Press STOP or wait for automatic stop."
            : showResult ? `${5 - selected.length} group(s) remaining. Shuffle to select the next presenter.`
            : "Press SHUFFLE to randomly determine which company presents first."}
        </p>

        {showResult && <div className="winner-panel">
          <div className="winner-caption">SELECTED FOR PRESENTATION</div>
          <div className="winner-name">{current}</div>
          <div className="winner-company">{companyFor(current)}</div>
          <p>Presentation position: {selected.length} of 5</p>
        </div>}
      </section>

      {hasCompleted && <section className="order-card" aria-live="polite">
        <div className="completed-banner">ALL FIVE COMPANIES SELECTED</div>
        <div className="order-heading">
          <div className="section-label centered"><span>02</span> FINAL RESULT</div>
          <h2>FINAL PRESENTATION ORDER</h2>
          <p>Official order of presentation | First to Last</p>
        </div>
        <div className="order-list">
          {selected.map((code, index) => <div className="order-row" key={code}>
            <div className={`rank ${index === 0 ? "first" : index === 4 ? "last" : ""}`}>{index + 1}</div>
            <div className="order-details">
              <strong>{code}</strong><span>{companyFor(code)}</span><small>{labels[index]}</small>
            </div>
            <span className="order-tag">{index === 0 ? "FIRST" : index === 4 ? "LAST" : "DONE"}</span>
          </div>)}
        </div>
        <p className="order-footnote">Each company is selected exactly once. No repetition.</p>
      </section>}
      <footer><span className="footer-mark"></span> DIGITAL NUMBER SHUFFLE - CLASS B <span>|</span> TECHNICAL ANALYSIS EDITION</footer>
    </main>
  );
}
