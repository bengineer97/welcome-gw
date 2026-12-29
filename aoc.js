// AoC tab for the Welcome GW page (aoc.js, loaded after the main script in index.html).
// Adds its own tab and pane, so index.html only needs: <script src="aoc.js"></script>
// Data: the back end's ?api=aoc (newest event, or &ev=<id>), pushed once a day from MidAm's game.
(function () {
  'use strict';
  var AOC_VER = '1.5';
  var A = null, AID = '', AV = 'hi', AW = 'all', ADF = '', ADT = '', ASP = '1', AR = 'all', ASIDE = 'all', ALIM = 60, ASORT = { k: 'c', d: -1 }, ALOAD = false, AERR = '', ACACHE = {}, AEV = [];
  var VIEWS = [['hi', 'Highlights'], ['st', 'Standings'], ['mem', 'Members'], ['act', 'All attacks'], ['tm', 'Teams']];
  var COL = ['#4F8BC4', '#C9646C', '#8FBF6A', '#B08AD8', '#5FC1C1', '#D89A5A', '#ABA698'];
  var MED = ['#F0C46A', '#C9CED6', '#C98B5A'];
  var q = function (k) { try { return new URLSearchParams(location.search).get(k); } catch (e) { return null; } };

  // ---------- tab + pane ----------
  var css = document.createElement('style');
  css.textContent = '.aban{display:flex;gap:12px;align-items:center;margin:12px 4px 0;padding:12px 14px;border-radius:12px;background:linear-gradient(100deg,#1E3A5A 0%,#262247 50%,#211F3B 100%);border:1px solid #34507A}' +
    '.aban .t1{font-size:19px;font-weight:700;color:var(--gold);line-height:1.2}.aban .t2{font-size:12.5px;margin-top:2px}.aban .t3{font-size:11px;color:var(--mut);margin-top:2px}' +
    '.aban .plc{flex:none;width:58px;height:58px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#17162A;border:2px solid var(--gold);color:var(--gold);font-weight:700;font-size:22px;line-height:1}' +
    '.aban .plc small{font-size:9px;font-weight:500;color:var(--mut);margin-top:2px}' +
    '.atiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:10px 4px 0}.atiles .tile .tv small{font-size:12px}' +
    '.arace{width:100%;height:auto;display:block;margin-top:6px}.akey{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:11px;color:var(--mut);margin-top:4px}' +
    '.akey span::before{content:"";display:inline-block;width:10px;height:3px;border-radius:2px;margin-right:5px;vertical-align:3px;background:var(--c)}.akey .us{color:var(--gold);font-weight:700}' +
    '.afacts{margin:4px 0 0;padding:0;list-style:none}.afacts li{font-size:13px;line-height:1.5;padding:5px 0;border-bottom:1px solid var(--bd)}.afacts li:last-child{border-bottom:none}.afacts li.myf{background:var(--me);border-radius:6px;padding:5px 6px}' +
    '.arow{padding:8px 0;border-bottom:1px solid var(--bd)}.arow:last-child{border-bottom:none}.arow .ah{display:flex;justify-content:space-between;gap:8px;font-size:13px;flex-wrap:wrap}' +
    '.arow .ah .k{font-size:12px}.arow .tms{display:grid;grid-template-columns:max-content 1fr;gap:3px 8px;align-items:center;margin-top:4px;font-size:12px}.arow.me{background:var(--me);border-radius:6px;padding:8px 6px}' +
    '.adays{display:flex;align-items:flex-end;gap:4px;height:70px;margin-top:6px}.adays div{flex:1;display:flex;flex-direction:column;justify-content:flex-end;height:100%}' +
    '.adays i{display:block;background:var(--subbd);border-radius:3px 3px 0 0;min-height:1px}.adays i.w{background:var(--grnt);opacity:.85}' +
    '.adl{display:flex;gap:4px;margin-top:3px}.adl span{flex:1;text-align:center;font-size:10px;color:var(--dim);white-space:nowrap;overflow:hidden}' +
    '@media (max-width:600px){.atiles{grid-template-columns:repeat(2,minmax(0,1fr))}.aban .t1{font-size:16px}}';
  document.head.appendChild(css);

  var tabs = document.querySelector('.tabs'), ver = document.getElementById('ver');
  if (!tabs || !ver || typeof setTab !== 'function') return;
  var tb = document.createElement('button');
  tb.className = 'tab'; tb.id = 't-aoc'; tb.setAttribute('role', 'tab'); tb.dataset.tab = 'aoc'; tb.setAttribute('aria-controls', 'aoc');
  tb.setAttribute('aria-selected', 'false'); tb.tabIndex = -1; tb.textContent = 'AoC';
  tabs.appendChild(tb);
  var pane = document.createElement('div');
  pane.className = 'pane'; pane.id = 'aoc'; pane.setAttribute('role', 'tabpanel'); pane.setAttribute('aria-labelledby', 't-aoc'); pane.hidden = true;
  pane.innerHTML = '<div id="aocbody"></div>';
  ver.parentNode.insertBefore(pane, ver);

  var PANES = ['res', 'his', 'rec', 'sig', 'mon'];
  var baseSetTab = setTab;
  setTab = function (t, push) {
    if (t !== 'aoc') {
      pane.hidden = true; tb.setAttribute('aria-selected', 'false'); tb.tabIndex = -1;
      return baseSetTab(t, push);
    }
    TAB = 'aoc';
    PANES.forEach(function (k) { var p = document.getElementById(k), b = document.getElementById('t-' + k); if (p) p.hidden = true; if (b) { b.setAttribute('aria-selected', 'false'); b.tabIndex = -1; } });
    pane.hidden = false; tb.setAttribute('aria-selected', 'true'); tb.tabIndex = 0;
    var cp = document.getElementById('copy'), pin = document.getElementById('pin'), ge = document.getElementById('gerr');
    if (cp) cp.style.display = 'none';
    if (pin) pin.style.display = 'none';
    if (ge) ge.textContent = '';
    if (typeof subLabel === 'function') subLabel();
    if (push) aocUrl();
    if (!A && !ALOAD) aocLoad(AID);
    else aocRender();
    aocNav();
  };
  // The picker at the top of the page lists the AoCs while this tab is open (index.html 4.2y and later).
  function aocNav() { if (TAB === 'aoc' && typeof navSync === 'function') navSync(); }
  function aocPick(id) {
    AID = id === AEV[0] ? '' : id; ADF = ADT = ''; ABAD = {}; AW = AW === 'me' ? 'me' : 'all'; ALIM = 60;
    A = ACACHE[id] || null;
    aocLoad(id); aocUrl(); aocNav();
  }
  if (typeof NAV === 'object') NAV.aoc = {
    what: 'AoC', homeText: 'Latest', home: function () { return AEV[0] || ''; },
    list: function () { return AEV.map(function (id) { return [id, aocName(id)]; }); },
    cur: function () { return AID || AEV[0] || ''; }, go: aocPick
  };
  // Loading sign (index.html 4.2z and later).
  if (typeof LD === 'object') LD.aoc = function () { return !ALOAD ? null : A ? {} : { t: 'Loading ' + (AID ? aocName(AID) : 'the latest AoC') + '\u2026' }; };
  function aocName(id) { return 'AoC ' + new Date(id + 'T12:00:00').toLocaleDateString(undefined, id.slice(0, 4) === String(new Date().getFullYear()) ? { month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric', year: 'numeric' }); }
  tb.addEventListener('click', function () { setTab('aoc', true); });
  tb.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { setTab('mon', true); document.getElementById('t-mon').focus(); e.preventDefault(); }
    if (e.key === 'ArrowRight') { setTab('res', true); document.getElementById('t-res').focus(); e.preventDefault(); }
  });

  function aocUrl() {
    try {
      var p = ['tab=aoc'];
      if (AV !== 'hi') p.push('av=' + AV);
      if (AW !== 'all') p.push('ap=' + encodeURIComponent(AW));
      if (AID) p.push('ae=' + AID);
      if (ASP !== '1') p.push('an=' + ASP);
      if (ADF) p.push('af=' + ADF);
      if (ADT) p.push('at=' + ADT);
      history.replaceState(null, '', location.pathname + '?' + p.join('&'));
    } catch (e) {}
  }

  // ---------- data ----------
  var ASEQ = 0;
  function aocLoad(id) {
    var q1 = ++ASEQ;
    ALOAD = true; AERR = '';
    if (!A) { try { var c = JSON.parse(ls.get('gw_aoc_cache') || 'null'); if (c && c.ev && (!id || c.ev.id === id)) aocTake(c); } catch (e) {} }
    aocRender();
    fetch(API_URL + '?api=aoc' + (id ? '&ev=' + encodeURIComponent(id) : '')).then(function (r) { return r.json(); }).then(function (o) {
      if (!o || o.ok === false) throw new Error((o && o.error) || 'error');
      if (q1 !== ASEQ) return;   // another AoC was picked meanwhile
      aocTake(o);
      if (o.ev && o.ev.id === AEV[0]) { try { ls.set('gw_aoc_cache', JSON.stringify(o)); } catch (e) {} }
    }).catch(function () { if (q1 === ASEQ) AERR = A ? '' : 'Could not load the AoC data. Check your connection and try again.'; })
      .then(function () { if (q1 !== ASEQ) return; ALOAD = false; aocRender(); aocNav(); });
  }
  function aocTake(o) {
    A = prep(o);
    if ((o.events || []).length) AEV = o.events.slice();
    if (A.ev) { ACACHE[A.ev.id] = A; AID = A.ev.id === AEV[0] ? '' : A.ev.id; }
  }
  // ---------- day range ----------
  // Days are the viewer's own calendar days, like the attacks-by-day chart. '' = from the start / to the end.
  function dkey(t) { var d = new Date(t * 1000), z = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); }
  function dname(k) { return new Date(k + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }); }
  var DAYS = [];   // the days of the AoC(s) on screen
  function evDays(x) {
    if (x.evs) return x.evs.reduce(function (L, y) { return L.concat(evDays(y).filter(function (k) { return L.indexOf(k) < 0; })); }, []).sort();
    var ev = x.ev, R = x.R, a = ev.s, b = ev.live ? ev.at : ev.e - 1, L = [];
    if (R.length) { a = Math.min(a, R[0].t); b = Math.max(b, R[R.length - 1].t); }
    var d = new Date(a * 1000), end = dkey(b); d.setHours(12, 0, 0, 0);
    for (var i = 0; i < 40; i++) { var k = dkey(d.getTime() / 1000); if (k > end) break; L.push(k); d.setDate(d.getDate() + 1); }
    return L;
  }
  function inRange(t) { var k = dkey(t); return (!ADF || k >= ADF) && (!ADT || k <= ADT); }
  function rngName() { var L = DAYS, a = ADF || L[0], b = ADT || L[L.length - 1]; return a === b ? dname(a) : dname(a) + ' \u2013 ' + dname(b); }

  // ---------- several AoCs at once ----------
  // ASP: '1' = the picked AoC, '2' '3' '5' = with the ones before it, 'all' = every AoC on record.
  var ABAD = {}, AGET = {}, MGC = { k: '', o: null };
  function spanIds() {
    var cur = AID || AEV[0], i = AEV.indexOf(cur);
    if (ASP === 'all') return AEV.length ? AEV.slice() : [cur];
    return i < 0 ? [cur] : AEV.slice(i, i + (+ASP || 1));
  }
  // Reads the AoCs still missing, three at a time.
  function spanLoad(ids) {
    var busy = Object.keys(AGET).length;
    ids.forEach(function (id) {
      if (busy >= 3 || ACACHE[id] || ABAD[id] || AGET[id]) return;
      busy++; AGET[id] = 1;
      fetch(API_URL + '?api=aoc&ev=' + encodeURIComponent(id)).then(function (r) { return r.json(); }).then(function (o) {
        if (!o || o.ok === false || !o.ev || o.ev.id !== id) throw new Error('no data');
        ACACHE[id] = prep(o);
      }).catch(function () { ABAD[id] = 1; }).then(function () { delete AGET[id]; if (TAB === 'aoc') aocRender(); });
    });
  }
  // One event out of several: players matched by id, teams by lineup. Names and guilds are the latest ones.
  function merge(evs, base) {
    var k = evs.map(function (x) { return x.ev.id + '/' + x.ev.at; }).join() + '|' + base.ev.id;
    if (MGC.k === k) return MGC.o;
    var foe = [], our = [], pk = {}, T = [], tk = {}, R = [];
    evs.slice().sort(function (a, b) { return b.ev.s - a.ev.s; }).forEach(function (x, n) {
      var P = x.ev.P || [], T0 = x.ev.T || [];
      var pl = function (i) {
        var p = P[i], us = p[3] === 1, key = (us ? 'u' : 'f') + (p[4] || p[0] + '/' + p[1]);
        if (!pk[key]) { pk[key] = { p: p }; (us ? our : foe).push(pk[key]); }
        return pk[key];
      };
      var tm = function (i) {
        if (!(i >= 0) || !T0[i]) return -1;
        var key = JSON.stringify(T0[i]);
        if (tk[key] == null) { tk[key] = T.length; T.push(T0[i]); }
        return tk[key];
      };
      (x.ev.R || []).forEach(function (r) {
        if (!P[r[1]] || !P[r[2]]) return;
        var c = r.slice(); while (c.length < 11) c.push(null);
        c[1] = pl(r[1]); c[2] = pl(r[2]); c[6] = tm(r[6]); c[7] = tm(r[7]); c[11] = x.ev.s; R.push(c);
      });
    });
    var all = foe.concat(our);   // ours last: a member picked by id is found as ours
    all.forEach(function (e, i) { e.i = i; });
    R.forEach(function (c) { c[1] = c[1].i; c[2] = c[2].i; });
    var ev = {}; Object.keys(base.ev).forEach(function (f) { ev[f] = base.ev[f]; });
    ev.P = all.map(function (e) { return e.p; }); ev.T = T; ev.R = R;
    MGC = { k: k, o: { events: base.events, ev: ev } };
    return MGC.o;
  }
  function whenTxt() { return A.evs && !ADF && !ADT ? 'over ' + A.evs.length + ' AoCs' : A.rng ? 'on these days' : 'this AoC'; }

  // Tallies worked out once per event, or again for the picked days (rng).
  function prep(o, rng) {
    var ev = o.ev, x = { events: o.events || [], ev: ev, raw: o, rng: !!rng };
    if (!ev) return x;
    var P = ev.P || [], R = (ev.R || []).map(function (r) {
      return { t: r[0], a: r[1], d: r[2], w: r[3], c: r[4] || 0, hp: r[5], at: r[6], dt: r[7], ap: r[8] || 0, dp: r[9] || 0, eh: r[10] == null ? -1 : r[10], es: r[11] };
    }).filter(function (r) { return !rng || inRange(r.t); }).sort(function (a, b) { return a.t - b.t; });
    var ours = function (i) { return P[i] && P[i][3] === 1; };
    var M = {}, mm = function (i) {
      var p = P[i];
      return M[i] || (M[i] = { i: i, id: p[4], n: p[0], at: 0, w: 0, c: 0, ac: 0, dc: 0, df: 0, dh: 0, up: 0, sk: 0, cur: 0, big: 0, tg: {}, fin: 0, cp: 0 });
    };
    var foeG = {}, foeP = {}, nem = {}, hours = [], days = {};
    for (var h = 0; h < 24; h++) hours.push(0);
    R.forEach(function (r) {
      var oa = ours(r.a), od = ours(r.d);
      if (oa) {
        var m = mm(r.a);
        m.at++; m.c += r.c; m.ac += r.c;
        if (r.w === 1) { m.w++; m.cur++; if (m.cur > m.sk) m.sk = m.cur; } else if (r.w === 0) m.cur = 0;
        if (r.c > m.big) m.big = r.c;
        if (r.w === 1 && r.hp >= 99 && r.ap && r.dp > r.ap * 1.05) m.up++;
        if (r.w === 1 && r.hp >= 0 && r.hp < 99) m.fin++;
        if (!od) {
          var g = P[r.d][1] || '?'; foeG[g] = (foeG[g] || 0) + 1;
          var fk = r.d; foeP[fk] = (foeP[fk] || 0) + 1;
        }
        hours[new Date(r.t * 1000).getHours()]++;
        var dk = r.es || new Date(r.t * 1000).toDateString();   // several AoCs: one bar each
        var dd = days[dk] || (days[dk] = { t: r.es || r.t, n: 0, w: 0 }); dd.n++; if (r.w === 1) dd.w++;
      }
      if (od) {
        var d = mm(r.d);
        d.df++; if (r.w === 0) d.dh++;
        if (!oa) { d.c += r.c; d.dc += r.c; }
        if (!oa && r.w === 1) nem[r.a] = (nem[r.a] || 0) + 1;
      }
    });
    if (!rng && ev.castle && ev.castle.pts) Object.keys(ev.castle.pts).forEach(function (id) {
      var i = -1;
      P.forEach(function (p, k) { if (p[4] === id) i = k; });
      if (i < 0) { i = P.length; P.push([(ev.castle.nm || {})[id] || ('#' + id), ev.title || '', 0, 1, id]); }
      mm(i).cp = ev.castle.pts[id];
    });
    x.P = P; x.R = R; x.M = Object.keys(M).map(function (k) { return M[k]; });
    x.foeG = foeG; x.foeP = foeP; x.nem = nem; x.hours = hours;
    x.days = Object.keys(days).map(function (k) { return days[k]; }).sort(function (a, b) { return a.t - b.t; });
    x.ours = ours;
    var mine = R.filter(function (r) { return ours(r.a); }), onUs = R.filter(function (r) { return ours(r.d) && !ours(r.a); });
    x.tot = { at: mine.length, w: mine.filter(function (r) { return r.w === 1; }).length, c: mine.reduce(function (s, r) { return s + r.c; }, 0), dc: onUs.reduce(function (s, r) { return s + r.c; }, 0),
      df: onUs.length, dh: onUs.filter(function (r) { return r.w === 0; }).length,
      who: x.M.filter(function (m) { return m.at > 0; }).length };
    return x;
  }

  // ---------- helpers ----------
  function big(v) { v = Math.round(+v || 0); return v >= 1e9 ? (v / 1e9).toFixed(2) + 'B' : v >= 1e6 ? (v / 1e6).toFixed(v >= 1e8 ? 0 : 2) + 'M' : v.toLocaleString(); }
  function pct(a, b) { return b ? Math.round(a * 100 / b) + '%' : '\u2013'; }
  function ord(n) { var s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
  function dt(t, withDay) { var d = new Date(t * 1000); return d.toLocaleString(undefined, withDay === false ? { hour: 'numeric', minute: '2-digit' } : { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); }
  function dday(t) { return new Date(t * 1000).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); }
  function hr(h) { return new Date(2000, 0, 1, h).toLocaleTimeString([], { hour: 'numeric' }); }
  function pn(i) { var p = A.P[i]; return p ? p[0] : '?'; }
  function pnc(i) { var p = A.P[i]; return p ? esc(p[0]) + (p[3] ? '' : ' <span class="k">[' + esc(p[1] || '?') + ']</span>') : '?'; }
  function team(ti) { var t = A.ev.T[ti]; return t ? teamHtml(t[0]) : '<span class="k">team not on record</span>'; }
  function isMe(m) { var u = me || ls.get('gw_me_id'); return u && m && m.id === u; }
  function myIdx() { var u = me || ls.get('gw_me_id'), k = -1; if (u) A.P.forEach(function (p, i) { if (p[4] === u) k = i; }); return k; }
  function tile(l, v, s) { return '<div class="tile"><div class="tl">' + l + '</div><div class="tv">' + v + '</div>' + (s ? '<div class="tl">' + s + '</div>' : '') + '</div>'; }

  // Coin race: one line per guild, ours in gold.
  function raceSvg(ev) {
    var rc = ev.race;
    if (!rc || !rc.p || rc.p.length < 2) return '';
    var W = 600, H = 230, L = 46, Rr = 10, T = 10, B = 26, t0 = ev.s, t1 = ev.live ? rc.p[rc.p.length - 1][0] : Math.max(ev.e, rc.p[rc.p.length - 1][0]);
    var mx = 1;
    rc.p.forEach(function (p) { for (var i = 1; i < p.length; i++) if (p[i] > mx) mx = p[i]; });
    var X = function (t) { return L + (W - L - Rr) * Math.max(0, Math.min(1, (t - t0) / Math.max(1, t1 - t0))); };
    var Y = function (v) { return T + (H - T - B) * (1 - v / mx); };
    var out = '';
    for (var g = 0; g <= 4; g++) { var v = mx * g / 4, y = Y(v); out += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + y + '" y2="' + y + '" stroke="#2A2840"/><text x="' + (L - 4) + '" y="' + (y + 3) + '" text-anchor="end" font-size="10" fill="#8F8A7C">' + big(Math.round(v)) + '</text>'; }
    for (var t = Math.ceil(t0 / 86400) * 86400; t <= t1; t += 86400) {
      var xx = X(t), lab = new Date(t * 1000).toLocaleDateString(undefined, { weekday: 'short' });
      out += '<line x1="' + xx + '" x2="' + xx + '" y1="' + T + '" y2="' + (H - B) + '" stroke="#2A2840" stroke-dasharray="2 3"/><text x="' + xx + '" y="' + (H - 8) + '" text-anchor="middle" font-size="10" fill="#8F8A7C">' + lab + '</text>';
    }
    var key = [], oi = 0;
    rc.g.forEach(function (gid, k) {
      var us = gid === ev.clan, c = us ? '#F0C46A' : COL[oi++ % COL.length], d = '';
      rc.p.forEach(function (p) { var v = p[k + 1]; if (v == null) return; d += (d ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(v).toFixed(1); });
      if (!d) return;
      out += '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + (us ? 3 : 1.6) + '" stroke-linejoin="round" opacity="' + (us ? 1 : .85) + '"/>';
      var st = (ev.stand || []).filter(function (s) { return s[0] === gid; })[0];
      key.push('<span class="' + (us ? 'us' : '') + '" style="--c:' + c + '">' + esc(st ? st[1] : gid) + '</span>');
    });
    return '<svg class="arace" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Guild coins over the event">' + out + '</svg><div class="akey">' + key.join('') + '</div>';
  }
  function daysBars() {
    var d = A.days;
    if (d.length < 2) return '';
    var mx = Math.max.apply(null, d.map(function (x) { return x.n; })) || 1;
    return '<div class="adays" role="img" aria-label="' + esc(d.map(function (x) { return dday(x.t) + ' ' + x.n; }).join(', ')) + '">' + d.map(function (x) {
      return '<div title="' + esc(dday(x.t) + ': ' + x.n + ' attacks, ' + x.w + ' won') + '"><i style="height:' + Math.round((x.n - x.w) / mx * 100) + '%"></i><i class="w" style="height:' + Math.round(x.w / mx * 100) + '%;border-radius:0"></i></div>';
    }).join('') + '</div><div class="adl">' + d.map(function (x) { return '<span>' + esc(A.evs ? dday(x.t) : new Date(x.t * 1000).toLocaleDateString(undefined, { weekday: 'short' })) + '</span>'; }).join('') + '</div>';
  }
  // Fun facts, praise only.
  function facts() {
    var f = [], M = A.M, R = A.R, ours = A.ours, ev = A.ev;
    var top = function (k, min) { return M.filter(function (m) { return m[k] >= (min || 1); }).sort(function (a, b) { return b[k] - a[k]; })[0]; };
    var m;
    if ((m = top('sk', 3))) f.push([m, '<b>' + esc(m.n) + '</b> had the longest win run: ' + m.sk + ' attacks won in a row.']);
    if ((m = top('up'))) f.push([m, '<b>' + esc(m.n) + '</b> pulled off the most upsets: ' + m.up + ' win' + (m.up > 1 ? 's' : '') + ' against a stronger wall at full health.']);
    if ((m = top('fin', 2))) f.push([m, '<b>' + esc(m.n) + '</b> was the closer: ' + m.fin + ' wins on walls a teammate had already worn down.']);
    if ((m = top('big'))) f.push([m, '<b>' + esc(m.n) + '</b> landed the biggest single payout: ' + big(m.big) + ' coins in one attack.']);
    if ((m = top('dh', 2))) f.push([m, '<b>' + esc(m.n) + '</b>\'s wall held ' + m.dh + ' of ' + m.df + ' attacks, the most held in the guild.']);
    var faced = top('df', 3);
    if (faced && faced !== m) f.push([faced, '<b>' + esc(faced.n) + '</b> was the most wanted: ' + faced.df + ' attacks came at their wall.']);
    var fg = Object.keys(A.foeG).sort(function (a, b) { return A.foeG[b] - A.foeG[a]; })[0];
    if (fg) f.push([null, 'Our favorite target guild was <b>' + esc(fg) + '</b>: ' + A.foeG[fg] + ' of our attacks went their way.']);
    var fp = Object.keys(A.foeP).sort(function (a, b) { return A.foeP[b] - A.foeP[a]; })[0];
    if (fp && A.foeP[fp] >= 3) f.push([null, 'The player we visited most was <b>' + pnc(+fp) + '</b>, attacked ' + A.foeP[fp] + ' times.']);
    var nk = Object.keys(A.nem).sort(function (a, b) { return A.nem[b] - A.nem[a]; })[0];
    if (nk && A.nem[nk] >= 3) f.push([null, 'Watch out for <b>' + pnc(+nk) + '</b>: they won ' + A.nem[nk] + ' attacks on our walls, the most of anyone.']);
    var hmax = A.hours.indexOf(Math.max.apply(null, A.hours));
    if (A.tot.at >= 10) f.push([null, 'Our busiest hour was ' + hr(hmax) + ' (your time), with ' + A.hours[hmax] + ' attacks.']);
    var mine = R.filter(function (r) { return ours(r.a); });
    if (mine.length && !A.rng) {
      var fa = mine[0], la = mine[mine.length - 1];
      f.push([A.M.filter(function (x) { return x.i === fa.a; })[0], '<b>' + esc(pn(fa.a)) + '</b> made our first attack, ' + esc(dt(fa.t)) + '.']);
      if (!ev.live && la !== fa) f.push([A.M.filter(function (x) { return x.i === la.a; })[0], '<b>' + esc(pn(la.a)) + '</b> made our last attack, ' + esc(dt(la.t)) + '.']);
    }
    var cp = top('cp');
    if (cp) f.push([cp, '<b>' + esc(cp.n) + '</b> put the most into our castle: ' + big(cp.cp) + ' points.']);
    return f;
  }
  function boards() {
    var M = A.M, B = [
      ['Most coins from fights', function (m) { return m.c; }, function (m) { return big(m.c); }],
      ['Most attacks won', function (m) { return m.w; }, function (m) { return m.w + ' of ' + m.at; }],
      ['Best win rate', function (m) { return m.at >= 8 ? m.w / m.at + m.at / 1e6 : 0; }, function (m) { return pct(m.w, m.at) + ' of ' + m.at; }],
      ['Most attacks', function (m) { return m.at; }, function (m) { return m.at; }],
      ['Most defences held', function (m) { return m.dh; }, function (m) { return m.dh + ' of ' + m.df; }],
      ['Most castle points', function (m) { return m.cp; }, function (m) { return big(m.cp); }]
    ];
    return '<div class="sec" style="margin:14px 4px 0;font-size:14px">Top 3</div><div class="mpod">' + B.map(function (b) {
      var t = M.filter(function (m) { return b[1](m) > 0; }).sort(function (x, y) { return b[1](y) - b[1](x); }).slice(0, 3);
      if (!t.length) return '';
      return '<div class="mpb"><div class="tl">' + b[0] + '</div>' + t.map(function (m, i) {
        return '<div class="mpr' + (isMe(m) ? ' myrow' : '') + '"><i style="background:' + MED[i] + '">' + (i + 1) + '</i><button class="lnk apick" data-i="' + esc(m.id) + '">' + esc(m.n) + '</button><span>' + b[2](m) + '</span></div>';
      }).join('') + '</div>';
    }).join('') + '</div>';
  }

  // ---------- render ----------
  function aocRender() {
    var full = A, one = A;
    if (A && A.ev) {
      if (ASP !== '1' && AV !== 'st') {
        var ids = spanIds(), got = ids.map(function (id) { return id === A.ev.id ? A : ACACHE[id]; }).filter(function (x) { return x && x.ev; });
        spanLoad(ids);
        if (got.length > 1) { var f0 = ADF, t0 = ADT; ADF = ADT = ''; A = prep(merge(got, full), true); ADF = f0; ADT = t0; A.evs = got; full = A; }
      }
      var L = DAYS = evDays(A);   // a range from an old link, or one that covers every day, is no range
      if (ADF && L.indexOf(ADF) < 1) ADF = '';
      if (ADT && (L.indexOf(ADT) < 0 || ADT === L[L.length - 1])) ADT = '';
      if (ADF && ADT && ADF > ADT) ADF = ADT = '';
      if ((ADF || ADT) && AV !== 'st') { A = prep(A.raw, true); A.evs = full.evs; }
    }
    try { aocDraw(full); } finally { A = one; }
  }
  function aocDraw(full) {
    var box = document.getElementById('aocbody');
    if (!box) return;
    if (!A) { box.innerHTML = AERR ? '<p class="k" style="margin:12px 4px">' + esc(AERR) + '</p>' : typeof LD === 'object' ? '' : '<p class="k" style="margin:12px 4px">Loading\u2026</p>'; return; }
    var ev = A.ev;
    if (!ev) { box.innerHTML = '<p class="k" style="margin:12px 4px">No AoC on record yet. It shows up here the day after the next AoC starts.</p>'; return; }
    var st = ev.stand || [], ourS = st.filter(function (s) { return s[5]; })[0], place = ourS ? st.indexOf(ourS) + 1 : 0;
    var h = '<div class="aban">' + (place ? '<div class="plc">' + place + '<small>of ' + st.length + '</small></div>' : '') + '<div><div class="t1">' + esc(ev.title || 'Our guild') + ' &#183; AoC ' + esc(dday(ev.s)) + ' \u2013 ' + esc(dday(ev.e)) + '</div>' +
      '<div class="t2">' + (ev.live ? 'In progress. Numbers so far.' : place ? 'Finished ' + ord(place) + ' of ' + st.length + ' guilds' + (ourS ? ' with ' + big(ourS[2]) + ' coins.' : '.') : 'Final numbers.') + '</div>' +
      '<div class="t3">Updated ' + esc(dt(ev.at)) + (ev.guess ? ' &#183; event dates estimated from the attacks' : '') + (ev.part ? ' &#183; the first attacks may be missing' : '') + (!place && !ev.live ? ' &#183; guild standings were not saved for this one' : '') + '</div></div></div>';
    var pick = (me || ls.get('gw_me_id')) ? '<option value="me"' + (AW === 'me' ? ' selected' : '') + '>Just me</option>' : '';
    var mem = full.M.slice().sort(function (a, b) { return a.n.localeCompare(b.n); });
    h += '<div class="mctl"><select id="aview" aria-label="Show">' + VIEWS.map(function (v) { return '<option value="' + v[0] + '"' + (v[0] === AV ? ' selected' : '') + '>' + v[1] + '</option>'; }).join('') + '</select>' +
      (AV === 'act' || AV === 'hi' ? '<select id="awho" aria-label="Whose attacks"><option value="all">Everyone</option>' + pick + '<optgroup label="Members">' + mem.map(function (m) { return '<option value="' + esc(m.id) + '"' + (AW === m.id ? ' selected' : '') + '>' + esc(m.n) + '</option>'; }).join('') + '</optgroup></select>' : '') +
      '</div>' + (AV === 'st' ? '' : rangeCtl());
    var who = AW === 'me' ? myIdx() : AW !== 'all' ? (function () { var k = -1; A.P.forEach(function (p, i) { if (p[4] === AW) k = i; }); return k; })() : -1;
    var M1 = who >= 0 ? A.M.filter(function (m) { return m.i === who; })[0] : null;

    if (AV === 'hi') {
      if (M1) h += memberCard(M1);
      else if (A.rng && who >= 0) h += '<div class="notes">No attacks by or on ' + esc(pn(who)) + ' ' + whenTxt() + '.</div>';
      else if (A.rng && !A.R.length) h += '<div class="notes">No attacks on record ' + whenTxt() + '.</div>';
      else {
        var T = A.tot;
        h += '<div class="atiles">' + (place && !A.rng ? tile('Place', ord(place) + ' <small>of ' + st.length + '</small>') +
          tile('Guild coins', big(ourS[2]), ourS[3] + ' towns held') : '') +
          tile('Attacks won', T.w + ' <small>of ' + T.at + '</small>', pct(T.w, T.at) + ' win rate') +
          tile('Coins from fights', big(T.c + T.dc), big(T.c) + ' attacking, ' + big(T.dc) + ' defending') +
          tile('Defences held', T.dh + ' <small>of ' + T.df + '</small>', T.df ? pct(T.dh, T.df) + ' held' : '') +
          tile(ev.castle && !A.rng ? 'Castle level' : 'Members attacking', ev.castle && !A.rng ? ev.castle.lvl : T.who, ev.castle && !A.rng ? T.who + ' members attacked' : (ev.roster ? 'of ' + ev.roster.length : '')) + '</div>';
        var rs = A.rng ? '' : raceSvg(ev);
        if (rs) h += '<div class="defbox"><h3>The coin race</h3>' + rs + '</div>';
        if (A.days.length > 1) h += '<div class="defbox"><h3>Our attacks by ' + (A.evs ? 'AoC' : 'day') + ' <span class="k" style="font-weight:400;font-size:11px">(green = won)</span></h3>' + daysBars() + '</div>';
        h += boards();
        var F = facts();
        if (F.length) h += '<div class="defbox"><h3>Fun facts</h3><ul class="afacts">' + F.map(function (x) { return '<li' + (x[0] && isMe(x[0]) ? ' class="myf"' : '') + '>' + x[1] + '</li>'; }).join('') + '</ul></div>';
        h += '<div class="notes">Pick a member in the second list, or <b>Just me</b>, to see one person\'s AoC.</div>';
      }
    } else if (AV === 'st') {
      h += '<div style="overflow-x:auto;margin:10px 4px 0"><table class="mtab"><thead><tr><th>#</th><th>Guild</th><th>Coins</th><th>Towns</th><th>Power</th></tr></thead><tbody>' +
        st.map(function (s, i) { return '<tr' + (s[5] ? ' class="me"' : '') + '><td>' + (i + 1) + '</td><td>' + esc(s[1]) + '</td><td>' + big(s[2]) + '</td><td>' + s[3] + '</td><td>' + (s[4] ? big(s[4]) : '\u2013') + '</td></tr>'; }).join('') +
        '</tbody></table></div>';
      if (!st.length) h += '<div class="notes">No standings on record for this AoC.</div>';
      var rs2 = raceSvg(ev);
      if (rs2) h += '<div class="defbox"><h3>The coin race</h3>' + rs2 + '</div>';
      if (ev.castle) h += '<div class="defbox"><h3>Our castle</h3><div class="dl">Level <b>' + ev.castle.lvl + '</b>' + (ev.castle.max ? ', ' + big(ev.castle.exp) + ' of ' + big(ev.castle.max) + ' to the next level' : '') + '. ' + Object.keys(ev.castle.pts).length + ' members put coins in. <span class="k">As of ' + esc(dt(ev.castle.at)) + '.</span></div></div>';
    } else if (AV === 'mem') {
      var cols = [['n', 'Member'], ['at', 'Attacks'], ['w', 'Won'], ['wr', 'Win %'], ['c', 'Fight coins'], ['dc', 'Def coins'], ['df', 'Def faced'], ['dh', 'Held']].concat(A.rng ? [] : [['cp', 'Castle']]);
      var val = function (m, k) { return k === 'n' ? m.n.toLowerCase() : k === 'wr' ? (m.at ? m.w / m.at : -1) : m[k]; };
      var rows = A.M.slice().sort(function (a, b) { var p = val(a, ASORT.k), q2 = val(b, ASORT.k); return (p > q2 ? 1 : p < q2 ? -1 : 0) * ASORT.d; });
      h += '<div style="overflow-x:auto;margin:10px 4px 0"><table class="mtab"><thead><tr>' + cols.map(function (c) { return '<th data-k="' + c[0] + '" tabindex="0" aria-sort="' + (ASORT.k === c[0] ? (ASORT.d < 0 ? 'descending' : 'ascending') : 'none') + '">' + c[1] + '</th>'; }).join('') + '</tr></thead><tbody>' +
        rows.map(function (m) {
          return '<tr class="' + (isMe(m) ? 'me' : '') + '"><td><button class="lnk apick" data-i="' + esc(m.id) + '">' + esc(m.n) + '</button></td><td>' + (m.at || '\u2013') + '</td><td>' + (m.at ? m.w : '\u2013') + '</td><td>' + (m.at ? pct(m.w, m.at) : '\u2013') + '</td><td>' + (m.c ? big(m.c) : '\u2013') +
            '</td><td>' + (m.dc ? big(m.dc) : '\u2013') + '</td><td>' + (m.df || '\u2013') + '</td><td>' + (m.df ? m.dh : '\u2013') + '</td>' + (A.rng ? '' : '<td>' + (m.cp ? big(m.cp) : '\u2013') + '</td>') + '</tr>';
        }).join('') + '</tbody></table></div><div class="k" style="font-size:11px;margin:4px 4px 0">Click a column to sort, or a name to open that member. Fight coins = coins paid for their attacks (won or lost) plus defences held (Def coins); coins from holding a spot on the map are not in it.' + (A.rng ? '' : ' Castle = coins put into our castle' + (ev.castle ? ', as of ' + esc(dt(ev.castle.at)) : '') + '.') + '</div>';
    } else if (AV === 'act') {
      var L = A.R.filter(function (r) {
        if (who >= 0 && r.a !== who && r.d !== who) return false;
        var oa = A.ours(r.a), od = A.ours(r.d);
        if (ASIDE === 'atk' && !oa) return false;
        if (ASIDE === 'def' && !(od && !oa)) return false;
        if (AR !== 'all') { var ok = oa ? r.w === 1 : r.w === 0; if ((AR === 'good') !== ok) return false; }
        return true;
      }).slice().reverse();
      h += '<div class="mctl"><select id="aside" aria-label="Which attacks"><option value="all">Our attacks and attacks on us</option><option value="atk"' + (ASIDE === 'atk' ? ' selected' : '') + '>Our attacks</option><option value="def"' + (ASIDE === 'def' ? ' selected' : '') + '>Attacks on us</option></select>' +
        '<select id="ares" aria-label="Result"><option value="all">Any result</option><option value="good"' + (AR === 'good' ? ' selected' : '') + '>Went our way</option><option value="bad"' + (AR === 'bad' ? ' selected' : '') + '>Went their way</option></select></div>';
      h += '<div class="k" style="font-size:12px;margin:8px 4px 0">' + L.length + ' attack' + (L.length === 1 ? '' : 's') + ', newest first.</div><div class="defbox" style="padding-top:4px;padding-bottom:4px">' + (L.length ? L.slice(0, ALIM).map(actRow).join('') : '<div class="k" style="padding:8px 0">Nothing matches.</div>') + '</div>';
      if (L.length > ALIM) h += '<div style="margin:8px 4px 0"><button id="amore" class="lnk">Show ' + Math.min(60, L.length - ALIM) + ' more</button></div>';
    } else {
      h += teamsView();
    }
    h += '<div class="mshare"><button id="acopy" class="lnk">Copy a link to this view</button> <span id="acopied" class="k"></span></div>';
    h += '<div class="k" style="font-size:11px;margin:10px 4px 0">Upset: beat a stronger wall at full health. Closer: won on a wall a teammate had worn down. Times are in your own time zone. AoC tab ' + AOC_VER + '.</div>';
    box.innerHTML = h;
    wire(box);
  }
  function rangeCtl() {
    var L = DAYS, on = ADF || ADT, h = '', i = Math.max(0, AEV.indexOf(AID || AEV[0])), n = AEV.length, left = n - i;
    if (n > 1) {
      var sp = [['1', 'This AoC only']];
      [2, 3, 5].forEach(function (k) { if (left >= k && !(i === 0 && k === n)) sp.push([String(k), i === 0 ? 'Last ' + k + ' AoCs' : 'This AoC and ' + (k === 2 ? 'the one' : 'the ' + (k - 1)) + ' before']); });
      sp.push(['all', 'All ' + n + ' AoCs']);
      if (!sp.some(function (x) { return x[0] === ASP; })) sp.push([ASP, 'This AoC and all before']);
      h += '<select id="aspan" aria-label="How many AoCs" style="flex-basis:100%">' + sp.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === ASP ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select>';
    }
    if (L.length > 1) {
      var opt = function (cur, dflt, pre) { return L.map(function (k) { return '<option value="' + (k === dflt ? '' : k) + '"' + (k === (cur || dflt) ? ' selected' : '') + '>' + pre + esc(dname(k)) + '</option>'; }).join(''); };
      h += '<select id="afrom" aria-label="From day">' + opt(ADF, L[0], 'From ') + '</select><select id="ato" aria-label="To day">' + opt(ADT, L[L.length - 1], 'To ') + '</select>';
    }
    var note = [];
    if (ASP !== '1') {
      var ids = spanIds(), bad = ids.filter(function (id) { return ABAD[id]; }).length, wait = ids.filter(function (id) { return !ACACHE[id] && !ABAD[id]; }).length;
      if (A.evs) note.push(on ? 'Only ' + esc(rngName()) + ', out of ' + A.evs.length + ' AoCs.' : 'Showing ' + A.evs.length + ' AoCs together, ' + esc(rngName()) + '.');
      if (wait) note.push('Loading ' + wait + ' more\u2026');
      if (bad) note.push(bad + ' could not be loaded. <button id="aretry" class="lnk">Try again</button>');
    } else if (on) note.push('Only ' + esc(rngName()) + '.');
    if (on) note.push('<button id="aalld" class="lnk">All days</button>');
    return (h ? '<div class="mctl">' + h + '</div>' : '') + (note.length ? '<div class="k" style="font-size:12px;margin:8px 4px 0">' + note.join(' ') + '</div>' : '');
  }
  function memberCard(m) {
    var me1 = isMe(m), r = A.R.filter(function (x) { return x.a === m.i; });
    var h = '<div class="defbox mine"><h3>' + esc(m.n) + ' ' + (A.rng ? '\u00b7 ' + esc(rngName()) : 'in this AoC') + '</h3><div class="row2">' +
      tile('Attacks won', m.w + ' <small>of ' + m.at + '</small>', m.at ? pct(m.w, m.at) + ' win rate' : '') + tile('Coins from fights', big(m.c), m.dc ? big(m.ac) + ' attacking, ' + big(m.dc) + ' defending' : '') +
      tile('Defences held', m.df ? m.dh + ' <small>of ' + m.df + '</small>' : '\u2013') + (A.rng ? '' : tile('Castle points', m.cp ? big(m.cp) : '\u2013')) + '</div>';
    var hl = [];
    if (m.sk > 1) hl.push(tile('Longest win run', m.sk));
    if (m.up) hl.push(tile('Upsets', m.up, 'beat a stronger full-health wall'));
    if (m.fin) hl.push(tile('Closer wins', m.fin, 'finished a worn-down wall'));
    if (m.big) hl.push(tile('Best payout', big(m.big), 'coins in one attack'));
    if (hl.length) h += '<div class="row2" style="margin-top:8px">' + hl.join('') + '</div>';
    // their best attack teams this event
    var tt = {};
    r.forEach(function (x) { if (x.at < 0) return; var o = tt[x.at] || (tt[x.at] = { t: x.at, n: 0, w: 0 }); o.n++; if (x.w === 1) o.w++; });
    var best = Object.keys(tt).map(function (k) { return tt[k]; }).sort(function (a, b) { return (b.w - a.w) || (b.n - a.n); }).slice(0, 3);
    if (best.length) h += '<div class="sec" style="margin:12px 0 0;font-size:13px">' + (me1 ? 'Your' : 'Their') + ' most used attack teams</div><div class="cgrid">' + best.map(function (b) { return '<div>' + team(b.t) + '</div><div class="gs"><span class="k">won ' + b.w + ' of ' + b.n + '</span></div>'; }).join('') + '</div>';
    var F = facts().filter(function (x) { return x[0] === m; });
    if (F.length) h += '<div class="sec" style="margin:12px 0 0;font-size:13px">Fun facts</div><ul class="afacts">' + F.map(function (x) { return '<li>' + x[1] + '</li>'; }).join('') + '</ul>';
    h += '<div class="k" style="font-size:12px;margin-top:10px"><button class="lnk" id="aseeall">See every attack by or on ' + esc(m.n) + '</button></div></div>';
    return h;
  }
  function actRow(r) {
    var oa = A.ours(r.a), good = oa ? r.w === 1 : r.w === 0, u = me || ls.get('gw_me_id');
    var tag = r.w < 0 ? '<span class="res n">?</span>' : '<span class="res ' + (good ? 'w' : 'l') + '">' + (r.w === 1 ? 'WON' : 'HELD') + '</span>';
    var mine = u && ((A.P[r.a] || [])[4] === u || (A.P[r.d] || [])[4] === u);
    var hp = r.hp >= 0 && r.hp < 99 ? ' <span class="k">\u00b7 wall at ' + r.hp + '% HP</span>' : '';
    var left = r.w === 0 && r.eh >= 0 && r.eh < 100 ? ' <span class="k">\u00b7 left it at ' + r.eh + '%</span>' : '';
    return '<div class="arow' + (mine ? ' me' : '') + '"><div class="ah"><span>' + pnc(r.a) + ' <span class="k">&#8594;</span> ' + pnc(r.d) + ' ' + tag + '</span><span class="k">' + esc(dt(r.t)) + (r.c ? ' \u00b7 ' + big(r.c) + ' coins' : '') + '</span></div>' +
      (r.at >= 0 || r.dt >= 0 ? '<div class="tms"><span class="k">Attack' + (r.ap ? ' ' + pfmt(r.ap) : '') + '</span><div>' + team(r.at) + '</div><span class="k">Wall' + (r.dp ? ' ' + pfmt(r.dp) : '') + '</span><div>' + team(r.dt) + hp + left + '</div></div>' : '') + '</div>';
  }
  function teamsView() {
    var atk = {}, def = {};
    A.R.forEach(function (r) {
      if (A.ours(r.a) && r.at >= 0 && r.w >= 0) { var a = atk[r.at] || (atk[r.at] = { t: r.at, n: 0, w: 0, by: {} }); a.n++; if (r.w === 1) { a.w++; a.by[pn(r.a)] = 1; } }
      if (A.ours(r.d) && !A.ours(r.a) && r.dt >= 0 && r.w >= 0) { var d = def[r.dt] || (def[r.dt] = { t: r.dt, n: 0, w: 0, by: {} }); d.n++; if (r.w === 0) d.w++; d.by[pn(r.d)] = 1; }
    });
    var rank = function (o) { return Object.keys(o).map(function (k) { return o[k]; }).filter(function (x) { return x.n >= 3; }).sort(function (a, b) { return ((b.w + 1) / (b.n + 2) - (a.w + 1) / (a.n + 2)) || (b.n - a.n); }); };
    var block = function (list, title, verb) {
      var hh = '', tt = A.ev.T;
      [['Heroes', 0], ['Titans', 1]].forEach(function (k) {
        var l = list.filter(function (x) { return (tt[x.t] || [])[1] === k[1]; }).slice(0, A.evs ? 10 : 5);
        if (!l.length) return;
        hh += '<div class="gl" style="grid-column:1/-1;margin-top:6px">' + k[0] + '</div>' + l.map(function (x, i) {
          var by = Object.keys(x.by);
          return '<div class="gl">' + (i + 1) + '.</div><div>' + team(x.t) + '</div><div class="gs"><span class="hold" style="color:var(--grnt)">' + pct(x.w, x.n) + '</span> <span class="k">' + verb + ' ' + x.w + ' of ' + x.n + '</span>' + (by.length ? '<br><span class="k">' + esc(by.slice(0, 4).join(', ')) + (by.length > 4 ? ' +' + (by.length - 4) : '') + '</span>' : '') + '</div>';
        }).join('');
      });
      return hh ? '<div class="defbox"><h3>' + title + '</h3><div class="ag">' + hh + '</div></div>' : '';
    };
    var when = whenTxt();
    var h = block(rank(atk), 'Our best attack teams ' + when, 'won') + block(rank(def), 'Our best walls ' + when, 'held');
    return (h || '<div class="notes">Not enough team records for ' + (A.rng ? 'this range' : 'this AoC yet') + ' (3+ fights per team).</div>') + '<div class="k" style="font-size:11px;margin:6px 4px 0">Teams with 3 or more fights ' + (A.rng ? whenTxt() : 'in this AoC') + ', best record first.</div>';
  }
  function wire(box) {
    var on = function (id, f) { var el = document.getElementById(id); if (el) el.onchange = f; };
    on('aview', function () { AV = this.value; ALIM = 60; aocRender(); aocUrl(); });
    on('awho', function () { AW = this.value; ALIM = 60; aocRender(); aocUrl(); });
    on('aside', function () { ASIDE = this.value; ALIM = 60; aocRender(); });
    on('aspan', function () { ASP = this.value; ADF = ADT = ''; ABAD = {}; ALIM = 60; aocRender(); aocUrl(); });
    var rt = document.getElementById('aretry');
    if (rt) rt.onclick = function () { ABAD = {}; aocRender(); };
    on('afrom', function () { ADF = this.value; if (ADF && ADT && ADF > ADT) ADT = ADF; ALIM = 60; aocRender(); aocUrl(); });
    on('ato', function () { ADT = this.value; if (ADT && ADF && ADT < ADF) ADF = ADT; ALIM = 60; aocRender(); aocUrl(); });
    var ad = document.getElementById('aalld');
    if (ad) ad.onclick = function () { ADF = ADT = ''; ALIM = 60; aocRender(); aocUrl(); };
    on('ares', function () { AR = this.value; ALIM = 60; aocRender(); });
    var mo = document.getElementById('amore');
    if (mo) mo.onclick = function () { ALIM += 60; aocRender(); };
    var sa = document.getElementById('aseeall');
    if (sa) sa.onclick = function () { AV = 'act'; ALIM = 60; aocRender(); aocUrl(); };
    Array.prototype.forEach.call(box.querySelectorAll('.apick'), function (b) {
      b.onclick = function () { var id = b.dataset.i; if (!id) return; var u = me || ls.get('gw_me_id'); AW = id === u ? 'me' : id; AV = 'hi'; aocRender(); aocUrl(); box.scrollIntoView({ block: 'start' }); };
    });
    Array.prototype.forEach.call(box.querySelectorAll('.mtab th[data-k]'), function (th) {
      var go = function () { if (ASORT.k === th.dataset.k) ASORT.d = -ASORT.d; else { ASORT.k = th.dataset.k; ASORT.d = th.dataset.k === 'n' ? 1 : -1; } aocRender(); };
      th.onclick = go;
      th.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } };
    });
    var cp = document.getElementById('acopy');
    if (cp) cp.onclick = function () {
      var url = location.href, ok = function () { document.getElementById('acopied').textContent = 'Copied.'; }, bad = function () { document.getElementById('acopied').textContent = url; };
      try { navigator.clipboard.writeText(url).then(ok, bad); } catch (e) { bad(); }
    };
  }

  // Re-render when the viewer picks their name above.
  var whoSel = document.getElementById('who');
  if (whoSel) whoSel.addEventListener('change', function () { if (TAB === 'aoc') aocRender(); });

  // Start: ?tab=aoc opens this tab (the main script only knows its own four).
  if ((q('av') || '') && VIEWS.some(function (v) { return v[0] === q('av'); })) AV = q('av');
  if (/^(me|\d+)$/.test(q('ap') || '')) AW = q('ap');
  if (/^\d{4}-\d{2}-\d{2}$/.test(q('ae') || '')) AID = q('ae');
  if (/^(2|3|5|all)$/.test(q('an') || '')) ASP = q('an');
  if (/^\d{4}-\d{2}-\d{2}$/.test(q('af') || '')) ADF = q('af');
  if (/^\d{4}-\d{2}-\d{2}$/.test(q('at') || '')) ADT = q('at');
  if (q('tab') === 'aoc') setTab('aoc', false);
  // Pointing at the tab is enough to start reading, and the newest AoC is read ahead once the page has settled.
  function ahead() { if (!A && !ALOAD) aocLoad(AID); }
  tb.addEventListener('pointerenter', ahead);
  setTimeout(function () { var n = navigator.connection; if (!(n && n.saveData)) ahead(); }, 5000);
})();
