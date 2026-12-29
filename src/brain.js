// Finds the prepared answer closest in meaning to a question. No AI library: a table of word vectors
// (Model2Vec "potion-base-2M", MIT licence) is averaged into one vector per sentence, right in the browser.
const MODEL = 'https://huggingface.co/minishlab/potion-base-2M/resolve/389b9f64be5aa4ae7a6bc6fe95ef20ce485ae5da/', SIZE = 7.8e6;
const plain = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']s\b/g, '').replace(/[’']/g, '').replace(/c\+\+/g, 'cpp');
const split = (s) => plain(s).match(/[\p{L}\p{N}]+/gu) ?? [];
// words that say nothing about the subject
const EMPTY = new Set('a an the and or of to in on at for from by with is are was were be been am do does did has have had can could will would should may might i me my we us our you your he him his she her they them their it its this that these those there here what which who whom when where why how much many so if then than as about any some just please vedant balapurkar tell show give want know like get got im ive id youre whats hes shes theyre dont'.split(' '));
const stem = (w) => (w.length < 4 ? w : w.replace(/(ies)$/, 'y').replace(/(ations?|ings?|ed|es|s|er|ers)$/, '').replace(/(.)\1$/, '$1').replace(/e$/, ''));
const near = (a, b, max) => { // edit distance, for typing mistakes
  if (Math.abs(a.length - b.length) > max) return false; let row = Array.from({ length: b.length + 1 }, (_, i) => i), before;
  for (let i = 1; i <= a.length; i++) { const next = [i]; for (let j = 1; j <= b.length; j++) { next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) next[j] = Math.min(next[j], before[j - 2] + 1); } before = row; row = next; }
  return row[b.length] <= max;
};

export function createBrain(answers) {
  let vocab, table, dims, bank;
  const asks = answers.flatMap((a, n) => a.asks.map((q) => ({ n, q, words: new Set(split(q).filter((w) => !EMPTY.has(w)).map(stem)) }))), known = new Set(answers.flatMap((a) => a.asks.flatMap(split)));
  const count = {}; answers.forEach((_, n) => new Set(asks.filter((a) => a.n === n).flatMap((a) => [...a.words])).forEach((w) => (count[w] = (count[w] ?? 0) + 1)));
  const weight = (w) => Math.log(1 + answers.length / (count[w] ?? 0.6));

  const ids = (text) => { const out = []; for (const w of split(text).filter((x) => !['vedant', 'balapurkar', 'he', 'she', 'they', 'you', 'your', 'his', 'her', 'their', 'him', 'them'].includes(x))) { let a = 0; const part = []; while (a < w.length) { let b = w.length, hit; while (b > a && (hit = vocab.get((a ? '##' : '') + w.slice(a, b))) === undefined) b--; if (hit === undefined) { part.length = 0; break; } part.push(hit); a = b; } out.push(...part); } return out; };
  const embed = (text) => { const v = new Float32Array(dims); for (const i of ids(text)) for (let d = 0; d < dims; d++) v[d] += table[i * dims + d]; const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
  // fix a mistyped word when it is one letter away from a word used in the questions
  const fix = (text) => split(text).map((w) => { if (w.length < 5 || known.has(w) || vocab?.has(w)) return w; const max = w.length > 7 ? 2 : 1; return [...known].find((k) => k.length > 4 && k[0] === w[0] && near(w, k, max)) ?? w; }).join(' ');

  return {
    get ready() { return !!bank; },
    async load(progress = () => {}) {
      const store = await globalThis.caches?.open('ask-v1').catch(() => null); let done = 0;
      const file = async (name) => {
        const url = MODEL + name, kept = await store?.match(url); if (kept) return kept.arrayBuffer();
        const r = await fetch(url); if (!r.ok) throw new Error(`${name}: ${r.status}`);
        const parts = [], reader = r.body.getReader(); for (let s; !(s = await reader.read()).done;) { parts.push(s.value); done += s.value.length; progress(Math.min(1, done / SIZE)); }
        const blob = new Blob(parts); store?.put(url, new Response(blob)).catch(() => {}); return blob.arrayBuffer();
      };
      const [list, model] = await Promise.all([file('vocab.txt'), file('model.safetensors')]);
      vocab = new Map(new TextDecoder().decode(list).split('\n').map((w, i) => [w.trimEnd(), i]));
      const n = Number(new DataView(model).getBigUint64(0, true)), { embeddings: e } = JSON.parse(new TextDecoder().decode(new Uint8Array(model, 8, n)));
      dims = e.shape[1]; table = new Float32Array(model.slice(8 + n + e.data_offsets[0], 8 + n + e.data_offsets[1])); bank = asks.map((a) => embed(a.q));
    },
    // the best answers, closest first. topic = the case study being discussed, so "how does it work?" makes sense
    find(question, topic) {
      let text = fix(question); if (topic) text = text.replace(/\b(it|its|this|that|this project|that project|this one|that one)\b/, topic);
      const words = [...new Set(split(text).filter((w) => !EMPTY.has(w)).map(stem))], total = words.reduce((s, w) => s + weight(w), 0), v = bank && embed(text), top = answers.map(() => [0, 0, 0]);
      asks.forEach((a, i) => {
        const both = words.reduce((s, w) => s + (a.words.has(w) ? weight(w) : 0), 0), mine = [...a.words].reduce((s, w) => s + weight(w), 0), same = total && mine ? (2 * both) / (total + mine) : 0;
        const sense = v ? v.reduce((s, x, d) => s + x * bank[i][d], 0) : 0, score = split(a.q).join(' ') === split(text).join(' ') ? 2 : v ? sense * 0.75 + same * 0.25 : same; if (score > top[a.n][0]) top[a.n] = [score, sense, same];
      });
      return top.map(([score, sense, same], n) => ({ score, sense, same, answer: answers[n] })).sort((a, b) => b.score - a.score).slice(0, 4);
    },
  };
}
