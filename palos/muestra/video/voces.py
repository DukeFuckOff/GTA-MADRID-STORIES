# Voces de serie.html: python3 voces.py carpeta_del_modelo [d e f g]. Lee serie-X.json, escribe voz-X/nN.wav y apunta lo que dura cada frase.
# Modelo: sherpa-onnx-supertonic-3-tts-int8-2026-05-11 (publicaciones tts-models de k2-fsa/sherpa-onnx) y pip install sherpa-onnx numpy. La voz de la casa es la 6.
import sys, os, json, wave, numpy as np, sherpa_onnx as s
A = os.path.dirname(os.path.abspath(__file__)) + '/'; d = sys.argv[1].rstrip('/') + '/'
m = s.OfflineTtsSupertonicModelConfig(*[d + x for x in ('duration_predictor.int8.onnx', 'text_encoder.int8.onnx', 'vector_estimator.int8.onnx', 'vocoder.int8.onnx', 'tts.json', 'unicode_indexer.bin', 'voice.bin')])
T = s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(supertonic=m, num_threads=4)))
LEN = {'Hola.': 'es', 'Bonjour.': 'fr', 'Hallo.': 'de', 'Ciao.': 'it', 'こんにちは。': 'ja', '안녕하세요.': 'ko', 'नमस्ते।': 'hi', 'مرحبا.': 'ar'}
# estas dos, a trozos: seguidas salen atropelladas. [trozos, velocidad, silencio entre ellos]
TROZOS = {'Pal! Not now.': [['Pal!', 'Not now.'], .9, .22], 'Put. It. Back.': [['Put.', 'It.', 'Back.'], .85, .16]}
def di(t, vel=1.0, l='en'):
    g = s.GenerationConfig(); g.sid = 6; g.speed = vel; g.num_steps = 16; g.extra = {'lang': l}; a = T.generate(t, g); return np.array(a.samples), a.sample_rate
def recorta(x, sr):
    i = np.where(abs(x) > .01)[0]; return x[max(0, i[0] - int(.03 * sr)):i[-1] + int(.08 * sr)]
for k in sys.argv[2:] or 'defg':
    L = json.load(open(f'{A}serie-{k}.json')); os.makedirs(f'{A}voz-{k}', exist_ok=True)
    for i, f in enumerate(L):
        tr, vel, si = TROZOS.get(f[0], [[f[0]], 1.0, 0]); o = []
        for t in tr:
            x, sr = di(t, vel, LEN.get(t, 'en')); o += [recorta(x, sr), np.zeros(int(sr * si))]
        x = recorta(np.concatenate(o), sr); f[1] = round(len(x) / sr, 3)
        w = wave.open(f'{A}voz-{k}/n{i}.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
    json.dump(L, open(f'{A}serie-{k}.json', 'w'), ensure_ascii=False)
