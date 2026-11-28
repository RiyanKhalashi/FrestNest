// Starts backend + frontend together. Works on Mac and Windows.
// Mac: starts the embedded PostgreSQL first (scripts/db.sh).
// Windows: PostgreSQL runs as a Windows service, so nothing to start.
import { spawn, spawnSync } from 'node:child_process';

if (process.platform === 'darwin') {
  spawnSync('./scripts/db.sh', ['start'], { stdio: 'inherit' });
}

const kids = ['backend', 'frontend'].map((w) =>
  spawn('npm', ['run', 'dev', '-w', w], { stdio: 'inherit', shell: true }),
);

const stop = () => kids.forEach((k) => k.kill());
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
kids.forEach((k) => k.on('exit', (code) => { if (code) process.exitCode = code; stop(); }));
