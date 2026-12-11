// Mundo "litoral": costa em CORTE (PLANO-KIRO-MUNDOS.md, mundo 5; feito pelo Claude na rotina de 11/12/2026).
// O corte (face em z = ZF) vai da terra (esquerda, x < 0) para o mar (direita): terra firme no alto, praia que desce,
// fundo do mar e rocha. Mar com ondas animadas, cidade de praia e morros ao fundo, horizonte do mar a direita.
// Sem etapas fixas (igual terreno/riacho/campo): cada cena diz o estado em "p"; [a, b] anima de a ate b na cena.
//
// p aceito (tudo opcional):
//  foco: "geral" | "casa" | "muro" | "praia" | "pier" | "quebramar" | "farol" | "lanterna" | "ilha" | "mar" | "fundo"
//  -- mar --
//  mare: nivel do mar em m (padrao 0; terra firme em 1.2)   onda: altura das ondas em m (0..3; padrao 0.5)
//  tsunami: 0..1 (a onda gigante atravessa da direita ate a terra; use [0, 1])   tsunami_h: altura em m (padrao 5)
//  forca: 0..1 (setas amarelas das ondas batendo na terra/muro)   respingo: 0..1 (agua espirrando por cima do muro)
//  chuva: 0..1   vento: 0..1 (setas de vento)
//  -- praia e casa --
//  casa: 1 (casa de praia em x = -7)   casa_cai: 0..1 (a casa tomba para o mar)
//  erosao: 0..1 (o mar come a praia: a areia desce e a borda da terra recua ate passar sob a casa)
//  areia: 0..1 (engorda de praia: areia nova alarga a praia)   espigao: 1 (espigoes de pedra entrando no mar, ao fundo)
//  -- muro de contencao --
//  muro: "reto" | "curvo" (paredao de concreto em x = -3; curvo = topo que devolve a onda)   muro_h: altura acima da terra em m (padrao 1.5)
//  escava: 0..1 (a onda cava um buraco no pe do muro)   muro_cai: 0..1 (o muro tomba para o mar)
//  enrocamento: 1 (pedras no pe do muro)   tetrapodes: 1 (tetrapodes de concreto no pe do muro, ou no quebra-mar se houver)
//  -- porto --
//  quebramar: 1 (quebra-mar de pedra paralelo a costa, em x = 11; atras dele o mar fica calmo)   leva: 0..1 (as ondas levam as pedras do topo)
//  barcos: n (0..4 barcos atracados entre a praia e o quebra-mar)   bate: 0..1 (barcos jogados pelas ondas)
//  -- pier --
//  pier: "madeira" | "concreto" (pier sobre estacas, de x = -3 ate 15)   pier_h: altura do deck em m (padrao 2.2)
//  podre: 0..1 (estacas de madeira comidas na linha d'agua)   pier_cai: 0..1 (as ondas arrancam a ponta do deck)
//  -- farol (x = -13) --
//  farol: "fogo" | "lampada" | "lente"   luz: 0..1 (facho de luz girando; com "lente" o facho e longo e fino)
//  -- ilha artificial (x = 14) --
//  ilha: 0..1 (a ilha de areia sobe do fundo ate passar do nivel do mar)   ilha_afunda: m (a ilha cede no fundo mole)
//  ilha_muro: 1 (muro de pedra em volta)   ilha_topo: "areia" | "cidade" | "aeroporto"   draga: 1 (navio draga jogando areia)
//  lama: 1 (camada de argila mole sob a ilha, no corte)
//  -- geral --
//  rotulo: "TEXTO"   cor: "red" | "green" | "white"   marcas: [{"t": "Sand", "x": 0, "y": -2}]
(() => {
const X0 = -24, X1 = 26, Z0 = -40, Z1 = 2.5, ZF = Z1 + 0.06, TERRA = 1.2, YR = -6.3, YB = -18;
if (!GERA.praia) GERA.praia = () => geraTerra(0xdcc28c, 17, 420, [0.75, 1.15]);
const XM = -3, XC = -7, XF = -13, XQ = 11, XI = 14;
const W3 = { cache: {} };
const V = (v, lt, d = 0) => v === undefined || v === null ? d : Array.isArray(v) ? lerp(v[0], v[1], ease(clamp(lt * 1.6))) : v;
const sstep = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };

// perfil do chao no corte (praia + fundo do mar), com erosao / engorda / buraco no pe do muro
function perfil(x, e, n, s) {
  const xe = XM - 5 * e;               // borda da terra recua com a erosao
  const xp = 6 + 6 * n;                 // fim da praia avanca com areia nova
  let y;
  if (x <= xe) y = TERRA;
  else if (x <= xe + 0.8 && e > 0.02) y = lerp(TERRA, TERRA - 1.1 * e, (x - xe) / 0.8);   // degrau (escarpa)
  else if (x <= xp) { const x0 = e > 0.02 ? xe + 0.8 : xe, y0 = e > 0.02 ? TERRA - 1.1 * e : TERRA; y = lerp(y0, -1.2 - 0.7 * e + 0.6 * n, (x - x0) / (xp - x0)); }
  else if (x <= 20) y = lerp(-1.2 - 0.7 * e + 0.6 * n, -6, (x - xp) / (20 - xp));
  else y = -6;
  if (s > 0.01) y -= 1.6 * s * Math.exp(-Math.pow((x - (XM + 1.1)) / 1.1, 2));
  return y;
}

function geoPerfil(e, n, s) {
  const k = [e, n, s].map(v => Math.round(v * 40)).join('_');
  if (W3.cache[k]) return W3.cache[k];
  const sh = new T3.Shape(); sh.moveTo(X0, YR);
  for (let i = 0; i <= 100; i++) { const xx = X0 + (X1 - X0) * i / 100; sh.lineTo(xx, perfil(xx, e, n, s)); }
  sh.lineTo(X1, YR); sh.closePath();
  const g = new T3.ExtrudeGeometry(sh, { depth: Z1 - Z0, bevelEnabled: false, curveSegments: 1 });
  const keys = Object.keys(W3.cache); if (keys.length > 120) { W3.cache[keys[0]].dispose(); delete W3.cache[keys[0]]; }
  return (W3.cache[k] = g);
}

function onda(x, t, p, lt, xs) {
  const A = V(p.onda, lt, 0.5) * 0.5, calmo = p.quebramar && x < XQ - 1 ? 0.22 : 1, perto = clamp((x - xs) / 4);
  let y = A * calmo * perto * (Math.sin(x * 0.6 + t * 1.7) * 0.75 + Math.sin(x * 1.3 + t * 2.6) * 0.25);
  const ts = V(p.tsunami, lt);
  if (ts > 0.001) { const H = V(p.tsunami_h, lt, 5), xc = lerp(24, XF - 2, ts), d = (x - xc) / 3.2;
    y += H * Math.exp(-d * d) + (x > xc ? H * 0.45 * clamp((x - xc) / 6) : 0); }
  return y;
}

function fundo() {
  const ceu = new T3.Mesh(new T3.SphereGeometry(200, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new T3.MeshBasicMaterial({ map: textura('ceu', GERA.ceu).tx, side: T3.BackSide, fog: false }));
  ceu.material.map.repeat.set(3, 1); scene.add(ceu);
  scene.fog = new T3.Fog(0xcfe0ea, 50, 190);
  // mar ate o horizonte
  W3.marM = tmat('agua', { relevo: 0.6, roughness: 0.25, metalness: 0.1 });
  W3.marLonge = new T3.Mesh(new T3.PlaneGeometry(500, 400), W3.marM); W3.marLonge.rotation.x = -Math.PI / 2; W3.marLonge.position.set(X1 + 240, -0.06, -120); scene.add(W3.marLonge); uvMundo(W3.marLonge, 6);
  W3.marFundo = new T3.Mesh(new T3.PlaneGeometry(X1 + 60, 300), W3.marM); W3.marFundo.rotation.x = -Math.PI / 2; W3.marFundo.position.set(X1 / 2 + 10, -0.06, Z0 - 150); scene.add(W3.marFundo); uvMundo(W3.marFundo, 6);
  // terra ao fundo: cidade de praia e morros a esquerda
  const gram = tmat('grama', { relevo: 1 });
  const chao = new T3.Mesh(new T3.PlaneGeometry(200, 300), gram); chao.rotation.x = -Math.PI / 2; chao.position.set(X0 - 100, TERRA - 0.01, -100); scene.add(chao); uvMundo(chao, 3);
  const morro = mat(0x6d8a58, { roughness: 1 });
  for (const [mx, mz, r, h] of [[-90, -150, 50, 0.5], [-40, -170, 45, 0.4], [-120, -90, 40, 0.55]]) { const m = new T3.Mesh(new T3.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), morro); m.scale.y = h; m.position.set(mx, 0, mz); scene.add(m); }
  const cores = [0xf2e6d0, 0xe8c9a0, 0xd9e4ea, 0xf0d8c8, 0xcfd8c0];
  for (let i = 0; i < 14; i++) { const hx = X0 + 2 + rnd(i * 3.7) * 18, hz = Z0 + 4 + rnd(i * 5.1) * 30, hh = 2.5 + rnd(i * 2.3) * 5;
    if (hz > -6) continue;
    box(3 + rnd(i) * 2, hh, 3, mat(cores[i % 5]), hx, TERRA + hh / 2, hz);
    box(3.4 + rnd(i) * 2, 0.25, 3.4, mat(0xb4553a), hx, TERRA + hh + 0.1, hz); }
  for (const [px, pz, sc] of [[-20, -8, 1.2], [-17, -22, 1.4], [-22, -30, 1.3], [-9, -34, 1.2]]) arvore(px, pz, sc);
}

function pecas() {
  const conc = tmat('concreto', { relevo: 1.5 }), mad = tmat('madeira', { relevo: 1.2 }), pedra = tmat('rocha', { relevo: 3 });
  // casa de praia sobre a terra
  W3.casa = grupo(); W3.casa.position.set(XC, TERRA, 0);
  W3.casaIn = grupo(W3.casa);
  { const g = W3.casaIn; uvMundo(box(4.4, 2.6, 3.6, mat(0xf3efe6), 0, 1.3, 0, g), 1.5);
    for (const s of [-1, 1]) { const t = box(2.6, 0.1, 4.2, mat(0x3f6f8a, { roughness: 0.6 }), s * 1.15, 3.0, 0, g); t.rotation.z = -s * 0.5; }
    box(0.9, 1.7, 0.05, mat(0x3f6f8a), -0.9, 0.85, 1.83, g); box(1.1, 0.9, 0.05, mat(0x9fc4dc, { roughness: 0.2 }), 1.0, 1.5, 1.83, g);
    box(4.6, 0.12, 1.2, mad, 0, 0.06, 2.4, g); }
  // muro de contencao (corre ao longo de z)
  W3.muro = grupo(); W3.muro.position.set(XM, 0, 0);
  W3.muroCorpo = box(0.9, 1, Z1 - Z0, conc, 0, 0, (Z0 + Z1) / 2, W3.muro); uvMundo(W3.muroCorpo, 2);
  W3.muroLabio = grupo(W3.muro);
  { const sh = new T3.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(0.9, 0.1, 1.3, 0.9); sh.lineTo(1.0, 1.0); sh.quadraticCurveTo(0.6, 0.45, 0, 0.5); sh.closePath();
    const l = new T3.Mesh(new T3.ExtrudeGeometry(sh, { depth: Z1 - Z0, bevelEnabled: false }), conc); l.position.set(0.0, 0, Z0); l.castShadow = true; W3.muroLabio.add(l); }
  // pedras e tetrapodes no pe do muro / do quebra-mar
  W3.enroc = grupo();
  for (let i = 0; i < 70; i++) { const s = new T3.Mesh(new T3.IcosahedronGeometry(0.35 + rnd(i * 2.3) * 0.3, 0), pedra); s.position.set(XM + 0.6 + rnd(i * 1.3) * 2.2, 0, Z0 + 2 + (i / 70) * (Z1 - Z0 - 2.3)); s.rotation.set(i, i * 2, i * 3); s.userData.u = rnd(i * 1.3); s.castShadow = true; W3.enroc.add(s); }
  const tetra = () => { const g = new T3.Group(), m = mat(0xc9c5bb, { roughness: 0.9 });
    const dirs = [[0, 1, 0], [0.943, -0.333, 0], [-0.471, -0.333, 0.816], [-0.471, -0.333, -0.816]];
    for (const d of dirs) { const c = new T3.Mesh(new T3.CylinderGeometry(0.12, 0.3, 0.9, 8), m); const v = new T3.Vector3(...d); c.position.copy(v.clone().multiplyScalar(0.42)); c.quaternion.setFromUnitVectors(new T3.Vector3(0, -1, 0), v.clone().negate()); c.castShadow = true; g.add(c); }
    return g; };
  W3.tetras = grupo(); for (let i = 0; i < 46; i++) { const tt = tetra(); tt.scale.setScalar(1.6); tt.rotation.set(rnd(i) * 6, rnd(i * 2) * 6, rnd(i * 3) * 6); tt.userData = { u: rnd(i * 4.4), w: (i % 23) / 23, fila: i < 23 ? 0 : 1 }; W3.tetras.add(tt); }
  // quebra-mar (trapezio de pedra ao longo de z)
  { const sh = new T3.Shape(); sh.moveTo(-3.4, 0); sh.lineTo(-1.1, 1); sh.lineTo(1.1, 1); sh.lineTo(3.4, 0); sh.closePath();
    W3.qm = new T3.Mesh(new T3.ExtrudeGeometry(sh, { depth: Z1 - Z0, bevelEnabled: false }), pedra); W3.qm.position.set(XQ, -4.4, Z0); W3.qm.castShadow = W3.qm.receiveShadow = true; scene.add(W3.qm); uvMundo(W3.qm, 1.5); }
  // espigoes: fileiras de pedra ao longo de x, ao fundo
  W3.esp = grupo();
  for (const zz of [-9, -21, -33]) for (let i = 0; i < 16; i++) { const xx = XM - 1 + i * 0.75, s = new T3.Mesh(new T3.IcosahedronGeometry(0.55, 0), pedra); s.position.set(xx, 0, zz + (rnd(i + zz) - 0.5) * 0.6); s.userData.x = xx; s.rotation.set(i, i * 1.7, 0); W3.esp.add(s); }
  // barcos
  W3.barcos = []; for (let i = 0; i < 4; i++) { const g = grupo(); const casco = mat([0xd8473a, 0xf2f2ee, 0x2f6fa8, 0xe8b23a][i]);
    box(2.6, 0.6, 1.1, casco, 0, 0, 0, g); box(1.0, 0.7, 0.8, mat(0xf4f4f0), -0.3, 0.6, 0, g); const m = cyl(0.04, 0.04, 2.4, mat(0x6b4a2e), 6, g); m.position.set(0.5, 1.4, 0);
    g.userData = { x: 3.6 + i * 1.7, z: Z1 - 1.2 - i * 3.2 }; W3.barcos.push(g); }
  // pier: deck em segmentos + estacas
  W3.pier = grupo(); W3.pierSeg = []; W3.estacas = []; W3.pierMad = mad; W3.pierConc = conc;
  for (let i = 0; i < 9; i++) { const sg = grupo(W3.pier); sg.userData.x = XM + 1 + i * 2; const d = box(2.02, 0.22, 2.2, mad, 0, 0, 0, sg); sg.userData.deck = d;
    for (const s of [-1, 1]) box(0.1, 0.9, 0.1, mat(0x6b4a2e), 0, 0.55, s * 1.05, sg);
    W3.pierSeg.push(sg); }
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const e = cyl(0.17, 0.17, 1, mat(0x5a4028, { roughness: 0.9 }), 10, W3.pier); e.userData = { x: XM + 1 + i * 2, z: s * 0.85 }; W3.estacas.push(e);
    const r = cyl(0.17, 0.17, 0.6, mat(0x2a2016), 10, W3.pier); r.userData.anel = e; e.userData.anelM = r; }
  // farol
  W3.farol = grupo(); W3.farol.position.set(XF, TERRA, -3);
  { const g = W3.farol, br = mat(0xf4f1ea), vm = mat(0xc0362c);
    for (let k = 0; k < 5; k++) { const c = cyl(1.25 - k * 0.16, 1.4 - k * 0.16, 1.9, k % 2 ? vm : br, 20, g); c.position.y = 0.95 + k * 1.9; }
    box(2.4, 0.15, 2.4, mat(0x2a2e33), 0, 9.6, 0, g);
    W3.vidro = cyl(0.75, 0.75, 1.3, mat(0xbfe2f2, { transparent: true, opacity: 0.35, roughness: 0.1 }), 16, g); W3.vidro.position.y = 10.35;
    const tp = new T3.Mesh(new T3.ConeGeometry(0.95, 0.8, 16), mat(0x2a2e33)); tp.position.y = 11.4; g.add(tp);
    W3.lente = grupo(g); W3.lente.position.y = 10.35;
    for (let k = 0; k < 6; k++) { const r = new T3.Mesh(new T3.TorusGeometry(0.18 + k * 0.08, 0.025, 6, 24), mat(0xe6d38a, { metalness: 0.6, roughness: 0.15, emissive: 0x6a5a20 })); r.rotation.y = Math.PI / 2; W3.lente.add(r); }
    W3.lamp = new T3.Mesh(new T3.SphereGeometry(0.2, 12, 8), new T3.MeshBasicMaterial({ color: 0xfff2b0 })); W3.lamp.position.y = 10.35; g.add(W3.lamp);
    W3.fogoF = grupo(g); W3.fogoF.position.y = 9.75; for (let i = 0; i < 5; i++) { const f = new T3.Mesh(new T3.ConeGeometry(0.16, 0.7, 6), new T3.MeshBasicMaterial({ color: i % 2 ? 0xffd040 : 0xff6a1a, transparent: true, opacity: 0.9 })); f.position.set((i - 2) * 0.12, 0.35, 0); W3.fogoF.add(f); }
    W3.facho = grupo(g); W3.facho.position.y = 10.35;
    W3.fachoM = new T3.MeshBasicMaterial({ color: 0xfff1a8, transparent: true, opacity: 0.25, depthWrite: false, side: T3.DoubleSide });
    W3.cone = new T3.Mesh(new T3.ConeGeometry(1, 1, 20, 1, true), W3.fachoM); W3.cone.rotation.z = Math.PI / 2; W3.facho.add(W3.cone);
    W3.luzF = new T3.PointLight(0xffe7a0, 0, 14); W3.luzF.position.y = 10.35; g.add(W3.luzF); }
  // ilha artificial (trapezio que vai do fundo ao topo, so de z = -14 ate o corte)
  { const sh = new T3.Shape(); sh.moveTo(-6, 0); sh.lineTo(-3.4, 1); sh.lineTo(3.4, 1); sh.lineTo(6, 0); sh.closePath();
    W3.ilha = new T3.Mesh(new T3.ExtrudeGeometry(sh, { depth: 16.5, bevelEnabled: false }), tmat('praia', { relevo: 1 })); W3.ilha.position.set(XI, -6, Z1 - 16.5); W3.ilha.castShadow = W3.ilha.receiveShadow = true; scene.add(W3.ilha); uvMundo(W3.ilha, 2);
    W3.ilhaMuro = grupo(); for (let i = 0; i < 40; i++) { const s = new T3.Mesh(new T3.IcosahedronGeometry(0.45, 0), pedra); const lado = i < 20 ? -1 : 1, k = (i % 20) / 20; s.position.set(XI + lado * 3.6, 0, Z1 - 0.4 - k * 15.8); s.rotation.set(i, i * 2, 0); W3.ilhaMuro.add(s); }
    W3.ilhaTopo = grupo(); W3.cidade = grupo(W3.ilhaTopo); W3.aero = grupo(W3.ilhaTopo);
    for (let i = 0; i < 8; i++) { const hh = 1.2 + rnd(i * 3.3) * 2.8; box(1.1, hh, 1.1, mat([0xd9e1e8, 0xbfcad3, 0xe8e0d0][i % 3], { roughness: 0.4 }), XI - 2.2 + (i % 4) * 1.5, hh / 2, Z1 - 3 - Math.floor(i / 4) * 5, W3.cidade); }
    box(6.2, 0.04, 14, mat(0x3a3d42), XI, 0.02, Z1 - 8.3, W3.aero); for (let k = 0; k < 7; k++) box(0.12, 0.05, 1, mat(0xffffff), XI, 0.05, Z1 - 2 - k * 2, W3.aero);
    { const av = grupo(W3.aero); av.position.set(XI + 0.6, 0.35, Z1 - 6); box(0.4, 0.4, 3.2, mat(0xf2f2f2), 0, 0, 0, av); box(3.2, 0.08, 0.7, mat(0xf2f2f2), 0, 0, 0.2, av); box(1.2, 0.06, 0.4, mat(0xf2f2f2), 0, 0.1, -1.4, av); }
    W3.lamaCorte = box(18, 1, 0.04, tmat('argila', { color: 0x7a6a5a }), XI, 0, ZF + 0.01); W3.lamaCorte.castShadow = false; }
  // navio draga
  W3.draga = grupo(); W3.draga.position.set(22, 0, -3);
  box(6, 1.2, 2.2, mat(0x2f3f55), 0, 0.2, 0, W3.draga); box(1.8, 1.6, 1.8, mat(0xf2f2ee), 2, 1.6, 0, W3.draga); const bo = cyl(0.12, 0.12, 2.2, mat(0x9a9a9a), 8, W3.draga); bo.position.set(-2.6, 1.6, 0); bo.rotation.z = 0.6;
  W3.jatoA = []; for (let i = 0; i < 26; i++) { const m = new T3.Mesh(new T3.SphereGeometry(0.16, 6, 4), mat(0xd9be84)); m.userData.f = i / 26; scene.add(m); W3.jatoA.push(m); }
}

function monta() {
  fundo();
  scene.add(sun.target);
  W3.areiaM = tmat('praia', { relevo: 1 });
  W3.chao = new T3.Mesh(geoPerfil(0, 0, 0), W3.areiaM); W3.chao.position.z = Z0; W3.chao.castShadow = W3.chao.receiveShadow = true; scene.add(W3.chao);
  W3.rocha = uvMundo(box(X1 - X0, YR - YB, Z1 - Z0, tmat('rocha', { relevo: 4 }), (X0 + X1) / 2, (YR + YB) / 2, (Z0 + Z1) / 2), 2.2);
  W3.gramaM = tmat('grama', { relevo: 1 });
  W3.grama = box(1, 0.14, Z1 - Z0, W3.gramaM, 0, TERRA + 0.07, (Z0 + Z1) / 2); W3.grama.castShadow = false;
  pecas();
  // agua: face do corte (faixa dinamica) + superficie ondulada + espuma
  const N = 140; W3.N = N;
  W3.aguaFaceG = new T3.BufferGeometry(); W3.aguaFaceG.setAttribute('position', new T3.BufferAttribute(new Float32Array((N + 1) * 2 * 3), 3));
  const idx = []; for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } W3.aguaFaceG.setIndex(idx);
  W3.aguaFace = new T3.Mesh(W3.aguaFaceG, new T3.MeshBasicMaterial({ color: 0x2a78b0, transparent: true, opacity: 0.78, depthWrite: false, side: T3.DoubleSide })); W3.aguaFace.frustumCulled = false; scene.add(W3.aguaFace);
  W3.aguaTopoG = new T3.PlaneGeometry(X1 - (X0 + 8), Z1 - Z0, N, 6); W3.aguaTopoG.rotateX(-Math.PI / 2);
  W3.aguaTopo = new T3.Mesh(W3.aguaTopoG, new T3.MeshStandardMaterial({ color: 0x3b8cc4, roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.88 }));
  W3.aguaTopo.position.set((X0 + 8 + X1) / 2, 0, (Z0 + Z1) / 2 - 0.03); W3.aguaTopo.frustumCulled = false; scene.add(W3.aguaTopo);
  W3.espuma = box(1, 0.05, Z1 - Z0, new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 }), 0, 0, (Z0 + Z1) / 2); W3.espuma.castShadow = false;
  const gm = new T3.MeshBasicMaterial({ color: 0xcfe6ff, transparent: true, opacity: 0.55 });
  W3.chuva = []; for (let i = 0; i < 160; i++) { const m = new T3.Mesh(new T3.BoxGeometry(0.02, 0.45, 0.02), gm); m.userData = { x: (rnd(i * 1.7) - 0.5) * 44, z: -10 + rnd(i * 2.9) * 14, f: rnd(i * 4.1) }; scene.add(m); W3.chuva.push(m); }
  W3.resp = []; const rm = new T3.MeshBasicMaterial({ color: 0xeaf6ff, transparent: true, opacity: 0.9 });
  for (let i = 0; i < 40; i++) { const m = new T3.Mesh(new T3.SphereGeometry(0.12 + rnd(i) * 0.1, 6, 4), rm); m.userData = { f: rnd(i * 3.3), dx: rnd(i * 5.1), z: Z1 - 0.5 - rnd(i * 7.7) * 6 }; scene.add(m); W3.resp.push(m); }
}

function atualiza(t, ctx) {
  const p = ctx.p, lt = ctx.lt; W3.S = { p, lt };
  sun.position.set(-8, 18, 12); sun.target.position.set(0, 0, 0);
  const e = V(p.erosao, lt), n = V(p.areia, lt), s = V(p.escava, lt), SL = V(p.mare, lt);
  W3.chao.geometry = geoPerfil(e, n, s); if (!W3.chao.geometry.userData.uv) { uvMundo(W3.chao, 2.2); W3.chao.geometry.userData.uv = 1; }
  const xe = XM - 5 * e; W3.grama.scale.x = xe - X0 - 0.3; W3.grama.position.x = (X0 + xe - 0.3) / 2;
  // linha da praia (onde o chao cruza o nivel do mar)
  let xs = 20; for (let xx = X0; xx < 20; xx += 0.25) if (perfil(xx, e, n, s) < SL) { xs = xx; break; }
  const muro = p.muro, mh = V(p.muro_h, lt, 1.5), mc = V(p.muro_cai, lt);
  if (muro) xs = Math.max(xs, XM + 0.5);
  // agua
  const N = W3.N, fa = W3.aguaFaceG.attributes.position, x0 = muro ? XM + 0.45 : X0 + 8;
  const ts = V(p.tsunami, lt);
  for (let i = 0; i <= N; i++) { const xx = lerp(ts > 0.001 ? X0 + 8 : x0, X1, i / N); let yy = SL + onda(xx, t, p, lt, xs);
    if (muro && ts > 0.001 && xx < XM + 0.45) yy = Math.min(yy, Math.max(TERRA, yy - (mh + 1.0)));
    fa.setXYZ(i * 2, xx, yy, Z1 - 0.03); fa.setXYZ(i * 2 + 1, xx, YR - 0.2, Z1 - 0.03); }
  fa.needsUpdate = true; W3.aguaFaceG.computeBoundingSphere();
  const tp = W3.aguaTopoG.attributes.position, xoff = W3.aguaTopo.position.x;
  for (let i = 0; i < tp.count; i++) { const xw = tp.getX(i) + xoff, zw = tp.getZ(i); let yy = SL + onda(xw + Math.sin(zw * 0.3) * 0.4, t, p, lt, xs);
    if (!(ts > 0.001) && xw < (muro ? XM + 0.45 : xs - 1)) yy = Math.min(yy, perfil(xw, e, n, s) - 0.08); tp.setY(i, yy); }
  tp.needsUpdate = true; W3.aguaTopoG.computeVertexNormals();
  W3.marLonge.position.y = W3.marFundo.position.y = SL - 0.06;
  const A = V(p.onda, lt, 0.5); W3.espuma.visible = A > 0.15 && !muro && !(ts > 0.001); W3.espuma.position.set(xs + 0.4, SL + 0.03, (Z0 + Z1) / 2); W3.espuma.material.opacity = clamp(A) * (0.6 + 0.3 * Math.sin(t * 3));
  // casa
  W3.casa.visible = !!p.casa; const cc = V(p.casa_cai, lt); W3.casa.rotation.z = -0.55 * cc; W3.casa.position.y = TERRA - 1.6 * cc; W3.casa.position.x = XC + 1.2 * cc;
  // muro
  W3.muro.visible = !!muro; const hTot = mh + TERRA + 1.6;
  W3.muroCorpo.scale.y = hTot; W3.muroCorpo.position.y = TERRA + mh - hTot / 2; W3.muroLabio.visible = muro === 'curvo'; W3.muroLabio.position.set(-0.2, TERRA + mh - 0.15, 0);
  W3.muro.rotation.z = -0.35 * mc; W3.muro.position.y = -0.8 * mc;
  const temQ = !!p.quebramar, leva = V(p.leva, lt);
  W3.enroc.visible = !!p.enrocamento; W3.enroc.children.forEach(m => { const xx = m.position.x; m.position.y = perfil(xx, e, n, s) + 0.25 + (1 - (xx - XM) / 3) * 0.9; });
  W3.tetras.visible = !!p.tetrapodes; W3.tetras.children.forEach(tt => { const u = tt.userData;
    if (temQ) tt.position.set(XQ - 2.2 + u.u * 4.4, -4.4 + 3.6 * (1 - leva * 0) + 0.45 + u.fila * 0.55 - Math.abs(u.u - 0.5) * 1.6, Z1 - 0.6 - u.w * 30);
    else { const xx = XM + 0.7 + u.u * 2.4; tt.position.set(xx, perfil(xx, e, n, s) + 0.45 + u.fila * 0.6 + (1 - u.u) * 0.6, Z1 - 0.6 - u.w * 30); } });
  W3.qm.visible = temQ; W3.qm.scale.y = 3.6 + SL * 0 + 1.1 - 1.4 * leva;
  W3.esp.visible = !!p.espigao; W3.esp.children.forEach(m => m.position.y = Math.max(perfil(m.userData.x, e, n, s), SL - 0.6) + 0.3);
  // barcos
  const nb = Math.round(V(p.barcos, lt)), bt = V(p.bate, lt);
  W3.barcos.forEach((g, i) => { const u = g.userData; g.visible = i < nb; if (!g.visible) return;
    const yy = SL + onda(u.x, t + i, p, lt, xs); g.position.set(u.x - bt * (1.2 + i * 0.5) * (0.5 + 0.5 * Math.sin(t * 1.3 + i)), yy + 0.1, u.z);
    g.rotation.z = Math.sin(t * 1.5 + i) * (0.08 + 0.5 * bt); g.rotation.x = Math.cos(t * 1.2 + i) * (0.05 + 0.3 * bt); });
  // pier
  const pier = p.pier; W3.pier.visible = !!pier; if (pier) { const ph = V(p.pier_h, lt, 2.2), pc = V(p.pier_cai, lt), pod = V(p.podre, lt), zp = Z1 - 1.3;
    W3.pierSeg.forEach((sg, i) => { const xx = sg.userData.x, solto = clamp(pc * 9 - (8 - i)) ;
      sg.userData.deck.material = pier === 'concreto' ? W3.pierConc : W3.pierMad;
      sg.position.set(xx + solto * 1.5, ph + solto * (1.2 + Math.sin(t * 2 + i)), zp - solto * 1.2); sg.rotation.set(solto * 0.6, solto * 0.8, solto * 0.9 * Math.sin(i)); sg.visible = solto < 0.98; });
    W3.estacas.forEach(es => { const u = es.userData, yb = perfil(u.x, e, n, s) - 1.6, h = ph - yb; es.scale.set(pier === 'concreto' ? 1.6 : 1, h, pier === 'concreto' ? 1.6 : 1); es.position.set(u.x, yb + h / 2, zp + u.z);
      es.material.color.setHex(pier === 'concreto' ? 0xb8b4aa : 0x5a4028);
      const r = u.anelM; r.visible = pier === 'madeira' && pod > 0.02; r.position.set(u.x, SL, zp + u.z); r.scale.set(1 - 0.55 * pod, 1, 1 - 0.55 * pod); }); }
  // farol
  const fr = p.farol; W3.farol.visible = !!fr; if (fr) { const lz = V(p.luz, lt);
    W3.fogoF.visible = fr === 'fogo'; W3.fogoF.children.forEach((f, i) => f.scale.y = 0.8 + 0.4 * Math.sin(t * 11 + i * 2));
    W3.lamp.visible = fr !== 'fogo' && lz > 0.02; W3.lente.visible = fr === 'lente'; W3.lente.rotation.y = t * 0.6;
    W3.luzF.intensity = (fr === 'fogo' ? 4 : 10) * Math.max(lz, fr === 'fogo' ? 1 : 0);
    W3.facho.visible = lz > 0.02; const L = fr === 'lente' ? 48 : fr === 'lampada' ? 16 : 7, R = fr === 'lente' ? 1.2 : fr === 'lampada' ? 5 : 6;
    W3.cone.scale.set(R, L, R); W3.cone.position.x = L / 2; W3.facho.rotation.y = fr === 'lente' ? t * 0.9 : 0; W3.fachoM.opacity = (fr === 'lente' ? 0.4 : 0.14) * lz; }
  // ilha
  const il = V(p.ilha, lt), af = V(p.ilha_afunda, lt), topo = SL + 1.8;
  W3.ilha.visible = il > 0.01; W3.ilha.scale.y = Math.max(0.05, (topo + 6) * il - af);
  const yTop = -6 + W3.ilha.scale.y;
  W3.ilhaMuro.visible = il > 0.01 && !!p.ilha_muro; W3.ilhaMuro.children.forEach(m => m.position.y = yTop - 0.1);
  W3.ilhaTopo.visible = il > 0.95; W3.ilhaTopo.position.y = yTop; W3.cidade.visible = p.ilha_topo === 'cidade'; W3.aero.visible = p.ilha_topo === 'aeroporto';
  W3.lamaCorte.visible = !!p.lama; W3.lamaCorte.scale.y = 1.6; W3.lamaCorte.position.y = -6.1 - 0.0;
  W3.draga.visible = !!p.draga; W3.draga.position.y = SL + onda(22, t, p, lt, xs) * 0.3;
  W3.jatoA.forEach(m => { const q = (t * 0.7 + m.userData.f) % 1; m.visible = !!p.draga; m.position.set(lerp(19.5, XI + 1, q), SL + 2.6 + Math.sin(q * Math.PI) * 4.5 - q * 2.2, -3 + Math.sin(q * 9) * 0.2); });
  // respingo por cima do muro
  const rp = V(p.respingo, lt);
  W3.resp.forEach(m => { const u = m.userData, q = (t * 0.9 + u.f) % 1; m.visible = rp > u.f * 0.9 && (muro || p.casa);
    const xb = muro ? XM + 0.6 : xs + 0.3, yb = muro ? TERRA + mh : SL + 0.3; m.position.set(xb - q * (1 + u.dx * 2.5), yb + Math.sin(q * Math.PI) * (2.2 + u.dx * 1.5) * rp, u.z); });
  const chuva = V(p.chuva, lt); W3.chuva.forEach(m => { const u = m.userData, q = (t * 1.4 + u.f) % 1; m.visible = chuva > u.f * 0.95; m.position.set(u.x, lerp(12, SL, q), u.z); });
}

const FOCO = {
  geral: { x: 1, y: 1.5, d: 36, h: 2.5 }, casa: { x: XC + 1.5, y: 1.4, d: 14, h: 1.2 }, muro: { x: XM + 0.5, y: 0.6, d: 12, h: 1 },
  praia: { x: 1, y: 0, d: 19, h: 1.4 }, pier: { x: 5, y: 1.6, d: 23, h: 1.6 }, quebramar: { x: 8, y: -0.5, d: 20, h: 1.5 },
  farol: { x: XF + 2, y: 6, d: 20, h: 1 }, lanterna: { x: XF, y: 10.2, d: 7, h: 0.4 }, ilha: { x: XI - 1, y: 0.5, d: 30, h: 7 },
  mar: { x: 9, y: 1, d: 28, h: 2.5 }, fundo: { x: 4, y: -3, d: 20, h: 1 },
};
function camera(t, ctx) { cameraPadrao(t, ctx, { ...FOCO.praia, a: 0, zFoco: Z1 }, p => FOCO[p.foco] || {}); }

function overlay(t, ctx) {
  const S = W3.S, p = S.p, s = back((t - ctx.t0) * 3), branco = 'rgba(255,255,255,0.92)';
  const cor = p.cor === 'red' ? COL.red : p.cor === 'green' ? COL.green : branco, fg = p.cor === 'red' || p.cor === 'green' ? '#fff' : COL.ink;
  if (p.rotulo) pill(W / 2, H * 0.12, p.rotulo, cor, fg, 44, s);
  (p.marcas || []).forEach((m, i) => { const [px, py] = proj(m.x, m.y, ZF + 0.05); pill(px, py, m.t, m.cor === 'red' ? COL.red : m.cor === 'green' ? COL.green : branco, m.cor ? '#fff' : COL.ink, 34, back((t - ctx.t0 - 0.25 - i * 0.15) * 3)); });
  const seta = (x0, y0, x1, y1, c) => { x.save(); x.strokeStyle = c; x.fillStyle = c; x.lineWidth = 12; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); const a = Math.atan2(y1 - y0, x1 - x0); x.beginPath(); x.moveTo(x1 + Math.cos(a) * 24, y1 + Math.sin(a) * 24); x.lineTo(x1 + Math.cos(a + 2.3) * 24, y1 + Math.sin(a + 2.3) * 24); x.lineTo(x1 + Math.cos(a - 2.3) * 24, y1 + Math.sin(a - 2.3) * 24); x.closePath(); x.fill(); x.restore(); };
  const fo = V(p.forca, S.lt);
  if (fo > 0.02) { x.globalAlpha = fo; const xa = p.muro ? XM + 0.5 : 1; for (let k = 0; k < 3; k++) { const q = (t * 0.8 + k / 3) % 1, yy = 0.2 + k * 0.6, [ax, ay] = proj(xa + 4 - q * 2.5, yy, ZF + 0.1), [bx, by] = proj(xa + 2.6 - q * 2.5, yy, ZF + 0.1); seta(ax, ay, bx, by, COL.yellow); } x.globalAlpha = 1; }
  const ve = V(p.vento, S.lt);
  if (ve > 0.02) { x.globalAlpha = ve; for (const yy of [4, 5, 6]) { const q = (t * 0.7 + yy * 0.3) % 1, [ax, ay] = proj(8 - q * 6, yy, 0), [bx, by] = proj(6.4 - q * 6, yy, 0); seta(ax, ay, bx, by, 'rgba(255,255,255,0.95)'); } x.globalAlpha = 1; }
}
MUNDO = { monta, atualiza, camera, overlay };
})();
