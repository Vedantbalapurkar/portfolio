// Runs the models away from the page, so scrolling stays smooth. Nothing a visitor types, says or shows leaves this file.
const LIB = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.4.0';
const MODELS = {
  ask: ['feature-extraction', 'Xenova/all-MiniLM-L6-v2'],
  listen: ['automatic-speech-recognition', 'onnx-community/whisper-tiny'],
  see: ['object-detection', 'Xenova/yolos-tiny'],
};
let T, pipe, store;

async function load(kind) {
  const files = {};
  T ??= await import(/* @vite-ignore */ LIB);
  pipe ??= await T.pipeline(...MODELS[kind], { dtype: 'q8', device: 'wasm', progress_callback: (p) => {
    if (!p.file || !p.total) return;
    files[p.file] = [p.loaded, p.total]; const all = Object.values(files);
    postMessage({ progress: all.reduce((s, f) => s + f[0], 0) / Math.max(all.reduce((s, f) => s + f[1], 0), 5e6) });
  } });
  if (kind === 'see') pipe.processor.image_processor.size = { shortest_edge: 288, longest_edge: 480 }; // smaller frames, a few looks a second
}
const embed = async (texts) => (await pipe(texts, { pooling: 'mean', normalize: true })).tolist();
const jobs = {
  load: () => true,
  async index({ texts }) { store = []; for (let i = 0; i < texts.length; i += 16) store.push(...await embed(texts.slice(i, i + 16))); return true; },
  async ask({ q }) { const [v] = await embed([q]); return store.map((s) => s.reduce((t, x, i) => t + x * v[i], 0)); },
  async listen({ audio, language, task }) { return (await pipe(audio, { language, task })).text.trim(); },
  async see({ data, w, h }) { return pipe(new T.RawImage(new Uint8ClampedArray(data), w, h, 4).rgb(), { threshold: 0.5, percentage: true }); },
};
let line = Promise.resolve(); // one job at a time
onmessage = ({ data: m }) => { line = line.then(async () => {
  try { await load(m.kind); postMessage({ id: m.id, out: await jobs[m.job](m) }); } catch (e) { postMessage({ id: m.id, error: String(e?.message ?? e) }); }
}); };
