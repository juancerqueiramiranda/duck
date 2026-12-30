// Sem endereço, os botões viram "chega em breve".
const BAIXAR = { url: 'Duck-Setup.exe', tamanho: '1,4 MB' };
const $ = q => document.querySelector(q), parado = matchMedia('(prefers-reduced-motion: reduce)');
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
document.querySelectorAll('[data-baixar]').forEach((el, i) => {
  el.innerHTML = BAIXAR.url
    ? `<a class="btn" href="${BAIXAR.url}" download>Baixar para Windows</a>${i ? '' : '<a class="leve" href="#amostra">Testar aqui no site</a>'}<small>Versão de teste, ${BAIXAR.tamanho}. O Windows vai avisar que não conhece quem fez, porque o arquivo ainda não é assinado.</small>`
    : (i ? '' : '<a class="btn" href="#amostra">Testar aqui no site</a>') + '<small>O download para Windows chega em breve.</small>';
});

// ---------- a piscina ----------
(() => {
  const cv = $('#piscina'), g = cv.getContext('2d'), topo = $('#topo');
  let W, H, P, Y, ceu = 0; // P = tamanho do pixel, Y = linha da água
  const arte = (linhas, cor) => { // desenha uma vez e reaproveita
    const c = document.createElement('canvas'); c.width = Math.max(...linhas.map(l => l.length)); c.height = linhas.length;
    const x = c.getContext('2d'); linhas.forEach((l, j) => [...l].forEach((k, i) => { if (cor[k]) { x.fillStyle = cor[k]; x.fillRect(i, j, 1, 1) } })); return c;
  };
  const extra = { ...CORES, n: '#fff', m: '#d9f0fa', c: '#ffe27a' };
  const pato = arte(NADANDO, extra);
  const nuvem = arte(['.....nnnn........', '...nnnnnnn.nnn...', '..nnnnnnnnnnnnnn.', 'nnnnnnnnnnnnnnnnn', '.mmmmmmmmmmmmmm..'], extra);
  const sol = arte(['....yyyyy....', '..yyyyyyyyy..', '.ycccyyyyyyy.', '.yccyyyyyyyy.', 'yyyyyyyyyyyyy', 'yyyyyyyyyyyyy', 'yyyyyyyyyyyyy', 'yyyyyyyyyyyyy', 'yyyyyyyyyyyyy', '.yyyyyyyyyyy.', '.yyyyyyyyyyy.', '..yyyyyyyyy..', '....yyyyy....'], extra);
  // o pato só vai e volta, sem pressa
  const D = { x: 0, v: 0, lado: 1, meta: 1 };
  let t = 0, ant = 0, pronto = false, visivel = true;

  function medir() {
    const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), Wa = W;
    W = r.width; H = r.height; P = W < 640 ? 7 : W < 1100 || H < 840 ? 10 : 13; Y = H - 13 * P; ceu = $('h1').offsetTop + $('h1').offsetHeight;
    cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); g.imageSmoothingEnabled = false;
    if (!pronto) { D.x = W * .42; pronto = true }
    else D.x *= W / Wa;
    if (parado.matches) pinta();
  }
  const onda = (cor, crista, y, desl) => {
    const n = [1, 0, 0, 1, 2, 2], p = ((desl % 6) + 6) % 6;
    for (let i = -6; i * P < W; i++) {
      const h = n[((i % 6) + 6) % 6], x = Math.round((i + p) * P), w = Math.round((i + 1 + p) * P) - x, a = y - h * P;
      if (crista) { g.fillStyle = crista; g.fillRect(x, a, w, P) }
      g.fillStyle = cor; g.fillRect(x, a + (crista ? P : 0), w, H - a);
    }
  };

  function passo(dt) {
    t += dt;
    const meio = 9.5 * P;
    if (D.x > W - meio * 1.1) D.meta = -1; else if (D.x < meio * 1.1) D.meta = 1;
    D.v += (D.meta * 7 * P - D.v) * lim(dt * 2.2); D.x = lim(D.x + D.v * dt, meio, W - meio);
    if (Math.abs(D.v) > P) D.lado = Math.sign(D.v);
  }
  const poe = (i, x, y) => g.drawImage(i, x, y, i.width * P, i.height * P);
  function pinta() {
    g.fillStyle = '#e2f5fd'; g.fillRect(0, 0, W, H);
    if (W < 1000) poe(sol, W - 9.5 * P, -3 * P);
    else { // ao lado do texto, nunca atrás do título
      const alto = Math.min(ceu + P, Y - 30 * P);
      poe(sol, W - 20 * P, alto); poe(nuvem, W - 31 * P + Math.sin(t * .12) * 5 * P, alto + 8 * P); poe(nuvem, W - 11 * P + Math.sin(t * .09 + 2) * 4 * P, alto + 2 * P);
    }
    onda('#38c6f4', '#7fddfa', Y, t * 1.5);
    const dy = Y - 11.6 * P + Math.sin(t * 2.6) * .5 * P;
    g.save(); g.translate(D.x, dy); g.scale(D.lado, 1); g.drawImage(pato, -9 * P, 0, 19 * P, 16 * P); g.restore();
    onda('#21aede', '', Y + 4 * P, -t * 1.5);
  }
  function volta(ms) { if (!visivel || parado.matches) { ant = 0; return } const dt = ant ? Math.min(.05, (ms - ant) / 1000) : 0; ant = ms; passo(dt); pinta(); requestAnimationFrame(volta) }
  const roda = () => { ant = 0; requestAnimationFrame(volta) };
  addEventListener('resize', medir); medir();
  document.fonts?.ready.then(medir);
  new IntersectionObserver(([e]) => { const v = e.isIntersecting; if (v && !visivel) { visivel = true; roda() } visivel = v }).observe(topo);
  parado.addEventListener('change', () => { parado.matches ? pinta() : roda() });
  roda();
})();

// ---------- a amostra do instalador ----------
(() => {
  const TEMAS = {
    Uva: { bg: '#5130c4', deep: '#1d1259', btn: '#ffcf3d', ink: '#1d0f52' },
    Mato: { bg: '#0a7d49', deep: '#06452b', btn: '#ffcb2e', ink: '#04210e' },
    Mar: { bg: '#0c4fae', deep: '#072f6b', btn: '#ffd23d', ink: '#04264f' },
    Sol: { bg: '#c93f1c', deep: '#7c200a', btn: '#fff0c9', ink: '#5a1604' },
  };
  const jan = $('#janela'), filme = $('#filme'), ir = $('#ir'), nome = $('#nome'), frase = $('#frase'), aviso = $('#aviso');
  $('#cores').innerHTML = Object.entries(TEMAS).map(([k, c], i) => `<label title="${k}"><input type="radio" name="c" value="${k}" aria-label="${k}"${i ? '' : ' checked'}><i style="background:linear-gradient(90deg,${c.bg} 68%,${c.btn} 68%)"></i></label>`).join('');
  let vis = false, seu = '', ini = 0;
  const app = () => $('#cn').value.trim() || 'Seu app';

  // o vídeo só carrega quando a amostra aparece, e para quando ela sai da tela
  const toca = () => { if (vis && filme.src && !parado.matches) filme.play().catch(() => {}); else filme.pause() };
  function passa(url, capa) { jan.classList.toggle('sem', !url); filme.poster = capa || ''; if (url) { filme.src = url; filme.load() } else { filme.removeAttribute('src'); filme.load() } toca(); titulo() }
  const solta = () => { if (seu) URL.revokeObjectURL(seu); seu = ''; $('#arq').value = ''; $('.meu').classList.remove('on') };
  document.querySelectorAll('[name=v]').forEach(r => r.onchange = () => { solta(); aviso.textContent = ''; passa(r.value && r.value + '.mp4', r.value && r.value + '.jpg'); recomeca() });
  $('#arq').onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    if (f.size > 20e6) { e.target.value = ''; aviso.textContent = 'O Duck aceita vídeos de até 20 MB. Escolha um menor.'; return }
    if (seu) URL.revokeObjectURL(seu); seu = URL.createObjectURL(f);
    document.querySelectorAll('[name=v]').forEach(r => r.checked = false); $('.meu').classList.add('on');
    aviso.textContent = 'Seu vídeo toca só aqui. Ele não é enviado para lugar nenhum.'; passa(seu); recomeca();
  };
  filme.onerror = () => { if (!seu) return; solta(); $('[name=v][value=""]').checked = true; passa(''); aviso.textContent = 'Este vídeo não abriu no navegador. Tente um arquivo .mp4.' };

  function titulo() {
    const W = jan.clientWidth, pe = W <= 560, sem = jan.classList.contains('sem'), larg = pe ? W - 48 : W * (sem ? .54 : .43);
    nome.style.fontSize = '100px'; nome.style.width = 'max-content'; const k = nome.offsetWidth || 1; nome.style.fontSize = Math.min(100 * larg / k, pe ? 52 : W * (sem ? .13 : .096)) + 'px'; nome.style.width = '';
  }
  const rotulo = s => { ir.querySelector('span').textContent = s; ir.querySelector('em').textContent = s }, enche = p => { ir.querySelector('b').style.width = p + '%'; ir.style.setProperty('--p', p + '%') };
  const curva = [[0, 0], [.12, .09], [.3, .34], [.38, .37], [.62, .71], [.72, .76], [.9, .96], [1, 1]];
  const escreve = s => { if (frase.textContent !== s) frase.textContent = s };
  const sobe = s => jan.style.setProperty('--s', s); // quanto a logo já subiu
  function estado(e) {
    jan.dataset.e = e; sobe(e === 'pronto' ? 1 : 0);
    if (e === 'oi') { enche(100); rotulo('Instalar'); nome.textContent = app(); escreve($('#cf').value) }
    if (e === 'indo') { ini = performance.now(); requestAnimationFrame(anda) }
    if (e === 'pronto') { enche(100); rotulo('Ver de novo'); nome.textContent = 'Pronto!'; escreve(app() + ' já está no menu Iniciar.') }
    titulo();
  }
  const recomeca = () => { if (jan.dataset.e === 'pronto') estado('oi') };
  function anda() {
    if (jan.dataset.e !== 'indo') return;
    const u = lim((performance.now() - ini) / 2900); if (u >= 1) return estado('pronto');
    let k = 1; while (u > curva[k][0]) k++;
    const [a, b] = curva[k - 1], [c, d] = curva[k], v = (u - a) / (c - a), p = mix(b, d, v * v * (3 - 2 * v)); enche(p * 100); sobe(p); rotulo(Math.round(p * 100) + '%');
    escreve(u < .72 ? 'Copiando os arquivos' : u < .93 ? 'Criando os atalhos' : 'Quase lá'); requestAnimationFrame(anda);
  }
  ir.onclick = () => { const e = jan.dataset.e; if (e !== 'indo') estado(e === 'pronto' ? 'oi' : parado.matches ? 'pronto' : 'indo') };
  for (const [ev, s] of [['pointerenter', .22], ['pointerleave', 0]]) ir.addEventListener(ev, () => { if (jan.dataset.e === 'oi') sobe(s) });
  for (const c of ['#cn', '#cf']) $(c).oninput = () => estado('oi');
  $('#cores').onchange = e => { const c = TEMAS[e.target.value]; for (const k in c) jan.style.setProperty('--' + k, c[k]) };
  for (const [k, v] of Object.entries(TEMAS.Uva)) jan.style.setProperty('--' + k, v);
  new ResizeObserver(titulo).observe(jan); document.fonts?.ready.then(titulo);
  parado.addEventListener('change', toca);
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis && !filme.src && !jan.classList.contains('sem')) filme.src = 'espaco.mp4'; toca() }, { threshold: .2 }).observe(jan);
})();
