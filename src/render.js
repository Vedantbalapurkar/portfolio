// Runs at build time only: turns content.js into static HTML, so the page is
// complete for search engines and for visitors without JavaScript.
import { ArrowUpRight, Camera, Download, Mic, Copy, X, ArrowDown, ArrowRight, Mail, Moon, Sun } from 'lucide';
import * as c from './content.js';
import { blueprints } from './blueprints.js';
import { deep } from './deep.js';
import { diagrams } from './diagrams.js';
import { picture } from './focus.js';
import { guide, history, how, learning, papers, technology, terms } from './story.js';
import { place } from './shapes.js';
import { skillGraphics, workflowGraphic } from './motion.js';

const icon = (node, cls = '') =>
  `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${node
    .map(([t, a]) => `<${t} ${Object.entries(a).filter(([k]) => k !== 'key').map(([k, v]) => `${k}="${v}"`).join(' ')}/>`)
    .join('')}</svg>`;
const list = (a, cls) => `<ul class="${cls}">${a.map((x) => `<li>${x}</li>`).join('')}</ul>`;
const lines = (t) => t.split('|').map((l) => `<span class="ln">${l}</span>`).join(' ');

// Drawings are defined once, then reused by the dim strip, the
// sharp layer inside the glass, and the stacked phone layout.
const flow = (p) => {
  const pic = (i) => `<svg viewBox="-150 -150 300 300" aria-hidden="true"><use href="#d-${p.id}-${i}"/></svg>`;
  const row = p.stages.map((_, i) => pic(i)).join('');
  return `<section class="how" style="--n:${p.stages.length}">
          <svg class="defs" aria-hidden="true"><defs>${diagrams[p.id].map((d, i) => `<g class="dg" id="d-${p.id}-${i}">${d}</g>`).join('')}</defs></svg>
          <header><h3>How it works</h3><button type="button" class="replay">Play the flow</button></header>
          <div class="strip" aria-hidden="true"><div class="cells ghost">${row}</div><i class="glass"></i><div class="sharp"><div class="cells">${row}</div></div><i class="rim"></i></div>
          <ol class="steps">${p.stages.map(([n, t], i) => `<li><button type="button"><span class="pic">${pic(i)}</span><b>${n}</b></button><p>${t}</p></li>`).join('')}</ol>
        </section>`;
};

// The full workflow, drawn like an n8n canvas: nodes on a grid, wires between.
const NW = 176, NH = 66, CX = 224, CY = 112;
const graph = (b) => {
  const at = Object.fromEntries(b.graph.nodes.map(([id, x, y]) => [id, [x * CX, y * CY]]));
  const W = 5 * CX + NW, H = 2 * CY + NH;
  const wire = ([f, t, label = '']) => {
    const [ax, ay] = at[f], [bx, by] = at[t], link = label === '~';
    const flat = ax === bx; // stacked nodes join top to bottom
    const [x1, y1, x2, y2] = flat ? [ax + NW / 2, ay < by ? ay + NH : ay, bx + NW / 2, ay < by ? by : by + NH] : [ax + NW, ay + NH / 2, bx, by + NH / 2];
    const k = flat ? 0 : Math.max(24, (x2 - x1) / 2);
    const mark = label && !link ? (y1 === y2 ? `<text x="${x1 + 9}" y="${y1 + 21}" class="el from">${label}</text>` : `<text x="${x2 - 9}" y="${y2 - 10}" class="el">${label}</text>`) : '';
    return `<path d="M${x1} ${y1}C${x1 + k} ${y1} ${x2 - k} ${y2} ${x2} ${y2}" class="wire${link ? ' link' : ''}"/>${mark}<circle cx="${x1}" cy="${y1}" r="4" class="port"/><circle cx="${x2}" cy="${y2}" r="4" class="port"/>`;
  };
  const node = ([id, , , name, note, kind]) => { const [x, y] = at[id]; return `<g class="node ${kind}" transform="translate(${x} ${y})"><rect width="${NW}" height="${NH}" rx="${kind === 'in' ? 33 : 9}"/><text x="${NW / 2}" y="29">${name}</text><text x="${NW / 2}" y="50" class="note">${note}</text></g>`; };
  const steps = b.graph.edges.map(([f, t]) => { const n = (id) => b.graph.nodes.find((x) => x[0] === id)[3]; return `${n(f)} to ${n(t)}`; }).join(', ');
  return `<section class="map"><h3>${{ n8n: 'The n8n workflow', agents: 'The agent graph' }[b.kind] ?? 'The system'}</h3>
          <div class="canvas" tabindex="0" role="group" aria-label="Workflow diagram, scrolls sideways on small screens"><svg viewBox="-8 -8 ${W + 16} ${H + 16}" role="img" aria-label="${steps}">${b.graph.edges.map(wire).join('')}${b.graph.nodes.map(node).join('')}</svg></div>
          <ul class="legend">${[['in', 'Start or result'], ['ai', 'AI step'], ['tool', 'Rule or tool'], ['human', 'Person']].filter(([k]) => b.graph.nodes.some((n) => n[5] === k)).map(([k, t]) => `<li class="${k}">${t}</li>`).join('')}</ul></section>`;
};
// decisions, each with its reason and its price
const choices = (id) => `<section class="choices"><h3>Why it’s built this way</h3><ol>${deep[id].choices.map(([what, why, cost]) => `<li><h4>${what}</h4><p>${why}</p><p class="cost"><b>The trade-off</b> ${cost}</p></li>`).join('')}</ol></section>`;
const scale = (id) => `<section class="scale"><h3>Built to scale</h3><div class="two three">${['As use grows', 'When something fails', 'Keeping it accurate'].map((h, i) => `<section><h4>${h}</h4><p>${deep[id].scale[i]}</p></section>`).join('')}</div></section>`;
const status = (id) => `<p class="status${deep[id].status.live ? ' live-now' : ''}">${deep[id].status.text}</p>`;
// the same node layout, as a compact string the lens can draw
const lensForm = ({ nodes, edges }) => `flow:${nodes.map(([, x, y, , , kind]) => `${x},${y},${{ ai: 'a', tool: 't', human: 'h' }[kind] ?? 'i'}`).join(';')}|${edges.map((e) => e.slice(0, 2).map((id) => nodes.findIndex((n) => n[0] === id)).join('-')).join(',')}`;

// what the Lab can find: title, words, link
const passages = [
  ...c.projects.flatMap((p) => [
    { t: p.title, x: `${p.line} ${p.overview}`, h: `./#case-${p.id}` },
    { t: `${p.title}: the problem and the result`, x: `${p.problem} ${p.result}`, h: `./#case-${p.id}` },
    { t: `${p.title}: how it works`, x: p.stages.map(([n, t]) => `${n}: ${t}`).join(' '), h: `./#case-${p.id}` },
  ]),
  ...blueprints.flatMap((b) => [
    { t: `${b.title} (design)`, x: `${b.line} ${b.overview} ${b.problem}`, h: `./#case-${b.id}` },
    { t: `${b.title} (design): kept safe`, x: `${b.safe.join('. ')}.`, h: `./#case-${b.id}` },
  ]),
  ...c.expertise.map((e) => ({ t: e.name, x: `${e.proof ? `${e.proof} ` : ''}${e.text} Tools: ${e.tech.join(', ')}.`, h: './#expertise' })),
  ...c.more.map(([t, x]) => ({ t, x, h: './#work' })),
  ...c.jobs.map((j) => ({ t: j.org ? `${j.role}, ${j.org}` : j.role, x: `${j.when}. ${j.points.map((p) => p[1]).join(' ')}`, h: './#journey' })),
  { t: 'Education', x: `B.Tech in Artificial Intelligence and Machine Learning. Courses: ${c.courses.join(', ')}.`, h: './#education' },
  { t: 'Certifications', x: `${c.certs.map(([n, by, when]) => `${n}, ${by}, ${when}`).join('. ')}.`, h: './#education' },
  { t: 'Programming languages and everyday tools', x: `${c.everyday.join(', ')}.`, h: './#expertise' },
  { t: 'Contact', x: 'Hire me or get in touch by email, on LinkedIn or on GitHub.', h: './#contact' },
];
// pieces of the Learn page
const step = (shape, html, id) => `<article class="step"${id ? ` id="${id}"` : ''} data-shape="${shape}"><div class="in">${html}</div></article>`;
const idea1 = (label, text) => `<details class="idea" open><summary>${label}</summary><p>${text}</p></details>`;
const designed = (id) => blueprints.some((b) => b.id === id), caseName = (id) => [...c.projects, ...blueprints].find((p) => p.id === id).title;
const useLabel = (id) => `${designed(id) ? 'See it in a design' : 'Where I used it'}: ${caseName(id)}`;
// "in my toolkit" is never typed by hand: it is true only if the tool is named in Expertise or in a project
const kit = JSON.stringify([c.expertise.map((e) => e.tech), c.projects.map((p) => p.tech)]).toLowerCase(), mine = (n) => kit.includes(n.toLowerCase());

const titles = {
  medlearn: 'MedLearn', transcriber: 'Live|transcriber', shopping: 'Shopping|agents',
  instruments: 'Instrument|detection', anomaly: 'Machine|anomalies',
};

// a slim bar keeps the close button off the text as the case study scrolls
const topbar = (t) => `<form method="dialog" class="topbar"><span aria-hidden="true">${t}</span><button class="close" aria-label="Close case study">${icon(X)}</button></form>`;
const order = [...c.projects, ...blueprints];
const onward = (id) => {
  const next = order[(order.findIndex((p) => p.id === id) + 1) % order.length];
  return `<nav class="onward" aria-label="Where to next"><a class="next" href="#case-${next.id}" data-next="${next.id}"><span>Next case study</span><b>${next.title}</b><i aria-hidden="true">${icon(ArrowRight)}</i></a><a class="btn" href="#contact" data-leave>Get in touch</a></nav>`;
};

// a hundred dots, the last ones hollow
const hundred = (full) => `<svg class="hundred" viewBox="0 0 400 100" role="img" aria-label="${full} of 100 dots are filled">${Array.from({ length: 100 }, (_, i) => `<circle cx="${10 + (i % 20) * 20}" cy="${10 + Math.floor(i / 20) * 20}" r="6.2"${i < full ? '' : ' class="off"'}/>`).join('')}</svg>`;

const parts = {
  proof: c.proof.map(([n, t]) => `<li><b>${n}</b> ${t}</li>`).join(''),
  focus: c.focus.map(([a, b], i) => `<li><span class="raw">${a}</span>${picture(i)}<span class="sr"> become </span><span class="use">${b}</span></li>`).join(''),
  expertise: c.expertise.map((e, i) => `<li data-group="${i}"><h3>${e.name}</h3>${skillGraphics[i]}${e.proof ? `<p class="proof">${e.proof}</p>` : ''}<p>${e.text}</p>${list(e.tech, 'tech')}</li>`).join(''),
  everyday: list(c.everyday, 'tech'),
  projects: c.projects.map((p) => `
    <article class="project" id="${p.id}" style="--night:${p.accent[0]};--day:${p.accent[1]}">
      <h3 class="huge" data-glass>${lines(titles[p.id])}</h3>
      <figure class="stagebox"><div class="stage" data-form="${p.form}" data-energy=".3" data-hue="${p.hue}"></div><figcaption>${p.caption}</figcaption></figure>
      <div class="brief">
        <p class="lead">${p.line}</p>
        ${p.fact ? `<p class="fact"><b>${p.fact[0]}</b> ${p.fact[1]}</p>` : `<p class="uses">${p.uses}</p>`}
        ${status(p.id)}
        <a class="btn" href="#case-${p.id}" data-case="${p.id}">Open case study</a>
      </div>
    </article>`).join(''),
  designs: blueprints.map((b) => `<li id="${b.id}"><a href="#case-${b.id}" data-case="${b.id}" data-form="${lensForm(b.graph)}" data-caption="${b.caption}"><b>${b.title}</b><span>${b.line}</span><em>${b.base}</em></a></li>`).join(''),
  firstDesign: lensForm(blueprints[0].graph),
  cases: c.projects.map((p) => `
    <dialog class="case" id="case-${p.id}" aria-labelledby="t-${p.id}">
      ${topbar(p.title)}
      <div class="case-in" tabindex="-1">
        <h2 class="huge" id="t-${p.id}">${p.title}</h2>
        <p class="lead">${p.overview}</p>
        ${status(p.id)}
        <div class="two three"><section><h3>The problem</h3><p>${p.problem}</p></section>
        <section><h3>The outcome</h3><p>${p.result}</p></section>
        <section><h3>My part</h3><p>${deep[p.id].part}</p></section></div>
        ${flow(p)}
        ${graph(deep[p.id])}
        ${choices(p.id)}
        ${scale(p.id)}
        <div class="two"><section><h3>The hard part</h3><p><strong>${deep[p.id].hard[0]}.</strong> ${deep[p.id].hard[1]}</p></section>
        <section><h3>Where it needs care</h3>${list(deep[p.id].care, 'plain')}</section></div>
        <div class="two"><section><h3>Key features</h3>${list(p.features, 'plain')}</section>
        <section><h3>Built with</h3>${list(p.tech, 'plain')}</section></div>
        ${onward(p.id)}
      </div>
    </dialog>`).join('') + blueprints.map((b) => `
    <dialog class="case" id="case-${b.id}" aria-labelledby="t-${b.id}">
      ${topbar(b.title)}
      <div class="case-in" tabindex="-1">
        <p class="tagline">Solution design</p>
        <h2 class="huge" id="t-${b.id}">${b.title}</h2>
        <p class="lead">${b.overview}</p>
        <div class="two"><section><h3>The problem</h3><p>${b.problem}</p></section>
        <section><h3>The goal</h3><p>${b.goal}</p></section></div>
        ${flow(b)}
        ${graph(b)}
        ${choices(b.id)}
        ${scale(b.id)}
        <div class="two"><section><h3>Safeguards</h3>${list(b.safe, 'plain')}</section>
        <section><h3>Tools</h3>${list(b.tech, 'plain')}</section></div>
        <div class="two"><section><h3>What to measure</h3>${list(b.measure, 'plain')}</section>
        <section><h3>Seen in practice</h3><p><strong>${b.ref.who}</strong> ${b.ref.text}</p><p><a class="link" href="${b.ref.url}" target="_blank" rel="noopener">${b.ref.label} ${icon(ArrowUpRight)}</a></p></section></div>
        ${onward(b.id)}
      </div>
    </dialog>`).join(''),
  more: c.more.map(([n, t]) => `<li><h4>${n}</h4><p>${t}</p></li>`).join(''),
  timeline: `<div class="years" aria-hidden="true">${[2021, 2022, 2023, 2024, 2025, 2026].map((y) => `<i style="--s:${y}">${y}</i>`).join('')}</div>` +
    c.timeline.map((t) => `<div class="row${t.s > 2024 ? ' left' : ''}${t.main ? ' main' : ''}" style="--s:${t.s};--e:${t.e ?? 'var(--now)'}"><i class="${t.dot ? 'dot' : 'span'}"></i><span>${t.label}</span></div>`).join(''),
  jobs: c.jobs.map((j) => `<article class="job"><header><h3>${j.role}</h3>${j.org ? `<p>${j.org}</p>` : ''}<p>${j.when}</p>${j.art ? workflowGraphic : ''}</header><dl>${j.points.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></article>`).join(''),
  impact: c.impact.map((m) => {
    const p = c.projects.find((x) => x.id === m.id);
    return `<li style="--night:${p.accent[0]};--day:${p.accent[1]}">
      <div class="gain"><a class="link" href="#case-${p.id}" data-case="${p.id}">${p.title} ${icon(ArrowRight)}</a><b class="num">${m.n}</b><p>${m.t}</p></div>
      <figure>${m.full ? hundred(m.full) : picture(m.art)}<figcaption>${m.dots}</figcaption></figure></li>`;
  }).join(''),
  also: c.alsoMeasured.map(([n, t, by]) => `<li><b class="num">${n}</b><p>${t}</p><small>${by}</small></li>`).join(''),
  certs: c.certs.map(([n, o, d]) => `<li><h4>${n}</h4><p>${o}</p><p>${d}</p></li>`).join(''),
  courses: c.courses.join(', '),
  // the Lab page
  passages: JSON.stringify(passages).replaceAll('<', '\\u003c'), iMic: icon(Mic), iCam: icon(Camera),
  // the Learn page
  history: history.map(([y, shape, h, text, idea, today]) => step(shape, `<p class="yr">${y}</p><h3>${h}</h3><p class="story">${text}</p>${idea1('How it worked', idea)}<p class="still"><b>${y === 'Now' ? 'My part' : shape === 'protein' ? 'Since then' : 'Today'}</b> ${today}</p>`, `y${y.toLowerCase()}`)).join(''),
  years: history.map(([y]) => `<a href="#y${y.toLowerCase()}">${y}</a>`).join(''),
  how: how.map(([n, shape, h, text, label, ex, why]) => step(shape, `<p class="yr word">${n}</p><h3>${h}</h3><p class="story">${text}</p><div class="eg"><p>${label}</p><ul class="facts">${ex.map((x) => (x[0] === '*' ? `<li class="hit">${x.slice(1)}</li>` : `<li>${x}</li>`)).join('')}</ul></div><p class="still"><b>Why it matters</b> ${why}</p>`, `how-${n.toLowerCase()}`)).join(''),
  stages: how.map(([n]) => `<a href="#how-${n.toLowerCase()}">${n}</a>`).join(''),
  topics: technology.map(([t], i) => `<button type="button" aria-pressed="${!i}">${t}</button>`).join(''),
  tags: technology.map(([, items], t) => items.map(([n, text, good, care, use], i) => `<button type="button" data-topic="${t}" data-at="${place(t, technology.length, i, items.length).map((v) => v.toFixed(3))}" data-text="${text}" data-good="${good}" data-care="${care}"${mine(n) ? ' data-mine' : ''}${use ? ` data-use="${use}" data-label="${useLabel(use)}"` : ''}>${n}</button>`).join('')).join(''),
  guide: guide.map(([n, when, care, use]) => `<tr><th scope="row">${n}</th><td data-h="Use it when">${when}</td><td data-h="Watch out for">${care}</td><td data-h="See it in"><a class="link" href="./#case-${use}">${caseName(use)}</a>${designed(use) ? ' <span>design</span>' : ''}</td></tr>`).join(''),
  papers: papers.map(([y, t, who, why, url]) => `<li><span class="when">${y}</span><div><h3><a href="${url}" target="_blank" rel="noopener">${t}${icon(ArrowUpRight)}</a></h3><p>${who}. ${why}</p></div></li>`).join(''),
  terms: terms.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join(''),
  learning: learning.map(([y, shape, h, text, facts, uses = []]) => step(shape, `<p class="yr">${y}</p><h3>${h}</h3><p class="story">${text}</p>${facts.length ? list(facts, 'facts') : ''}${uses.length ? `<p class="cases">${uses.map((u) => `<a class="link" href="./#case-${u}">${caseName(u)}</a>`).join('')}</p>` : ''}`)).join(''),
  ...c.person,
  mailShow: c.person.email.replace('@', '<wbr>@'),
  iUp: icon(ArrowUpRight), iDl: icon(Download), iCopy: icon(Copy), iDown: icon(ArrowDown), iMail: icon(Mail), iSun: icon(Sun, 'sun'), iMoon: icon(Moon, 'moon'),
};

export const render = (html) => html.replace(/\{\{(\w+)\}\}/g, (m, k) => {
  if (k === 'year') return String(new Date().getFullYear()); // the year of the latest build
  if (!(k in parts)) throw new Error(`index.html uses {{${k}}}, which render.js does not define`);
  return parts[k];
});
