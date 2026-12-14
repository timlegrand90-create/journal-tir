/* Appli « V0 & Journal » — à coller dans Extensions › Apps Script du journal de tir, puis Déployer › Application Web. */
function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index').setTitle('V0 & Journal de tir')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1').setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
function col_(head, txt) { const i = head.findIndex(h => String(h).trim().toLowerCase().startsWith(txt.toLowerCase())); return i; }
function num_(v) { const x = typeof v === 'number' ? v : parseFloat(String(v).replace(',', '.')); return isNaN(x) ? null : x; }
/* Tout ce dont l'appli a besoin, lu dans le Sheet (aucune donnée ailleurs) */
function donnees() {
  const ss = SpreadsheetApp.getActive();
  const C = ss.getSheetByName('CHARGES').getDataRange().getValues(), h = C[0];
  const k = t => col_(h, t);
  const iN = k('Nom'), iB = k('Balle'), iP = k('Poudre'), iA = k('Amorce'), iM = k('Masse poudre'), iV = k('V0 de référence'), iT = k('T° de référence'),
    iS = k('Sensibilité retenue'), iSrc = k('Source V0'), iCh = k('Coups chronographiés'), iG = k('V0 GRT');
  const T = ss.getSheetByName('TIR').getDataRange().getValues().slice(2).filter(r => r[0] !== '');
  const charges = C.slice(1).filter(r => r[iN] !== '').map(r => {
    const nom = String(r[iN]), ctl = T.filter(t => t[0] === nom && t[8] !== '' && num_(t[2]) != null);
    const dmax = ctl.reduce((m, t) => Math.max(m, num_(t[2])), 0), mes = num_(r[iCh]) > 0;
    const niv = !(num_(r[iV]) > 0) ? 0 : ctl.length >= 10 && dmax >= 300 ? 5 : dmax >= 300 ? 4 : dmax >= 100 ? 3 : mes ? 2 : 1;
    return { nom, balle: r[iB], poudre: r[iP], amorce: iA >= 0 ? r[iA] : '', masse: r[iM], v0: num_(r[iV]), tref: num_(r[iT]), sens: num_(r[iS]) || 0,
      source: r[iSrc], coups: num_(r[iCh]) || 0, grt: num_(r[iG]), niveau: niv, controles: ctl.length, dmax };
  });
  const journal = T.slice(-15).reverse().map(t => ({ charge: t[0], coups: t[1], dist: t[2], temp: t[3], v: num_(t[15]) != null ? num_(t[15]) : num_(t[4]), sd: num_(t[5]), es: num_(t[6]), groupe: num_(t[7]), hausse: t[8], note: t[13] }));
  const arme = ss.getSheetByName('ARME').getRange('B2:B3').getValues().map(r => r[0]).filter(String).join(' · ');
  return { arme, charges, journal };
}
/* Enregistre une série : un coup par ligne dans CHRONO, une ligne résumé dans TIR */
function ajouterSerie(o) {
  const ss = SpreadsheetApp.getActive(), v = (o.vitesses || []).map(num_).filter(x => x > 50 && x < 2000);
  if (!o.charge || !v.length) throw new Error('Charge et vitesses obligatoires');
  const d = o.date ? new Date(o.date + 'T12:00:00') : new Date(), t = num_(o.temp);
  const ch = ss.getSheetByName('CHRONO'), r0 = premiereVide_(ch, 3);
  ch.getRange(r0, 1, v.length, 5).setValues(v.map((x, i) => [d, o.charge, i + 1, x, t == null ? '' : t]));
  const m = v.reduce((a, b) => a + b, 0) / v.length, sd = v.length > 1 ? Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1)) : '';
  const tir = ss.getSheetByName('TIR'), r1 = premiereVide_(tir, 3);
  tir.getRange(r1, 1, 1, 4).setValues([[o.charge, v.length, num_(o.dist) || '', t == null ? '' : t]]);
  tir.getRange(r1, 6, 1, 4).setValues([[sd === '' ? '' : Math.round(sd * 100) / 100, Math.round((Math.max(...v) - Math.min(...v)) * 10) / 10, num_(o.groupe) || '', num_(o.hausse) == null ? '' : num_(o.hausse)]]);
  if (tir.getRange(r1, 5).getFormula() === '') tir.getRange(r1, 5).setValue(Math.round(m * 10) / 10);
  if (o.note) tir.getRange(r1, 14).setValue(String(o.note).slice(0, 200));
  return donnees();
}
function premiereVide_(sh, from) { const a = sh.getRange(from, 1, sh.getMaxRows() - from + 1, 1).getValues(); const i = a.findIndex(r => r[0] === ''); return i < 0 ? sh.getMaxRows() + 1 : from + i; }
