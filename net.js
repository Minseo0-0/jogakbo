/* 1:1 대결 연결. 계정이나 개인정보 없이, 초대 링크 속 비밀번호로 암호화한 점수와 판만 주고받는다.
   공개 중계 서버 두 곳을 함께 써서 한쪽이 멈춰도 이어진다. 상대에게 내 IP 주소가 보이지 않는다. */
(() => {
  const HOSTS = window.JB_HOSTS || ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
  const te = new TextEncoder(), td = new TextDecoder();
  const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  const sha = s => crypto.subtle.digest('SHA-256', te.encode(s));
  const join = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length } return o };
  const str = s => { const b = te.encode(s); return join([b.length >> 8, b.length & 255], b) };
  const pkt = (h, body) => { const l = []; let n = body.length; do { let d = n % 128; n = n >> 7; if (n) d |= 128; l.push(d) } while (n); return join([h], l, body) };

  /* MQTT 3.1.1 중 필요한 것만: 연결, 구독, 보내기, 살아 있음 확인 */
  function link(url, topic, onMsg, onUp) {
    let ws, up = false, dead = false, timer, ping, wait = 800, buf = new Uint8Array(0);
    const open = () => {
      if (dead) return; clearTimeout(timer); buf = new Uint8Array(0);
      let w; try { w = ws = new WebSocket(url, 'mqtt') } catch (e) { return again() }
      w.binaryType = 'arraybuffer';
      const slow = setTimeout(() => { if (!up && w === ws) w.close() }, 9000);
      w.onopen = () => w.send(pkt(0x10, join(str('MQTT'), [4, 2, 0, 30], str('jb' + hex(crypto.getRandomValues(new Uint8Array(9)))))));
      w.onmessage = e => { if (w !== ws) return; buf = join(buf, new Uint8Array(e.data)); if (buf.length > 65536) return w.close(); read() };
      w.onclose = () => { clearTimeout(slow); if (w === ws) { set(false); again() } };
      w.onerror = () => {};
    };
    const set = v => { if (up !== v) { up = v; clearInterval(ping); if (v) { wait = 800; ping = setInterval(() => raw(new Uint8Array([0xC0, 0])), 20000) } onUp() } };
    const again = () => { if (dead) return; clearTimeout(timer); timer = setTimeout(open, wait); wait = Math.min(wait * 1.7, 8000) };
    const raw = b => { if (ws && ws.readyState === 1) ws.send(b) };
    const read = () => {
      for (;;) {
        if (buf.length < 2) return; let n = 0, m = 1, i = 1, d;
        do { if (i >= buf.length) return; d = buf[i++]; n += (d & 127) * m; m *= 128 } while (d & 128 && i < 5);
        if (buf.length < i + n) return; const t = buf[0] >> 4, b = buf.slice(i, i + n); buf = buf.slice(i + n);
        if (t === 2) { if (b[1]) return ws.close(); raw(pkt(0x82, join([0, 1], str(topic), [0]))) }
        else if (t === 9) set(true);
        else if (t === 3) { const l = b[0] << 8 | b[1]; if (td.decode(b.slice(2, 2 + l)) === topic) onMsg(b.slice(2 + l)) }
      }
    };
    open();
    return { up: () => up, send: (d, keep) => up && raw(pkt(keep ? 0x31 : 0x30, join(str(topic), d))), redo() { wait = 800; const o = ws; ws = null; set(false); try { o && o.close() } catch (e) {} open() },
      end() { dead = true; clearTimeout(timer); clearInterval(ping); try { ws && ws.close() } catch (e) {} } };
  }

  /* 게임이 쓰는 방: 내 상태를 알리고(presence) 상대 상태를 듣는다(onPeers) */
  async function room(secret, max = 8) {
    const topic = 'jogakbo/v1/' + hex(await sha('topic:' + secret)).slice(0, 40);
    const key = await crypto.subtle.importKey('raw', await sha('key:' + secret), 'AES-GCM', false, ['encrypt', 'decrypt']);
    const id = hex(crypto.getRandomValues(new Uint8Array(8))), P = new Map(), subs = [];
    let mine = {}, n = Date.now(), beat, hidden = 0, dead = false;
    const fire = () => { if (!dead) subs.forEach(f => f()) };
    const tell = async bye => { const iv = crypto.getRandomValues(new Uint8Array(12)), k = ++n;
      const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, te.encode(JSON.stringify({ id, k, p: mine, bye: !!bye })))); links.forEach(l => l.send(join(iv, ct))) };
    const hear = async d => { if (d.length < 29 || d.length > 5000) return; let m;
      try { m = JSON.parse(td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: d.slice(0, 12) }, key, d.slice(12)))) } catch (e) { return }
      if (!m || m.id === id || typeof m.id !== 'string' || !Number.isFinite(m.k) || !m.p || typeof m.p !== 'object' || dead) return;
      const old = P.get(m.id); if (old && old.k >= m.k) return; if (!old && P.size > max) return;
      if (m.bye) { if (old) { P.delete(m.id); fire() } return }
      P.set(m.id, { k: m.k, at: Date.now(), peer: m.id, sameTab: false, kind: 'viewer', presence: m.p }); if (!old) tell(); fire() };
    const links = HOSTS.map(u => link(u, topic, hear, () => { if (links && api.connected()) tell(); subsUp.forEach(f => f(api.connected())) })), subsUp = [];
    beat = setInterval(() => { tell(); let c = false; const t = Date.now(); for (const [k, v] of P) if (t - v.at > 11000) { P.delete(k); c = true } if (c) fire() }, 3000);
    const vis = () => { if (document.hidden) hidden = Date.now(); else { const t = Date.now(); for (const v of P.values()) v.at = t; if (t - hidden > 3000) links.forEach(l => l.redo()); else tell() } };
    document.addEventListener('visibilitychange', vis);
    const api = {
      connected: () => links.some(l => l.up()), onUp: f => subsUp.push(f),
      peers: () => [{ peer: id, sameTab: true, kind: 'viewer', presence: mine }, ...P.values()],
      onPeers: f => subs.push(f),
      presence: async x => { mine = { ...mine, ...x }; for (const k in mine) if (mine[k] === null) delete mine[k]; await tell() },
      close: async () => { if (dead) return; await tell(true).catch(() => {}); dead = true; clearInterval(beat); document.removeEventListener('visibilitychange', vis); links.forEach(l => l.end()) }
    };
    return api;
  }
  /* 전체 순위: 중계 서버에 마지막 순위표 한 장을 남겨 두고, 다음 사람이 받아서 합친 뒤 다시 남긴다 */
  function board(mine, merge, ready, fail) {
    const topic = 'jogakbo/v1/rank-r6-7c1e9ab2', left = new Map(); let ok = false, dead = false; const T = [];
    const push = i => { if (dead || (left.get(i) ?? 4) < 1) return; const l = mine(); if (!l.length) return; left.set(i, (left.get(i) ?? 4) - 1); had[i] = JSON.stringify(l); links[i].send(te.encode(had[i]), true) };
    const had = [], links = [];
    HOSTS.forEach((u, i) => { had[i] = ''; links[i] = link(u, topic, d => {
      if (dead || d.length > 16000) return; let l; try { l = JSON.parse(td.decode(d)) } catch (e) { l = [] } if (!Array.isArray(l)) l = [];
      had[i] = td.decode(d); ok = true; const now = JSON.stringify(merge(l.slice(0, 8)));
      links.forEach((x, k) => { if (x && x.up() && had[k] !== now) T.push(setTimeout(() => had[k] !== JSON.stringify(mine()) && push(k), 300 + Math.random() * 900)) });
    }, () => { if (!links[i] || !links[i].up()) return; T.push(setTimeout(() => { if (dead) return; if (!ok) { ok = true; ready() } if (had[i] !== JSON.stringify(mine())) push(i) }, 1800)) }) });
    T.push(setTimeout(() => { if (!ok) fail() }, 9000));
    /* 닫아도 방금 올린 점수가 전달될 시간을 준다 */
    return () => { setTimeout(() => { dead = true; T.forEach(clearTimeout); links.forEach(l => l.end()) }, 4000) };
  }
  const secret = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(15)))).replace(/\+/g, '-').replace(/\//g, '_');
  window.JBNet = { room, secret, board };
})();
