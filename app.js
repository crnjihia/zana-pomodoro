const { useState, useEffect, useRef } = React;

const MODE_DURATIONS = {
  focus: 25 * 60,
  shortBreak: 5 * 60,
  longBreak: 15 * 60
};

function Pomodoro() {
  const [mode, setMode] = useState('focus');
  const [secondsLeft, setSecondsLeft] = useState(MODE_DURATIONS.focus);
  const [running, setRunning] = useState(false);
  const [sessionCount, setSessionCount] = useState(0);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSecondsLeft(prev => {
          if (prev <= 1) {
            clearInterval(intervalRef.current);
            handleEnd();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [running]);

  const handleEnd = () => {
    // Notify
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification('Pomodoro Timer', { body: `${mode} session finished!` });
    }
    // Auto‑advance logic
    if (mode === 'focus') {
      const newCount = sessionCount + 1;
      setSessionCount(newCount);
      if (newCount % 4 === 0) setMode('longBreak');
      else setMode('shortBreak');
    } else {
      setMode('focus');
    }
    setSecondsLeft(MODE_DURATIONS[mode]);
    setRunning(false);
    // Play sound (simple beep)
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    osc.frequency.value = 440;
    osc.connect(ctx.destination);
    osc.start();
    setTimeout(() => osc.stop(), 200);
  };

  const toggle = () => setRunning(r => !r);
  const reset = () => {
    clearInterval(intervalRef.current);
    setRunning(false);
    setSecondsLeft(MODE_DURATIONS[mode]);
    setSessionCount(0);
  };
  const skip = () => {
    clearInterval(intervalRef.current);
    handleEnd();
  };

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const progress = ((MODE_DURATIONS[mode] - secondsLeft) / MODE_DURATIONS[mode]) * 100;

  // Request notification permission on mount
  useEffect(() => {
    if ("Notification" in window && Notification.permission !== "granted") {
      Notification.requestPermission();
    }
  }, []);

  return (
    React.createElement('div', { className: 'timer-card' },
      React.createElement('h2', null, `${mode.charAt(0).toUpperCase() + mode.slice(1)} Session`),
      React.createElement('div', { className: 'circle' },
        React.createElement('svg', { width: 200, height: 200 },
          React.createElement('circle', { cx: 100, cy: 100, r: 90, stroke: '#555', strokeWidth: 10, fill: 'none' }),
          React.createElement('circle', {
            cx: 100, cy: 100, r: 90, stroke: 'var(--accent-blue)', strokeWidth: 10,
            fill: 'none', strokeDasharray: `${2 * Math.PI * 90}`,
            strokeDashoffset: `${2 * Math.PI * 90 * (1 - progress / 100)}`
          })
        ),
        React.createElement('div', { className: 'time-display' }, `${minutes}:${secs}`)
      ),
      React.createElement('div', { className: 'controls' },
        React.createElement('button', { onClick: toggle }, running ? 'Pause' : 'Start'),
        React.createElement('button', { onClick: reset }, 'Reset'),
        React.createElement('button', { onClick: skip }, 'Skip')
      ),
      React.createElement('div', { className: 'session-label' }, `Session ${sessionCount % 4 + 1} of 4`),
      React.createElement('div', { className: 'dots' },
        Array.from({ length: 4 }).map((_, i) => React.createElement('span', { key: i }, i < sessionCount % 4 ? '○' : '●'))
      )
    )
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(React.createElement(Pomodoro));
