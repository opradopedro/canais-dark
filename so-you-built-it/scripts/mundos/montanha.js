// Mundo "montanha": encosta de montanha de rocha em CORTE (PLANO-KIRO-MUNDOS.md, mundo 4; feito pelo Claude na rotina de 18/12/2026).
// O corte (face em z = ZF) mostra a montanha de lado: vale verde a esquerda (x < -14), encosta de 48% subindo ate o topo
// nevado (x > 12), e por dentro a rocha. Sem etapas fixas (igual terreno/riacho/litoral): cada cena diz o estado em "p";
// [a, b] anima de a ate b na cena.
//
// p aceito (tudo opcional):
//  foco: "geral" | "vale" | "encosta" | "estrada" | "topo" | "tunel" | "trem" (o "trem" segue o valor final de p.trem)
//  neve: 0..1 (quanto da encosta tem neve; padrao 0.4)   chuva: 0..1   nevasca: 0..1 (flocos caindo)
//  -- estrada na encosta (plataforma cortada na rocha em x = -1..2.2, y = 6.24, correndo ao longo de z) --
//  estrada: 1   carro: 0..1 (carro andando pela estrada, de longe ate perto)   para: 1 (o carro fica parado no meio)
//  galeria: 0..1 (galeria de concreto contra avalanche cobrindo a estrada; 0..1 constroi de tras para frente)
//  -- avalanche --
//  avalanche: 0..1 (a neve do alto desce a encosta: sem galeria ela para em cima da estrada; com galeria passa por cima)
//  cercas_neve: 1 (fileiras de cercas de neve no alto: seguram metade da neve)   explosao: 0..1 (explosao controlada no alto, x = 9)
//  -- queda de pedras --
//  pedras: 0..1 (pedras soltas rolam e quicam do alto ate a estrada)   tela: 1 (tela de aco cobrindo a encosta: as pedras
//  descem rente a rocha e param no pe da tela)   barreira: 1 (barreira de cabos acima da estrada, x = 2.8: as pedras param nela)
//  chumbadores: 1 (barras de aco cravadas na rocha acima da estrada, no corte)
//  -- trem de montanha (trilho subindo a encosta rente ao corte) --
//  trilho: 1   trem: 0..1 (posicao: 0 = vale, 1 = quase no topo)   patina: 0..1 (rodas patinam: o trem escorrega para tras, faiscas)
//  cremalheira: 1 (trilho dentado no meio + engrenagem sob o trem)
//  -- tunel (no corte, sob o topo: centro x = 17, y = 5.5, raio 2.4) --
//  tunel: 0..1 (o buraco abre)   furos: 1 (furos de perfuracao na face antes da explosao)   explosao_tunel: 0..1
//  desaba: 0..1 (pedras caem do teto do tunel)   cambotas: 1 (arco de aco)   chumbadores_tunel: 1 (barras radiais na rocha)
//  concreto: 0..1 (anel de concreto projetado / revestimento; 0..1 engrossa)   agua_tunel: 0..1 (agua pingando do teto)
//  dreno: 1 (cano de drenagem no piso + manta)   piso: 1 (pista no fundo do tunel)   luz_tunel: "branca" | "azul" (Laerdal)
//  ventila: 1 (dois ventiladores no teto)   carro_tunel: 1 (farois de carro vindo do fundo)
//  -- geral --
//  rotulo: "TEXTO"   cor: "red" | "green" | "white"   marcas: [{"t": "Rock", "x": 0, "y": -3}]   forca: 0..1 (setas da neve/pedra descendo)
(() => {
const X0 = -30, X1 = 30, Z0 = -34, Z1 = 2.5, ZF = Z1 + 0.06, YB = -40, INC = 0.48, XV = -14;
const XE0 = -1, XE1 = 2.2, YE = (XE0 - XV) * INC, XT = 17, YT = 5.5, RT = 2.4, ZTR = Z1 - 1.3;
const W3 = { cache: {} };
const V = (v, lt, d = 0) => v === undefined || v === null ? d : Array.isArray(v) ? lerp(v[0], v[1], ease(clamp(lt * 1.6))) : v;

function chao(x, est) {
  if (x <= XV) return 0;
  if (est && x >= XE0 && x <= XE1) return YE;
  if (x <= 12) return (x - XV) * INC;
  const y12 = (12 - XV) * INC;
  return y12 + 2.2 * Math.sin(clamp((x - 12) / 18) * Math.PI * 0.9);
}
const ang = Math.atan(INC);

function geoPerfil(est) {
  const k = est ? 'e' : 'n'; if (W3.cache[k]) return W3.cache[k];
  const sh = new T3.Shape(); sh.moveTo(X0, YB);
  const xs = []; for (let i = 0; i <= 160; i++) xs.push(X0 + (X1 - X0) * i / 160);
  if (est) xs.push(XE0 - 0.001, XE0, XE1, XE1 + 0.001);
  xs.sort((a, b) => a - b).forEach(xx => sh.lineTo(xx, chao(xx, est)));
  sh.lineTo(X1, YB); sh.closePath();
  return (W3.cache[k] = new T3.ExtrudeGeometry(sh, { depth: Z1 - Z0, bevelEnabled: false, curveSegments: 1 }));
}
function geoNeve(x0, est) {
  const k = 'n' + Math.round(x0 * 4) + (est ? 'e' : ''); if (W3.cache[k]) return W3.cache[k];
  const sh = new T3.Shape(), pts = [];
  for (let i = 0; i <= 80; i++) { const xx = lerp(x0, X1, i / 80); pts.push([xx, chao(xx, est)]); }
  sh.moveTo(pts[0][0], pts[0][1] - 0.05); pts.forEach(([a, b]) => sh.lineTo(a, b + 0.32)); for (let i = pts.length - 1; i >= 0; i--) sh.lineTo(pts[i][0], pts[i][1] - 0.05); sh.closePath();
  return (W3.cache[k] = new T3.ExtrudeGeometry(sh, { depth: Z1 - Z0, bevelEnabled: false, curveSegments: 1 }));
}

function fundo() {
  const ceu = new T3.Mesh(new T3.SphereGeometry(220, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new T3.MeshBasicMaterial({ map: textura('ceu', GERA.ceu).tx, side: T3.BackSide, fog: false }));
  ceu.material.map.repeat.set(3, 1); scene.add(ceu);
  scene.fog = new T3.Fog(0xd6e2ec, 60, 220);
  const gram = tmat('grama', { relevo: 1 });
  const vale = new T3.Mesh(new T3.PlaneGeometry(240, 300), gram); vale.rotation.x = -Math.PI / 2; vale.position.set(XV - 110, -0.01, Z0 - 150); vale.receiveShadow = true; scene.add(vale); uvMundo(vale, 3);
  const rochaL = mat(0x77716b, { roughness: 1 }), neveL = mat(0xf4f7fa, { roughness: 0.8 });
  for (const [mx, mz, r, h] of [[-60, -150, 45, 70], [10, -170, 55, 85], [70, -140, 40, 60], [-110, -110, 35, 50], [40, -110, 30, 42]]) {
    const m = new T3.Mesh(new T3.ConeGeometry(r, h, 7), rochaL); m.position.set(mx, h / 2 - 2, mz); scene.add(m);
    const c = new T3.Mesh(new T3.ConeGeometry(r * 0.38, h * 0.38, 7), neveL); c.position.set(mx, h - 2 - h * 0.19 + 0.3, mz); scene.add(c); }
  const pinho = mat(0x2f4a32, { roughness: 1 }), tronco = mat(0x4a3424);
  for (let i = 0; i < 46; i++) { const px = X0 + rnd(i * 2.7) * (XV - X0 + 10), pz = Z0 + rnd(i * 4.3) * (Z1 - Z0 - 6) - 2, sc = 0.8 + rnd(i * 6.1) * 0.9;
    if (pz > -5 && px > XV - 4) continue;
    const g = grupo(); g.position.set(px, chao(px, false), pz); g.scale.setScalar(sc);
    cyl(0.15, 0.2, 1, tronco, 6, g).position.y = 0.5; const c = new T3.Mesh(new T3.ConeGeometry(1.1, 3.4, 8), pinho); c.position.y = 2.4; c.castShadow = true; g.add(c); }
}

function pecas() {
  const conc = tmat('concreto', { relevo: 1.5 }), asf = tmat('asfalto', { relevo: 0.5 }), aco = mat(0x8a8f96, { metalness: 0.6, roughness: 0.4 });
  // estrada na plataforma
  W3.estrada = grupo();
  uvMundo(box(XE1 - XE0, 0.12, Z1 - Z0, asf, (XE0 + XE1) / 2, YE + 0.06, (Z0 + Z1) / 2, W3.estrada), 3);
  for (let k = 0; k < 14; k++) box(0.1, 0.02, 1.2, mat(0xf2f2f2), (XE0 + XE1) / 2, YE + 0.13, Z1 - 1 - k * 2.6, W3.estrada);
  for (let k = 0; k < 18; k++) box(0.08, 0.6, 0.08, aco, XE0 + 0.15, YE + 0.3, Z1 - 0.3 - k * 2, W3.estrada);
  box(0.05, 0.12, Z1 - Z0, aco, XE0 + 0.15, YE + 0.55, (Z0 + Z1) / 2, W3.estrada);
  // carro
  W3.carro = grupo(); { const c = W3.carro, cor = mat(0xc8352c, { roughness: 0.35, metalness: 0.3 });
    box(1.5, 0.55, 3.4, cor, 0, 0.5, 0, c); box(1.3, 0.5, 1.8, mat(0x9fc0d8, { roughness: 0.15 }), 0, 1.0, -0.2, c);
    for (const sx of [-0.7, 0.7]) for (const sz of [-1.1, 1.1]) { const r = cyl(0.3, 0.3, 0.22, mat(0x1a1a1a), 12, c); r.rotation.z = Math.PI / 2; r.position.set(sx, 0.3, sz); } }
  // galeria contra avalanche: segmentos ao longo de z
  W3.galeria = grupo(); W3.galSeg = [];
  for (let i = 0; i < 12; i++) { const g = grupo(W3.galeria), zz = Z1 - 1.5 - i * 3;
    const teto = box(6.4, 0.45, 3.02, conc, 1.85, YE + 3.0, zz, g); teto.rotation.z = 0.06;
    const pil = box(0.4, 2.9, 0.5, conc, XE0 - 0.05, YE + 1.45, zz, g);
    uvMundo(teto, 2); uvMundo(pil, 2); g.userData.i = i; W3.galSeg.push(g); }
  // cercas de neve no alto
  W3.cercas = grupo(); for (const xx of [6.5, 8.5, 10.5]) { for (let k = 0; k < 12; k++) box(0.08, 1.6, 0.08, aco, xx, chao(xx, false) + 0.8, Z1 - 0.6 - k * 2.6, W3.cercas);
    const tl = box(0.04, 1.2, Z1 - Z0, mat(0x5a5f66, { transparent: true, opacity: 0.6 }), xx, chao(xx, false) + 1.0, (Z0 + Z1) / 2, W3.cercas); tl.castShadow = false; }
  // tela de aco sobre a encosta (x 3..11.5)
  { const L = (11.5 - 3) / Math.cos(ang), g = new T3.PlaneGeometry(L, Z1 - Z0, 34, 60);
    W3.tela = new T3.Mesh(g, new T3.MeshBasicMaterial({ color: 0x1e2024, wireframe: true }));
    W3.tela.rotation.set(-Math.PI / 2, ang, 0, 'YXZ'); W3.tela.rotation.set(0, 0, 0); W3.tela.geometry.rotateX(-Math.PI / 2); W3.tela.geometry.rotateZ(ang);
    W3.tela.position.set((3 + 11.5) / 2, (chao(3, false) + chao(11.5, false)) / 2 + 0.2, (Z0 + Z1) / 2); scene.add(W3.tela); }
  // barreira de cabos acima da estrada
  W3.barreira = grupo(); { const xb = 2.9, yb = chao(xb, true);
    for (let k = 0; k < 12; k++) { const pst = box(0.12, 2.6, 0.12, aco, xb, yb + 1.3, Z1 - 0.4 - k * 2.8, W3.barreira); pst.rotation.z = -0.15; }
    const tl = box(0.05, 2.2, Z1 - Z0, mat(0x50555c, { transparent: true, opacity: 0.65 }), xb - 0.1, yb + 1.3, (Z0 + Z1) / 2, W3.barreira); tl.castShadow = false; }
  // chumbadores na parede do corte acima da estrada (face do corte)
  W3.chumb = grupo(); for (let k = 0; k < 6; k++) { const b = cyl(0.05, 0.05, 2.4, aco, 6, W3.chumb); b.rotation.z = Math.PI / 2 - 0.25; b.position.set(XE1 + 1.6, YE + 0.8 + k * 0.55, ZF + 0.02);
    const pl = box(0.22, 0.22, 0.05, aco, XE1 + 0.4, YE + 0.5 + k * 0.55, ZF + 0.04, W3.chumb); pl.castShadow = false; }
  // trilho do trem rente ao corte
  W3.trilho = grupo(); { const L = (11 - XV) / Math.cos(ang), xm = (XV + 11) / 2, ym = (chao(XV, false) + chao(11, false)) / 2;
    const r1 = grupo(W3.trilho); r1.position.set(xm, ym + 0.12, ZTR); r1.rotation.z = ang;
    for (const s of [-0.5, 0.5]) box(L, 0.1, 0.08, aco, 0, 0.1, s, r1);
    for (let k = 0; k < 60; k++) box(0.22, 0.08, 1.4, mat(0x6b4a2e), -L / 2 + k * L / 60, 0, 0, r1);
    W3.rack = grupo(r1); for (let k = 0; k < 200; k++) box(0.1, 0.14, 0.12, mat(0x5a5e64, { metalness: 0.5 }), -L / 2 + k * L / 200, 0.16, 0, W3.rack);
    const r0 = grupo(W3.trilho); r0.position.set((X0 + XV) / 2, 0.12, ZTR);
    for (const s of [-0.5, 0.5]) box(XV - X0, 0.1, 0.08, aco, 0, 0.1, s, r0);
    for (let k = 0; k < 24; k++) box(0.22, 0.08, 1.4, mat(0x6b4a2e), -(XV - X0) / 2 + k * (XV - X0) / 24, 0, 0, r0); }
  // trem (um vagao)
  W3.trem = grupo(); { const t = W3.trem, cor = mat(0xb8202a, { roughness: 0.4, metalness: 0.2 });
    box(4.2, 1.7, 1.6, cor, 0, 1.25, 0, t); box(4.25, 0.12, 1.65, mat(0xeeeeee), 0, 2.15, 0, t);
    for (let k = 0; k < 4; k++) box(0.7, 0.6, 1.62, mat(0x9fc0d8, { roughness: 0.15 }), -1.5 + k * 1.0, 1.5, 0, t);
    W3.rodas = []; for (const sx of [-1.4, 1.4]) for (const sz of [-0.5, 0.5]) { const r = cyl(0.32, 0.32, 0.1, mat(0x222222), 14, t); r.rotation.x = Math.PI / 2; r.position.set(sx, 0.4, sz); W3.rodas.push(r); }
    W3.engr = grupo(t); W3.engr.position.set(0, 0.45, 0);
    { const d = cyl(0.36, 0.36, 0.12, mat(0xd4a630, { metalness: 0.6, roughness: 0.3 }), 18, W3.engr); d.rotation.x = Math.PI / 2;
      for (let k = 0; k < 12; k++) { const dt = box(0.12, 0.14, 0.12, mat(0xd4a630, { metalness: 0.6 }), Math.cos(k / 12 * 6.283) * 0.42, Math.sin(k / 12 * 6.283) * 0.42, 0, W3.engr); dt.rotation.z = k / 12 * 6.283; } }
    W3.faisca = []; for (let i = 0; i < 16; i++) { const m = new T3.Mesh(new T3.SphereGeometry(0.05, 4, 3), new T3.MeshBasicMaterial({ color: 0xffc040 })); m.userData.f = rnd(i * 3.1); t.add(m); W3.faisca.push(m); } }
  // tunel no corte
  W3.tunel = grupo(); { const g = W3.tunel; g.position.set(XT, YT, ZF + 0.02);
    W3.buraco = new T3.Mesh(new T3.CircleGeometry(RT, 40), new T3.MeshBasicMaterial({ color: 0x16120f })); g.add(W3.buraco);
    W3.fundoT = new T3.Mesh(new T3.CircleGeometry(RT * 0.32, 24), new T3.MeshBasicMaterial({ color: 0x2a2420 })); W3.fundoT.position.z = 0.003; g.add(W3.fundoT);
    W3.brilhoT = new T3.Mesh(new T3.CircleGeometry(RT * 0.95, 40), new T3.MeshBasicMaterial({ color: 0x3aa0ff, transparent: true, opacity: 0.35 })); W3.brilhoT.position.z = 0.004; g.add(W3.brilhoT);
    W3.pisoT = new T3.Mesh(new T3.PlaneGeometry(RT * 1.7, 0.5), new T3.MeshBasicMaterial({ color: 0x3a3c40 })); W3.pisoT.position.set(0, -RT * 0.72, 0.006); g.add(W3.pisoT);
    W3.furos = grupo(g); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 * 3.1, r = (i % 3 === 0 ? 0.6 : i % 3 === 1 ? 1.3 : 2.0); const f = new T3.Mesh(new T3.CircleGeometry(0.07, 8), new T3.MeshBasicMaterial({ color: 0x0c0a08 })); f.position.set(Math.cos(a) * r, Math.sin(a) * r, 0.01); W3.furos.add(f); }
    W3.flash = new T3.Mesh(new T3.CircleGeometry(RT * 1.6, 32), new T3.MeshBasicMaterial({ color: 0xfff0b0, transparent: true, opacity: 0.9 })); W3.flash.position.z = 0.03; g.add(W3.flash);
    W3.poeira = []; for (let i = 0; i < 26; i++) { const m = new T3.Mesh(new T3.SphereGeometry(0.4 + rnd(i) * 0.5, 8, 6), new T3.MeshBasicMaterial({ color: 0x9a9088, transparent: true, opacity: 0.6 })); m.userData = { a: rnd(i * 2.2) * 6.283, v: 0.5 + rnd(i * 3.3) }; g.add(m); W3.poeira.push(m); }
    W3.queda = []; const pedra = tmat('rocha', { relevo: 3 }); for (let i = 0; i < 14; i++) { const m = new T3.Mesh(new T3.IcosahedronGeometry(0.18 + rnd(i * 1.7) * 0.25, 0), pedra); m.userData = { x: (rnd(i * 4.4) - 0.5) * RT * 1.2, f: rnd(i * 5.5) }; g.add(m); W3.queda.push(m); }
    W3.cambota = grupo(g); { const ar = new T3.Mesh(new T3.TorusGeometry(RT - 0.12, 0.09, 6, 40, Math.PI), aco); ar.position.z = 0.05; W3.cambota.add(ar);
      for (const s of [-1, 1]) { const pe = box(0.16, RT * 0.7, 0.12, aco, s * (RT - 0.12), -RT * 0.35, 0.05, W3.cambota); pe.castShadow = false; } }
    W3.chumbT = grupo(g); for (let k = 0; k < 11; k++) { const a = k / 10 * Math.PI, b = box(1.8, 0.07, 0.05, aco, Math.cos(a) * (RT + 0.9), Math.sin(a) * (RT + 0.9), 0.02, W3.chumbT); b.rotation.z = a; b.castShadow = false;
      const pl = box(0.2, 0.2, 0.04, aco, Math.cos(a) * RT, Math.sin(a) * RT, 0.03, W3.chumbT); pl.rotation.z = a; pl.castShadow = false; }
    W3.anel = new T3.Mesh(new T3.RingGeometry(RT - 0.5, RT, 48, 1, 0, Math.PI * 1.25), mat(0xb9b5ad, { roughness: 0.95, side: T3.DoubleSide })); W3.anel.rotation.z = -Math.PI * 0.125; W3.anel.position.z = 0.04; g.add(W3.anel);
    W3.manta = new T3.Mesh(new T3.RingGeometry(RT, RT + 0.1, 48, 1, 0, Math.PI * 1.25), new T3.MeshBasicMaterial({ color: 0xe0c23a, side: T3.DoubleSide })); W3.manta.rotation.z = -Math.PI * 0.125; W3.manta.position.z = 0.035; g.add(W3.manta);
    W3.dreno = new T3.Mesh(new T3.CircleGeometry(0.22, 16), new T3.MeshBasicMaterial({ color: 0x3a6ea8 })); W3.dreno.position.set(-RT * 0.55, -RT * 0.82, 0.05); g.add(W3.dreno);
    W3.gotas = []; for (let i = 0; i < 18; i++) { const m = new T3.Mesh(new T3.SphereGeometry(0.06, 6, 4), new T3.MeshBasicMaterial({ color: 0x6ab4ff })); m.userData = { x: (rnd(i * 6.6) - 0.5) * RT * 1.4, f: rnd(i * 7.7) }; g.add(m); W3.gotas.push(m); }
    W3.vent = grupo(g); for (const s of [-1, 1]) { const v = cyl(0.32, 0.32, 0.9, aco, 14, W3.vent); v.rotation.x = Math.PI / 2; v.position.set(s * 0.9, RT * 0.62, 0.06); }
    W3.farois = grupo(g); for (const s of [-1, 1]) { const f = new T3.Mesh(new T3.CircleGeometry(0.09, 10), new T3.MeshBasicMaterial({ color: 0xfff6cc })); f.position.set(s * 0.22, -RT * 0.55, 0.008); W3.farois.add(f); } }
}

function monta() {
  fundo();
  scene.add(sun.target);
  W3.rochaM = tmat('rocha', { relevo: 4 });
  W3.chao = new T3.Mesh(geoPerfil(false), W3.rochaM); W3.chao.position.z = Z0; W3.chao.castShadow = W3.chao.receiveShadow = true; scene.add(W3.chao); uvMundo(W3.chao, 2.5);
  W3.gramaM = tmat('grama', { relevo: 1 });
  W3.grama = box(XV - X0 + 1, 0.12, Z1 - Z0, W3.gramaM, (X0 + XV) / 2 + 0.3, 0.06, (Z0 + Z1) / 2); W3.grama.castShadow = false;
  W3.neveM = mat(0xf6f9fc, { roughness: 0.75 });
  W3.neve = new T3.Mesh(geoNeve(6, false), W3.neveM); W3.neve.position.z = Z0; W3.neve.receiveShadow = true; scene.add(W3.neve);
  pecas();
  // avalanche: blocos de neve + nuvem de po
  W3.av = []; const nm = mat(0xf2f6fa, { roughness: 0.8 });
  for (let i = 0; i < 120; i++) { const m = new T3.Mesh(new T3.IcosahedronGeometry(0.35 + rnd(i * 1.9) * 0.45, 0), nm); m.userData = { s0: 5.5 + rnd(i * 2.3) * 6, z: Z1 - 0.5 - rnd(i * 3.7) * 22, u: rnd(i * 5.9), r: 0.35 + rnd(i * 1.9) * 0.45 }; m.castShadow = true; scene.add(m); W3.av.push(m); }
  W3.po = []; const pm = new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, depthWrite: false });
  for (let i = 0; i < 30; i++) { const m = new T3.Mesh(new T3.SphereGeometry(1.2 + rnd(i) * 1.4, 10, 8), pm); m.userData = { s0: 6 + rnd(i * 2.1) * 5, z: Z1 - 1 - rnd(i * 4.1) * 16, h: 1 + rnd(i * 6.2) * 2.5 }; scene.add(m); W3.po.push(m); }
  W3.boom = []; for (let i = 0; i < 18; i++) { const m = new T3.Mesh(new T3.SphereGeometry(0.6 + rnd(i) * 0.6, 8, 6), new T3.MeshBasicMaterial({ color: i < 5 ? 0xffd060 : 0xdcdcdc, transparent: true, opacity: 0.8 })); m.userData = { a: rnd(i * 3.1) * 3.14, v: 0.6 + rnd(i * 4.2) }; scene.add(m); W3.boom.push(m); }
  // pedras
  W3.rochas = []; const pedra = tmat('rocha', { relevo: 3 });
  for (let i = 0; i < 12; i++) { const r = 0.35 + rnd(i * 2.9) * 0.4, m = new T3.Mesh(new T3.IcosahedronGeometry(r, 0), pedra); m.userData = { s0: 8.5 + rnd(i * 3.3) * 3.5, z: Z1 - 0.8 - rnd(i * 4.9) * 7, f: rnd(i * 6.1), r, fim: lerp(XE0 + 0.4, XE1 - 0.3, rnd(i * 7.3)) }; m.castShadow = true; scene.add(m); W3.rochas.push(m); }
  // chuva / nevasca
  const gm = new T3.MeshBasicMaterial({ color: 0xcfe6ff, transparent: true, opacity: 0.55 }), fm = new T3.MeshBasicMaterial({ color: 0xffffff });
  W3.chuva = []; for (let i = 0; i < 150; i++) { const m = new T3.Mesh(new T3.BoxGeometry(0.02, 0.45, 0.02), gm); m.userData = { x: (rnd(i * 1.7) - 0.5) * 50, z: -10 + rnd(i * 2.9) * 13, f: rnd(i * 4.1) }; scene.add(m); W3.chuva.push(m); }
  W3.flocos = []; for (let i = 0; i < 150; i++) { const m = new T3.Mesh(new T3.SphereGeometry(0.06, 4, 3), fm); m.userData = { x: (rnd(i * 2.7) - 0.5) * 50, z: -10 + rnd(i * 3.9) * 13, f: rnd(i * 5.1) }; scene.add(m); W3.flocos.push(m); }
}

function xTrem(s) { return lerp(XV - 8, 9, s); }
function poseTrem(s) { const xx = xTrem(s), yy = chao(xx, false) + 0.2; return [xx, yy, xx > XV ? ang : (xx > XV - 2 ? ang * (xx - XV + 2) / 2 : 0)]; }

function atualiza(t, ctx) {
  const p = ctx.p, lt = ctx.lt; W3.S = { p, lt };
  sun.position.set(-14, 30, 18); sun.target.position.set(2, 4, 0);
  const est = !!p.estrada;
  W3.chao.geometry = geoPerfil(est); if (!W3.chao.geometry.userData.uv) { uvMundo(W3.chao, 2.5); W3.chao.geometry.userData.uv = 1; }
  const nv = V(p.neve, lt, 0.4), xn = lerp(12, -6, nv);
  W3.neve.visible = nv > 0.02; W3.neve.geometry = geoNeve(Math.round(xn * 4) / 4, est);
  // estrada, carro, galeria
  W3.estrada.visible = est; const car = V(p.carro, lt);
  W3.carro.visible = est && (p.carro !== undefined); W3.carro.position.set((XE0 + XE1) / 2 + 0.55, YE + 0.12, p.para ? -4 : lerp(Z0 + 4, Z1 - 3, car));
  const gal = V(p.galeria, lt); W3.galeria.visible = est && gal > 0.01; W3.galSeg.forEach(g => g.visible = g.userData.i < 12 * gal + 0.01 && gal > 0.01 ? (11 - g.userData.i) / 12 < gal + 0.001 : false);
  W3.galSeg.forEach(g => { g.visible = gal > 0.01 && ((11 - g.userData.i) + 1) / 12 <= gal + 0.05; });
  W3.cercas.visible = !!p.cercas_neve; W3.tela.visible = !!p.tela; W3.barreira.visible = !!p.barreira && est; W3.chumb.visible = !!p.chumbadores && est;
  // avalanche
  const av = V(p.avalanche, lt), temGal = est && gal > 0.95, cer = !!p.cercas_neve;
  W3.av.forEach(m => { const u = m.userData, preso = cer && u.u > 0.45; m.visible = av > 0.001 && !preso;
    if (!m.visible) return; const d = av * 22 * (0.75 + u.u * 0.5); let xx = u.s0 - d, yy;
    if (!temGal && est && xx < XE1) { const fim = lerp(XE0 + 0.2, XE1 - 0.2, u.u); xx = Math.max(xx, fim); yy = YE + u.r * 0.8 + (1 - Math.abs(u.u - 0.5) * 2) * 1.4 * clamp(av * 1.5); }
    else if (temGal && xx < 4.9 && xx > XE0 - 1.4) yy = Math.max(chao(xx, est), YE + 3.25 + (xx - XE0) * 0.06) + u.r * 0.8;
    else { xx = Math.max(xx, XV - 6 + u.u * 3); yy = chao(xx, est) + u.r * 0.8; }
    m.position.set(xx, yy + Math.abs(Math.sin(t * 6 + u.u * 9)) * 0.25 * (av < 0.95 ? 1 : 0), u.z); m.rotation.set(t * 2 + u.u * 5, u.u * 7, t * 3); });
  W3.po.forEach(m => { const u = m.userData, on = av > 0.02 && av < 0.97; m.visible = on; if (!on) return; const xx = Math.max(u.s0 - av * 20, XV - 3); m.position.set(xx, chao(xx, est) + u.h + 1, u.z); m.material.opacity = 0.42 * Math.sin(av * Math.PI); });
  const bo = V(p.explosao, lt); W3.boom.forEach(m => { const u = m.userData; m.visible = bo > 0.01 && bo < 0.99; const r = bo * 4 * u.v; m.position.set(9 + Math.cos(u.a) * r, chao(9, false) + 0.8 + Math.sin(u.a) * r, Z1 - 3); m.material.opacity = 0.85 * (1 - bo); });
  // pedras
  const pd = V(p.pedras, lt), tela = !!p.tela, bar = !!p.barreira && est;
  W3.rochas.forEach(m => { const u = m.userData, q = clamp(pd * 1.25 - u.f * 0.25); m.visible = pd > 0.001; if (!m.visible) return;
    let xx = u.s0 - q * (u.s0 - u.fim + 2), yy;
    if (tela) { xx = Math.max(u.s0 - q * (u.s0 - 3.2), 3.2 + u.f * 0.4); yy = chao(xx, false) + u.r * 0.7; }
    else if (bar) { xx = Math.max(xx, 3.25 + u.f * 0.3); yy = chao(xx, est) + u.r + (xx > 3.4 ? Math.abs(Math.sin(q * 14 + u.f * 6)) * 1.2 * (1 - q) : 0); }
    else { if (est) xx = Math.max(xx, u.fim); yy = chao(xx, est) + u.r + (xx > XE1 + 0.2 ? Math.abs(Math.sin(q * 14 + u.f * 6)) * 1.4 * (1 - q * 0.6) : 0); }
    m.position.set(xx, yy, u.z); m.rotation.set(q * 20 + u.f, q * 11, q * 17); });
  // trilho e trem
  W3.trilho.visible = !!p.trilho; W3.rack.visible = !!p.cremalheira;
  const ts = V(p.trem, lt), pt = V(p.patina, lt); W3.trem.visible = p.trem !== undefined;
  if (W3.trem.visible) { const s = clamp(ts - 0.18 * pt * (0.6 + 0.4 * Math.sin(t * 2))), [xx, yy, aa] = poseTrem(s);
    W3.trem.position.set(xx, yy, ZTR); W3.trem.rotation.z = aa; W3.rodas.forEach(r => r.rotation.y = (t * (8 + pt * 30))); W3.engr.visible = !!p.cremalheira; W3.engr.rotation.z = -s * 60;
    W3.faisca.forEach(m => { const q = (t * 2 + m.userData.f) % 1; m.visible = pt > 0.05; m.position.set(-1.4 - q * 1.5 + (m.userData.f > 0.5 ? 2.8 : 0), 0.15 + q * 0.6 - q * q, (m.userData.f - 0.5) * 1.2); }); }
  // tunel
  const tu = V(p.tunel, lt); W3.tunel.visible = true;
  W3.buraco.visible = tu > 0.01; W3.buraco.scale.setScalar(Math.max(0.01, tu)); W3.fundoT.visible = tu > 0.9;
  W3.brilhoT.visible = tu > 0.9 && !!p.luz_tunel; W3.brilhoT.material.color.setHex(p.luz_tunel === 'azul' ? 0x2f8cff : 0xfff0c8); W3.brilhoT.material.opacity = p.luz_tunel === 'azul' ? 0.5 : 0.22;
  W3.pisoT.visible = !!p.piso && tu > 0.9; W3.furos.visible = !!p.furos;
  const et = V(p.explosao_tunel, lt); W3.flash.visible = et > 0.01 && et < 0.35; W3.flash.material.opacity = 0.9 * (1 - et / 0.35);
  W3.poeira.forEach(m => { const u = m.userData, r = et * 3.5 * u.v; m.visible = et > 0.02 && et < 0.98; m.position.set(Math.cos(u.a) * r, Math.sin(u.a) * r * 0.7, 0.2 + r * 0.3); m.material.opacity = 0.6 * (1 - et); });
  const de = V(p.desaba, lt); W3.queda.forEach(m => { const u = m.userData, q = clamp(de * 1.4 - u.f * 0.4); m.visible = de > 0.01 && tu > 0.5; m.position.set(u.x, lerp(RT * 0.85, -RT * 0.62 + 0.15, q * q), 0.1); m.rotation.set(q * 9, q * 5, 0); });
  W3.cambota.visible = !!p.cambotas && tu > 0.9; W3.chumbT.visible = !!p.chumbadores_tunel && tu > 0.9;
  const co = V(p.concreto, lt); W3.anel.visible = co > 0.01 && tu > 0.9; W3.anel.scale.setScalar(1); W3.anel.geometry.dispose(); W3.anel.geometry = new T3.RingGeometry(RT - 0.12 - 0.5 * co, RT, 48, 1, 0, Math.PI * 1.25);
  W3.manta.visible = !!p.dreno && tu > 0.9; W3.dreno.visible = !!p.dreno && tu > 0.9;
  const ag = V(p.agua_tunel, lt); W3.gotas.forEach(m => { const u = m.userData, q = (t * 0.9 + u.f) % 1; m.visible = ag > u.f * 0.9 && tu > 0.9; m.position.set(u.x, lerp(RT * 0.8, -RT * 0.6, q), 0.08); });
  W3.vent.visible = !!p.ventila && tu > 0.9; W3.farois.visible = !!p.carro_tunel && tu > 0.9; W3.farois.scale.setScalar(0.6 + 0.8 * ((t * 0.3) % 1));
  // tempo
  const ch = V(p.chuva, lt); W3.chuva.forEach(m => { const u = m.userData, q = (t * 1.4 + u.f) % 1; m.visible = ch > u.f * 0.95; m.position.set(u.x, lerp(22, chao(u.x, est), q), u.z); });
  const ns = V(p.nevasca, lt); W3.flocos.forEach(m => { const u = m.userData, q = (t * 0.35 + u.f) % 1; m.visible = ns > u.f * 0.95; m.position.set(u.x + Math.sin(t + u.f * 9) * 0.6, lerp(22, chao(u.x, est), q), u.z); });
}

const FOCO = {
  geral: { x: 1, y: 6, d: 50, h: 3 }, vale: { x: XV - 2, y: 2.5, d: 22, h: 1.5 }, encosta: { x: 4, y: 7, d: 28, h: 1.5 },
  estrada: { x: 1.2, y: YE + 1.6, d: 13, h: 1.2 }, topo: { x: 9, y: 11, d: 20, h: 1.5 }, tunel: { x: XT, y: YT + 2.2, d: 19, h: 0.5 },
};
function camera(t, ctx) {
  cameraPadrao(t, ctx, { ...FOCO.encosta, a: 0, zFoco: Z1 }, p => {
    if (p.foco === 'trem') { const s = Array.isArray(p.trem) ? p.trem[1] : (p.trem ?? 0.5), [xx, yy] = poseTrem(s); return { x: xx + 1, y: yy + 1.5, d: 16, h: 1.2 }; }
    return FOCO[p.foco] || {}; });
}

function overlay(t, ctx) {
  const S = W3.S, p = S.p, s = back((t - ctx.t0) * 3), branco = 'rgba(255,255,255,0.92)';
  const cor = p.cor === 'red' ? COL.red : p.cor === 'green' ? COL.green : branco, fg = p.cor === 'red' || p.cor === 'green' ? '#fff' : COL.ink;
  if (p.rotulo) pill(W / 2, H * 0.12, p.rotulo, cor, fg, 44, s);
  (p.marcas || []).forEach((m, i) => { const [px, py] = proj(m.x, m.y, ZF + 0.05); pill(px, py, m.t, m.cor === 'red' ? COL.red : m.cor === 'green' ? COL.green : branco, m.cor ? '#fff' : COL.ink, 34, back((t - ctx.t0 - 0.25 - i * 0.15) * 3)); });
  const fo = V(p.forca, S.lt);
  if (fo > 0.02) { x.save(); x.globalAlpha = fo; x.strokeStyle = COL.yellow; x.fillStyle = COL.yellow; x.lineWidth = 12;
    for (let k = 0; k < 3; k++) { const q = (t * 0.7 + k / 3) % 1, xa = 11 - q * 7, [ax, ay] = proj(xa, chao(xa, !!p.estrada) + 1.2, ZF + 0.1), [bx, by] = proj(xa - 1.6, chao(xa - 1.6, !!p.estrada) + 1.2, ZF + 0.1);
      x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke(); const a = Math.atan2(by - ay, bx - ax); x.beginPath(); x.moveTo(bx + Math.cos(a) * 24, by + Math.sin(a) * 24); x.lineTo(bx + Math.cos(a + 2.3) * 24, by + Math.sin(a + 2.3) * 24); x.lineTo(bx + Math.cos(a - 2.3) * 24, by + Math.sin(a - 2.3) * 24); x.closePath(); x.fill(); }
    x.restore(); }
}
MUNDO = { monta, atualiza, camera, overlay };
})();
