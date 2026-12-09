(function () {
var am = {};
am.v = '1.5.69';
function cTID(_0) { return charIDToTypeID(_0); }
function sTID(_1) { return stringIDToTypeID(_1); }
function esc(_2) {
_2 = String(_2);
var _3 = '"', _4, _5, _6, _7;
for (_4 = 0; _4 < _2.length; _4++) {
_5 = _2.charAt(_4);
_6 = _2.charCodeAt(_4);
if (_5 === '"') { _3 += '\\"'; }
else if (_5 === '\\') { _3 += '\\\\'; }
else if (_5 === '\n') { _3 += '\\n'; }
else if (_5 === '\r') { _3 += '\\n'; }
else if (_5 === '\t') { _3 += '\\t'; }
else if (_6 < 32 || _6 === 0x2028 || _6 === 0x2029) {
_7 = _6.toString(16);
while (_7.length < 4) { _7 = '0' + _7; }
_3 += '\\u' + _7;
} else { _3 += _5; }
}
return _3 + '"';
}
function ser(_8, _9) {
var _a, _b, _c = [], _d = false, _e = '', _f = '';
if (_9 === undefined) { _9 = 0; }
if (_8 === null || _8 === undefined) { return 'null'; }
if (typeof _8 === 'number') { return isFinite(_8) ? String(_8) : 'null'; }
if (typeof _8 === 'boolean') { return _8 ? 'true' : 'false'; }
if (typeof _8 === 'string') { return esc(_8); }
if (typeof _8 === 'function') { return 'null'; }
if (_9 > 12) { return esc('[profundidade maxima]'); }
try { if (_8 instanceof UnitValue) { return ser(Math.round(_8.as('px') * 100) / 100, _9); } } catch (eU) {}
if (_8 instanceof Array) {
for (_a = 0; _a < _8.length; _a++) { _c.push(ser(_8[_a], _9 + 1)); }
return '[' + _c.join(',') + ']';
}
try { _d = (_8.constructor === Object); } catch (e1) {}
if (!_d) {
try { _f = _8.typename || _8.reflect.name; } catch (e2) {}
try { if (_8.name !== undefined) { _e = ' "' + _8.name + '"'; } } catch (e3) {}
return esc('[' + (_f || 'objeto') + _e + ']');
}
for (_b in _8) {
if (_8.hasOwnProperty(_b)) { _c.push(esc(_b) + ':' + ser(_8[_b], _9 + 1)); }
}
return '{' + _c.join(',') + '}';
}
am.ser = ser;
function comAmbiente(_g) {
var _h = null, _i = null, _j = null, _k;
try { _h = app.preferences.rulerUnits; app.preferences.rulerUnits = Units.PIXELS; } catch (e1) {}
try { _i = app.preferences.typeUnits; app.preferences.typeUnits = TypeUnits.POINTS; } catch (e2) {}
try { _j = app.displayDialogs; app.displayDialogs = DialogModes.NO; } catch (e3) {}
try { _k = _g(); }
finally {
try { if (_h !== null) { app.preferences.rulerUnits = _h; } } catch (e4) {}
try { if (_i !== null) { app.preferences.typeUnits = _i; } } catch (e5) {}
try { if (_j !== null) { app.displayDialogs = _j; } } catch (e6) {}
}
return _k;
}
function historico(_l, _m) {
var _n = null;
try { _n = app.activeDocument; } catch (e) { _n = null; }
if (!_n || $.global.__amEmHistorico) { return _m(); }
$.global.__amFn = _m; $.global.__amRes = undefined; $.global.__amErr = null; $.global.__amEmHistorico = true;
try {
_n.suspendHistory('Arcano Design: ' + String(_l || 'ação').replace(/["'\\\r\n]/g, ' ').slice(0, 60),
'try { __amRes = __amFn(); } catch (e) { __amErr = e; }');
} catch (eS) {
if (!$.global.__amErr) { $.global.__amErr = eS; }
}
var _o = $.global.__amErr, _p = $.global.__amRes;
$.global.__amFn = null; $.global.__amRes = undefined; $.global.__amErr = null; $.global.__amEmHistorico = false;
if (_o) { throw _o; }
return _p;
}
am.historico = historico;
function px(_q) {
if (_q === null || _q === undefined) { return 0; }
if (typeof _q === 'number') { return _q; }
try { return _q.as('px'); } catch (e) {}
try { return Number(_q.value); } catch (e2) {}
return Number(_q) || 0;
}
function arred(_r) { return Math.round(_r * 100) / 100; }
function docAtivo() {
var _s = null;
try { _s = app.activeDocument; } catch (e) { _s = null; }
if (!_s) { throw new Error('Nenhum documento aberto no Photoshop. Abra um PSD (ou crie um documento) primeiro.'); }
return _s;
}
am.doc = docAtivo;
function docPorId(_t) {
var _u;
if (_t === null || _t === undefined || _t === '') { return docAtivo(); }
for (_u = 0; _u < app.documents.length; _u++) {
try { if (String(app.documents[_u].id) === String(_t)) { return app.documents[_u]; } } catch (e) {}
}
for (_u = 0; _u < app.documents.length; _u++) { if (app.documents[_u].name === String(_t)) { return app.documents[_u]; } }
throw new Error('O documento desta geração não está mais aberto no Photoshop.');
}
function ativar(_v) { try { if (idDe(app.activeDocument) !== idDe(_v)) { app.activeDocument = _v; } } catch (e) { app.activeDocument = _v; } }
function idDe(_w) { try { return _w.id; } catch (e) { return null; } }
function todas(_x, _y) {
var _z, _10;
_y = _y || [];
for (_z = 0; _z < _x.layers.length; _z++) {
_10 = _x.layers[_z];
_y.push(_10);
if (_10.typename === 'LayerSet') { todas(_10, _y); }
}
return _y;
}
am.todas = function () { return todas(docAtivo()); };
function camada(_11, _12) {
_12 = _12 || docAtivo();
var _13, _14, _15 = null, _16;
if (_11 === undefined || _11 === null || _11 === '') {
try { return _12.activeLayer; } catch (e) { throw new Error('Nenhuma camada selecionada.'); }
}
if (typeof _11 === 'object' && _11.typename) { return _11; }
_16 = String(_11);
if (/^(id:)?\d+$/.test(_16)) { _15 = parseInt(_16.replace('id:', ''), 10); }
_13 = todas(_12);
var _17 = null, _18 = null;
if (_15 !== null) { for (_14 = 0; _14 < _13.length; _14++) { if (idDe(_13[_14]) === _15) { _17 = _13[_14]; break; } } }
for (_14 = 0; _14 < _13.length; _14++) { if (_13[_14].name === _16) { _18 = _13[_14]; break; } }
if (_17 && _18 && idDe(_17) !== idDe(_18) && typeof _11 !== 'number' && !/^id:/.test(_16)) {
throw new Error('"' + _16 + '" é o id de "' + _17.name + '" e também o nome de outra camada. Use "id:' + _16 + '" para a do id ou o nome exato da outra.');
}
if (_17) { return _17; }
if (_18) { return _18; }
for (_14 = 0; _14 < _13.length; _14++) { if (_13[_14].name.toLowerCase() === _16.toLowerCase()) { return _13[_14]; } }
throw new Error('Não achei a camada "' + _16 + '" no documento "' + _12.name + '". Use o id que o ps_documento_info mostra.');
}
am.camada = function (_19) { return camada(_19); };
function selecionar(_1a) {
var _1b = idDe(_1a);
if (_1b !== null) {
try {
var _1c = new ActionDescriptor(), _1d = new ActionReference();
_1d.putIdentifier(cTID('Lyr '), _1b);
_1c.putReference(cTID('null'), _1d);
_1c.putBoolean(cTID('MkVs'), false);
executeAction(cTID('slct'), _1c, DialogModes.NO);
return _1a;
} catch (e) {}
}
var _1e = _1a.visible;
app.activeDocument.activeLayer = _1a;
try { if (_1a.visible !== _1e) { _1a.visible = _1e; } } catch (e3) {}
return _1a;
}
am.selecionar = selecionar;
function caixa(_1f) {
var _1g = null;
try { _1g = _1f.boundsNoEffects; } catch (e) { _1g = null; }
if (!_1g || !_1g.length) { _1g = _1f.bounds; }
var _1h = px(_1g[0]), _1i = px(_1g[1]), _1j = px(_1g[2]), _1k = px(_1g[3]);
return { x: arred(_1h), y: arred(_1i), x2: arred(_1j), y2: arred(_1k), l: arred(_1j - _1h), a: arred(_1k - _1i) };
}
am.caixa = caixa;
function caixaNaTela(_1l, _1m) {
var _1n = caixa(_1l), _1o = px(_1m.width), _1p = px(_1m.height);
var _1q = Math.max(0, _1n.x), _1r = Math.max(0, _1n.y), _1s = Math.min(_1o, _1n.x2), _1t = Math.min(_1p, _1n.y2);
if (_1s - _1q < 1 || _1t - _1r < 1) { return null; }
return { x: Math.round(_1q), y: Math.round(_1r), x2: Math.round(_1s), y2: Math.round(_1t), l: Math.round(_1s) - Math.round(_1q), a: Math.round(_1t) - Math.round(_1r) };
}
am.cor = function (_1u) {
var _1v = /^#?([0-9a-f]{6})$/i.exec(String(_1u || '')), _1w = new SolidColor();
if (!_1v) { throw new Error('Cor inválida: "' + _1u + '" (use #rrggbb).'); }
_1w.rgb.hexValue = _1v[1].toUpperCase();
return _1w;
};
am.mover = function (_1x, _1y, _1z) { var _20 = caixa(_1x); _1x.translate(new UnitValue(Number(_1y) - _20.x, 'px'), new UnitValue(Number(_1z) - _20.y, 'px')); return caixa(_1x); };
function encaixar(_21, _22, _23, _24, _25, _26) {
var _27 = caixa(_21), _28;
if (_27.l <= 0 || _27.a <= 0) { return _27; }
_28 = (_26 === 'caber') ? Math.min(_24 / _27.l, _25 / _27.a) : Math.max(_24 / _27.l, _25 / _27.a);
if (Math.abs(_28 - 1) > 0.0005) { _21.resize(_28 * 100, _28 * 100, AnchorPosition.MIDDLECENTER); }
_27 = caixa(_21);
_21.translate(new UnitValue((_22 + _24 / 2) - (_27.x + _27.l / 2), 'px'), new UnitValue((_23 + _25 / 2) - (_27.y + _27.a / 2), 'px'));
return caixa(_21);
}
am.encaixar = function (_29, _2a, _2b, _2c, _2d, _2e) { return encaixar(_29, Number(_2a), Number(_2b), Number(_2c), Number(_2d), _2e); };
function caixaExata(_2f, _2g, _2h, _2i, _2j) {
var _2k = caixa(_2f);
if (_2k.l <= 0 || _2k.a <= 0 || !(_2i > 0) || !(_2j > 0)) { return _2k; }
var _2l = _2i / _2k.l * 100, _2m = _2j / _2k.a * 100;
if (Math.abs(_2l - 100) > 0.05 || Math.abs(_2m - 100) > 0.05) { _2f.resize(_2l, _2m, AnchorPosition.TOPLEFT); }
_2k = caixa(_2f);
_2f.translate(new UnitValue(_2g - _2k.x, 'px'), new UnitValue(_2h - _2k.y, 'px'));
return caixa(_2f);
}
am.cTID = cTID; am.sTID = sTID;
$.global.cTID = cTID; $.global.sTID = sTID;
var TIPOS = {};
function tipoCamada(_2n) {
if (_2n.typename === 'LayerSet') { return 'grupo'; }
var _2o;
try { _2o = _2n.kind; } catch (e) { return 'pixel'; }
if (!TIPOS.ok) {
TIPOS.ok = true;
try {
TIPOS[String(LayerKind.NORMAL)] = 'pixel'; TIPOS[String(LayerKind.TEXT)] = 'texto'; TIPOS[String(LayerKind.SMARTOBJECT)] = 'smart';
TIPOS[String(LayerKind.SOLIDFILL)] = 'preenchimento'; TIPOS[String(LayerKind.GRADIENTFILL)] = 'preenchimento'; TIPOS[String(LayerKind.PATTERNFILL)] = 'preenchimento';
TIPOS[String(LayerKind.VIDEO)] = 'video'; TIPOS[String(LayerKind.LAYER3D)] = '3d';
} catch (e2) {}
}
return TIPOS[String(_2o)] || 'ajuste';
}
function temImagem(_2p) { var _2q = tipoCamada(_2p); return _2q === 'pixel' || _2q === 'smart' || _2q === 'grupo' || _2q === 'preenchimento'; }
function nomeEnum(_2r) { return String(_2r).replace(/^[A-Za-z]+\./, '').toLowerCase(); }
function textoAM(_2s) {
var _2t = { estilos: 1, escala: 1 };
try {
var _2u = new ActionReference();
_2u.putIdentifier(cTID('Lyr '), idDe(_2s));
var _2v = executeActionGet(_2u).getObjectValue(sTID('textKey'));
try {
var _2w = _2v.getList(sTID('textStyleRange')), _2x = {}, _2y = 0, _2z;
for (_2z = 0; _2z < _2w.count; _2z++) {
var _30 = _2w.getObjectValue(_2z).getObjectValue(sTID('textStyle')), _31 = '';
try { _31 += _30.getString(sTID('fontPostScriptName')); } catch (e1) {}
try { _31 += '|' + _30.getUnitDoubleValue(sTID('size')); } catch (e2) { try { _31 += '|' + _30.getDouble(sTID('size')); } catch (e2b) {} }
try { var _32 = _30.getObjectValue(sTID('color')); _31 += '|' + Math.round(_32.getDouble(sTID('red'))) + ',' + Math.round(_32.getDouble(sTID('grain'))) + ',' + Math.round(_32.getDouble(sTID('blue'))); } catch (e3) {}
if (!_2x[_31]) { _2x[_31] = true; _2y++; }
}
_2t.estilos = Math.max(1, _2y);
} catch (e4) {}
try {
if (_2v.hasKey(sTID('transform'))) {
var _33 = _2v.getObjectValue(sTID('transform')), _34 = _33.getDouble(sTID('yx')), _35 = _33.getDouble(sTID('yy'));
var _36 = Math.sqrt(_34 * _34 + _35 * _35);
if (_36 > 0.001) { _2t.escala = _36; }
}
} catch (e5) {}
} catch (e) {}
return _2t;
}
function infoTexto(_37) {
var _38 = _37.textItem, _39 = {};
try { _39.conteudo = String(_38.contents).replace(/\r/g, '\n'); if (_39.conteudo.length > 400) { _39.conteudo = _39.conteudo.slice(0, 400) + '…'; } } catch (e1) {}
try { _39.fonte = _38.font; } catch (e2) {}
var _3a = textoAM(_37);
try { _39.tamanho = arred((_38.size.as ? _38.size.as('pt') : Number(_38.size)) * _3a.escala); } catch (e3) {}
if (_3a.estilos > 1) { _39.estilos = _3a.estilos; }
try { _39.cor = '#' + _38.color.rgb.hexValue.toLowerCase(); } catch (e4) {}
try { if (_38.kind === TextType.PARAGRAPHTEXT) { _39.paragrafo = true; } } catch (e5) {}
return _39;
}
function infoCamada(_3b, _3c, _3d, _3e) {
_3e.n++;
var _3f = { id: idDe(_3b), nome: _3b.name, tipo: tipoCamada(_3b) }, _3g;
try { if (!_3b.visible) { _3f.visivel = false; } } catch (e1) {}
try { if (_3b.opacity < 100) { _3f.opacidade = Math.round(_3b.opacity); } } catch (e2) {}
try { var _3h = nomeEnum(_3b.blendMode); if (_3h !== 'normal' && _3h !== 'passthrough') { _3f.mescla = _3h; } } catch (e3) {}
try { if (_3b.typename === 'ArtLayer' && _3b.grouped) { _3f.clip = true; } } catch (e4) {}
try { if (_3b.allLocked) { _3f.bloqueada = true; } else if (_3b.typename === 'ArtLayer' && _3b.positionLocked) { _3f.bloqueada = 'posicao'; } } catch (e5) {}
try { if (_3b.typename === 'ArtLayer' && _3b.isBackgroundLayer) { _3f.fundo = true; } } catch (e6) {}
try { _3g = caixa(_3b); _3f.caixa = { x: Math.round(_3g.x), y: Math.round(_3g.y), l: Math.round(_3g.l), a: Math.round(_3g.a) }; } catch (e7) {}
if (_3f.tipo === 'texto') { _3f.texto = infoTexto(_3b); }
if (_3b.typename === 'LayerSet') {
_3f.qtd = _3b.layers.length;
if (_3c < _3d && _3e.n < 500) {
_3f.filhas = [];
for (var _3i = 0; _3i < _3b.layers.length && _3e.n < 500; _3i++) { _3f.filhas.push(infoCamada(_3b.layers[_3i], _3c + 1, _3d, _3e)); }
}
}
return _3f;
}
function caminhoDoc(_3j) { try { return _3j.fullName.fsName; } catch (e) { return null; } }
am.documentoInfo = function (_3k, _3l) {
var _3m = docAtivo(), _3n = [], _3o, _3p = { n: 0 }, _3q = Math.max(0, Math.min(12, Number(_3k) || 6)), _3r = _3m, _3s = [];
for (_3o = 0; _3o < app.documents.length; _3o++) { _3n.push({ nome: app.documents[_3o].name, id: idDe(app.documents[_3o]), ativo: idDe(app.documents[_3o]) === idDe(_3m) }); }
if (_3l) { _3r = camada(_3l, _3m); if (_3r.typename !== 'LayerSet') { return { camada: infoCamada(_3r, 0, _3q, _3p) }; } }
for (_3o = 0; _3o < _3r.layers.length && _3p.n < 500; _3o++) { _3s.push(infoCamada(_3r.layers[_3o], 0, _3q, _3p)); }
var _3t = {
documentos: _3n,
ativo: { nome: _3m.name, id: idDe(_3m), arquivo: caminhoDoc(_3m), largura: Math.round(px(_3m.width)), altura: Math.round(px(_3m.height)), resolucao: Math.round(Number(_3m.resolution) || 72), modo: nomeEnum(_3m.mode), bits: nomeEnum(_3m.bitsPerChannel), salvo: (function () { try { return _3m.saved; } catch (e) { return null; } })() },
selecionada: (function () { try { return { id: idDe(_3m.activeLayer), nome: _3m.activeLayer.name }; } catch (e) { return null; } })(),
camadas: _3s,
ordem: 'de cima para baixo'
};
if (_3p.n >= 500) { _3t.aviso = 'Documento com muitas camadas: mostrei as primeiras 500. Use o parâmetro grupo para ver um grupo.'; }
if (_3l) { _3t.grupo = { id: idDe(_3r), nome: _3r.name }; }
return _3t;
};
am.run = function (codigo, rotulo) {
var fn = eval('(function () {\n' + codigo + '\n})');
var r = historico(rotulo || 'ação', fn);
return { resultado: (r === undefined ? null : r) };
};
function paraRGB8(_3u) {
try { if (_3u.mode !== DocumentMode.RGB) { _3u.changeMode(ChangeMode.RGB); } }
catch (e) { try { _3u.changeMode(ChangeMode.GRAYSCALE); _3u.changeMode(ChangeMode.RGB); } catch (e2) {} }
try { if (_3u.bitsPerChannel !== BitsPerChannelType.EIGHT) { _3u.bitsPerChannel = BitsPerChannelType.EIGHT; } } catch (e3) {}
}
function reduzir(_3v, _3w) {
var _3x = px(_3v.width), _3y = px(_3v.height), _3z;
if (!_3w || Math.max(_3x, _3y) <= _3w) { return; }
_3z = _3w / Math.max(_3x, _3y);
_3v.resizeImage(new UnitValue(Math.max(1, Math.round(_3x * _3z)), 'px'), new UnitValue(Math.max(1, Math.round(_3y * _3z)), 'px'), undefined, ResampleMethod.BICUBIC);
}
function salvarJPG(_40, _41, _42) {
var _43 = new JPEGSaveOptions();
_43.quality = _42 || 10; _43.embedColorProfile = true; _43.formatOptions = FormatOptions.STANDARDBASELINE; _43.matte = MatteType.WHITE;
_40.saveAs(new File(_41), _43, true, Extension.LOWERCASE);
}
function salvarPNG(_44, _45) {
var _46 = new PNGSaveOptions();
try { _46.compression = 6; } catch (e) {}
_46.interlaced = false;
_44.saveAs(new File(_45), _46, true, Extension.LOWERCASE);
}
function fechar(_47) { try { _47.close(SaveOptions.DONOTSAVECHANGES); } catch (e) {} }
function copiaAchatada(_48, _49) {
ativar(_48);
var _4a = _48.duplicate(_49 || '__arcano_copia', true);
ativar(_4a);
return _4a;
}
function copiaDaCamada(_4b, _4c) {
var _4d = caixaNaTela(_4c, _4b);
if (!_4d) { throw new Error('A camada "' + _4c.name + '" está vazia ou fora da tela.'); }
ativar(_4b);
selecionar(_4c);
var _4e = null;
try {
var _4f = new ActionDescriptor(), _4g = new ActionReference(), _4h = new ActionReference();
_4g.putClass(cTID('Dcmn')); _4f.putReference(cTID('null'), _4g);
_4f.putString(cTID('Nm  '), '__arcano_camada');
_4h.putEnumerated(cTID('Lyr '), cTID('Ordn'), cTID('Trgt')); _4f.putReference(cTID('Usng'), _4h);
_4f.putInteger(cTID('Vrsn'), 5);
executeAction(cTID('Mk  '), _4f, DialogModes.NO);
_4e = app.activeDocument;
if (idDe(_4e) === idDe(_4b)) { _4e = null; }
} catch (e) { _4e = null; }
if (!_4e) {
_4e = app.documents.add(_4b.width, _4b.height, _4b.resolution, '__arcano_camada', NewDocumentMode.RGB, DocumentFill.TRANSPARENT);
ativar(_4b);
_4c.duplicate(_4e, ElementPlacement.PLACEATBEGINNING);
ativar(_4e);
while (_4e.layers.length > 1) { _4e.layers[_4e.layers.length - 1].remove(); }
}
ativar(_4e);
try { for (var _4i = 0; _4i < _4e.layers.length; _4i++) { _4e.layers[_4i].visible = true; } } catch (e2) {}
try { if (_4e.layers[0].typename === 'ArtLayer' && _4e.layers[0].grouped) { _4e.layers[0].grouped = false; } } catch (e3) {}
_4e.crop([new UnitValue(_4d.x, 'px'), new UnitValue(_4d.y, 'px'), new UnitValue(_4d.x2, 'px'), new UnitValue(_4d.y2, 'px')]);
return { doc: _4e, caixa: _4d };
}
am.previa = function (_4j, _4k, _4l) {
var _4m = docAtivo(), _4n = new File(_4l), _4o = null, _4p;
if (_4n.exists) { _4n.remove(); }
try {
if (_4j) {
var _4q = camada(_4j, _4m), _4r = copiaDaCamada(_4m, _4q);
_4o = _4r.doc;
reduzir(_4o, _4k); paraRGB8(_4o); salvarPNG(_4o, _4l);
_4p = { documento: _4m.name, camada: _4q.name, id: idDe(_4q), tipo: tipoCamada(_4q), caixa: { x: _4r.caixa.x, y: _4r.caixa.y, l: _4r.caixa.l, a: _4r.caixa.a }, visivel: _4q.visible, previa: Math.round(px(_4o.width)) + 'x' + Math.round(px(_4o.height)) };
} else {
_4o = copiaAchatada(_4m, '__arcano_previa');
try { _4o.flatten(); } catch (eF) {}
reduzir(_4o, _4k); paraRGB8(_4o); salvarJPG(_4o, _4l, 9);
_4p = { documento: _4m.name, largura: Math.round(px(_4m.width)), altura: Math.round(px(_4m.height)), previa: Math.round(px(_4o.width)) + 'x' + Math.round(px(_4o.height)) };
}
} finally {
if (_4o) { fechar(_4o); }
ativar(_4m);
}
return _4p;
};
function semExtensao(_4s) { return String(_4s || '').replace(/\.[^.]+$/, ''); }
function nomeSeguro(_4t) { return String(_4t || 'arte').replace(/[\\\/:*?"<>|\r\n]+/g, '_').replace(/^\s+|\s+$/g, '').slice(0, 80) || 'arte'; }
function carimbo() { var _4u = new Date(), _4v = function (_4w) { return (_4w < 10 ? '0' : '') + _4w; }; return _4u.getFullYear() + _4v(_4u.getMonth() + 1) + _4v(_4u.getDate()) + '-' + _4v(_4u.getHours()) + _4v(_4u.getMinutes()) + _4v(_4u.getSeconds()); }
function pastaPara(_4x, _4y, _4z) {
var _50 = null, _51;
try { _50 = _4x.fullName.parent.fsName + '/Arcano Design'; } catch (e) { _50 = null; }
if (!_50) { _50 = _4y || (Folder.myDocuments.fsName + '/Arcano Design'); }
_51 = new Folder(_50 + (_4z ? '/' + _4z : ''));
if (!_51.exists) { _51.create(); }
return _51;
}
function arquivoLivre(_52, _53, _54) {
var _55 = new File(_52.fsName + '/' + _53 + '.' + _54), _56 = 1;
while (_55.exists) { _56++; _55 = new File(_52.fsName + '/' + _53 + ' (' + _56 + ').' + _54); }
return _55;
}
am.exportar = function (_57, _58, _59, _5a) {
var _5b = docAtivo(), _5c = /^(png|psd)$/i.test(_57) ? String(_57).toLowerCase() : 'jpg';
var _5d = pastaPara(_5b, _5a, 'Exportados'), _5e = arquivoLivre(_5d, nomeSeguro(_58 || semExtensao(_5b.name)), _5c), _5f = null, _5g, _5h;
if (_5c === 'psd') {
var _5i = new PhotoshopSaveOptions(); _5i.layers = true; _5i.embedColorProfile = true;
_5b.saveAs(_5e, _5i, true, Extension.LOWERCASE);
return { arquivo: _5e.fsName, formato: 'psd', largura: Math.round(px(_5b.width)), altura: Math.round(px(_5b.height)) };
}
try {
_5f = copiaAchatada(_5b, '__arcano_exportar');
if (_5c === 'jpg') { try { _5f.flatten(); } catch (eF) {} }
paraRGB8(_5f);
if (Number(_59) > 0 && Math.abs(Number(_59) - px(_5f.width)) >= 1) {
var _5j = Number(_59) / px(_5f.width);
_5f.resizeImage(new UnitValue(Math.round(Number(_59)), 'px'), new UnitValue(Math.max(1, Math.round(px(_5f.height) * _5j)), 'px'), undefined, ResampleMethod.BICUBIC);
}
_5g = Math.round(px(_5f.width)); _5h = Math.round(px(_5f.height));
if (_5c === 'jpg') { salvarJPG(_5f, _5e.fsName, 11); } else { salvarPNG(_5f, _5e.fsName); }
} finally {
if (_5f) { fechar(_5f); }
ativar(_5b);
}
return { arquivo: _5e.fsName, formato: _5c, largura: _5g, altura: _5h };
};
am.salvar = function (_5k, _5l) {
var _5m = docAtivo(), _5n = caminhoDoc(_5m);
if (_5n && /\.(psd|psb)$/i.test(_5n)) { _5m.save(); return { arquivo: _5n, salvo: true }; }
var _5o = new Folder(_5l || (Folder.myDocuments.fsName + '/Arcano Design'));
if (!_5o.exists) { _5o.create(); }
var _5p = arquivoLivre(_5o, nomeSeguro(_5k || semExtensao(_5m.name)), 'psd'), _5q = new PhotoshopSaveOptions();
_5q.layers = true; _5q.embedColorProfile = true;
_5m.saveAs(_5p, _5q, false, Extension.LOWERCASE);
return { arquivo: _5p.fsName, salvo: true, novo: true };
};
function listaFontes() {
var _5r = $.global.__amFontesCache;
if (_5r && (new Date().getTime()) - _5r.em < 300000) { return _5r; }
var _5s = {}, _5t = [], _5u = {}, _5v, _5w, _5x, _5y;
try {
var _5z = new ActionReference();
_5z.putProperty(sTID('property'), sTID('fontList'));
_5z.putEnumerated(sTID('application'), sTID('ordinal'), sTID('targetEnum'));
var _60 = executeActionGet(_5z).getObjectValue(sTID('fontList'));
var _61 = _60.getList(sTID('fontFamilyName')), _62 = _60.getList(sTID('fontStyleName')), _63 = _60.getList(sTID('fontPostScriptName'));
_5y = _63.count;
for (_5v = 0; _5v < _5y; _5v++) {
_5x = String(_61.getString(_5v)); var _64 = String(_63.getString(_5v)), _65 = String(_62.getString(_5v));
if (!_5s[_5x]) { _5s[_5x] = []; _5t.push(_5x); }
_5s[_5x].push(_65 + ' = ' + _64);
if (_64) { _5u[_64] = true; }
}
if (_5y > 0) { _5t.sort(); _5r = { em: new Date().getTime(), fams: _5s, nomes: _5t, ps: _5u }; $.global.__amFontesCache = _5r; return _5r; }
} catch (eAM) { _5s = {}; _5t = []; _5u = {}; }
_5y = app.fonts.length;
for (_5v = 0; _5v < _5y; _5v++) {
_5w = app.fonts[_5v];
try { _5x = String(_5w.family); } catch (e) { continue; }
if (!_5s[_5x]) { _5s[_5x] = []; _5t.push(_5x); }
var _66 = '', _67 = '';
try { _66 = String(_5w.postScriptName); _67 = String(_5w.style); } catch (e2) {}
_5s[_5x].push(_67 + ' = ' + _66);
if (_66) { _5u[_66] = true; }
}
_5t.sort();
_5r = { em: new Date().getTime(), fams: _5s, nomes: _5t, ps: _5u };
$.global.__amFontesCache = _5r;
return _5r;
}
function fontesDoDocumento(_68) {
var _69 = todas(_68), _6a = {}, _6b = [], _6c;
for (_6c = 0; _6c < _69.length && _6c < 300; _6c++) {
if (tipoCamada(_69[_6c]) !== 'texto') { continue; }
try { var _6d = _69[_6c].textItem.font; if (_6d && !_6a[_6d]) { _6a[_6d] = true; _6b.push(_6d); } } catch (e) {}
}
return _6b;
}
am.fontes = function (_6e) {
var _6f = listaFontes(), _6g = _6e ? String(_6e).toLowerCase() : '', _6h = {}, _6i, _6j = null;
if (!_6g) { _6h.total = _6f.nomes.length; _6h.familias = _6f.nomes; }
else {
_6h.busca = _6e; _6h.familias = [];
for (_6i = 0; _6i < _6f.nomes.length; _6i++) { if (_6f.nomes[_6i].toLowerCase().indexOf(_6g) >= 0) { _6h.familias.push({ familia: _6f.nomes[_6i], estilos: _6f.fams[_6f.nomes[_6i]] }); } }
}
try { _6j = app.activeDocument; } catch (e) { _6j = null; }
if (_6j && !_6g) {
var _6k = fontesDoDocumento(_6j), _6l = [];
for (_6i = 0; _6i < _6k.length; _6i++) { if (!_6f.ps[_6k[_6i]]) { _6l.push(_6k[_6i]); } }
_6h.documento = { usadas: _6k, faltando: _6l };
}
return _6h;
};
am.trocarTexto = function (_6m, _6n, _6o) {
_6o = _6o || {};
var _6p = docAtivo(), _6q = camada(_6m, _6p);
if (tipoCamada(_6q) !== 'texto') { throw new Error('A camada "' + _6q.name + '" não é de texto (é ' + tipoCamada(_6q) + ').'); }
if (_6o.fonte) {
var _6r = listaFontes();
if (!_6r.ps[_6o.fonte]) { throw new Error('A fonte "' + _6o.fonte + '" não está instalada (use o nome PostScript que o ps_fontes mostra).'); }
}
var _6s = _6o.cor ? am.cor(_6o.cor) : null, _6t = textoAM(_6q);
if (_6t.estilos > 1 && !_6o.estiloUnico) {
throw new Error('A camada "' + _6q.name + '" tem ' + _6t.estilos + ' estilos misturados (cores/fontes/tamanhos). Trocar o texto deixaria tudo com o estilo do primeiro caractere. Separe em camadas com ps_run_jsx, ou chame de novo com estilo_unico true se ficar com um estilo só.');
}
return historico('texto "' + _6q.name + '"', function () {
var _6u = _6q.textItem;
_6u.contents = String(_6n).replace(/\r\n|\n/g, '\r');
if (_6o.fonte) { _6u.font = _6o.fonte; }
if (_6o.tamanho > 0) { _6u.size = new UnitValue(Number(_6o.tamanho) / _6t.escala, 'pt'); }
if (_6s) { _6u.color = _6s; }
if (_6o.caixaAlta) { try { _6u.capitalization = TextCase.ALLCAPS; } catch (e) {} }
var _6v = caixa(_6q), _6w = infoTexto(_6q);
return { id: idDe(_6q), nome: _6q.name, texto: _6w.conteudo, fonte: _6w.fonte, tamanho: _6w.tamanho, cor: _6w.cor, caixa: { x: Math.round(_6v.x), y: Math.round(_6v.y), l: Math.round(_6v.l), a: Math.round(_6v.a) } };
});
};
function colocarArquivo(_6x) {
var _6y = new File(_6x);
if (!_6y.exists) { throw new Error('Arquivo não encontrado: ' + _6x); }
var _6z = new ActionDescriptor();
_6z.putPath(cTID('null'), _6y);
_6z.putEnumerated(cTID('FTcs'), cTID('QCSt'), cTID('Qcsa'));
var _70 = new ActionDescriptor();
_70.putUnitDouble(cTID('Hrzn'), cTID('#Pxl'), 0); _70.putUnitDouble(cTID('Vrtc'), cTID('#Pxl'), 0);
_6z.putObject(cTID('Ofst'), cTID('Ofst'), _70);
executeAction(cTID('Plc '), _6z, DialogModes.NO);
return app.activeDocument.activeLayer;
}
function mascararNaCaixa(_71, _72, _73) {
selecionar(_72);
_71.selection.select([[_73.x, _73.y], [_73.x2, _73.y], [_73.x2, _73.y2], [_73.x, _73.y2]]);
try {
var _74 = new ActionDescriptor(), _75 = new ActionReference();
_74.putClass(cTID('Nw  '), cTID('Chnl'));
_75.putEnumerated(cTID('Chnl'), cTID('Chnl'), cTID('Msk '));
_74.putReference(cTID('At  '), _75);
_74.putEnumerated(cTID('Usng'), cTID('UsrM'), cTID('RvlS'));
executeAction(cTID('Mk  '), _74, DialogModes.NO);
} finally { try { _71.selection.deselect(); } catch (e) {} }
}
function nomeDoArquivo(_76) { return semExtensao(decodeURI(new File(_76).name)); }
function colocar(_77, _78, _79, _7a, _7b, _7c) {
var _7d, _7e, _7f = px(_77.width), _7g = px(_77.height);
if (_7a === 'conteudo') {
if (!_79 || tipoCamada(_79) !== 'smart') { throw new Error('O modo "conteudo" só funciona numa camada Smart Object.'); }
selecionar(_79);
var _7h = new ActionDescriptor();
_7h.putPath(cTID('null'), new File(_78));
executeAction(sTID('placedLayerReplaceContents'), _7h, DialogModes.NO);
_7e = _77.activeLayer;
_7d = caixa(_7e);
return { camada: _7e.name, id: idDe(_7e), modo: _7a, caixa: { x: Math.round(_7d.x), y: Math.round(_7d.y), l: Math.round(_7d.l), a: Math.round(_7d.a) } };
}
if (_79 && _7a === 'recorte') {
var _7i = false; try { _7i = _79.isBackgroundLayer; } catch (eB) {}
if (_7i || _79.typename === 'LayerSet') { throw new Error('Não dá para recortar dentro de "' + _79.name + '" (é ' + (_7i ? 'o Fundo travado' : 'um grupo') + '). Use o modo "substituir" ou mire a forma/foto da moldura.'); }
}
if (_79 && _7a !== 'novo') {
_7d = caixaNaTela(_79, _77);
if (!_7d) { throw new Error('A camada alvo "' + _79.name + '" está vazia ou fora da tela.'); }
selecionar(_79);
} else {
_7d = { x: 0, y: 0, x2: _7f, y2: _7g, l: _7f, a: _7g };
try { selecionar(_77.layers[0]); } catch (e0) {}
}
_7e = colocarArquivo(_78);
if (_79 && _7a !== 'novo') { try { _7e.move(_79, ElementPlacement.PLACEBEFORE); } catch (eM) {} }
else { try { _7e.move(_77, ElementPlacement.PLACEATBEGINNING); } catch (eM2) {} }
encaixar(_7e, _7d.x, _7d.y, _7d.l, _7d.a, _7b === 'caber' ? 'caber' : 'cobrir');
if (_7a === 'recorte' && _79) { _7e.grouped = true; }
else {
var _7j = false; try { _7j = _79 && _79.typename === 'ArtLayer' && _79.grouped; } catch (eR) {}
if (_7j && _7a !== 'novo') { try { _7e.grouped = true; } catch (eG) {} }
if (_79 && _7a !== 'novo' && _7b !== 'caber') { try { mascararNaCaixa(_77, _7e, _7d); } catch (eK) {} }
}
if (_7a === 'substituir' && _79) { try { _79.visible = false; } catch (eV) {} }
_7e.name = _7c || ('Arcano · ' + nomeDoArquivo(_78));
var _7k = caixa(_7e);
return { camada: _7e.name, id: idDe(_7e), modo: _7a, original: _79 ? _79.name : null, originalDesligada: _7a === 'substituir' && !!_79, caixa: { x: Math.round(_7k.x), y: Math.round(_7k.y), l: Math.round(_7k.l), a: Math.round(_7k.a) } };
}
am.colocarImagem = function (_7l, _7m, _7n, _7o, _7p) {
var _7q = docAtivo();
_7n = /^(substituir|acima|recorte|conteudo|novo)$/.test(_7n) ? _7n : 'substituir';
var _7r = _7m ? camada(_7m, _7q) : null;
if (!_7r && (_7n === 'conteudo' || _7n === 'recorte')) { throw new Error('Diga qual camada (id ou nome) para o modo "' + _7n + '".'); }
return historico('imagem ' + nomeDoArquivo(_7l), function () { return colocar(_7q, _7l, _7r, _7r ? _7n : 'novo', _7o, _7p); });
};
am.abrirArquivo = function (_7s) {
var _7t = new File(_7s);
if (!_7t.exists) { throw new Error('Arquivo não encontrado: ' + _7s); }
var _7u = app.open(_7t), _7v = { documento: _7u.name, id: idDe(_7u), largura: Math.round(px(_7u.width)), altura: Math.round(px(_7u.height)), camadas: 0 };
try { _7v.camadas = todas(_7u).length; } catch (e) {}
try {
var _7w = listaFontes(), _7x = fontesDoDocumento(_7u), _7y = [], _7z;
for (_7z = 0; _7z < _7x.length; _7z++) { if (!_7w.ps[_7x[_7z]]) { _7y.push(_7x[_7z]); } }
_7v.fontesFaltando = _7y;
} catch (e2) {}
return _7v;
};
function infoIA(_80, _81) {
var _82 = { comp: _80.name, compId: idDe(_80), largura: Math.round(px(_80.width)), altura: Math.round(px(_80.height)), tempo: 0, duracao: 0, projeto: caminhoDoc(_80), camada: null };
if (_81) {
var _83 = null;
try { _83 = caixaNaTela(_81, _80); } catch (e) {}
_82.camada = { indice: idDe(_81), nome: _81.name, tipo: tipoCamada(_81), temFonte: temImagem(_81) && !!_83, arquivo: null, largura: _83 ? _83.l : 0, altura: _83 ? _83.a : 0 };
}
return _82;
}
am.camadaIA = function () {
var _84 = docAtivo(), _85 = null;
try { _85 = _84.activeLayer; } catch (e) { _85 = null; }
return infoIA(_84, _85);
};
am.camadaIAAlvo = function (_86, _87) {
var _88 = _86 ? docPorId(_86) : docAtivo(), _89 = null;
if (_87 !== undefined && _87 !== null && _87 !== '') { _89 = camada(_87, _88); }
else { try { _89 = _88.activeLayer; } catch (e) { _89 = null; } }
return infoIA(_88, _89);
};
am.exportarImagemIA = function (_8a, _8b, _8c, _8d) {
var _8e = docPorId(_8a), _8f = null, _8g = null, _8h = new File(_8d), _8i, _8j;
try { _8f = app.activeDocument; } catch (e0) {}
if (_8h.exists) { _8h.remove(); }
try {
if (_8c === 'frame') { _8g = copiaAchatada(_8e, '__arcano_ia'); }
else {
var _8k = camada(_8b, _8e);
if (!temImagem(_8k)) { throw new Error('A camada "' + _8k.name + '" não tem imagem própria (texto ou ajuste). Use origem "documento".'); }
_8g = copiaDaCamada(_8e, _8k).doc;
}
paraRGB8(_8g); reduzir(_8g, 2560); salvarPNG(_8g, _8d);
_8i = Math.round(px(_8g.width)); _8j = Math.round(px(_8g.height));
} finally {
if (_8g) { fechar(_8g); }
try { ativar(_8f || _8e); } catch (e1) {}
}
return { tmpId: null, largura: _8i, altura: _8j };
};
am.removerTempIA = function () { return true; };
function definirPincelDeImagem(_8l, _8m) {
var _8n = null; try { _8n = app.activeDocument; } catch (e0) {}
var _8o = app.open(_8l), _8p = new SolidColor(), _8q = new SolidColor();
_8p.rgb.red = 0; _8p.rgb.green = 0; _8p.rgb.blue = 0; _8q.rgb.red = 255; _8q.rgb.green = 255; _8q.rgb.blue = 255;
try {
if (_8o.mode !== DocumentMode.RGB) { _8o.changeMode(ChangeMode.RGB); }
var _8r = Math.max(px(_8o.width), px(_8o.height));
if (_8r > 2500) { _8o.resizeImage(UnitValue(px(_8o.width) * 2500 / _8r, 'px'), UnitValue(px(_8o.height) * 2500 / _8r, 'px'), null, ResampleMethod.BICUBIC); }
var _8s = _8o.activeLayer;
if (!_8s.isBackgroundLayer) {
_8o.activeLayer = _8s;
selecionarTransparencia();
var _8t = _8o.artLayers.add();
_8o.selection.fill(_8p);
_8o.selection.deselect();
_8s.visible = false;
var _8u = _8o.artLayers.add();
_8u.move(_8t, ElementPlacement.PLACEAFTER);
_8o.activeLayer = _8u; _8o.selection.selectAll(); _8o.selection.fill(_8q); _8o.selection.deselect();
_8s.remove();
}
_8o.flatten();
_8o.selection.selectAll();
var _8v = new ActionDescriptor(), _8w = new ActionReference(), _8x = new ActionReference();
_8w.putClass(cTID('Brsh')); _8v.putReference(cTID('null'), _8w);
_8v.putString(cTID('Nm  '), _8m);
_8x.putProperty(cTID('Prpr'), sTID('selection')); _8x.putEnumerated(cTID('Dcmn'), cTID('Ordn'), cTID('Trgt'));
_8v.putReference(cTID('Usng'), _8x);
executeAction(cTID('Mk  '), _8v, DialogModes.NO);
} finally {
try { _8o.close(SaveOptions.DONOTSAVECHANGES); } catch (eC) {}
try { if (_8n) { app.activeDocument = _8n; } } catch (eA) {}
}
return { tipo: 'pincel', nome: _8m };
}
am.usarBibliotecaPS = function (_8y, _8z, _90) {
var _91 = new File(_8y);
if (!_91.exists) { throw new Error('Arquivo não encontrado: ' + _8y); }
var _92 = String((/\.([a-z0-9]+)$/i.exec(_8y) || ['', ''])[1]).toLowerCase();
if (/^(abr|pat|asl|grd|atn|aco|csh)$/.test(_92)) { app.load(_91); return { tipo: 'preset', ext: _92 }; }
if (_90 && /^(png|jpe?g|webp|psd)$/.test(_92)) { return definirPincelDeImagem(_91, _8z || nomeDoArquivo(_8y)); }
var _93 = null;
try { _93 = app.activeDocument; } catch (e) { _93 = null; }
if (!_93) { var _94 = app.open(_91); return { tipo: 'aberto', documento: _94.name }; }
return historico('biblioteca ' + _8z, function () {
var _95 = colocar(_93, _8y, null, 'novo', 'caber', _8z || nomeDoArquivo(_8y));
_95.tipo = 'colocado';
return _95;
});
};
function selecionarTransparencia() {
var _96 = new ActionDescriptor(), _97 = new ActionReference(), _98 = new ActionReference();
_97.putProperty(cTID('Chnl'), cTID('fsel')); _96.putReference(cTID('null'), _97);
_98.putEnumerated(cTID('Chnl'), cTID('Chnl'), cTID('Trsp')); _96.putReference(cTID('T   '), _98);
executeAction(cTID('setd'), _96, DialogModes.NO);
}
am.exportarParaUpscale = function (_99, _9a, _9b, _9c) {
var _9d = docPorId(_99), _9e = null, _9f = null, _9g = new File(_9b), _9h, _9i, _9j, _9k = false;
try { _9e = app.activeDocument; } catch (e0) {}
if (_9g.exists) { _9g.remove(); }
try {
_9j = camada(_9a, _9d);
if (!temImagem(_9j)) { throw new Error('A camada "' + _9j.name + '" não tem imagem (texto ou ajuste). Selecione a foto ou imagem.'); }
_9f = copiaDaCamada(_9d, _9j).doc;
try {
selecionarTransparencia();
var _9l = _9f.selection.bounds, _9m = px(_9f.width), _9n = px(_9f.height);
_9k = !(_9f.selection.solid && px(_9l[0]) <= 0 && px(_9l[1]) <= 0 && px(_9l[2]) >= _9m && px(_9l[3]) >= _9n);
} catch (eT) { _9k = false; }
try { _9f.selection.deselect(); } catch (eD) {}
if (_9c === 'site') { _9c = Math.max(px(_9f.width), px(_9f.height)) > 2000 ? 1536 : 0; }
paraRGB8(_9f); if (_9c !== 0) { reduzir(_9f, _9c || 1024); }
try { _9f.flatten(); } catch (eF) {}
salvarJPG(_9f, _9b, 11);
_9h = Math.round(px(_9f.width)); _9i = Math.round(px(_9f.height));
} finally {
if (_9f) { fechar(_9f); }
try { ativar(_9e || _9d); } catch (e1) {}
}
return { largura: _9h, altura: _9i, camada: _9j.name, id: idDe(_9j), transparente: _9k };
};
am.colocarResultadoIA = function (_9o, _9p, _9q, _9r) {
var _9s = docPorId(_9o), _9t = camada(_9p, _9s);
ativar(_9s);
return historico(_9r, function () { return colocar(_9s, _9q, _9t, 'substituir', 'caber', _9r); });
};
am.colocarUpscale = function (_9u, _9v, _9w, _9x, _9y) {
var _9z = docPorId(_9u), _a0 = camada(_9v, _9z);
ativar(_9z);
return historico('Upscale Arcano', function () {
var _a1 = colocar(_9z, _9w, _a0, 'substituir', 'cobrir', _9x), _a2 = camada(_a1.id, _9z);
_a1.mascara = 'caixa';
if (_9y) {
try {
selecionar(_a2);
try {
var _a3 = new ActionDescriptor(), _a4 = new ActionReference();
_a4.putEnumerated(cTID('Chnl'), cTID('Chnl'), cTID('Msk ')); _a3.putReference(cTID('null'), _a4);
executeAction(cTID('Dlt '), _a3, DialogModes.NO);
} catch (eSem) {}
selecionar(_a0); selecionarTransparencia(); selecionar(_a2);
var _a5 = new ActionDescriptor(), _a6 = new ActionReference();
_a5.putClass(cTID('Nw  '), cTID('Chnl'));
_a6.putEnumerated(cTID('Chnl'), cTID('Chnl'), cTID('Msk '));
_a5.putReference(cTID('At  '), _a6);
_a5.putEnumerated(cTID('Usng'), cTID('UsrM'), cTID('RvlS'));
executeAction(cTID('Mk  '), _a5, DialogModes.NO);
_a1.mascara = 'recorte';
} catch (eM) { _a1.mascara = 'caixa'; }
try { _9z.selection.deselect(); } catch (eDs) {}
try { selecionar(_a2); } catch (eS) {}
}
return _a1;
});
};
am.importarImagemIA = function (_a7, _a8, _a9, _aa, _ab) {
var _ac = docPorId(_a7), _ad = null;
ativar(_ac);
if (_a8 !== null && _a8 !== undefined && _a8 !== '') { try { _ad = camada(_a8, _ac); } catch (e) { _ad = null; } }
if (!_ad && _a9) { try { _ad = camada(_a9, _ac); } catch (e2) { _ad = null; } }
var _ae = historico('imagem da IA', function () {
return _ad ? colocar(_ac, _aa, _ad, 'acima', 'cobrir', _ab) : colocar(_ac, _aa, null, 'novo', 'caber', _ab);
});
var _af = caixa(_ac.activeLayer);
return { camada: _ae.camada, id: _ae.id, indice: _ae.id, comp: _ac.name, largura: Math.round(_af.l), altura: Math.round(_af.a), original: _ad ? _ad.name : null };
};
am.importarWeb = function (_ag, _ah, _ai) {
if (!_ai) { return {}; }
if (/\.(mp4|mov|webm|m4v|avi)$/i.test(_ag)) { throw new Error('Vídeo não vai para o documento do Photoshop: só imagens.'); }
var _aj = docAtivo();
return historico('imagem da internet', function () {
var _ak = px(_aj.width), _al = px(_aj.height);
try { selecionar(_aj.layers[0]); } catch (e0) {}
var _am = colocarArquivo(_ag);
try { _am.move(_aj, ElementPlacement.PLACEATBEGINNING); } catch (eM) {}
encaixar(_am, _ak * 0.1, _al * 0.1, _ak * 0.8, _al * 0.8, 'caber');
_am.name = 'Web · ' + nomeDoArquivo(_ag);
var _an = caixa(_am);
return { camada: _am.name, id: idDe(_am), documento: _aj.name, caixa: { x: Math.round(_an.x), y: Math.round(_an.y), l: Math.round(_an.l), a: Math.round(_an.a) } };
});
};
am.exportarParaSeparar = function (_ao, _ap, _aq) {
var _ar = docPorId(_ao), _as = null, _at = null, _au = new File(_aq), _av, _aw, _ax, _ay, _az;
try { _as = app.activeDocument; } catch (e0) {}
if (_au.exists) { _au.remove(); }
try {
_av = camada(_ap, _ar);
if (!temImagem(_av)) { throw new Error('A camada "' + _av.name + '" não tem imagem própria (texto ou ajuste). Selecione uma foto, arte, smart object ou grupo.'); }
_aw = copiaDaCamada(_ar, _av);
_at = _aw.doc;
paraRGB8(_at); reduzir(_at, 2560);
_ax = px(_at.width); _ay = px(_at.height);
if (_ax * _ay < 262144) {
_az = Math.sqrt(262144 / (_ax * _ay)) * 1.02;
_at.resizeImage(new UnitValue(Math.ceil(_ax * _az), 'px'), new UnitValue(Math.ceil(_ay * _az), 'px'), undefined, ResampleMethod.BICUBIC);
}
salvarPNG(_at, _aq);
_ax = Math.round(px(_at.width)); _ay = Math.round(px(_at.height));
} finally {
if (_at) { fechar(_at); }
try { ativar(_as || _ar); } catch (e1) {}
}
return { largura: _ax, altura: _ay, camada: _av.name, id: idDe(_av), documento: _ar.name, documentoId: idDe(_ar), projeto: caminhoDoc(_ar), caixa: { x: _aw.caixa.x, y: _aw.caixa.y, l: _aw.caixa.l, a: _aw.caixa.a } };
};
am.montarCamadas = function (_b0, _b1, _b2, _b3) {
var _b4 = docPorId(_b0);
ativar(_b4);
var _b5 = null;
if (_b1 !== null && _b1 !== undefined && _b1 !== '') { try { _b5 = camada('id:' + _b1, _b4); } catch (eC) { _b5 = null; } }
return historico('separar em camadas', function () {
var _b6, _b7, _b8, _b9, _ba = [];
if (_b5) { selecionar(_b5); } else { try { selecionar(_b4.layers[0]); } catch (eT) {} }
_b6 = _b4.layerSets.add();
_b6.name = String(_b3 || 'Camadas').slice(0, 100);
if (_b5) { try { _b6.move(_b5, ElementPlacement.PLACEBEFORE); } catch (eG) {} }
else { try { _b6.move(_b4, ElementPlacement.PLACEATBEGINNING); } catch (eG2) {} }
for (_b7 = 0; _b7 < _b2.length; _b7++) {
_b8 = _b2[_b7];
try { selecionar(_b6.layers.length ? _b6.layers[0] : _b6); } catch (eS) {}
_b9 = colocarArquivo(_b8.arquivo);
if (_b6.layers.length && idDe(_b6.layers[0]) !== idDe(_b9)) { try { _b9.move(_b6.layers[0], ElementPlacement.PLACEBEFORE); } catch (eM) {} }
else if (!_b6.layers.length || idDe(_b9.parent) !== idDe(_b6)) { try { _b9.move(_b6, ElementPlacement.INSIDE); } catch (eM2) { try { _b9.move(_b6, ElementPlacement.PLACEATBEGINNING); } catch (eM3) {} } }
caixaExata(_b9, Number(_b8.x), Number(_b8.y), Number(_b8.w), Number(_b8.h));
_b9.name = String(_b8.nome || ('Camada ' + (_b7 + 1))).slice(0, 100);
_ba.push({ id: idDe(_b9), nome: _b9.name });
}
if (_b5) { try { _b5.visible = false; } catch (eV) {} }
_ba.reverse();
return { grupo: _b6.name, grupoId: idDe(_b6), documento: _b4.name, original: _b5 ? _b5.name : null, originalId: _b5 ? idDe(_b5) : null, camadas: _ba };
});
};
am.projetoAtual = function () {
var _bb = null;
try { _bb = app.activeDocument; } catch (e) { _bb = null; }
return { projeto: _bb ? caminhoDoc(_bb) : null, documento: _bb ? _bb.name : null };
};
am.projectInfo = function () {
var _bc = [], _bd, _be = null;
for (_bd = 0; _bd < app.documents.length; _bd++) { _bc.push(app.documents[_bd].name); }
try { _be = app.activeDocument.name; } catch (e) {}
return { versao: app.version, idioma: (function () { try { return app.locale; } catch (e2) { return '?'; } })(), documentos: _bc, ativo: _be };
};
am.testeEscrita = function (_bf) {
var _bg = new File(_bf);
if (!_bg.open('w')) { throw new Error('O Photoshop bloqueou a gravação de arquivos'); }
_bg.write('ok');
_bg.close();
_bg.remove();
return 'OK';
};
var SEM_AMBIENTE = { projetoAtual: true, projectInfo: true, testeEscrita: true, pastaDocumentos: true };
var avisosDesenho = [];
function avisar(_bh) { var _bi; for (_bi = 0; _bi < avisosDesenho.length; _bi++) { if (avisosDesenho[_bi] === _bh) { return; } } avisosDesenho.push(_bh); }
am.avisos = function () { var _bj = avisosDesenho; avisosDesenho = []; return _bj; };
function rgbDe(_bk) { var _bl = am.cor(_bk); return { r: _bl.rgb.red, g: _bl.rgb.green, b: _bl.rgb.blue, c: _bl }; }
function ptDe(_bm, _bn) { var _bo = 72; try { _bo = _bm.resolution; } catch (e) {} return Number(_bn) * 72 / (_bo || 72); }
function noTopo(_bp, _bq) {
if (!_bq) { return _bp; }
if (_bq.typename === 'Document') { try { _bp.move(_bq, ElementPlacement.PLACEATBEGINNING); } catch (e0) {} return _bp; }
try { _bp.move(_bq, ElementPlacement.PLACEATBEGINNING); return _bp; } catch (e1) {}
try { _bp.move(_bq, ElementPlacement.INSIDE); } catch (e2) {}
return _bp;
}
function nomear(_br, _bs, _bt) { if (_bs) { _br.name = String(_bs); } if (_bt !== undefined && _bt !== null) { _br.opacity = Number(_bt); } return _br; }
function ptsRet(_bu, _bv, _bw, _bx) { return [[_bu, _bv], [_bu + _bw, _bv], [_bu + _bw, _bv + _bx], [_bu, _bv + _bx]]; }
function ptsRetRedondo(_by, _bz, _c0, _c1, _c2) {
_c2 = Math.max(0, Math.min(Number(_c2) || 0, _c0 / 2, _c1 / 2));
if (!_c2) { return ptsRet(_by, _bz, _c0, _c1); }
var _c3 = [], _c4 = 8, _c5 = [[_by + _c0 - _c2, _bz + _c2, -Math.PI / 2], [_by + _c0 - _c2, _bz + _c1 - _c2, 0], [_by + _c2, _bz + _c1 - _c2, Math.PI / 2], [_by + _c2, _bz + _c2, Math.PI]], _c6, _c7, _c8;
for (_c6 = 0; _c6 < 4; _c6++) { for (_c7 = 0; _c7 <= _c4; _c7++) { _c8 = _c5[_c6][2] + (Math.PI / 2) * _c7 / _c4; _c3.push([_c5[_c6][0] + _c2 * Math.cos(_c8), _c5[_c6][1] + _c2 * Math.sin(_c8)]); } }
return _c3;
}
function ptsElipse(_c9, _ca, _cb, _cc) { var _cd = [], _ce = 72, _cf, _cg; for (_cf = 0; _cf < _ce; _cf++) { _cg = 2 * Math.PI * _cf / _ce; _cd.push([_c9 + _cb / 2 + (_cb / 2) * Math.cos(_cg), _ca + _cc / 2 + (_cc / 2) * Math.sin(_cg)]); } return _cd; }
function grupoDe(_ch) { return _ch || docAtivo(); }
function camadaPixel(_ci, _cj) {
var _ck = docAtivo(), _cl;
_cl = (_ci && _ci.typename === 'LayerSet') ? _ci.artLayers.add() : _ck.artLayers.add();
_cl.name = _cj || 'Forma';
return noTopo(_cl, _ci);
}
am.arteNova = function (_cm, _cn, _co, _cp) {
var _cq = app.documents.add(new UnitValue(Number(_cn), 'px'), new UnitValue(Number(_co), 'px'), 72, String(_cm || 'Arte Arcano'), NewDocumentMode.RGB, DocumentFill.WHITE);
if (_cp) { try { _cq.selection.selectAll(); _cq.selection.fill(am.cor(_cp)); _cq.selection.deselect(); } catch (e) {} }
return _cq;
};
am.grupo = function (_cr, _cs) {
var _ct = docAtivo(), _cu = (_cs && _cs.typename === 'LayerSet') ? _cs.layerSets.add() : _ct.layerSets.add();
_cu.name = String(_cr || 'Grupo');
return noTopo(_cu, _cs);
};
am.carrossel = function (_cv, _cw, _cx, _cy, _cz) {
_cw = Math.max(1, Math.min(20, Number(_cw) || 1)); _cx = Number(_cx) || 1080; _cy = Number(_cy) || 1350;
var _d0 = am.arteNova(_cv || 'Carrossel', _cx * _cw, _cy, _cz), _d1 = [], _d2, _d3;
for (_d2 = _cw; _d2 >= 1; _d2--) { _d3 = _d0.layerSets.add(); _d3.name = 'Slide ' + (_d2 < 10 ? '0' : '') + _d2; }
for (_d2 = 0; _d2 < _d0.layerSets.length; _d2++) { _d1.push(idDe(_d0.layerSets[_d2])); }
$.global.__amCarrossel = { doc: idDe(_d0), n: _cw, w: _cx, h: _cy };
return { documento: _d0.name, slides: _cw, largura: _cx, altura: _cy, grupos: _d1 };
};
function infoCarrossel() {
var _d4 = $.global.__amCarrossel;
if (!_d4) {
try {
var _d5 = app.activeDocument, _d6 = 0, _d7;
for (_d7 = 0; _d7 < _d5.layerSets.length; _d7++) { if (/^Slide \d+$/.test(_d5.layerSets[_d7].name)) { _d6++; } }
if (_d6 > 0) {
var _d8 = Number(_d5.height.as('px')), _d9 = Math.round(Number(_d5.width.as('px')) / _d6);
_d4 = $.global.__amCarrossel = { doc: idDe(_d5), n: _d6, w: _d9, h: _d8 };
}
} catch (eC) {}
}
if (!_d4) { throw new Error('Nenhum carrossel criado nesta sessão: use __am.carrossel(nome, n, largura, altura) primeiro (ou ative o documento do carrossel).'); }
return _d4;
}
am.slide = function (_da) {
var _db = infoCarrossel(), _dc = docPorId(_db.doc), _dd = 'Slide ' + (_da + 1 < 10 ? '0' : '') + (_da + 1), _de;
for (_de = 0; _de < _dc.layerSets.length; _de++) { if (_dc.layerSets[_de].name === _dd) { return _dc.layerSets[_de]; } }
throw new Error('Não achei o grupo "' + _dd + '".');
};
am.slideX = function (_df) { return infoCarrossel().w * _df; };
function formaVetor(_dg, _dh, _di, _dj, _dk, _dl, _dm, _dn) {
var _do = rgbDe(_dl), _dp = new ActionDescriptor(), _dq = new ActionReference(), _dr = new ActionDescriptor(), _ds = new ActionDescriptor(), _dt = new ActionDescriptor(), _du = new ActionDescriptor();
_dq.putClass(sTID('contentLayer')); _dp.putReference(cTID('null'), _dq);
_dt.putDouble(cTID('Rd  '), _do.r); _dt.putDouble(cTID('Grn '), _do.g); _dt.putDouble(cTID('Bl  '), _do.b);
_ds.putObject(cTID('Clr '), cTID('RGBC'), _dt);
_dr.putObject(cTID('Type'), sTID('solidColorLayer'), _ds);
if (_dn) { _du.putInteger(sTID('unitValueQuadVersion'), 1); }
_du.putUnitDouble(cTID('Top '), cTID('#Pxl'), _di); _du.putUnitDouble(cTID('Left'), cTID('#Pxl'), _dh);
_du.putUnitDouble(cTID('Btom'), cTID('#Pxl'), _di + _dk); _du.putUnitDouble(cTID('Rght'), cTID('#Pxl'), _dh + _dj);
if (_dg !== 'elipse' && _dm > 0 && _dn) {
_du.putUnitDouble(sTID('topRight'), cTID('#Pxl'), _dm); _du.putUnitDouble(sTID('topLeft'), cTID('#Pxl'), _dm);
_du.putUnitDouble(sTID('bottomLeft'), cTID('#Pxl'), _dm); _du.putUnitDouble(sTID('bottomRight'), cTID('#Pxl'), _dm);
}
_dr.putObject(cTID('Shp '), _dg === 'elipse' ? cTID('Elps') : cTID('Rctn'), _du);
_dp.putObject(cTID('Usng'), sTID('contentLayer'), _dr);
executeAction(cTID('Mk  '), _dp, DialogModes.NO);
return app.activeDocument.activeLayer;
}
am.forma = function (_dv, _dw, _dx, _dy, _dz, _e0, _e1, _e2) {
_e2 = _e2 || {}; _dx = Number(_dx); _dy = Number(_dy); _dz = Number(_dz); _e0 = Number(_e0);
var _e3 = docAtivo(), _e4 = Number(_e2.raio) || 0, _e5 = null;
try { if (_dv) { selecionar(_dv.typename === 'LayerSet' && _dv.layers.length ? _dv.layers[0] : _dv); } } catch (e0) {}
try { _e5 = formaVetor(_dw, _dx, _dy, _dz, _e0, _e1, _e4, true); } catch (e1) {
try { _e5 = formaVetor(_dw, _dx, _dy, _dz, _e0, _e1, 0, false); if (_e4 > 0) { avisar('Este Photoshop não aceitou canto arredondado em forma vetorial: o canto saiu reto.'); } } catch (e2) { _e5 = null; }
}
if (!_e5) {
_e5 = camadaPixel(_dv, _e2.nome || 'Forma');
_e3.selection.select(_dw === 'elipse' ? ptsElipse(_dx, _dy, _dz, _e0) : ptsRetRedondo(_dx, _dy, _dz, _e0, _e4));
_e3.selection.fill(am.cor(_e1)); _e3.selection.deselect();
avisar('Formas saíram em pixels (o Photoshop recusou a camada de forma).');
}
noTopo(_e5, _dv);
return nomear(_e5, _e2.nome || (_dw === 'elipse' ? 'Elipse' : 'Retângulo'), _e2.op);
};
am.borda = function (_e6, _e7, _e8, _e9, _ea, _eb, _ec, _ed) {
_ed = _ed || {}; var _ee = docAtivo(), _ef = camadaPixel(_e6, _ed.nome || 'Contorno');
_ee.selection.select(_ed.tipo === 'elipse' ? ptsElipse(Number(_e7), Number(_e8), Number(_e9), Number(_ea)) : ptsRetRedondo(Number(_e7), Number(_e8), Number(_e9), Number(_ea), _ed.raio));
_ee.selection.stroke(am.cor(_eb), Math.max(1, Number(_ec) || 2), StrokeLocation.INSIDE); _ee.selection.deselect();
return nomear(_ef, null, _ed.op);
};
am.sombra = function (_eg, _eh, _ei, _ej, _ek, _el) {
_el = _el || {}; var _em = docAtivo(), _en = camadaPixel(_eg, _el.nome || 'Sombra'), _eo = _el.dy === undefined ? 24 : Number(_el.dy);
_em.selection.select(ptsRetRedondo(Number(_eh) + 8, Number(_ei) + _eo, Number(_ej) - 16, Number(_ek), _el.raio));
_em.selection.fill(am.cor(_el.cor || '#000000')); _em.selection.deselect();
try { _en.applyGaussianBlur(_el.desfoque === undefined ? 36 : Number(_el.desfoque)); } catch (e) {}
_en.opacity = _el.op === undefined ? 30 : Number(_el.op);
return _en;
};
am.fonte = function (_ep) {
var _eq = listaFontes(), _er;
if (!(_ep instanceof Array)) { _ep = [_ep]; }
for (_er = 0; _er < _ep.length; _er++) { if (_ep[_er] && _eq.ps[_ep[_er]]) { return _ep[_er]; } }
avisar('Fonte não instalada: ' + _ep.join(', ') + '. Ficou a padrão do Photoshop: troque por uma instalada (ps_fontes).');
return null;
};
am.texto = function (_es, _et, _eu, _ev, _ew, _ex, _ey) {
_ey = _ey || {}; var _ez = docAtivo(), _f0 = (_es && _es.typename === 'LayerSet') ? _es.artLayers.add() : _ez.artLayers.add(), _f1, _f2, _f3;
noTopo(_f0, _es);
_f0.kind = LayerKind.TEXT; _f1 = _f0.textItem;
if (_ey.largura) { _f1.kind = TextType.PARAGRAPHTEXT; _f1.width = new UnitValue(Number(_ey.largura), 'px'); _f1.height = new UnitValue(Number(_ey.altura) || Number(_ew) * 12, 'px'); }
_f1.contents = String(_et).replace(/\n/g, '\r');
_f2 = _ey.fonte ? am.fonte(_ey.fonte) : null; if (_f2) { _f1.font = _f2; }
_f1.size = new UnitValue(ptDe(_ez, _ew), 'pt');
_f1.color = am.cor(_ex || '#FFFFFF');
if (_ey.tr !== undefined) { _f1.tracking = Number(_ey.tr); }
if (_ey.entrelinha) { _f1.useAutoLeading = false; _f1.leading = new UnitValue(ptDe(_ez, _ey.entrelinha), 'pt'); }
if (_ey.caixaAlta) { _f1.capitalization = TextCase.ALLCAPS; }
if (_ey.alinhar === 'centro') { _f1.justification = Justification.CENTER; } else if (_ey.alinhar === 'dir') { _f1.justification = Justification.RIGHT; }
_f1.position = [new UnitValue(Number(_eu), 'px'), new UnitValue(Number(_ev) + Number(_ew), 'px')];
_f3 = caixa(_f0);
if (_f3.a > 0) { _f0.translate(new UnitValue(0, 'px'), new UnitValue(Number(_ev) - _f3.y, 'px')); }
return nomear(_f0, _ey.nome || String(_et).replace(/[\r\n]+/g, ' ').slice(0, 40), _ey.op);
};
am.linha = function (_f4, _f5, _f6, _f7, _f8, _f9) {
_f9 = _f9 || {}; var _fa = Number(_f5), _fb = _f9.espaco === undefined ? Number(_f8) * 0.24 : Number(_f9.espaco), _fc = [], _fd, _fe, _ff, _fg, _fh, _fi;
for (_fd = 0; _fd < _f7.length; _fd++) {
_fe = typeof _f7[_fd] === 'string' ? { t: _f7[_fd] } : _f7[_fd];
_fh = _fe.fundo ? Number(_f8) * 0.12 : 0;
_ff = am.texto(_f4, _fe.t, _fa + _fh, _f6, _f8, _fe.cor || _f9.cor || '#FFFFFF', { fonte: _fe.fonte || _f9.fonte, tr: _fe.tr === undefined ? _f9.tr : _fe.tr, caixaAlta: _fe.caixaAlta || _f9.caixaAlta });
_fg = caixa(_ff); _ff.translate(new UnitValue(_fa + _fh - _fg.x, 'px'), new UnitValue(0, 'px')); _fg = caixa(_ff);
if (_fe.fundo) {
_fi = am.forma(_f4, 'ret', _fg.x - _fh, _fg.y - _fh * 0.8, _fg.l + _fh * 2, _fg.a + _fh * 1.6, _fe.fundo, { nome: 'Destaque', raio: _fe.raio || 0 });
try { _fi.move(_ff, ElementPlacement.PLACEAFTER); } catch (eM) {}
_fc.push(idDe(_fi));
}
_fc.push(idDe(_ff));
_fa = _fg.x2 + _fh + _fb;
}
return { x2: _fa - _fb, camadas: _fc };
};
am.chip = function (_fj, _fk, _fl, _fm, _fn) {
_fn = _fn || {}; var _fo = Number(_fn.tam) || 22, _fp = Number(_fn.altura) || Math.round(_fo * 2), _fq = Math.round(_fo * 0.8);
var _fr = am.texto(_fj, _fm, Number(_fk) + _fq, 0, _fo, _fn.cor || '#FFFFFF', { fonte: _fn.fonte, tr: _fn.tr === undefined ? 20 : _fn.tr, nome: 'Chip · ' + _fm });
var _fs = caixa(_fr); _fr.translate(new UnitValue(0, 'px'), new UnitValue(Number(_fl) + (_fp - _fs.a) / 2 - _fs.y, 'px')); _fs = caixa(_fr);
var _ft = am.forma(_fj, 'ret', Number(_fk), Number(_fl), _fs.l + _fq * 2, _fp, _fn.fundo || '#000000', { raio: _fn.raio === undefined ? _fp / 2 : _fn.raio, nome: 'Chip · fundo', op: _fn.op });
try { _ft.move(_fr, ElementPlacement.PLACEAFTER); } catch (e) {}
return { x2: Number(_fk) + _fs.l + _fq * 2, id: idDe(_fr) };
};
am.imagem = function (_fu, _fv, _fw, _fx, _fy, _fz, _g0) {
_g0 = _g0 || {}; var _g1 = docAtivo(), _g2 = null, _g3;
_fw = Number(_fw); _fx = Number(_fx); _fy = Number(_fy); _fz = Number(_fz);
if (!_g0.semRecorte) { _g2 = am.forma(_fu, _g0.forma === 'elipse' ? 'elipse' : 'ret', _fw, _fx, _fy, _fz, '#808080', { raio: _g0.raio, nome: (_g0.nome || 'Foto') + ' · moldura' }); selecionar(_g2); }
else if (_fu) { try { selecionar(_fu.typename === 'LayerSet' && _fu.layers.length ? _fu.layers[0] : _fu); } catch (e0) {} }
_g3 = colocarArquivo(_fv);
if (_g2) { try { _g3.move(_g2, ElementPlacement.PLACEBEFORE); } catch (e1) {} } else { noTopo(_g3, _fu); }
encaixar(_g3, _fw, _fx, _fy, _fz, _g0.ajuste === 'caber' ? 'caber' : 'cobrir');
if (_g2) { try { _g3.grouped = true; } catch (e2) { avisar('Não consegui recortar a foto na moldura: confira a camada "' + _g3.name + '".'); } }
_g3.name = _g0.nome || ('Foto · ' + nomeDoArquivo(_fv));
return _g3;
};
am.seta = function (_g4, _g5, _g6, _g7, _g8, _g9, _ga) {
_ga = _ga || {}; var _gb = docAtivo(), _gc = camadaPixel(_g4, _ga.nome || 'Seta'), _gd = (Number(_g9) || 0) * Math.PI / 180, _ge = Number(_g7), _gf = Math.max(1.6, _ge * 0.09);
var _gg = [[-_ge / 2, -_gf], [_ge / 2 - _ge * 0.32, -_gf], [_ge / 2 - _ge * 0.32, -_ge * 0.3], [_ge / 2, 0], [_ge / 2 - _ge * 0.32, _ge * 0.3], [_ge / 2 - _ge * 0.32, _gf], [-_ge / 2, _gf]], _gh = [], _gi;
for (_gi = 0; _gi < _gg.length; _gi++) { _gh.push([Number(_g5) + _gg[_gi][0] * Math.cos(_gd) - _gg[_gi][1] * Math.sin(_gd), Number(_g6) + _gg[_gi][0] * Math.sin(_gd) + _gg[_gi][1] * Math.cos(_gd)]); }
_gb.selection.select(_gh); _gb.selection.fill(am.cor(_g8)); _gb.selection.deselect();
return nomear(_gc, null, _ga.op);
};
am.anotar = function (_gj, _gk, _gl, _gm, _gn, _go, _gp) {
_gp = _gp || {}; var _gq = _gp.cor || '#2EE6D6', _gr = am.grupo('Anotação' + (_go ? ' · ' + _go : ''), _gj), _gs, _gt = [[_gk, _gl], [_gk + _gm, _gl], [_gk, _gl + _gn], [_gk + _gm, _gl + _gn]];
am.borda(_gr, _gk, _gl, _gm, _gn, _gq, 2, { nome: 'Seleção' });
for (_gs = 0; _gs < 4; _gs++) { am.forma(_gr, 'ret', _gt[_gs][0] - 7, _gt[_gs][1] - 7, 14, 14, '#FFFFFF', { nome: 'Alça' }); am.borda(_gr, _gt[_gs][0] - 7, _gt[_gs][1] - 7, 14, 14, _gq, 2, { nome: 'Alça · borda' }); }
if (_go) { am.chip(_gr, _gk, _gl - 40, _go, { tam: 16, altura: 32, raio: 4, fundo: _gq, cor: _gp.corTexto || '#00141A', fonte: _gp.fonte }); }
return _gr;
};
am.exportarSlides = function (_gu, _gv) {
var _gw = infoCarrossel(), _gx = docPorId(_gw.doc), _gy = pastaPara(_gx, _gv, 'Exportados/' + nomeSeguro(_gu || semExtensao(_gx.name))), _gz = [], _h0, _h1, _h2;
for (_h0 = 0; _h0 < _gw.n; _h0++) {
_h1 = null;
try {
_h1 = copiaAchatada(_gx, '__arcano_slide');
_h1.crop([new UnitValue(_h0 * _gw.w, 'px'), new UnitValue(0, 'px'), new UnitValue((_h0 + 1) * _gw.w, 'px'), new UnitValue(_gw.h, 'px')]);
paraRGB8(_h1);
_h2 = arquivoLivre(_gy, nomeSeguro(_gu || 'slide') + '_' + (_h0 < 9 ? '0' : '') + (_h0 + 1), 'png');
salvarPNG(_h1, _h2.fsName); _gz.push(_h2.fsName);
} finally { if (_h1) { fechar(_h1); } ativar(_gx); }
}
return { pasta: _gy.fsName, arquivos: _gz };
};
am.pastaDocumentos = function () { return { pasta: Folder.myDocuments.fsName }; };
am.call = function (_h3, _h4) {
try {
if (typeof am[_h3] !== 'function') { throw new Error('Função desconhecida no Arcano Design: ' + _h3); }
if (SEM_AMBIENTE[_h3]) { return ser({ ok: true, resultado: am[_h3].apply(null, _h4 || []) }); }
return ser({ ok: true, resultado: comAmbiente(function () { return am[_h3].apply(null, _h4 || []); }) });
} catch (e) {
return ser({ ok: false, erro: String(e && e.message ? e.message : e), linha: (e && e.line) ? e.line : null });
}
};
$.global.__am = am;
})();
