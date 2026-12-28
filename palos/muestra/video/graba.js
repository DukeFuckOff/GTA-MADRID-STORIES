// Renderiza un vídeo de serie.html fotograma a fotograma: con un servidor en palos/, node graba.js d|e|f|g audio.wav salida.mp4
const { chromium } = require('playwright'), { spawn } = require('child_process'), [, , v, au, sal] = process.argv, FPS = 30;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); let mal = 0; p.on('pageerror', e => { mal++; console.log('ERR', e.message); });
  await p.goto((process.env.PALOS || 'http://localhost:8123') + '/muestra/video/serie.html?v=' + v); await p.waitForFunction('window.LISTO', null, { timeout: 90000 }); const fin = await p.evaluate(() => window.LISTO), n = Math.ceil(fin * FPS);
  const f = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', FPS, '-i', '-', '-i', au, '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-ac', '2', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', sal], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < n; i++) { await p.evaluate(t => cuadro(t), i / FPS); const j = await p.screenshot({ type: 'jpeg', quality: 95 }); if (!f.stdin.write(j)) await new Promise(r => f.stdin.once('drain', r)); if (i % 150 === 0) console.log(v, i, '/', n); }
  f.stdin.end(); await new Promise(r => f.on('close', r)); await b.close(); console.log(v, 'listo', n, 'fotogramas,', mal, 'errores');
})();
