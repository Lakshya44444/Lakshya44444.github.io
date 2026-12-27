// Chat widget for the portfolio. It talks to the Python server, never to Groq directly.
(() => {
  // After deploying on Render, put your server URL between the quotes.
  // While it is empty, the live site hides the chatbot, so visitors never see a broken chat.
  const LIVE_API = 'https://lakshya-portfolio-chatbot.onrender.com';
  const isLocal = ['', 'localhost', '127.0.0.1'].includes(location.hostname);
  if (!isLocal && !LIVE_API) return;
  const API = isLocal ? 'http://127.0.0.1:8000' : LIVE_API;
  const EMAIL = 'lakshya_g@es.iitr.ac.in';
  const STARTERS = ['What has he built with LLMs?', 'Which projects use PyTorch?', 'How do I contact him?'];

  // Pebble, the mascot: a small rock with a geologist's helmet.
  const PEBBLE = `<svg viewBox="0 0 96 96" aria-hidden="true">
<ellipse cx="48" cy="89" rx="25" ry="4" fill="#13242e" opacity=".18"/>
<g class="pb-body">
<g class="pb-hand"><path d="M80 60q9-3 8-13" fill="none" stroke="#13242e" stroke-width="7.5" stroke-linecap="round"/><path d="M80 60q9-3 8-13" fill="none" stroke="#e3c9a2" stroke-width="3.5" stroke-linecap="round"/></g>
<path d="M15 60C13 40 28 28 48 28s36 12 34 33c-1 17-14 26-34 26S16 77 15 60z" fill="#e3c9a2" stroke="#13242e" stroke-width="3"/>
<path d="M20 74c10 5 17 1 27 4s20 1 28-4" fill="none" stroke="#a8551b" stroke-width="2.5" stroke-linecap="round" opacity=".55"/>
<path d="M15 41C16 21 30 11 48 11s32 10 33 30z" fill="#ffc53d" stroke="#13242e" stroke-width="3" stroke-linejoin="round"/>
<path d="M10 41h76" stroke="#13242e" stroke-width="7" stroke-linecap="round"/><path d="M11 41h74" stroke="#ffc53d" stroke-width="2.5" stroke-linecap="round"/>
<circle cx="48" cy="25" r="7" fill="#fffff8" stroke="#13242e" stroke-width="3"/><circle class="pb-lamp" cx="48" cy="25" r="3" fill="#d6127e"/>
<g class="pb-eyes" fill="#13242e"><ellipse cx="36" cy="58" rx="4.6" ry="6"/><ellipse cx="60" cy="58" rx="4.6" ry="6"/><circle cx="37.8" cy="55.6" r="1.8" fill="#fff"/><circle cx="61.8" cy="55.6" r="1.8" fill="#fff"/></g>
<ellipse cx="27" cy="67" rx="4.5" ry="3" fill="#d6127e" opacity=".4"/><ellipse cx="69" cy="67" rx="4.5" ry="3" fill="#d6127e" opacity=".4"/>
<path d="M42 66q6 7 12 0" fill="none" stroke="#13242e" stroke-width="3" stroke-linecap="round"/>
</g></svg>`;

  const style = document.createElement('style');
  style.textContent = `
.cb-open{position:fixed;right:16px;bottom:12px;z-index:20;display:flex;align-items:center;gap:10px;padding:0;border:0;background:none;color:var(--ink);font:600 15px Overpass,sans-serif;cursor:pointer}
.cb-open span{padding:8px 12px;background:var(--panel);border:1.5px solid var(--ink)}
.cb-open svg{width:88px;height:88px;transition:transform .25s}
.cb-open:hover svg{transform:translateY(-5px) rotate(-4deg)}
.cb-open:hover span{border-color:var(--mag)}
.cb-open.slim span{opacity:0;transition:opacity .2s}
.cb-open.slim:hover span,.cb-open.slim:focus-visible span{opacity:1}
.cb header svg{width:42px;height:42px;flex:none}
.pb-eyes{transform-box:fill-box;transform-origin:center;animation:pb-blink 4.5s infinite}
.pb-hand{transform-origin:80px 60px}
.cb-open .pb-hand{animation:pb-wave 6s ease-in-out infinite}
@keyframes pb-blink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.1)}}
@keyframes pb-wave{0%,76%,100%{transform:rotate(0)}81%,91%{transform:rotate(16deg)}86%,96%{transform:rotate(-12deg)}}
@media(max-width:600px){.cb-open span{display:none}.cb-open svg{width:72px;height:72px}}
.cb{position:fixed;right:20px;bottom:20px;z-index:21;width:min(390px,calc(100vw - 24px));height:min(580px,calc(100dvh - 40px));display:flex;flex-direction:column;background:var(--panel);color:var(--ink);border:1.5px solid var(--ink);box-shadow:6px 6px 0 color-mix(in srgb,var(--ink) 18%,transparent)}
.cb[hidden],.cb-open[hidden]{display:none}
.cb header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:6px 8px 6px 12px;border-bottom:1.5px solid var(--ink)}
.cb header b{font-weight:800;font-size:15px;line-height:1.2}
.cb header button{width:44px;height:44px;border:0;background:none;color:inherit;font:400 26px/1 Overpass,sans-serif;cursor:pointer}
.cb header .cb-new{width:auto;white-space:nowrap;margin-left:auto;padding:0 8px;font:600 14px Overpass,sans-serif;color:var(--soft)}
.cb-log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:12px;overscroll-behavior:contain}
.cb-msg{max-width:88%;padding:10px 14px;font-size:15px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere;background:color-mix(in srgb,var(--sea) 45%,var(--bg))}
.cb-msg.me{align-self:flex-end;background:var(--ink);color:var(--bg)}
.cb-msg a{color:inherit;font-weight:600}
.cb-note{font-size:13px;color:var(--soft)}
.cb-start{display:flex;flex-direction:column;align-items:flex-start;gap:8px}
.cb-start button{min-height:44px;padding:6px 14px;border:1.5px solid var(--line);background:none;color:var(--ink);font:600 14px Overpass,sans-serif;text-align:left;cursor:pointer}
.cb-start button:hover{border-color:var(--mag)}
.cb form{display:flex;border-top:1.5px solid var(--ink)}
.cb input{flex:1;min-width:0;min-height:50px;padding:0 14px;border:0;background:none;color:var(--ink);font:16px Overpass,sans-serif}
.cb form button{padding:0 18px;border:0;background:var(--ink);color:var(--bg);font:600 15px Overpass,sans-serif;cursor:pointer}
.cb form button:disabled{opacity:.5;cursor:default}
.cb :focus-visible,.cb-open:focus-visible{outline:3px solid var(--mag);outline-offset:-3px}`;
  document.head.append(style);

  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  };

  const openBtn = el('button', 'cb-open');
  openBtn.setAttribute('aria-label', 'Open chat: ask me about Lakshya');
  openBtn.innerHTML = '<span>Ask me about Lakshya</span>' + PEBBLE;
  const box = el('section', 'cb');
  box.hidden = true;
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', "Chat with Lakshya's AI assistant");
  const head = el('header');
  const closeBtn = el('button', '', '×');
  closeBtn.setAttribute('aria-label', 'Close chat');
  const newBtn = el('button', 'cb-new', 'New chat');
  head.innerHTML = PEBBLE;
  head.append(el('b', '', 'Pebble, AI assistant'), newBtn, closeBtn);
  const log = el('div', 'cb-log');
  log.setAttribute('aria-live', 'polite');
  const form = el('form');
  const input = el('input');
  input.placeholder = 'Ask a question';
  input.maxLength = 500;
  input.setAttribute('aria-label', 'Your question');
  const sendBtn = el('button', '', 'Send');
  form.append(input, sendBtn);
  box.append(head, log, form);
  document.body.append(openBtn, box);

  // Memory: kept in this browser tab, so a page reload does not lose the chat.
  const KEY = 'lakshya-chat';
  let history = [], memory = '';
  try {
    const old = JSON.parse(sessionStorage.getItem(KEY));
    if (old && Array.isArray(old.history)) { history = old.history; memory = String(old.memory || ''); }
  } catch (e) { /* storage is blocked: the chat still works */ }
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify({history: history.slice(-40), memory})); } catch (e) {} };
  const toEnd = () => { log.scrollTop = log.scrollHeight; };
  const add = (text, cls) => { const m = el('div', cls, text); log.append(m); toEnd(); return m; };

  // Links are built as DOM nodes, not HTML, so model text can never run as code.
  const showText = (node, text) => {
    node.textContent = '';
    for (const part of text.split(/(https?:\/\/[^\s<>()"']+)/)) {
      if (!/^https?:\/\//.test(part)) { node.append(part); continue; }
      const url = part.replace(/[.,;:!?]+$/, '');
      const a = el('a', '', url);
      a.href = url; a.target = '_blank'; a.rel = 'noopener';
      node.append(a, part.slice(url.length));
    }
  };

  add("Hi! I'm Pebble, an AI assistant. Ask me about Lakshya's projects, skills or studies.", 'cb-msg');
  const starters = el('div', 'cb-start');
  for (const q of STARTERS) {
    const b = el('button', '', q);
    b.type = 'button';
    b.onclick = () => send(q);
    starters.append(b);
  }
  if (history.length) for (const m of history) showText(add('', m.role === 'user' ? 'cb-msg me' : 'cb-msg'), m.content);
  else log.append(starters);

  let busy = false;
  async function send(question) {
    if (busy || !question) return;
    busy = sendBtn.disabled = true;
    starters.remove();
    add(question, 'cb-msg me');
    history.push({role: 'user', content: question});
    const note = add('Thinking...', 'cb-note');
    const slow = setTimeout(() => { note.textContent = 'Waking up the server. This can take about a minute.'; toEnd(); }, 6000);
    let answer = '', newMemory = memory, bubble = null, finished = false;
    try {
      const res = await fetch(API + '/chat', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({messages: history.slice(-9), memory})
      });
      if (res.status === 429) throw new Error('limit');
      if (!res.ok) throw new Error('server');
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      while (true) {
        const {done, value} = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, {stream: true});
        const parts = buffer.split('\n\n');
        buffer = parts.pop();
        for (const part of parts) {
          if (!part.startsWith('data: ')) continue;
          const event = JSON.parse(part.slice(6));
          if (event.type === 'plan') {
            clearTimeout(slow);
            newMemory = event.memory || '';
            note.textContent = event.tools.length ? 'Looked up: ' + [...new Set(event.tools)].join(', ') : 'Writing...';
            note.dataset.keep = event.tools.length ? '1' : '';
          } else if (event.type === 'text') {
            bubble = bubble || add('', 'cb-msg');
            answer += event.text;
            showText(bubble, answer);
            toEnd();
          } else if (event.type === 'done') finished = true;
        }
      }
      if (!finished) throw new Error('cut');
      history.push({role: 'assistant', content: answer.slice(0, 2000)});
      memory = newMemory;
      save();
    } catch (err) {
      history.pop();
      add(err.message === 'limit'
        ? 'You have reached the question limit. Please try again later, or email ' + EMAIL + '.'
        : 'I could not get a full answer. Please try again, or email ' + EMAIL + '.', 'cb-msg');
    }
    clearTimeout(slow);
    if (!note.dataset.keep) note.remove();
    busy = sendBtn.disabled = false;
  }

  form.onsubmit = e => { e.preventDefault(); const q = input.value.trim(); if (!busy && q) { input.value = ''; send(q); } };
  openBtn.onclick = () => {
    box.hidden = false; openBtn.hidden = true; input.focus();
    fetch(API + '/health').catch(() => {});  // wakes the free server early
  };
  // After the top of the page only Pebble stays; the label comes back on hover.
  addEventListener('scroll', () => openBtn.classList.toggle('slim', scrollY > 300), {passive: true});
  const close = () => { box.hidden = true; openBtn.hidden = false; openBtn.focus(); };
  closeBtn.onclick = close;
  newBtn.onclick = () => {
    if (busy) return;
    history = []; memory = ''; save();
    while (log.children.length > 1) log.lastChild.remove();
    log.append(starters); input.focus();
  };
  box.onkeydown = e => { if (e.key === 'Escape') close(); };
})();
