// Draws the monitor's "IDE + terminal + Google Maps preview" onto a canvas.
export type Line = { t: string; c?: string };
const KW = new Set(['import', 'from', 'const', 'await', 'return', 'export', 'function', 'new']);

export class ScreenOS {
  W = 1600; H = 960; cv: HTMLCanvasElement; x: CanvasRenderingContext2D;
  typed = 0; target = '';
  term: Line[] = []; input = ''; userMode = false;
  rank = 7; city = 'Phoenix'; trade = 'plumber'; stop = false;
  rowY: Record<string, number> = {};
  onKey?: (ch: string) => void; onCall?: () => void;
  constructor() { this.cv = document.createElement('canvas'); this.cv.width = this.W; this.cv.height = this.H; this.x = this.cv.getContext('2d')!; }
  sleep(ms: number) { return new Promise<void>(r => setTimeout(r, ms)); }
  async typeCode(src: string) {
    this.target = src; this.typed = 0;
    while (this.typed < src.length && !this.userMode && !this.stop) {
      this.typed++; const ch = src[this.typed - 1]; if (ch.trim()) this.onKey?.(ch);
      await this.sleep(ch === '\n' ? 90 : 26 + Math.random() * 38);
    }
    this.typed = src.length;
  }
  print(t: string, c?: string) { this.term.push({ t, c }); if (this.term.length > 9) this.term.shift(); }
  async run(cmd: string) {
    const a = cmd.trim().toLowerCase().split(/\s+/); this.print('$ ' + cmd, 'p');
    if (!a[0]) return;
    if (a[0] === 'help') { ['rank <trade> <city>   watch a business climb the map', 'audit                 run a sample site audit', 'pricing               show plans', 'call                  talk to a real person', 'clear                 clear the terminal'].forEach(l => this.print('  ' + l, 'd')); return; }
    if (a[0] === 'clear') { this.term = []; return; }
    if (a[0] === 'pricing') { this.print('  local/basic     $875/mo', 'o'); this.print('  local/standard  $1,050/mo  · most popular', 'o'); this.print('  local/premium   $1,350/mo', 'o'); this.print('  no contracts · cancel anytime', 'g'); return; }
    if (a[0] === 'call') { this.print('  623-703-6353 · Mon–Fri 9:00–4:30 MST', 'g'); return; }
    if (a[0] === 'audit') { for (const [l, c] of [['→ crawling 48 pages', ''], ['✕ Google cannot read your business details', 'r'], ['✕ mobile load 4.8s', 'r'], ['! no pages for Mesa, Gilbert, Chandler', 'y'], ['✓ 5 issues found · free audit ready', 'g']] as [string, string][]) { this.print('  ' + l, c); await this.sleep(380); } return; }
    if (a[0] === 'rank') { this.trade = a[1] || this.trade; this.city = (a.slice(2).join(' ') || this.city).replace(/\b\w/g, m => m.toUpperCase()); await this.climb(); return; }
    this.print(`  command not found: ${a[0]} · try "help"`, 'r');
  }
  async climb() {
    this.rank = 7;
    this.print(`  → indexing "${this.trade} near me" in ${this.city}, AZ`, 'd'); await this.sleep(500);
    for (const r of [5, 3, 2, 1]) { await this.sleep(620); this.rank = r; this.print(`  ✓ map pack position ${r}`, r === 1 ? 'g' : ''); }
    this.print('  ☎ incoming call · new customer from Google Maps', 'o'); this.onCall?.();
  }
  async autoplay() {
    const cities = ['Phoenix', 'Scottsdale', 'Mesa', 'Tempe'], trades = ['plumber', 'dentist', 'roofer', 'hvac'];
    let i = 0;
    while (!this.stop) {
      if (this.userMode) { await this.sleep(400); continue; }
      this.city = cities[i % 4]; this.trade = trades[i % 4]; this.rank = 7;
      await this.typeCode(`import { arizona } from '@coderelated/local'\n\nconst you = await arizona.rank({\n  trade: '${this.trade}',\n  city:  '${this.city}',\n  goal:  'top 3 on Google Maps',\n})\n\n// you.calls → more every month`);
      if (this.userMode) continue;
      await this.sleep(300); this.print(`$ npm run rank -- --city ${this.city.toLowerCase()}`, 'p'); await this.climb();
      await this.sleep(3200); i++;
    }
  }
  key(e: KeyboardEvent) {
    if (e.metaKey || e.ctrlKey || e.altKey) return false;
    if (e.key === 'Enter') { if (!this.userMode) return false; const c = this.input; this.input = ''; this.run(c); return true; }
    if (e.key === 'Backspace') { if (!this.userMode) return false; this.input = this.input.slice(0, -1); return true; }
    if (e.key.length === 1) {
      if (!this.userMode) { this.userMode = true; this.term = []; this.print('interactive mode · type "help" and press enter', 'd'); }
      this.input += e.key; this.onKey?.(e.key); return true;
    }
    return false;
  }
  draw(t: number) {
    const { x, W, H } = this; const blink = Math.floor(t * 2) % 2 === 0;
    x.textAlign = 'left';
    x.fillStyle = '#0d0d10'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#16161a'; x.fillRect(0, 0, W, 56);
    ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc(30 + i * 26, 28, 8, 0, 7); x.fill(); });
    x.font = '500 20px "Geist Mono", monospace'; x.fillStyle = '#fff'; x.fillText('rank.ts', 130, 35); x.fillStyle = '#6b6b73'; x.fillText('terminal', 250, 35); x.fillText('preview · google maps', 380, 35);
    x.fillStyle = '#E9763A'; x.fillText('<CODE/RELATED>', W - 230, 35);
    const ew = 980, eh = 560;
    x.fillStyle = '#0f0f12'; x.fillRect(0, 56, ew, eh);
    x.font = '400 25px "Geist Mono", monospace';
    const shown = this.target.slice(0, this.typed).split('\n');
    shown.forEach((ln, i) => {
      const y = 112 + i * 40; x.fillStyle = '#3d3d45'; x.fillText(String(i + 1).padStart(2, ' '), 24, y);
      let px = 84;
      if (ln.trim().startsWith('//')) { x.fillStyle = '#6E6E73'; x.fillText(ln, px, y); px += x.measureText(ln).width; }
      else ln.split(/('[^']*'?)/).forEach(p => {
        if (p.startsWith("'")) { x.fillStyle = '#F7DCC4'; x.fillText(p, px, y); px += x.measureText(p).width; return; }
        p.split(/(\s+|[{}().,:])/).forEach(w => { if (!w) return; x.fillStyle = KW.has(w) ? '#E9763A' : w === 'rank' ? '#9FC9FF' : w === 'you' ? '#ffffff' : '#d9d6d0'; x.fillText(w, px, y); px += x.measureText(w).width; });
      });
      if (i === shown.length - 1 && !this.userMode && blink) { x.fillStyle = '#E9763A'; x.fillRect(px + 2, y - 22, 12, 28); }
    });
    x.fillStyle = '#09090b'; x.fillRect(0, 56 + eh, ew, H - 56 - eh);
    x.fillStyle = '#1d1d22'; x.fillRect(0, 56 + eh, ew, 2);
    x.font = '400 21px "Geist Mono", monospace';
    const col: Record<string, string> = { p: '#ffffff', d: '#8a8a92', g: '#7FD49B', r: '#FF7A6B', y: '#F5C26B', o: '#F0A67C' };
    let ty = 56 + eh + 38;
    this.term.slice(this.userMode ? -7 : -8).forEach(l => { x.fillStyle = col[l.c || ''] || '#c9c6c0'; x.fillText(l.t.slice(0, 74), 24, ty); ty += 32; });
    if (this.userMode) { x.fillStyle = '#E9763A'; x.fillText('❯', 24, ty); x.fillStyle = '#fff'; x.fillText(this.input, 56, ty); if (blink) { const w = x.measureText(this.input).width; x.fillStyle = '#E9763A'; x.fillRect(58 + w, ty - 20, 11, 26); } }
    else { x.fillStyle = 'rgba(240,166,124,.7)'; x.fillText('↳ click the screen and type "help"', 24, H - 18); }
    this.drawMaps(t, ew);
    const g = x.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, W * .75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.3)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  }

  // Google Maps mobile-style preview: real-looking map, pins with labels, filter chips,
  // and a results sheet whose rows slide into their new order as the rank climbs.
  drawMaps(t: number, ew: number) {
    const { x, W, H } = this; const px0 = ew, pw = W - ew; const me = this.rank === 1;
    const rr = (X: number, Y: number, w: number, h: number, r: number) => { x.beginPath(); x.roundRect(X, Y, w, h, r); };
    const shadow = (b: number, y = 2, a = .18) => { x.shadowColor = `rgba(0,0,0,${a})`; x.shadowBlur = b; x.shadowOffsetY = y; };
    const noShadow = () => { x.shadowColor = 'transparent'; x.shadowBlur = 0; x.shadowOffsetY = 0; };
    const MAPH = 520;
    // ---- map ----
    x.save(); x.beginPath(); x.rect(px0, 56, pw, MAPH - 56 + 30); x.clip();
    x.fillStyle = '#f6f4f0'; x.fillRect(px0, 56, pw, MAPH);
    for (let c = 0; c < 8; c++) for (let r = 0; r < 7; r++) {
      const bx = px0 - 30 + c * 92 + (r % 2) * 10, by = 40 + r * 76;
      x.fillStyle = (c * 7 + r * 3) % 9 === 0 ? '#e6efdf' : (c + r) % 3 === 0 ? '#ece8e1' : '#efebe5';
      rr(bx, by, 78, 62, 6); x.fill();
    }
    // park + canal
    x.fillStyle = '#cfe6c6'; x.beginPath(); x.moveTo(px0 + 10, 380); x.bezierCurveTo(px0 + 80, 330, px0 + 230, 350, px0 + 260, 410); x.bezierCurveTo(px0 + 280, 470, px0 + 120, 520, px0 + 20, 490); x.closePath(); x.fill();
    x.fillStyle = '#4f8a46'; x.font = 'italic 500 15px sans-serif'; x.fillText('Papago Park', px0 + 82, 440);
    x.strokeStyle = '#a9d3e6'; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); x.moveTo(px0 - 10, 210); x.bezierCurveTo(px0 + 160, 250, px0 + 300, 170, pw + px0 + 10, 230); x.stroke();
    x.fillStyle = '#5b95b0'; x.font = 'italic 14px sans-serif'; x.fillText('Arizona Canal', px0 + 420, 198);
    // highway with casing + shield
    const hw = () => { x.beginPath(); x.moveTo(px0 - 20, 345); x.bezierCurveTo(px0 + 200, 275, px0 + 380, 430, W + 20, 250); };
    x.strokeStyle = '#e8c45a'; x.lineWidth = 17; hw(); x.stroke(); x.strokeStyle = '#fde29a'; x.lineWidth = 11; hw(); x.stroke();
    x.fillStyle = '#fff'; shadow(4, 1, .2); rr(px0 + 468, 300, 54, 26, 6); x.fill(); noShadow(); x.fillStyle = '#2f6b3a'; x.font = '700 14px sans-serif'; x.textAlign = 'center'; x.fillText('101', px0 + 495, 318); x.textAlign = 'left';
    x.fillStyle = '#8a8580'; x.font = '500 14px sans-serif'; x.fillText('E Camelback Rd', px0 + 300, 112 + 64); x.fillText(`N ${this.city} Rd`, px0 + 34, 296);
    // my location
    const ml = [px0 + 250, 452]; x.fillStyle = 'rgba(66,133,244,.18)'; x.beginPath(); x.arc(ml[0], ml[1], 22 + Math.sin(t * 2) * 3, 0, 7); x.fill();
    x.fillStyle = '#fff'; x.beginPath(); x.arc(ml[0], ml[1], 10, 0, 7); x.fill(); x.fillStyle = '#4285F4'; x.beginPath(); x.arc(ml[0], ml[1], 7, 0, 7); x.fill();
    // pins
    const pin = (cx: number, cy: number, c: string, label: string, s = 1, mine = false) => {
      x.save(); x.translate(cx, cy); x.scale(s, s);
      if (mine && me) for (let k = 0; k < 2; k++) { const ph = ((t * .8 + k * .5) % 1); x.strokeStyle = `rgba(233,118,58,${1 - ph})`; x.lineWidth = 3; x.beginPath(); x.ellipse(0, 4, 18 + ph * 46, (18 + ph * 46) * .42, 0, 0, 7); x.stroke(); }
      shadow(8, 3, .3); x.fillStyle = c; x.beginPath(); x.arc(0, -32, 17, Math.PI * .85, Math.PI * .15); x.quadraticCurveTo(10, -12, 0, 4); x.quadraticCurveTo(-10, -12, -14.5, -41); x.closePath(); x.fill(); noShadow();
      x.fillStyle = mine ? '#fff' : '#8c1d16'; x.beginPath(); x.arc(0, -32, 6, 0, 7); x.fill();
      x.restore();
      x.font = `${mine ? 700 : 600} ${mine ? 17 : 14}px sans-serif`; const tw = x.measureText(label).width;
      if (mine) { x.fillStyle = me ? '#E9763A' : '#fff'; shadow(10, 3, .25); rr(cx + 26, cy - 52 * s, tw + 24, 30, 15); x.fill(); noShadow(); x.fillStyle = me ? '#fff' : '#E9763A'; x.fillText(label, cx + 38, cy - 32 * s); }
      else { x.lineWidth = 4; x.strokeStyle = '#fff'; x.strokeText(label, cx + 18, cy - 26); x.fillStyle = '#b3261e'; x.fillText(label, cx + 18, cy - 26); }
    };
    pin(px0 + 130, 262, '#ea4335', 'Desert Ridge Co.'); pin(px0 + 470, 236, '#ea4335', 'Valley Pros');
    if (!me) pin(px0 + 400, 420, '#ea4335', 'Saguaro Services');
    const myS = me ? 1.45 + Math.sin(t * 4) * .03 : .95;
    pin(me ? px0 + 320 : px0 + 560, me ? 360 : 486, '#E9763A', me ? 'Your Business · 4.9 ★' : `#${this.rank}`, myS, true);
    x.restore();
    // search bar + chips
    x.fillStyle = '#fff'; shadow(16, 4, .16); rr(px0 + 22, 74, pw - 44, 58, 29); x.fill(); noShadow();
    x.font = '700 26px sans-serif'; const gc = ['#4285F4', '#EA4335', '#FBBC05', '#34A853']; x.fillStyle = gc[Math.floor(t * .5) % 4]; x.fillText('G', px0 + 46, 113);
    x.fillStyle = '#202124'; x.font = '400 22px sans-serif'; x.fillText(`${this.trade} near me`, px0 + 84, 111);
    x.fillStyle = '#5f6368'; rr(W - 118, 90, 12, 22, 6); x.fill(); x.fillRect(W - 113, 112, 2, 7);
    x.fillStyle = '#E9763A'; x.beginPath(); x.arc(W - 66, 103, 17, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = '700 16px sans-serif'; x.textAlign = 'center'; x.fillText('Y', W - 66, 109); x.textAlign = 'left';
    let cxp = px0 + 22; x.font = '500 16px sans-serif';
    ['Open now', 'Top rated', 'Within 5 mi', 'Online booking'].forEach((c, i) => { const w = x.measureText(c).width + 32; x.fillStyle = i === 0 ? '#e8f0fe' : '#fff'; shadow(6, 2, .12); rr(cxp, 146, w, 36, 18); x.fill(); noShadow(); x.fillStyle = i === 0 ? '#1967d2' : '#3c4043'; x.fillText(c, cxp + 16, 170); cxp += w + 10; });
    // ---- results sheet ----
    x.fillStyle = '#fff'; shadow(30, -6, .22); rr(px0, MAPH - 20, pw, H - MAPH + 40, 28); x.fill(); noShadow();
    x.fillStyle = '#dadce0'; rr(px0 + pw / 2 - 24, MAPH - 8, 48, 6, 3); x.fill();
    x.fillStyle = '#202124'; x.font = '600 20px sans-serif'; x.fillText(`Results near ${this.city}, AZ`, px0 + 26, MAPH + 30);
    x.font = '500 16px sans-serif'; x.textAlign = 'right'; x.fillStyle = me ? '#188038' : '#c2571d'; x.fillText(me ? 'Your Business · #1' : `Your Business · #${this.rank} · not shown`, W - 26, MAPH + 30); x.textAlign = 'left';
    const comp = ['Desert Ridge Co.', 'Valley Pros', 'Saguaro Services', 'Sonoran Pros'];
    const order = [...comp]; if (this.rank <= 3) order.splice(this.rank - 1, 0, 'Your Business');
    const info: Record<string, [string, string, string]> = { 'Your Business': ['4.9', '164', '#E9763A'], 'Desert Ridge Co.': ['4.6', '212', '#7a8ea8'], 'Valley Pros': ['4.4', '158', '#8fa07a'], 'Saguaro Services': ['4.3', '96', '#a8867a'], 'Sonoran Pros': ['4.2', '71', '#9a8aa8'] };
    const top = MAPH + 52, RH = 128;
    x.save(); x.beginPath(); x.rect(px0, top - 6, pw, H - top + 6); x.clip();
    [...comp, 'Your Business'].forEach(name => {
      const i = order.indexOf(name); const target = i < 0 || i > 2 ? H + 40 : top + i * RH;
      const cur = this.rowY[name] ?? target; const y = cur + (target - cur) * .12; this.rowY[name] = y; if (y > H + 30) return;
      const mine = name === 'Your Business'; const [rt, rc, col] = info[name];
      if (mine) { x.fillStyle = '#fff'; x.fillRect(px0 + 8, y - 6, pw - 16, RH + 2); x.fillStyle = '#fff6ef'; shadow(18, 6, .12); rr(px0 + 12, y, pw - 24, RH - 10, 18); x.fill(); noShadow(); x.strokeStyle = 'rgba(233,118,58,.55)'; x.lineWidth = 2; x.stroke(); }
      else { x.fillStyle = '#fff'; x.fillRect(px0 + 12, y - 4, pw - 24, RH); x.fillStyle = '#ececec'; x.fillRect(px0 + 24, y + RH - 6, pw - 48, 1); }
      // thumbnail
      const g = x.createLinearGradient(px0 + 26, y + 14, px0 + 112, y + 100); g.addColorStop(0, col); g.addColorStop(1, '#2b2522');
      x.fillStyle = g; rr(px0 + 26, y + 16, 84, 84, 14); x.fill();
      x.fillStyle = 'rgba(255,255,255,.9)'; x.font = '600 30px sans-serif'; x.textAlign = 'center'; x.fillText(name[0], px0 + 68, y + 69); x.textAlign = 'left';
      x.fillStyle = mine ? '#c2571d' : '#202124'; x.font = '600 23px sans-serif'; x.fillText(name, px0 + 128, y + 40);
      x.fillStyle = '#3c4043'; x.font = '500 18px sans-serif'; x.fillText(rt, px0 + 128, y + 70);
      x.fillStyle = '#fbbc04'; x.font = '18px sans-serif'; x.fillText('★★★★★', px0 + 160, y + 70);
      x.fillStyle = '#70757a'; x.font = '400 17px sans-serif'; x.fillText(`(${rc}) · ${this.trade[0].toUpperCase() + this.trade.slice(1)} · ${(1.1 + comp.indexOf(name) * .7 + (mine ? .1 : 0)).toFixed(1)} mi`, px0 + 266, y + 70);
      x.fillStyle = '#188038'; x.font = '500 17px sans-serif'; x.fillText('Open', px0 + 128, y + 98); x.fillStyle = '#70757a'; x.fillText(' · Closes 4:30 PM', px0 + 170, y + 98);
      if (mine && me) {
        const pulse = .5 + Math.sin(t * 6) * .5;
        x.fillStyle = `rgba(26,115,232,${.15 * pulse})`; x.beginPath(); x.arc(W - 70, y + 58, 40 + pulse * 6, 0, 7); x.fill();
        x.fillStyle = '#1a73e8'; shadow(12, 3, .3); x.beginPath(); x.arc(W - 70, y + 58, 32, 0, 7); x.fill(); noShadow();
        x.fillStyle = '#fff'; x.font = '26px sans-serif'; x.textAlign = 'center'; x.fillText('✆', W - 70, y + 67); x.font = '600 13px sans-serif'; x.fillStyle = '#1a73e8'; x.fillText('Call', W - 70, y + 110); x.textAlign = 'left';
      }
    });
    x.restore();
  }
}
