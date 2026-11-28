/* Garmin Xero C1 over Web Bluetooth — read-only client.
   Protocol: Garmin multi-link + GFDI (protocol 150, transaction ids), "Sync 2" file access (protobuf, Smart field 43),
   item data streamed over a multi-link transport pipe (service 0x2018). Nothing is deleted or flagged on the device. */
(function () {
  'use strict';
  const UUID = n => '6a4e' + n.toString(16).padStart(4, '0') + '-667b-11e3-949a-0800200c9a66';
  const SVC = UUID(0x2800), CID = 2n, GEPOCH = 631065600, PIPE = 0x2018;
  const CT = [0x0000, 0xCC01, 0xD801, 0x1400, 0xF001, 0x3C00, 0x2800, 0xE401, 0xA001, 0x6C00, 0x7800, 0xB401, 0x5000, 0x9C01, 0x8801, 0x4400];
  const crc16 = (d, c = 0) => { for (const b of d) { c = (((c >> 4) & 4095) ^ CT[c & 15]) ^ CT[b & 15]; c = (((c >> 4) & 4095) ^ CT[c & 15]) ^ CT[(b >> 4) & 15]; } return c; };
  function cobsEnc(d) { const o = [0]; let i = 0; for (;;) { const s = i; while (i < d.length && d[i] !== 0 && i - s < 254) i++; const n = i - s; o.push(n + 1); for (let k = s; k < i; k++) o.push(d[k]); if (i >= d.length) break; if (n === 254) continue; i++; if (i === d.length) { o.push(1); break; } } o.push(0); return o; }
  function cobsDec(f) { const o = []; let i = 0; while (i < f.length) { const c = f[i++]; for (let k = 1; k < c && i < f.length; k++) o.push(f[i++]); if (c !== 0xFF && i < f.length) o.push(0); } return new Uint8Array(o); }
  class W { constructor() { this.a = []; } u8(v) { this.a.push(v & 255); return this; } u16(v) { return this.u8(v).u8(v >> 8); } u32(v) { return this.u16(v & 0xFFFF).u16(v >>> 16); } u64(v) { for (let k = 0n; k < 8n; k++) this.u8(Number((v >> (8n * k)) & 255n)); return this; } str(s) { const b = new TextEncoder().encode(s); this.u8(b.length); b.forEach(x => this.u8(x)); return this; } bytes(b) { for (const x of b) this.u8(x); return this; } get() { return new Uint8Array(this.a); } }
  class R { constructor(u) { this.u = u; this.d = new DataView(u.buffer, u.byteOffset, u.byteLength); this.p = 0; } get left() { return this.u.length - this.p; } u8() { return this.u[this.p++]; } u16() { const v = this.d.getUint16(this.p, true); this.p += 2; return v; } u32() { const v = this.d.getUint32(this.p, true); this.p += 4; return v; } u64() { const v = this.d.getBigUint64(this.p, true); this.p += 8; return v; } str() { const n = this.u8(), s = new TextDecoder().decode(this.u.slice(this.p, this.p + n)); this.p += n; return s; } }
  const varint = v => { const o = []; v = BigInt(v); do { let b = Number(v & 0x7Fn); v >>= 7n; if (v) b |= 0x80; o.push(b); } while (v); return o; };
  const pbF = (n, b) => [...varint(n * 8 + 2), ...varint(b.length), ...b], pbV = (n, v) => [...varint(n * 8), ...varint(v)];
  function pbDec(u) {
    const out = []; let p = 0; const rv = () => { let r = 0n, s = 0n, b; do { b = u[p++]; r |= BigInt(b & 0x7F) << s; s += 7n; } while (b & 0x80); return r; };
    while (p < u.length) { const k = Number(rv()), f = k >> 3, wt = k & 7;
      if (wt === 0) out.push({ f, v: rv() });
      else if (wt === 1) { out.push({ f, v: new DataView(u.buffer, u.byteOffset + p, 8).getBigUint64(0, true) }); p += 8; }
      else if (wt === 5) { out.push({ f, v: BigInt(new DataView(u.buffer, u.byteOffset + p, 4).getUint32(0, true)) }); p += 4; }
      else if (wt === 2) { const n = Number(rv()); out.push({ f, b: u.slice(p, p + n) }); p += n; }
      else throw new Error('protobuf'); }
    return out;
  }
  const sub = (t, f) => { const e = t.find(x => x.f === f && x.b); return e ? pbDec(e.b) : null; };
  const val = (t, f) => { const e = t.find(x => x.f === f && x.v != null); return e ? e.v : null; };

  function Client(log) {
    log = log || (() => {});
    let dev, tx, gfdi = 0, buf = [], q = Promise.resolve(), txn = 0, inTxn = null, pbReq = 0, pbIn = {};
    const waits = [];
    const wait = (test, ms, what) => new Promise((res, rej) => { const w = { test, res }; waits.push(w); setTimeout(() => { const i = waits.indexOf(w); if (i >= 0) { waits.splice(i, 1); rej(new Error('Le Xero ne répond pas (' + what + ')')); } }, ms); });
    const emit = ev => { for (const w of [...waits]) { const r = w.test(ev); if (r !== undefined) { waits.splice(waits.indexOf(w), 1); w.res(r); } } };
    const write = b => (q = q.then(() => tx.writeValueWithoutResponse ? tx.writeValueWithoutResponse(b) : tx.writeValue(b)).catch(e => log('écriture : ' + e.message)));
    function send(type, payload) {
      const t = type === 5000 ? inTxn : (txn = (txn + 1) % 32);
      const w = new W().u16(4 + payload.length + 2); if (t != null) w.u8(type - 5000).u8(0x80 | t); else w.u16(type);
      const m = w.bytes(payload).get(), e = cobsEnc([...m, ...new W().u16(crc16(m)).get()]);
      for (let i = 0; i < e.length; i += 19) write(new Uint8Array([gfdi, ...e.slice(i, i + 19)]));
    }
    const mgmt = (type, code, extra) => write(new W().u8(0).u8(type).u64(CID).u16(code).bytes(extra || []).get());
    function sendProto(smart) { const id = (pbReq = (pbReq + 1) & 0xFFFF); send(5043, new W().u16(id).u32(0).u32(smart.length).u32(smart.length).bytes(smart).get()); return id; }
    let pipe = null;
    function onData(u) {
      const h = u[0];
      if (h === 0) { const r = new R(u.slice(1)), type = r.u8(); if (r.left < 8 || r.u64() !== CID) return; const ev = { mgmt: type }; if (type === 1) { ev.svc = r.u16(); ev.st = r.u8(); ev.h = r.left ? r.u8() : 0; } emit(ev); return; }
      if (pipe && h === pipe.h) { if (!pipe.cfg) { emit({ cfg: [...u.slice(1)] }); return; } pipe.parts.push(u.slice(1)); pipe.n += u.length - 1; if (pipe.n >= pipe.size) emit({ pipeDone: true }); return; }
      if (h !== gfdi) return;
      buf.push(...u.slice(1));
      for (;;) { const s = buf.indexOf(0); if (s < 0) { buf = []; return; } if (s > 0) buf = buf.slice(s); const e = buf.indexOf(0, 1); if (e < 0) return; const fr = buf.slice(1, e); buf = buf.slice(e + 1); if (fr.length) onMsg(cobsDec(fr)); }
    }
    function onMsg(m) {
      if (m.length < 6) return; const r = new R(m), len = r.u16(); if (len !== m.length || crc16(m.slice(0, len - 2)) !== r.d.getUint16(len - 2, true)) return;
      let type = r.u16(); inTxn = null; if (type & 0x8000) { inTxn = (type >> 8) & 0x7F; type = (type & 0xFF) + 5000; }
      const p = new R(m.slice(4, len - 2));
      if (type === 5024) { const proto = p.u16(); send(5000, new W().u16(5024).u8(0).u16(150).u16(0xFFFF).u32(0xFFFFFFFF).u16(7791).u16(0xFFFF).str('Journal de tir').str('Android').str('phone').u8(Math.floor(proto / 100) === 1 ? 1 : 0).get()); return; }
      if (type === 5050) { const n = p.u8(), caps = p.u.slice(p.p, p.p + n); send(5000, new W().u16(5050).u8(0).get()); send(5050, new W().u8(caps.length).bytes(caps).get()); send(5030, new W().u8(8).u8(0).get()); emit({ ready: true }); return; }
      if (type === 5052) { const ref = p.u32(), now = Math.floor(Date.now() / 1000); send(5000, new W().u16(5052).u8(0).u32(ref).u32(now - GEPOCH).u32(-new Date().getTimezoneOffset() * 60).u32(0).u32(0).get()); return; }
      if (type === 5043 || type === 5044) {
        const rid = p.u16(), off = p.u32(), total = p.u32(), n = p.u32(), data = p.u.slice(p.p, p.p + n);
        send(5000, new W().u16(type).u8(0).u16(rid).u32(off).u8(0).u8(0).get());
        const k = type + ':' + rid, all = [...(pbIn[k] || []), ...data]; if (all.length < total) { pbIn[k] = all; return; } delete pbIn[k];
        let t; try { t = pbDec(new Uint8Array(all)); } catch (e) { return; }
        const fa = sub(t, 43); if (!fa) return;
        if (type === 5043 && sub(fa, 5)) { const rsp = pbF(43, pbF(21, [])); send(5044, new W().u16(rid).u32(0).u32(rsp.length).u32(rsp.length).bytes(rsp).get()); emit({ xferStatus: true }); return; }
        emit({ fa, rid }); return;
      }
    }
    async function open() {
      if (!navigator.bluetooth) throw new Error('Bluetooth indisponible : ouvre l’appli dans Chrome');
      dev = await navigator.bluetooth.requestDevice({ filters: [{ namePrefix: 'Xero' }, { services: [SVC] }], optionalServices: [SVC] });
      log('Connexion à ' + dev.name + '…');
      const g = await dev.gatt.connect(), s = await g.getPrimaryService(SVC), cs = await s.getCharacteristics();
      let rx; for (let i = 0x2810; i <= 0x2814 && !tx; i++) { const a = cs.find(c => c.uuid === UUID(i)), b = cs.find(c => c.uuid === UUID(i + 0x10)); if (a && b) { rx = a; tx = b; } }
      if (!tx) throw new Error('Canal Garmin introuvable');
      rx.addEventListener('characteristicvaluechanged', e => { const v = e.target.value; onData(new Uint8Array(v.buffer.slice(v.byteOffset, v.byteOffset + v.byteLength))); });
      await rx.startNotifications();
      const closed = wait(e => e.mgmt === 6 ? true : undefined, 3000, 'fermeture').catch(() => true);
      mgmt(5, 0); await closed;
      const reg = wait(e => e.mgmt === 1 && e.svc === 1 ? e : undefined, 5000, 'ouverture');
      mgmt(0, 1, [0]); const r = await reg; if (r.st !== 0) throw new Error('Le Xero refuse la connexion (déjà relié à ShotView ?)');
      gfdi = r.h; log('Échange avec le Xero…');
      await wait(e => e.ready ? true : undefined, 8000, 'poignée de main');
      await new Promise(r => setTimeout(r, 300));
    }
    async function list(max = 50) {
      const items = []; let sess = 0, next = 0;
      for (let page = 0; page < 20; page++) {
        const req = sess ? [...pbV(1, sess), ...pbV(2, next), ...pbV(3, max)] : [...pbV(3, max)];
        const pr = wait(e => e.fa && sub(e.fa, 10) ? sub(e.fa, 10) : undefined, 15000, 'liste');
        sendProto(pbF(43, pbF(9, req))); const il = await pr;
        const st = Number(val(il, 1) || 0n); if (st !== 0) throw new Error('Liste refusée (' + st + ')');
        const got = il.filter(e => e.f === 4 && e.b).map(e => { const t = pbDec(e.b), uid = sub(t, 1), dt = sub(t, 2); const msb = uid ? val(uid, 1) : 0n, lsb = uid ? val(uid, 2) : 0n, ts = Number((msb || 0n) >> 32n);
          return { raw: e.b, id: (msb || 0n).toString(16) + '-' + (lsb || 0n).toString(16), size: Number(val(t, 3) || 0n), fmt: dt ? Number(val(dt, 1) || 0n) : -1, special: !!(dt && dt.some(x => x.f === 2)), date: ts > 600000000 ? new Date((ts + GEPOCH) * 1000) : null }; });
        items.push(...got);
        const s2 = val(il, 2), n2 = val(il, 3); if (!got.length || s2 == null || n2 == null) break; sess = Number(s2); next = Number(n2);
      }
      return items.filter(i => i.fmt === 0 && !i.special && i.date).sort((a, b) => b.date - a.date);
    }
    async function pull(item) {
      const pr = wait(e => e.fa && sub(e.fa, 2) ? sub(e.fa, 2) : undefined, 15000, 'séance');
      sendProto(pbF(43, pbF(1, [...pbF(1, [...item.raw]), ...pbV(2, 30), ...pbV(3, 0), ...pbV(4, 0)])));
      const resp = await pr, res = Number(val(resp, 1) || 0n), th = Number(val(resp, 3) || 0n);
      if (res !== 0) throw new Error('Séance refusée (' + res + ')');
      for (const dir of [0, 1]) {
        pipe = { h: -1, cfg: false, parts: [], n: 0, size: item.size };
        const reg = wait(e => e.mgmt === 1 && e.svc === PIPE ? e : undefined, 5000, 'canal de transfert');
        mgmt(0, PIPE, [0]); const r = await reg; if (r.st !== 0) throw new Error('Canal de transfert refusé');
        pipe.h = r.h;
        const cf = wait(e => e.cfg ? e.cfg : undefined, 5000, 'configuration');
        write(new W().u8(pipe.h).u8(0).u8(dir).u32(th).get()); const c = await cf;
        if (c[0] === 0 && c[1] === 0 && c[2] === 0) {
          const done = wait(e => (e.pipeDone || (e.xferStatus && pipe.n >= pipe.size)) ? true : undefined, 20000, 'données');
          pipe.cfg = true; await done;
          const out = new Uint8Array(pipe.n); let o = 0; for (const x of pipe.parts) { out.set(x, o); o += x.length; }
          mgmt(2, PIPE, [pipe.h]); pipe = null; return out;
        }
        mgmt(2, PIPE, [pipe.h]); pipe = null; await new Promise(r => setTimeout(r, 300));
        if (!(c[0] === 0 && c[2] === 2)) throw new Error('Transfert refusé (' + c.join(' ') + ')');
      }
      throw new Error('Transfert refusé');
    }
    function close() { try { if (dev && dev.gatt.connected) dev.gatt.disconnect(); } catch (e) {} }
    return { open, list, pull, close };
  }
  window.Xero = { Client };
})();
