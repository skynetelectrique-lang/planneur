/* ==========================================================
   Bifröst — Étirements
   La bibliothèque d'étirements, les séances prêtes à l'emploi
   et les illustrations (silhouettes dessinées en SVG, sans photo).
   ========================================================== */
(function (root) {
  'use strict';

  /* ---------- silhouettes ----------
     Angles en degrés : 0 = vers la droite, 90 = vers le bas, -90 = vers le haut, 180 = vers la gauche.
     Vue de profil : la silhouette regarde à droite. « 1 » = membre proche, « 2 » = membre éloigné.
     v : 'side' (profil), 'front' (de face), 'top' (allongé, vu du dessus)
     t : buste (bassin → épaules), arch : courbure du dos (+ = dos rond), hd : tête
     a1/a2 : [bras, avant-bras, main], l1/l2 : [cuisse, jambe, pied]
     hl : zones étirées (lueur rose), prop : appui ('wall-r', 'wall-l') */
  const SEG = { torso: 50, neck: 19, head: 11, ua: 27, fa: 25, hand: 8, th: 38, sh: 36, ft: 12, sw: 14, hw: 8 };
  const rad = a => a * Math.PI / 180;
  const dir = a => [Math.cos(rad(a)), Math.sin(rad(a))];
  const add = (p, d, l) => [p[0] + d[0] * l, p[1] + d[1] * l];

  function build(P) {
    const v = P.v || 'side', o = [0, 0], dt = dir(P.t ?? -90);
    const N = add(o, dt, SEG.torso);
    const H = add(N, dir(P.hd ?? P.t ?? -90), SEG.neck);
    const wide = v !== 'side', pp = dir((P.t ?? -90) + 90);
    const S1 = wide ? add(N, pp, SEG.sw) : N, S2 = wide ? add(N, pp, -SEG.sw) : N;
    const B1 = wide ? add(o, pp, SEG.hw) : o, B2 = wide ? add(o, pp, -SEG.hw) : o;
    const arm = (S, a) => { const E = add(S, dir(a[0]), SEG.ua), W = add(E, dir(a[1]), SEG.fa), F = add(W, dir(a[2] ?? a[1]), SEG.hand); return [S, E, W, F]; };
    const leg = (B, l) => { const K = add(B, dir(l[0]), SEG.th), A = add(K, dir(l[1]), SEG.sh), T = add(A, dir(l[2] ?? 0), SEG.ft); return [B, K, A, T]; };
    // dos courbé : point de contrôle décalé vers l'arrière du buste
    const back = dir((P.t ?? -90) - 90), mid = [(o[0] + N[0]) / 2, (o[1] + N[1]) / 2];
    const C = add(mid, back, (P.arch || 0) * SEG.torso);
    return { v, P: o, N, H, C, S1, S2, B1, B2, a1: arm(S1, P.a1 || [100, 95]), a2: arm(S2, P.a2 || [80, 85]), l1: leg(B1, P.l1 || [90, 90, 0]), l2: leg(B2, P.l2 || [90, 90, 0]) };
  }
  const quad = (a, c, b, t) => [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];

  function figure(P, opts = {}) {
    const g = build(P), mirror = !!opts.mirror;
    // cadrage : on pose la silhouette sur le tapis (ou au centre, vue du dessus)
    const pts = [g.N, g.P, g.C, ...g.a1, ...g.a2, ...g.l1, ...g.l2, [g.H[0] - SEG.head, g.H[1] - SEG.head], [g.H[0] + SEG.head, g.H[1] + SEG.head]];
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    const w = maxX - minX, h = maxY - minY, s = Math.min(1.25, 156 / Math.max(w, 1), 132 / Math.max(h, 1));
    const top = g.v === 'top';
    const ox = 100 - (minX + maxX) / 2 * s, oy = top ? 104 - (minY + maxY) / 2 * s : 166 - maxY * s - 6;
    const T = p => [+(p[0] * s + ox).toFixed(1), +(p[1] * s + oy).toFixed(1)];
    const pl = a => a.map(T).map(p => p.join(',')).join(' ');
    const W = { torso: 17 * s, arm: 9.5 * s, leg: 11.5 * s, hand: 7 * s, foot: 8 * s };
    const near = 'url(#sg)', far = '#2C5D74';

    const line = (pts, w, col, op = 1) => `<polyline points="${pl(pts)}" fill="none" stroke="${col}" stroke-width="${w.toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` opacity="${op}"` : ''}/>`;
    const limbArm = (a, col) => line(a.slice(0, 3), W.arm, col) + line(a.slice(2), W.hand, col);
    const limbLeg = (l, col) => line(l.slice(0, 3), W.leg, col) + line(l.slice(2), W.foot, col);
    const [p0, c0, n0] = [T(g.P), T(g.C), T(g.N)];
    const torso = col => g.v === 'side'
      ? `<path d="M${p0} Q${c0} ${n0}" fill="none" stroke="${col}" stroke-width="${W.torso.toFixed(1)}" stroke-linecap="round"/>`
      : `<path d="M${p0} Q${c0} ${n0}" fill="none" stroke="${col}" stroke-width="${(W.torso * 1.1).toFixed(1)}" stroke-linecap="round"/>`
        + line([g.S1, g.S2], W.arm * 1.15, col) + line([g.B1, g.B2], W.leg * 1.1, col);
    const neckEnd = add(g.N, dir(Math.atan2(g.H[1] - g.N[1], g.H[0] - g.N[0]) * 180 / Math.PI), SEG.neck - SEG.head);
    const head = `${line([g.N, neckEnd], W.arm * .9, near)}<circle cx="${T(g.H)[0]}" cy="${T(g.H)[1]}" r="${(SEG.head * s).toFixed(1)}" fill="${near}"/>`;

    // zones étirées
    const zone = { neck: [g.N, g.H], a1u: g.a1.slice(0, 2), a1f: g.a1.slice(1, 4), a2u: g.a2.slice(0, 2), a2f: g.a2.slice(1, 4), l1t: g.l1.slice(0, 2), l1s: g.l1.slice(1, 3), l1f: g.l1.slice(2), l2t: g.l2.slice(0, 2), l2s: g.l2.slice(1, 3), l2f: g.l2.slice(2) };
    const glow = (P.hl || []).map(k => {
      const [name, r] = k.split(':'); let seg;
      if (name === 'torso') { const [a, b] = (r || '0-1').split('-').map(Number); seg = [0, .25, .5, .75, 1].map(t => quad(g.P, g.C, g.N, a + (b - a) * t)); }
      else if (name === 'chest') { seg = [quad(g.P, g.C, g.N, .62), quad(g.P, g.C, g.N, .9)].map(p => add(p, dir((P.t ?? -90) + 90), 6)); }
      else seg = zone[name];
      return seg ? line(seg, 24 * s, '#D46FB0') : '';
    }).join('');

    let prop = '';
    if (P.prop === 'wall-r') prop = `<rect x="${(maxX * s + ox + 8).toFixed(1)}" y="30" width="7" height="${(166 - 30).toFixed(0)}" rx="3.5" fill="#22304B"/>`;
    if (P.prop === 'wall-l') prop = `<rect x="${(minX * s + ox - 15).toFixed(1)}" y="30" width="7" height="${(166 - 30).toFixed(0)}" rx="3.5" fill="#22304B"/>`;
    const mat = top ? `<rect x="22" y="40" width="156" height="128" rx="18" fill="#17223B"/>` : `<rect x="16" y="166" width="168" height="8" rx="4" fill="#1F2C49"/>`;

    const body = g.v === 'side'
      ? limbArm(g.a2, far) + limbLeg(g.l2, far) + torso(near) + head + limbLeg(g.l1, near) + limbArm(g.a1, near)
      : limbLeg(g.l1, near) + limbLeg(g.l2, near) + torso(near) + limbArm(g.a1, near) + limbArm(g.a2, near) + head;

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
<defs><radialGradient id="bg" cx=".5" cy=".15" r=".95"><stop offset="0" stop-color="#1B2A4C"/><stop offset="1" stop-color="#0D1530"/></radialGradient>
<linearGradient id="sg" x1="20" y1="0" x2="180" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#5FE0A6"/><stop offset=".5" stop-color="#3CCFC0"/><stop offset="1" stop-color="#5AA9FF"/></linearGradient>
<linearGradient id="au" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5FE0A6"/><stop offset=".5" stop-color="#5AA9FF"/><stop offset="1" stop-color="#D46FB0"/></linearGradient>
<filter id="gl" filterUnits="userSpaceOnUse" x="0" y="0" width="200" height="200"><feGaussianBlur stdDeviation="5"/></filter></defs>
<rect width="200" height="200" fill="url(#bg)"/>
<path d="M-10 46 C 50 8, 120 60, 210 22" fill="none" stroke="url(#au)" stroke-width="14" opacity=".10"/>
<g fill="#E3EEE6" opacity=".55"><circle cx="30" cy="24" r="1"/><circle cx="168" cy="40" r="1.2"/><circle cx="150" cy="16" r=".8"/><circle cx="58" cy="52" r=".7"/></g>
${mat}
<g${mirror ? ' transform="translate(200 0) scale(-1 1)"' : ''}>${prop}<g filter="url(#gl)" opacity=".9">${glow}</g>${body}</g>
</svg>`;
  }

  /* ---------- la bibliothèque ---------- */
  // hold : tenue conseillée (s) · sides : un côté puis l'autre · dyn : mouvement doux plutôt que posture tenue
  const LIB = [
    // Nuque
    { id: 'nuque-laterale', name: 'Inclinaison de la nuque', group: 'Nuque', hold: 25, sides: true,
      cues: ['Assis ou debout, épaules basses.', 'Penche l\'oreille vers l\'épaule, sans la lever.', 'La main pose juste son poids sur la tête, sans tirer.'],
      pose: { v: 'front', hd: -142, a1: [94, 92], a2: [84, 88], l1: [88, 90, 10], l2: [92, 90, 170], hl: ['neck'] } },
    { id: 'nuque-flexion', name: 'Menton vers la poitrine', group: 'Nuque', hold: 25,
      cues: ['Mains croisées derrière la tête.', 'Laisse le menton descendre vers le sternum.', 'Les coudes tombent, le poids des bras suffit.'],
      pose: { v: 'side', hd: -36, a1: [94, 92], a2: [90, 90], l1: [90, 90, 0], l2: [90, 90, 0], hl: ['neck', 'torso:.75-1'] } },
    // Épaules
    { id: 'bras-croise', name: 'Bras croisé', group: 'Épaules', hold: 30, sides: true,
      cues: ['Amène un bras tendu devant la poitrine.', 'L\'autre main le rapproche par le coude.', 'Garde l\'épaule basse, loin de l\'oreille.'],
      pose: { v: 'front', a1: [170, 185], a2: [60, -122, -122], l1: [88, 90, 10], l2: [92, 90, 170], hl: ['a1u'] } },
    { id: 'mains-dos', name: 'Mains jointes dans le dos', group: 'Épaules', hold: 25,
      cues: ['Doigts croisés derrière le dos, bras tendus.', 'Ouvre la poitrine et éloigne les mains du dos.', 'Regard droit, nuque longue.'],
      pose: { v: 'side', t: -94, hd: -96, a1: [132, 150], a2: [126, 146], l1: [90, 90, 0], l2: [90, 90, 0], hl: ['chest', 'a1u'] } },
    { id: 'pectoraux-mur', name: 'Pectoraux au mur', group: 'Épaules', hold: 30, sides: true,
      cues: ['Avant-bras contre un mur ou un cadre de porte, coude à hauteur d\'épaule.', 'Avance doucement d\'un pas.', 'Tu dois sentir l\'avant de l\'épaule et la poitrine s\'ouvrir.'],
      pose: { v: 'side', t: -86, hd: -88, a1: [180, -90, -90], a2: [95, 90], l1: [70, 100, 0], l2: [105, 95, 0], prop: 'wall-l', hl: ['chest', 'a1u'] } },
    // Bras
    { id: 'triceps', name: 'Triceps derrière la tête', group: 'Bras', hold: 30, sides: true,
      cues: ['Lève un bras, plie-le : la main descend entre les omoplates.', 'L\'autre main pousse doucement le coude.', 'Le buste reste droit.'],
      pose: { v: 'front', a1: [-98, 150, 140], a2: [-48, -8], l1: [88, 90, 10], l2: [92, 90, 170], hl: ['a1u'] } },
    { id: 'poignets', name: 'Poignets et avant-bras', group: 'Bras', hold: 20, sides: true,
      cues: ['Bras tendu devant toi, paume vers l\'avant, doigts vers le haut.', 'L\'autre main ramène les doigts vers toi.', 'Parfait après une longue session au clavier.'],
      pose: { v: 'side', a1: [2, 0, -90], a2: [40, -18, -60], l1: [90, 90, 0], l2: [90, 90, 0], hl: ['a1f'] } },
    // Dos
    { id: 'chat-vache', name: 'Chat-vache', group: 'Dos', hold: 45, dyn: true,
      cues: ['À quatre pattes, mains sous les épaules, genoux sous les hanches.', 'Inspire : creuse le dos, regarde devant.', 'Expire : arrondis le dos, rentre le menton. Alterne lentement.'],
      pose: { v: 'side', t: 0, arch: .32, hd: 55, a1: [90, 90, 0], a2: [90, 90, 0], l1: [90, 180, 180], l2: [90, 180, 180], hl: ['torso'] } },
    { id: 'enfant', name: 'Posture de l\'enfant', group: 'Dos', hold: 45,
      cues: ['Assis sur les talons, genoux écartés.', 'Penche le buste vers l\'avant, bras allongés devant.', 'Le front se pose, le dos s\'allonge à chaque expiration.'],
      pose: { v: 'side', t: 16, arch: .2, hd: 40, a1: [10, 2, 0], a2: [12, 3, 0], l1: [34, 180, 180], l2: [36, 180, 180], hl: ['torso'] } },
    { id: 'cobra', name: 'Cobra', group: 'Dos', hold: 25,
      cues: ['Allongé sur le ventre, mains sous les épaules.', 'Pousse doucement pour soulever la poitrine, bassin au sol.', 'Coudes un peu pliés, épaules loin des oreilles.'],
      pose: { v: 'side', t: -50, arch: -.16, hd: -74, a1: [135, 45, 0], a2: [132, 48, 0], l1: [180, 180, 175], l2: [180, 180, 175], hl: ['torso:0-.6'] } },
    { id: 'torsion-allongee', name: 'Torsion allongée', group: 'Dos', hold: 30, sides: true,
      cues: ['Allongé sur le dos, bras en croix.', 'Ramène un genou plié et laisse-le tomber de l\'autre côté.', 'Les deux épaules restent au sol, regard à l\'opposé.'],
      pose: { v: 'top', t: 180, hd: 172, a1: [-90, -90, -90], a2: [90, 90, 90], l1: [40, 150, 120], l2: [0, 0, 0], hl: ['torso:0-.5', 'l1t'] } },
    { id: 'genoux-poitrine', name: 'Genoux à la poitrine', group: 'Dos', hold: 40,
      cues: ['Allongé sur le dos.', 'Ramène les deux genoux vers la poitrine et entoure-les de tes bras.', 'Le bas du dos s\'étale au sol. Tu peux te bercer doucement.'],
      pose: { v: 'side', t: 180, hd: 180, a1: [-62, -20, -10], a2: [-58, -14, -10], l1: [-128, 10, -40], l2: [-124, 14, -40], hl: ['torso:0-.45'] } },
    { id: 'inclinaison-laterale', name: 'Inclinaison latérale', group: 'Dos', hold: 20, sides: true,
      cues: ['Debout, pieds largeur de hanches.', 'Un bras passe au-dessus de la tête, le buste s\'incline de l\'autre côté.', 'Allonge-toi vers le haut plutôt que vers le bas.'],
      pose: { v: 'front', t: -108, arch: .16, hd: -118, a1: [-118, -158, -165], a2: [100, 100], l1: [86, 90, 10], l2: [94, 90, 170], hl: ['torso', 'a1u'] } },
    // Hanches & fessiers
    { id: 'fente-basse', name: 'Fente basse, bras levé', group: 'Hanches', hold: 30, sides: true,
      cues: ['Un genou au sol, l\'autre pied devant, genou au-dessus de la cheville.', 'Lève le bras du côté de la jambe arrière, bien haut.', 'Avance le bassin sans cambrer : l\'avant de la hanche et le flanc s\'étirent.'],
      pose: { v: 'side', t: -88, hd: -90, a1: [80, 30], a2: [84, 34], l1: [-4, 92, 0], l2: [118, 178, 180], hl: ['l2t'] } },
    { id: 'papillon', name: 'Papillon', group: 'Hanches', hold: 40,
      cues: ['Assis, plantes de pieds collées.', 'Laisse les genoux descendre vers le sol.', 'Dos long : penche-toi un peu en avant si tu veux plus.'],
      pose: { v: 'front', t: -90, hd: -90, a1: [96, 108, 130], a2: [84, 72, 50], l1: [18, 152, 170], l2: [162, 28, 10], hl: ['l1t', 'l2t'] } },
    { id: 'appui-large', name: 'Appui avant, jambes écartées', group: 'Hanches', hold: 30,
      cues: ['Assis, jambes écartées aussi loin que c\'est confortable, orteils vers le plafond.', 'Pose les mains devant toi et avance-les doucement en penchant le buste.', 'Dos long : tu sens l\'intérieur des cuisses s\'étirer.'],
      pose: { v: 'front', t: -78, hd: -80, a1: [70, 80], a2: [110, 100], l1: [8, 4, -80], l2: [172, 176, -100], hl: ['l1t', 'l2t'] } },
    { id: 'fente-laterale', name: 'Fente latérale', group: 'Hanches', hold: 25, sides: true,
      cues: ['Pieds très écartés.', 'Plie un genou et descends sur le côté, l\'autre jambe reste tendue.', 'Talons au sol, buste fier.'],
      pose: { v: 'front', t: -86, hd: -90, a1: [70, 110], a2: [110, 70], l1: [42, 96, 10], l2: [128, 128, 170], hl: ['l2t'] } },
    { id: 'pigeon', name: 'Pigeon', group: 'Fessiers', hold: 40, sides: true,
      cues: ['Un genou plié devant toi, la jambe en travers.', 'L\'autre jambe s\'allonge loin derrière.', 'Mains au sol, descends doucement le buste.'],
      pose: { v: 'side', t: -58, hd: -62, a1: [96, 86, 0], a2: [98, 88, 0], l1: [24, 176, 180], l2: [172, 180, 178], hl: ['l1t'] } },
    { id: 'figure-4', name: 'Fessier allongé', group: 'Fessiers', hold: 30, sides: true,
      cues: ['Allongé sur le dos, pose une cheville sur le genou opposé.', 'Attrape la cuisse de dessous et ramène-la vers toi.', 'Tête et épaules restent au sol.'],
      pose: { v: 'side', t: 180, hd: 180, a1: [2, 0, 0], a2: [4, 0, 0], l1: [-20, -130, -150], l2: [-60, 60, 0], hl: ['l1t'] } },
    // Jambes
    { id: 'ischios-assis', name: 'Ischios assis', group: 'Jambes', hold: 40,
      cues: ['Assis, jambes tendues devant toi.', 'Penche-toi à partir des hanches, dos long.', 'Les mains glissent vers les pieds, sans forcer.'],
      pose: { v: 'side', t: -34, arch: .12, hd: -22, a1: [14, 8, 0], a2: [16, 6, 0], l1: [0, 0, -80], l2: [2, 0, -80], hl: ['l1t', 'l1s'] } },
    { id: 'flexion-avant', name: 'Flexion avant vers une jambe', group: 'Jambes', hold: 30, sides: true,
      cues: ['Debout, pieds très écartés.', 'Penche le buste vers une jambe, les mains attrapent le tibia ou la cheville.', 'Genoux souples, tête relâchée : respire dans l\'arrière des cuisses.'],
      pose: { v: 'side', t: -35, hd: -30, a1: [122, 128, 120], a2: [126, 132, 120], l1: [72, 72, -60], l2: [110, 80, 0], hl: ['l1t', 'l1s'] } },
    { id: 'quadriceps', name: 'Quadriceps debout', group: 'Jambes', hold: 30, sides: true,
      cues: ['Debout, une main contre un mur pour l\'équilibre.', 'Attrape la cheville et rapproche le talon de la fesse.', 'Genoux côte à côte, bassin légèrement en avant.'],
      pose: { v: 'side', t: -90, hd: -90, a1: [116, 104, 120], a2: [-6, -14, -60], l1: [104, -112, -160], l2: [90, 90, 0], prop: 'wall-r', hl: ['l1t'] } },
    { id: 'mollets-mur', name: 'Mollets au mur', group: 'Jambes', hold: 30, sides: true,
      cues: ['Mains contre le mur, une jambe en arrière.', 'Talon arrière bien au sol, jambe tendue.', 'Avance le bassin jusqu\'à sentir le mollet.'],
      pose: { v: 'side', t: -62, hd: -60, a1: [-10, -18, -70], a2: [-6, -14, -70], l1: [58, 102, 0], l2: [116, 116, 0], prop: 'wall-r', hl: ['l2s'] } },
    // Complet
    { id: 'grandissement', name: 'Grandissement assis', group: 'Épaules', hold: 20,
      cues: ['Assis en tailleur, dos bien droit.', 'Tends les bras au-dessus de la tête, une main posée sur l\'autre.', 'Pousse vers le plafond, bras derrière les oreilles, côtes basses.'],
      pose: { v: 'front', hd: -90, a1: [-78, -86], a2: [-102, -94], l1: [88, 90, 10], l2: [92, 90, 170], hl: ['torso'] } },
    { id: 'chien-tete-bas', name: 'Chien tête en bas', group: 'Complet', hold: 30,
      cues: ['Depuis quatre pattes, lève les hanches vers le plafond.', 'Pousse le sol avec les mains, dos long.', 'Les talons descendent vers le sol, genoux souples si besoin.'],
      pose: { v: 'side', t: 48, hd: 66, a1: [48, 50, 0], a2: [50, 52, 0], l1: [116, 112, 10], l2: [114, 110, 10], hl: ['l1s', 'l1t'] } },
  ];
  const GROUPS = ['Nuque', 'Épaules', 'Bras', 'Dos', 'Hanches', 'Fessiers', 'Jambes', 'Complet'];

  /* ---------- séances prêtes ---------- */
  const it = (id, hold) => ({ id, hold });
  const PROGS = [
    { id: 'st_apres', name: 'Après le sport', color: '#3CCFC0', items: [it('mollets-mur', 30), it('quadriceps', 30), it('fente-basse', 30), it('ischios-assis', 40), it('figure-4', 30), it('pectoraux-mur', 30), it('triceps', 25), it('bras-croise', 25), it('enfant', 45)] },
    { id: 'st_reveil', name: 'Réveil doux', color: '#5FE0A6', items: [it('grandissement', 20), it('inclinaison-laterale', 20), it('nuque-flexion', 20), it('nuque-laterale', 20), it('chat-vache', 45), it('fente-basse', 25), it('flexion-avant', 30)] },
    { id: 'st_ecran', name: 'Pause écran', color: '#D9A766', items: [it('nuque-laterale', 20), it('nuque-flexion', 20), it('poignets', 20), it('bras-croise', 20), it('mains-dos', 25), it('inclinaison-laterale', 20)] },
    { id: 'st_dos', name: 'Dos et hanches', color: '#9A7CF0', items: [it('chat-vache', 45), it('enfant', 45), it('cobra', 25), it('genoux-poitrine', 40), it('torsion-allongee', 30), it('figure-4', 30), it('pigeon', 40), it('papillon', 40)] },
    { id: 'st_soir', name: 'Avant de dormir', color: '#D46FB0', items: [it('genoux-poitrine', 45), it('torsion-allongee', 40), it('figure-4', 30), it('papillon', 45), it('enfant', 60)] },
  ];

  // Vraies illustrations (dossier img/etirements) : elles remplacent la silhouette dessinée
  const PHOTOS = new Set(['appui-large', 'fente-basse', 'flexion-avant', 'grandissement', 'enfant', 'chat-vache']);
  const photo = id => PHOTOS.has(id);
  const byId = id => LIB.find(x => x.id === id);
  const cache = {};
  function img(id, mirror) {
    if (PHOTOS.has(id)) return `img/etirements/${id}.webp`;   // le miroir se fait en CSS
    const k = id + (mirror ? '~' : ''); if (cache[k]) return cache[k];
    const x = byId(id); if (!x) return '';
    return (cache[k] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(figure(x.pose, { mirror })));
  }
  // Durée d'un étirement dans une séance (côtés compris, sans les temps de mise en place)
  const itemSecs = e => { const x = byId(e.id); return (e.hold || (x && x.hold) || 30) * (x && x.sides ? 2 : 1); };
  const holdLabel = e => { const x = byId(e.id), h = e.hold || (x && x.hold) || 30; return x && x.sides ? `${h} s × 2 côtés` : `${h} s`; };
  const progSecs = p => (p.items || []).reduce((a, e) => a + itemSecs(e) + (byId(e.id) && byId(e.id).sides ? 10 : 5), 0);

  root.Stretch = { LIB, GROUPS, PROGS, byId, img, photo, figure, itemSecs, holdLabel, progSecs };
})(typeof window !== 'undefined' ? window : globalThis);
