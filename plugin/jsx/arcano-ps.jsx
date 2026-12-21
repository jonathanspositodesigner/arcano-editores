(function () {
var am = {};
am.v = '1.6.12';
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
function criarPasta(_4x) { if (!_4x || _4x.exists) { return; } criarPasta(_4x.parent); _4x.create(); }
function pastaPara(_4y, _4z, _50, _51) {
var _52 = null, _53;
if (!_51 && am._pastaPlugin) { _51 = true; _4z = am._pastaPlugin; }
if (_51 && _4z) {
_52 = _4z;
try { if (_4y.fullName) { _52 += '/' + nomeSeguro(semExtensao(_4y.name)).slice(0, 40); } } catch (e0) {}
}
if (!_52) { try { _52 = _4y.fullName.parent.fsName + '/Arcano Design'; } catch (e) { _52 = null; } }
if (!_52) { _52 = _4z || (Folder.myDocuments.fsName + '/Arcano Design'); }
_53 = new Folder(_52 + (_50 ? '/' + _50 : ''));
criarPasta(_53);
return _53;
}
function arquivoLivre(_54, _55, _56) {
var _57 = new File(_54.fsName + '/' + _55 + '.' + _56), _58 = 1;
while (_57.exists) { _58++; _57 = new File(_54.fsName + '/' + _55 + ' (' + _58 + ').' + _56); }
return _57;
}
am.exportar = function (_59, _5a, _5b, _5c, _5d) {
var _5e = docAtivo(), _5f = /^(png|psd)$/i.test(_59) ? String(_59).toLowerCase() : 'jpg';
var _5g = pastaPara(_5e, _5c, 'Exportados', _5d), _5h = arquivoLivre(_5g, nomeSeguro(_5a || semExtensao(_5e.name)), _5f), _5i = null, _5j, _5k;
if (_5f === 'psd') {
var _5l = new PhotoshopSaveOptions(); _5l.layers = true; _5l.embedColorProfile = true;
_5e.saveAs(_5h, _5l, true, Extension.LOWERCASE);
return { arquivo: _5h.fsName, formato: 'psd', largura: Math.round(px(_5e.width)), altura: Math.round(px(_5e.height)) };
}
try {
_5i = copiaAchatada(_5e, '__arcano_exportar');
if (_5f === 'jpg') { try { _5i.flatten(); } catch (eF) {} }
paraRGB8(_5i);
if (Number(_5b) > 0 && Math.abs(Number(_5b) - px(_5i.width)) >= 1) {
var _5m = Number(_5b) / px(_5i.width);
_5i.resizeImage(new UnitValue(Math.round(Number(_5b)), 'px'), new UnitValue(Math.max(1, Math.round(px(_5i.height) * _5m)), 'px'), undefined, ResampleMethod.BICUBIC);
}
_5j = Math.round(px(_5i.width)); _5k = Math.round(px(_5i.height));
if (_5f === 'jpg') { salvarJPG(_5i, _5h.fsName, 11); } else { salvarPNG(_5i, _5h.fsName); }
} finally {
if (_5i) { fechar(_5i); }
ativar(_5e);
}
return { arquivo: _5h.fsName, formato: _5f, largura: _5j, altura: _5k };
};
am.salvar = function (_5n, _5o) {
var _5p = docAtivo(), _5q = caminhoDoc(_5p);
if (_5q && /\.(psd|psb)$/i.test(_5q)) { _5p.save(); return { arquivo: _5q, salvo: true }; }
var _5r = new Folder(_5o || (Folder.myDocuments.fsName + '/Arcano Design'));
if (!_5r.exists) { _5r.create(); }
var _5s = arquivoLivre(_5r, nomeSeguro(_5n || semExtensao(_5p.name)), 'psd'), _5t = new PhotoshopSaveOptions();
_5t.layers = true; _5t.embedColorProfile = true;
_5p.saveAs(_5s, _5t, false, Extension.LOWERCASE);
return { arquivo: _5s.fsName, salvo: true, novo: true };
};
function listaFontes() {
var _5u = $.global.__amFontesCache;
if (_5u && (new Date().getTime()) - _5u.em < 300000) { return _5u; }
var _5v = {}, _5w = [], _5x = {}, _5y, _5z, _60, _61;
try {
var _62 = new ActionReference();
_62.putProperty(sTID('property'), sTID('fontList'));
_62.putEnumerated(sTID('application'), sTID('ordinal'), sTID('targetEnum'));
var _63 = executeActionGet(_62).getObjectValue(sTID('fontList'));
var _64 = _63.getList(sTID('fontFamilyName')), _65 = _63.getList(sTID('fontStyleName')), _66 = _63.getList(sTID('fontPostScriptName'));
_61 = _66.count;
for (_5y = 0; _5y < _61; _5y++) {
_60 = String(_64.getString(_5y)); var _67 = String(_66.getString(_5y)), _68 = String(_65.getString(_5y));
if (!_5v[_60]) { _5v[_60] = []; _5w.push(_60); }
_5v[_60].push(_68 + ' = ' + _67);
if (_67) { _5x[_67] = true; }
}
if (_61 > 0) { _5w.sort(); _5u = { em: new Date().getTime(), fams: _5v, nomes: _5w, ps: _5x }; $.global.__amFontesCache = _5u; return _5u; }
} catch (eAM) { _5v = {}; _5w = []; _5x = {}; }
_61 = app.fonts.length;
for (_5y = 0; _5y < _61; _5y++) {
_5z = app.fonts[_5y];
try { _60 = String(_5z.family); } catch (e) { continue; }
if (!_5v[_60]) { _5v[_60] = []; _5w.push(_60); }
var _69 = '', _6a = '';
try { _69 = String(_5z.postScriptName); _6a = String(_5z.style); } catch (e2) {}
_5v[_60].push(_6a + ' = ' + _69);
if (_69) { _5x[_69] = true; }
}
_5w.sort();
_5u = { em: new Date().getTime(), fams: _5v, nomes: _5w, ps: _5x };
$.global.__amFontesCache = _5u;
return _5u;
}
function fontesDoDocumento(_6b) {
var _6c = todas(_6b), _6d = {}, _6e = [], _6f;
for (_6f = 0; _6f < _6c.length && _6f < 300; _6f++) {
if (tipoCamada(_6c[_6f]) !== 'texto') { continue; }
try { var _6g = _6c[_6f].textItem.font; if (_6g && !_6d[_6g]) { _6d[_6g] = true; _6e.push(_6g); } } catch (e) {}
}
return _6e;
}
am.fontes = function (_6h) {
var _6i = listaFontes(), _6j = _6h ? String(_6h).toLowerCase() : '', _6k = {}, _6l, _6m = null;
if (!_6j) { _6k.total = _6i.nomes.length; _6k.familias = _6i.nomes; }
else {
_6k.busca = _6h; _6k.familias = [];
for (_6l = 0; _6l < _6i.nomes.length; _6l++) { if (_6i.nomes[_6l].toLowerCase().indexOf(_6j) >= 0) { _6k.familias.push({ familia: _6i.nomes[_6l], estilos: _6i.fams[_6i.nomes[_6l]] }); } }
}
try { _6m = app.activeDocument; } catch (e) { _6m = null; }
if (_6m && !_6j) {
var _6n = fontesDoDocumento(_6m), _6o = [];
for (_6l = 0; _6l < _6n.length; _6l++) { if (!_6i.ps[_6n[_6l]]) { _6o.push(_6n[_6l]); } }
_6k.documento = { usadas: _6n, faltando: _6o };
}
return _6k;
};
am.trocarTexto = function (_6p, _6q, _6r) {
_6r = _6r || {};
var _6s = docAtivo(), _6t = camada(_6p, _6s);
if (tipoCamada(_6t) !== 'texto') { throw new Error('A camada "' + _6t.name + '" não é de texto (é ' + tipoCamada(_6t) + ').'); }
if (_6r.fonte) {
var _6u = listaFontes();
if (!_6u.ps[_6r.fonte]) { throw new Error('A fonte "' + _6r.fonte + '" não está instalada (use o nome PostScript que o ps_fontes mostra).'); }
}
var _6v = _6r.cor ? am.cor(_6r.cor) : null, _6w = textoAM(_6t);
if (_6w.estilos > 1 && !_6r.estiloUnico) {
throw new Error('A camada "' + _6t.name + '" tem ' + _6w.estilos + ' estilos misturados (cores/fontes/tamanhos). Trocar o texto deixaria tudo com o estilo do primeiro caractere. Separe em camadas com ps_run_jsx, ou chame de novo com estilo_unico true se ficar com um estilo só.');
}
return historico('texto "' + _6t.name + '"', function () {
var _6x = _6t.textItem;
_6x.contents = String(_6q).replace(/\r\n|\n/g, '\r');
if (_6r.fonte) { _6x.font = _6r.fonte; }
if (_6r.tamanho > 0) { _6x.size = new UnitValue(Number(_6r.tamanho) / _6w.escala, 'pt'); }
if (_6v) { _6x.color = _6v; }
if (_6r.caixaAlta) { try { _6x.capitalization = TextCase.ALLCAPS; } catch (e) {} }
var _6y = caixa(_6t), _6z = infoTexto(_6t);
return { id: idDe(_6t), nome: _6t.name, texto: _6z.conteudo, fonte: _6z.fonte, tamanho: _6z.tamanho, cor: _6z.cor, caixa: { x: Math.round(_6y.x), y: Math.round(_6y.y), l: Math.round(_6y.l), a: Math.round(_6y.a) } };
});
};
function colocarArquivo(_70) {
var _71 = new File(_70);
if (!_71.exists) { throw new Error('Arquivo não encontrado: ' + _70); }
var _72 = new ActionDescriptor();
_72.putPath(cTID('null'), _71);
_72.putEnumerated(cTID('FTcs'), cTID('QCSt'), cTID('Qcsa'));
var _73 = new ActionDescriptor();
_73.putUnitDouble(cTID('Hrzn'), cTID('#Pxl'), 0); _73.putUnitDouble(cTID('Vrtc'), cTID('#Pxl'), 0);
_72.putObject(cTID('Ofst'), cTID('Ofst'), _73);
executeAction(cTID('Plc '), _72, DialogModes.NO);
return app.activeDocument.activeLayer;
}
function mascararNaCaixa(_74, _75, _76) {
selecionar(_75);
_74.selection.select([[_76.x, _76.y], [_76.x2, _76.y], [_76.x2, _76.y2], [_76.x, _76.y2]]);
try {
var _77 = new ActionDescriptor(), _78 = new ActionReference();
_77.putClass(cTID('Nw  '), cTID('Chnl'));
_78.putEnumerated(cTID('Chnl'), cTID('Chnl'), cTID('Msk '));
_77.putReference(cTID('At  '), _78);
_77.putEnumerated(cTID('Usng'), cTID('UsrM'), cTID('RvlS'));
executeAction(cTID('Mk  '), _77, DialogModes.NO);
} finally { try { _74.selection.deselect(); } catch (e) {} }
}
function nomeDoArquivo(_79) { return semExtensao(decodeURI(new File(_79).name)); }
function colocar(_7a, _7b, _7c, _7d, _7e, _7f) {
var _7g, _7h, _7i = px(_7a.width), _7j = px(_7a.height);
if (_7d === 'conteudo') {
if (!_7c || tipoCamada(_7c) !== 'smart') { throw new Error('O modo "conteudo" só funciona numa camada Smart Object.'); }
selecionar(_7c);
var _7k = new ActionDescriptor();
_7k.putPath(cTID('null'), new File(_7b));
executeAction(sTID('placedLayerReplaceContents'), _7k, DialogModes.NO);
_7h = _7a.activeLayer;
_7g = caixa(_7h);
return { camada: _7h.name, id: idDe(_7h), modo: _7d, caixa: { x: Math.round(_7g.x), y: Math.round(_7g.y), l: Math.round(_7g.l), a: Math.round(_7g.a) } };
}
if (_7c && _7d === 'recorte') {
var _7l = false; try { _7l = _7c.isBackgroundLayer; } catch (eB) {}
if (_7l || _7c.typename === 'LayerSet') { throw new Error('Não dá para recortar dentro de "' + _7c.name + '" (é ' + (_7l ? 'o Fundo travado' : 'um grupo') + '). Use o modo "substituir" ou mire a forma/foto da moldura.'); }
}
if (_7c && _7d !== 'novo') {
_7g = caixaNaTela(_7c, _7a);
if (!_7g) { throw new Error('A camada alvo "' + _7c.name + '" está vazia ou fora da tela.'); }
selecionar(_7c);
} else {
_7g = { x: 0, y: 0, x2: _7i, y2: _7j, l: _7i, a: _7j };
try { selecionar(_7a.layers[0]); } catch (e0) {}
}
_7h = colocarArquivo(_7b);
if (_7c && _7d !== 'novo') { try { _7h.move(_7c, ElementPlacement.PLACEBEFORE); } catch (eM) {} }
else { try { _7h.move(_7a, ElementPlacement.PLACEATBEGINNING); } catch (eM2) {} }
encaixar(_7h, _7g.x, _7g.y, _7g.l, _7g.a, _7e === 'caber' ? 'caber' : 'cobrir');
if (_7d === 'recorte' && _7c) { _7h.grouped = true; }
else {
var _7m = false; try { _7m = _7c && _7c.typename === 'ArtLayer' && _7c.grouped; } catch (eR) {}
if (_7m && _7d !== 'novo') { try { _7h.grouped = true; } catch (eG) {} }
if (_7c && _7d !== 'novo' && _7e !== 'caber') { try { mascararNaCaixa(_7a, _7h, _7g); } catch (eK) {} }
}
if (_7d === 'substituir' && _7c) { try { _7c.visible = false; } catch (eV) {} }
_7h.name = _7f || ('Arcano · ' + nomeDoArquivo(_7b));
var _7n = caixa(_7h);
return { camada: _7h.name, id: idDe(_7h), modo: _7d, original: _7c ? _7c.name : null, originalDesligada: _7d === 'substituir' && !!_7c, caixa: { x: Math.round(_7n.x), y: Math.round(_7n.y), l: Math.round(_7n.l), a: Math.round(_7n.a) } };
}
am.colocarImagem = function (_7o, _7p, _7q, _7r, _7s) {
var _7t = docAtivo();
_7q = /^(substituir|acima|recorte|conteudo|novo)$/.test(_7q) ? _7q : 'substituir';
var _7u = _7p ? camada(_7p, _7t) : null;
if (!_7u && (_7q === 'conteudo' || _7q === 'recorte')) { throw new Error('Diga qual camada (id ou nome) para o modo "' + _7q + '".'); }
return historico('imagem ' + nomeDoArquivo(_7o), function () { return colocar(_7t, _7o, _7u, _7u ? _7q : 'novo', _7r, _7s); });
};
am.abrirArquivo = function (_7v) {
var _7w = new File(_7v);
if (!_7w.exists) { throw new Error('Arquivo não encontrado: ' + _7v); }
var _7x = app.open(_7w), _7y = { documento: _7x.name, id: idDe(_7x), largura: Math.round(px(_7x.width)), altura: Math.round(px(_7x.height)), camadas: 0 };
try { _7y.camadas = todas(_7x).length; } catch (e) {}
try {
var _7z = listaFontes(), _80 = fontesDoDocumento(_7x), _81 = [], _82;
for (_82 = 0; _82 < _80.length; _82++) { if (!_7z.ps[_80[_82]]) { _81.push(_80[_82]); } }
_7y.fontesFaltando = _81;
} catch (e2) {}
return _7y;
};
function infoIA(_83, _84) {
var _85 = { comp: _83.name, compId: idDe(_83), largura: Math.round(px(_83.width)), altura: Math.round(px(_83.height)), tempo: 0, duracao: 0, projeto: caminhoDoc(_83), camada: null };
if (_84) {
var _86 = null;
try { _86 = caixaNaTela(_84, _83); } catch (e) {}
_85.camada = { indice: idDe(_84), nome: _84.name, tipo: tipoCamada(_84), temFonte: temImagem(_84) && !!_86, arquivo: null, largura: _86 ? _86.l : 0, altura: _86 ? _86.a : 0 };
}
return _85;
}
am.camadaIA = function () {
var _87 = docAtivo(), _88 = null;
try { _88 = _87.activeLayer; } catch (e) { _88 = null; }
return infoIA(_87, _88);
};
am.camadaIAAlvo = function (_89, _8a) {
var _8b = _89 ? docPorId(_89) : docAtivo(), _8c = null;
if (_8a !== undefined && _8a !== null && _8a !== '') { _8c = camada(_8a, _8b); }
else { try { _8c = _8b.activeLayer; } catch (e) { _8c = null; } }
return infoIA(_8b, _8c);
};
am.exportarImagemIA = function (_8d, _8e, _8f, _8g) {
var _8h = docPorId(_8d), _8i = null, _8j = null, _8k = new File(_8g), _8l, _8m;
try { _8i = app.activeDocument; } catch (e0) {}
if (_8k.exists) { _8k.remove(); }
try {
if (_8f === 'frame') { _8j = copiaAchatada(_8h, '__arcano_ia'); }
else {
var _8n = camada(_8e, _8h);
if (!temImagem(_8n)) { throw new Error('A camada "' + _8n.name + '" não tem imagem própria (texto ou ajuste). Use origem "documento".'); }
_8j = copiaDaCamada(_8h, _8n).doc;
}
paraRGB8(_8j); reduzir(_8j, 2560); salvarPNG(_8j, _8g);
_8l = Math.round(px(_8j.width)); _8m = Math.round(px(_8j.height));
} finally {
if (_8j) { fechar(_8j); }
try { ativar(_8i || _8h); } catch (e1) {}
}
return { tmpId: null, largura: _8l, altura: _8m };
};
am.removerTempIA = function () { return true; };
function definirPincelDeImagem(_8o, _8p) {
var _8q = null; try { _8q = app.activeDocument; } catch (e0) {}
var _8r = app.open(_8o), _8s = new SolidColor(), _8t = new SolidColor();
_8s.rgb.red = 0; _8s.rgb.green = 0; _8s.rgb.blue = 0; _8t.rgb.red = 255; _8t.rgb.green = 255; _8t.rgb.blue = 255;
try {
if (_8r.mode !== DocumentMode.RGB) { _8r.changeMode(ChangeMode.RGB); }
var _8u = Math.max(px(_8r.width), px(_8r.height));
if (_8u > 2500) { _8r.resizeImage(UnitValue(px(_8r.width) * 2500 / _8u, 'px'), UnitValue(px(_8r.height) * 2500 / _8u, 'px'), null, ResampleMethod.BICUBIC); }
var _8v = _8r.activeLayer;
if (!_8v.isBackgroundLayer) {
_8r.activeLayer = _8v;
selecionarTransparencia();
var _8w = _8r.artLayers.add();
_8r.selection.fill(_8s);
_8r.selection.deselect();
_8v.visible = false;
var _8x = _8r.artLayers.add();
_8x.move(_8w, ElementPlacement.PLACEAFTER);
_8r.activeLayer = _8x; _8r.selection.selectAll(); _8r.selection.fill(_8t); _8r.selection.deselect();
_8v.remove();
}
_8r.flatten();
_8r.selection.selectAll();
var _8y = new ActionDescriptor(), _8z = new ActionReference(), _90 = new ActionReference();
_8z.putClass(cTID('Brsh')); _8y.putReference(cTID('null'), _8z);
_8y.putString(cTID('Nm  '), _8p);
_90.putProperty(cTID('Prpr'), sTID('selection')); _90.putEnumerated(cTID('Dcmn'), cTID('Ordn'), cTID('Trgt'));
_8y.putReference(cTID('Usng'), _90);
executeAction(cTID('Mk  '), _8y, DialogModes.NO);
} finally {
try { _8r.close(SaveOptions.DONOTSAVECHANGES); } catch (eC) {}
try { if (_8q) { app.activeDocument = _8q; } } catch (eA) {}
}
return { tipo: 'pincel', nome: _8p };
}
am.usarBibliotecaPS = function (_91, _92, _93) {
var _94 = new File(_91);
if (!_94.exists) { throw new Error('Arquivo não encontrado: ' + _91); }
var _95 = String((/\.([a-z0-9]+)$/i.exec(_91) || ['', ''])[1]).toLowerCase();
if (/^(abr|pat|asl|grd|atn|aco|csh)$/.test(_95)) { app.load(_94); return { tipo: 'preset', ext: _95 }; }
if (_93 && /^(png|jpe?g|webp|psd)$/.test(_95)) { return definirPincelDeImagem(_94, _92 || nomeDoArquivo(_91)); }
var _96 = null;
try { _96 = app.activeDocument; } catch (e) { _96 = null; }
if (!_96) { var _97 = app.open(_94); return { tipo: 'aberto', documento: _97.name }; }
return historico('biblioteca ' + _92, function () {
var _98 = colocar(_96, _91, null, 'novo', 'caber', _92 || nomeDoArquivo(_91));
_98.tipo = 'colocado';
return _98;
});
};
function selecionarTransparencia() {
var _99 = new ActionDescriptor(), _9a = new ActionReference(), _9b = new ActionReference();
_9a.putProperty(cTID('Chnl'), cTID('fsel')); _99.putReference(cTID('null'), _9a);
_9b.putEnumerated(cTID('Chnl'), cTID('Chnl'), cTID('Trsp')); _99.putReference(cTID('T   '), _9b);
executeAction(cTID('setd'), _99, DialogModes.NO);
}
am.exportarParaUpscale = function (_9c, _9d, _9e, _9f) {
var _9g = docPorId(_9c), _9h = null, _9i = null, _9j = new File(_9e), _9k, _9l, _9m, _9n = false;
try { _9h = app.activeDocument; } catch (e0) {}
if (_9j.exists) { _9j.remove(); }
try {
_9m = camada(_9d, _9g);
if (!temImagem(_9m)) { throw new Error('A camada "' + _9m.name + '" não tem imagem (texto ou ajuste). Selecione a foto ou imagem.'); }
_9i = copiaDaCamada(_9g, _9m).doc;
try {
selecionarTransparencia();
var _9o = _9i.selection.bounds, _9p = px(_9i.width), _9q = px(_9i.height);
_9n = !(_9i.selection.solid && px(_9o[0]) <= 0 && px(_9o[1]) <= 0 && px(_9o[2]) >= _9p && px(_9o[3]) >= _9q);
} catch (eT) { _9n = false; }
try { _9i.selection.deselect(); } catch (eD) {}
if (_9f === 'site') { _9f = Math.max(px(_9i.width), px(_9i.height)) > 2000 ? 1536 : 0; }
paraRGB8(_9i); if (_9f !== 0) { reduzir(_9i, _9f || 1024); }
try { _9i.flatten(); } catch (eF) {}
salvarJPG(_9i, _9e, 11);
_9k = Math.round(px(_9i.width)); _9l = Math.round(px(_9i.height));
} finally {
if (_9i) { fechar(_9i); }
try { ativar(_9h || _9g); } catch (e1) {}
}
return { largura: _9k, altura: _9l, camada: _9m.name, id: idDe(_9m), transparente: _9n };
};
am.colocarResultadoIA = function (_9r, _9s, _9t, _9u) {
var _9v = docPorId(_9r), _9w = camada(_9s, _9v);
ativar(_9v);
return historico(_9u, function () { return colocar(_9v, _9t, _9w, 'substituir', 'caber', _9u); });
};
am.colocarUpscale = function (_9x, _9y, _9z, _a0, _a1) {
var _a2 = docPorId(_9x), _a3 = camada(_9y, _a2);
ativar(_a2);
return historico('Upscale Arcano', function () {
var _a4 = colocar(_a2, _9z, _a3, 'substituir', 'cobrir', _a0), _a5 = camada(_a4.id, _a2);
_a4.mascara = 'caixa';
if (_a1) {
try {
selecionar(_a5);
try {
var _a6 = new ActionDescriptor(), _a7 = new ActionReference();
_a7.putEnumerated(cTID('Chnl'), cTID('Chnl'), cTID('Msk ')); _a6.putReference(cTID('null'), _a7);
executeAction(cTID('Dlt '), _a6, DialogModes.NO);
} catch (eSem) {}
selecionar(_a3); selecionarTransparencia(); selecionar(_a5);
var _a8 = new ActionDescriptor(), _a9 = new ActionReference();
_a8.putClass(cTID('Nw  '), cTID('Chnl'));
_a9.putEnumerated(cTID('Chnl'), cTID('Chnl'), cTID('Msk '));
_a8.putReference(cTID('At  '), _a9);
_a8.putEnumerated(cTID('Usng'), cTID('UsrM'), cTID('RvlS'));
executeAction(cTID('Mk  '), _a8, DialogModes.NO);
_a4.mascara = 'recorte';
} catch (eM) { _a4.mascara = 'caixa'; }
try { _a2.selection.deselect(); } catch (eDs) {}
try { selecionar(_a5); } catch (eS) {}
}
return _a4;
});
};
am.importarImagemIA = function (_aa, _ab, _ac, _ad, _ae) {
var _af = docPorId(_aa), _ag = null;
ativar(_af);
if (_ab !== null && _ab !== undefined && _ab !== '') { try { _ag = camada(_ab, _af); } catch (e) { _ag = null; } }
if (!_ag && _ac) { try { _ag = camada(_ac, _af); } catch (e2) { _ag = null; } }
var _ah = historico('imagem da IA', function () {
return _ag ? colocar(_af, _ad, _ag, 'acima', 'cobrir', _ae) : colocar(_af, _ad, null, 'novo', 'caber', _ae);
});
var _ai = caixa(_af.activeLayer);
return { camada: _ah.camada, id: _ah.id, indice: _ah.id, comp: _af.name, largura: Math.round(_ai.l), altura: Math.round(_ai.a), original: _ag ? _ag.name : null };
};
am.importarWeb = function (_aj, _ak, _al) {
if (!_al) { return {}; }
if (/\.(mp4|mov|webm|m4v|avi)$/i.test(_aj)) { throw new Error('Vídeo não vai para o documento do Photoshop: só imagens.'); }
var _am = docAtivo();
return historico('imagem da internet', function () {
var _an = px(_am.width), _ao = px(_am.height);
try { selecionar(_am.layers[0]); } catch (e0) {}
var _ap = colocarArquivo(_aj);
try { _ap.move(_am, ElementPlacement.PLACEATBEGINNING); } catch (eM) {}
encaixar(_ap, _an * 0.1, _ao * 0.1, _an * 0.8, _ao * 0.8, 'caber');
_ap.name = 'Web · ' + nomeDoArquivo(_aj);
var _aq = caixa(_ap);
return { camada: _ap.name, id: idDe(_ap), documento: _am.name, caixa: { x: Math.round(_aq.x), y: Math.round(_aq.y), l: Math.round(_aq.l), a: Math.round(_aq.a) } };
});
};
am.exportarParaSeparar = function (_ar, _as, _at) {
var _au = docPorId(_ar), _av = null, _aw = null, _ax = new File(_at), _ay, _az, _b0, _b1, _b2;
try { _av = app.activeDocument; } catch (e0) {}
if (_ax.exists) { _ax.remove(); }
try {
_ay = camada(_as, _au);
if (!temImagem(_ay)) { throw new Error('A camada "' + _ay.name + '" não tem imagem própria (texto ou ajuste). Selecione uma foto, arte, smart object ou grupo.'); }
_az = copiaDaCamada(_au, _ay);
_aw = _az.doc;
paraRGB8(_aw); reduzir(_aw, 2560);
_b0 = px(_aw.width); _b1 = px(_aw.height);
if (_b0 * _b1 < 262144) {
_b2 = Math.sqrt(262144 / (_b0 * _b1)) * 1.02;
_aw.resizeImage(new UnitValue(Math.ceil(_b0 * _b2), 'px'), new UnitValue(Math.ceil(_b1 * _b2), 'px'), undefined, ResampleMethod.BICUBIC);
}
salvarPNG(_aw, _at);
_b0 = Math.round(px(_aw.width)); _b1 = Math.round(px(_aw.height));
} finally {
if (_aw) { fechar(_aw); }
try { ativar(_av || _au); } catch (e1) {}
}
return { largura: _b0, altura: _b1, camada: _ay.name, id: idDe(_ay), documento: _au.name, documentoId: idDe(_au), projeto: caminhoDoc(_au), caixa: { x: _az.caixa.x, y: _az.caixa.y, l: _az.caixa.l, a: _az.caixa.a } };
};
am.montarCamadas = function (_b3, _b4, _b5, _b6) {
var _b7 = docPorId(_b3);
ativar(_b7);
var _b8 = null;
if (_b4 !== null && _b4 !== undefined && _b4 !== '') { try { _b8 = camada('id:' + _b4, _b7); } catch (eC) { _b8 = null; } }
return historico('separar em camadas', function () {
var _b9, _ba, _bb, _bc, _bd = [];
if (_b8) { selecionar(_b8); } else { try { selecionar(_b7.layers[0]); } catch (eT) {} }
_b9 = _b7.layerSets.add();
_b9.name = String(_b6 || 'Camadas').slice(0, 100);
if (_b8) { try { _b9.move(_b8, ElementPlacement.PLACEBEFORE); } catch (eG) {} }
else { try { _b9.move(_b7, ElementPlacement.PLACEATBEGINNING); } catch (eG2) {} }
for (_ba = 0; _ba < _b5.length; _ba++) {
_bb = _b5[_ba];
try { selecionar(_b9.layers.length ? _b9.layers[0] : _b9); } catch (eS) {}
_bc = colocarArquivo(_bb.arquivo);
if (_b9.layers.length && idDe(_b9.layers[0]) !== idDe(_bc)) { try { _bc.move(_b9.layers[0], ElementPlacement.PLACEBEFORE); } catch (eM) {} }
else if (!_b9.layers.length || idDe(_bc.parent) !== idDe(_b9)) { try { _bc.move(_b9, ElementPlacement.INSIDE); } catch (eM2) { try { _bc.move(_b9, ElementPlacement.PLACEATBEGINNING); } catch (eM3) {} } }
caixaExata(_bc, Number(_bb.x), Number(_bb.y), Number(_bb.w), Number(_bb.h));
_bc.name = String(_bb.nome || ('Camada ' + (_ba + 1))).slice(0, 100);
_bd.push({ id: idDe(_bc), nome: _bc.name });
}
if (_b8) { try { _b8.visible = false; } catch (eV) {} }
_bd.reverse();
return { grupo: _b9.name, grupoId: idDe(_b9), documento: _b7.name, original: _b8 ? _b8.name : null, originalId: _b8 ? idDe(_b8) : null, camadas: _bd };
});
};
am.projetoAtual = function () {
var _be = null;
try { _be = app.activeDocument; } catch (e) { _be = null; }
return { projeto: _be ? caminhoDoc(_be) : null, documento: _be ? _be.name : null };
};
am.projectInfo = function () {
var _bf = [], _bg, _bh = null;
for (_bg = 0; _bg < app.documents.length; _bg++) { _bf.push(app.documents[_bg].name); }
try { _bh = app.activeDocument.name; } catch (e) {}
return { versao: app.version, idioma: (function () { try { return app.locale; } catch (e2) { return '?'; } })(), documentos: _bf, ativo: _bh };
};
am.testeEscrita = function (_bi) {
var _bj = new File(_bi);
if (!_bj.open('w')) { throw new Error('O Photoshop bloqueou a gravação de arquivos'); }
_bj.write('ok');
_bj.close();
_bj.remove();
return 'OK';
};
var SEM_AMBIENTE = { projetoAtual: true, projectInfo: true, testeEscrita: true, pastaDocumentos: true };
var avisosDesenho = [];
function avisar(_bk) { var _bl; for (_bl = 0; _bl < avisosDesenho.length; _bl++) { if (avisosDesenho[_bl] === _bk) { return; } } avisosDesenho.push(_bk); }
am.avisos = function () { var _bm = avisosDesenho; avisosDesenho = []; return _bm; };
function rgbDe(_bn) { var _bo = am.cor(_bn); return { r: _bo.rgb.red, g: _bo.rgb.green, b: _bo.rgb.blue, c: _bo }; }
function ptDe(_bp, _bq) { var _br = 72; try { _br = _bp.resolution; } catch (e) {} return Number(_bq) * 72 / (_br || 72); }
function noTopo(_bs, _bt) {
if (!_bt) { return _bs; }
if (_bt.typename === 'Document') { try { _bs.move(_bt, ElementPlacement.PLACEATBEGINNING); } catch (e0) {} return _bs; }
try { _bs.move(_bt, ElementPlacement.PLACEATBEGINNING); return _bs; } catch (e1) {}
try { _bs.move(_bt, ElementPlacement.INSIDE); } catch (e2) {}
return _bs;
}
function nomear(_bu, _bv, _bw) { if (_bv) { _bu.name = String(_bv); } if (_bw !== undefined && _bw !== null) { _bu.opacity = Number(_bw); } return _bu; }
function ptsRet(_bx, _by, _bz, _c0) { return [[_bx, _by], [_bx + _bz, _by], [_bx + _bz, _by + _c0], [_bx, _by + _c0]]; }
function ptsRetRedondo(_c1, _c2, _c3, _c4, _c5) {
_c5 = Math.max(0, Math.min(Number(_c5) || 0, _c3 / 2, _c4 / 2));
if (!_c5) { return ptsRet(_c1, _c2, _c3, _c4); }
var _c6 = [], _c7 = 8, _c8 = [[_c1 + _c3 - _c5, _c2 + _c5, -Math.PI / 2], [_c1 + _c3 - _c5, _c2 + _c4 - _c5, 0], [_c1 + _c5, _c2 + _c4 - _c5, Math.PI / 2], [_c1 + _c5, _c2 + _c5, Math.PI]], _c9, _ca, _cb;
for (_c9 = 0; _c9 < 4; _c9++) { for (_ca = 0; _ca <= _c7; _ca++) { _cb = _c8[_c9][2] + (Math.PI / 2) * _ca / _c7; _c6.push([_c8[_c9][0] + _c5 * Math.cos(_cb), _c8[_c9][1] + _c5 * Math.sin(_cb)]); } }
return _c6;
}
function ptsElipse(_cc, _cd, _ce, _cf) { var _cg = [], _ch = 72, _ci, _cj; for (_ci = 0; _ci < _ch; _ci++) { _cj = 2 * Math.PI * _ci / _ch; _cg.push([_cc + _ce / 2 + (_ce / 2) * Math.cos(_cj), _cd + _cf / 2 + (_cf / 2) * Math.sin(_cj)]); } return _cg; }
function grupoDe(_ck) { return _ck || docAtivo(); }
function camadaPixel(_cl, _cm) {
var _cn = docAtivo(), _co;
_co = (_cl && _cl.typename === 'LayerSet') ? _cl.artLayers.add() : _cn.artLayers.add();
_co.name = _cm || 'Forma';
return noTopo(_co, _cl);
}
am.arteNova = function (_cp, _cq, _cr, _cs) {
var _ct = app.documents.add(new UnitValue(Number(_cq), 'px'), new UnitValue(Number(_cr), 'px'), 72, String(_cp || 'Arte Arcano'), NewDocumentMode.RGB, DocumentFill.WHITE);
if (_cs) { try { _ct.selection.selectAll(); _ct.selection.fill(am.cor(_cs)); _ct.selection.deselect(); } catch (e) {} }
return _ct;
};
am.grupo = function (_cu, _cv) {
var _cw = docAtivo(), _cx = (_cv && _cv.typename === 'LayerSet') ? _cv.layerSets.add() : _cw.layerSets.add();
_cx.name = String(_cu || 'Grupo');
return noTopo(_cx, _cv);
};
am.carrossel = function (_cy, _cz, _d0, _d1, _d2) {
_cz = Math.max(1, Math.min(20, Number(_cz) || 1)); _d0 = Number(_d0) || 1080; _d1 = Number(_d1) || 1350;
var _d3 = am.arteNova(_cy || 'Carrossel', _d0 * _cz, _d1, _d2), _d4 = [], _d5, _d6;
for (_d5 = _cz; _d5 >= 1; _d5--) { _d6 = _d3.layerSets.add(); _d6.name = 'Slide ' + (_d5 < 10 ? '0' : '') + _d5; }
for (_d5 = 0; _d5 < _d3.layerSets.length; _d5++) { _d4.push(idDe(_d3.layerSets[_d5])); }
$.global.__amCarrossel = { doc: idDe(_d3), n: _cz, w: _d0, h: _d1 };
return { documento: _d3.name, slides: _cz, largura: _d0, altura: _d1, grupos: _d4 };
};
function infoCarrossel() {
var _d7 = $.global.__amCarrossel;
if (!_d7) {
try {
var _d8 = app.activeDocument, _d9 = 0, _da;
for (_da = 0; _da < _d8.layerSets.length; _da++) { if (/^Slide \d+$/.test(_d8.layerSets[_da].name)) { _d9++; } }
if (_d9 > 0) {
var _db = Number(_d8.height.as('px')), _dc = Math.round(Number(_d8.width.as('px')) / _d9);
_d7 = $.global.__amCarrossel = { doc: idDe(_d8), n: _d9, w: _dc, h: _db };
}
} catch (eC) {}
}
if (!_d7) { throw new Error('Nenhum carrossel criado nesta sessão: use __am.carrossel(nome, n, largura, altura) primeiro (ou ative o documento do carrossel).'); }
return _d7;
}
am.slide = function (_dd) {
var _de = infoCarrossel(), _df = docPorId(_de.doc), _dg = 'Slide ' + (_dd + 1 < 10 ? '0' : '') + (_dd + 1), _dh;
for (_dh = 0; _dh < _df.layerSets.length; _dh++) { if (_df.layerSets[_dh].name === _dg) { return _df.layerSets[_dh]; } }
throw new Error('Não achei o grupo "' + _dg + '".');
};
am.slideX = function (_di) { return infoCarrossel().w * _di; };
function formaVetor(_dj, _dk, _dl, _dm, _dn, _do, _dp, _dq) {
var _dr = rgbDe(_do), _ds = new ActionDescriptor(), _dt = new ActionReference(), _du = new ActionDescriptor(), _dv = new ActionDescriptor(), _dw = new ActionDescriptor(), _dx = new ActionDescriptor();
_dt.putClass(sTID('contentLayer')); _ds.putReference(cTID('null'), _dt);
_dw.putDouble(cTID('Rd  '), _dr.r); _dw.putDouble(cTID('Grn '), _dr.g); _dw.putDouble(cTID('Bl  '), _dr.b);
_dv.putObject(cTID('Clr '), cTID('RGBC'), _dw);
_du.putObject(cTID('Type'), sTID('solidColorLayer'), _dv);
if (_dq) { _dx.putInteger(sTID('unitValueQuadVersion'), 1); }
_dx.putUnitDouble(cTID('Top '), cTID('#Pxl'), _dl); _dx.putUnitDouble(cTID('Left'), cTID('#Pxl'), _dk);
_dx.putUnitDouble(cTID('Btom'), cTID('#Pxl'), _dl + _dn); _dx.putUnitDouble(cTID('Rght'), cTID('#Pxl'), _dk + _dm);
if (_dj !== 'elipse' && _dp > 0 && _dq) {
_dx.putUnitDouble(sTID('topRight'), cTID('#Pxl'), _dp); _dx.putUnitDouble(sTID('topLeft'), cTID('#Pxl'), _dp);
_dx.putUnitDouble(sTID('bottomLeft'), cTID('#Pxl'), _dp); _dx.putUnitDouble(sTID('bottomRight'), cTID('#Pxl'), _dp);
}
_du.putObject(cTID('Shp '), _dj === 'elipse' ? cTID('Elps') : cTID('Rctn'), _dx);
_ds.putObject(cTID('Usng'), sTID('contentLayer'), _du);
executeAction(cTID('Mk  '), _ds, DialogModes.NO);
return app.activeDocument.activeLayer;
}
am.forma = function (_dy, _dz, _e0, _e1, _e2, _e3, _e4, _e5) {
_e5 = _e5 || {}; _e0 = Number(_e0); _e1 = Number(_e1); _e2 = Number(_e2); _e3 = Number(_e3);
var _e6 = docAtivo(), _e7 = Number(_e5.raio) || 0, _e8 = null;
try { if (_dy) { selecionar(_dy.typename === 'LayerSet' && _dy.layers.length ? _dy.layers[0] : _dy); } } catch (e0) {}
try { _e8 = formaVetor(_dz, _e0, _e1, _e2, _e3, _e4, _e7, true); } catch (e1) {
try { _e8 = formaVetor(_dz, _e0, _e1, _e2, _e3, _e4, 0, false); if (_e7 > 0) { avisar('Este Photoshop não aceitou canto arredondado em forma vetorial: o canto saiu reto.'); } } catch (e2) { _e8 = null; }
}
if (!_e8) {
_e8 = camadaPixel(_dy, _e5.nome || 'Forma');
_e6.selection.select(_dz === 'elipse' ? ptsElipse(_e0, _e1, _e2, _e3) : ptsRetRedondo(_e0, _e1, _e2, _e3, _e7));
_e6.selection.fill(am.cor(_e4)); _e6.selection.deselect();
avisar('Formas saíram em pixels (o Photoshop recusou a camada de forma).');
}
noTopo(_e8, _dy);
return nomear(_e8, _e5.nome || (_dz === 'elipse' ? 'Elipse' : 'Retângulo'), _e5.op);
};
am.borda = function (_e9, _ea, _eb, _ec, _ed, _ee, _ef, _eg) {
_eg = _eg || {}; var _eh = docAtivo(), _ei = camadaPixel(_e9, _eg.nome || 'Contorno');
_eh.selection.select(_eg.tipo === 'elipse' ? ptsElipse(Number(_ea), Number(_eb), Number(_ec), Number(_ed)) : ptsRetRedondo(Number(_ea), Number(_eb), Number(_ec), Number(_ed), _eg.raio));
_eh.selection.stroke(am.cor(_ee), Math.max(1, Number(_ef) || 2), StrokeLocation.INSIDE); _eh.selection.deselect();
return nomear(_ei, null, _eg.op);
};
am.sombra = function (_ej, _ek, _el, _em, _en, _eo) {
_eo = _eo || {}; var _ep = docAtivo(), _eq = camadaPixel(_ej, _eo.nome || 'Sombra'), _er = _eo.dy === undefined ? 24 : Number(_eo.dy);
_ep.selection.select(ptsRetRedondo(Number(_ek) + 8, Number(_el) + _er, Number(_em) - 16, Number(_en), _eo.raio));
_ep.selection.fill(am.cor(_eo.cor || '#000000')); _ep.selection.deselect();
try { _eq.applyGaussianBlur(_eo.desfoque === undefined ? 36 : Number(_eo.desfoque)); } catch (e) {}
_eq.opacity = _eo.op === undefined ? 30 : Number(_eo.op);
return _eq;
};
am.fonte = function (_es) {
var _et = listaFontes(), _eu;
if (!(_es instanceof Array)) { _es = [_es]; }
for (_eu = 0; _eu < _es.length; _eu++) { if (_es[_eu] && _et.ps[_es[_eu]]) { return _es[_eu]; } }
avisar('Fonte não instalada: ' + _es.join(', ') + '. Ficou a padrão do Photoshop: troque por uma instalada (ps_fontes).');
return null;
};
am.texto = function (_ev, _ew, _ex, _ey, _ez, _f0, _f1) {
_f1 = _f1 || {}; var _f2 = docAtivo(), _f3 = (_ev && _ev.typename === 'LayerSet') ? _ev.artLayers.add() : _f2.artLayers.add(), _f4, _f5, _f6;
noTopo(_f3, _ev);
_f3.kind = LayerKind.TEXT; _f4 = _f3.textItem;
if (_f1.largura) { _f4.kind = TextType.PARAGRAPHTEXT; _f4.width = new UnitValue(Number(_f1.largura), 'px'); _f4.height = new UnitValue(Number(_f1.altura) || Number(_ez) * 12, 'px'); }
_f4.contents = String(_ew).replace(/\n/g, '\r');
_f5 = _f1.fonte ? am.fonte(_f1.fonte) : null; if (_f5) { _f4.font = _f5; }
_f4.size = new UnitValue(ptDe(_f2, _ez), 'pt');
_f4.color = am.cor(_f0 || '#FFFFFF');
if (_f1.tr !== undefined) { _f4.tracking = Number(_f1.tr); }
if (_f1.entrelinha) { _f4.useAutoLeading = false; _f4.leading = new UnitValue(ptDe(_f2, _f1.entrelinha), 'pt'); }
if (_f1.caixaAlta) { _f4.capitalization = TextCase.ALLCAPS; }
if (_f1.alinhar === 'centro') { _f4.justification = Justification.CENTER; } else if (_f1.alinhar === 'dir') { _f4.justification = Justification.RIGHT; }
_f4.position = [new UnitValue(Number(_ex), 'px'), new UnitValue(Number(_ey) + Number(_ez), 'px')];
_f6 = caixa(_f3);
if (_f6.a > 0) { _f3.translate(new UnitValue(0, 'px'), new UnitValue(Number(_ey) - _f6.y, 'px')); }
return nomear(_f3, _f1.nome || String(_ew).replace(/[\r\n]+/g, ' ').slice(0, 40), _f1.op);
};
am.linha = function (_f7, _f8, _f9, _fa, _fb, _fc) {
_fc = _fc || {}; var _fd = Number(_f8), _fe = _fc.espaco === undefined ? Number(_fb) * 0.24 : Number(_fc.espaco), _ff = [], _fg, _fh, _fi, _fj, _fk, _fl;
for (_fg = 0; _fg < _fa.length; _fg++) {
_fh = typeof _fa[_fg] === 'string' ? { t: _fa[_fg] } : _fa[_fg];
_fk = _fh.fundo ? Number(_fb) * 0.12 : 0;
_fi = am.texto(_f7, _fh.t, _fd + _fk, _f9, _fb, _fh.cor || _fc.cor || '#FFFFFF', { fonte: _fh.fonte || _fc.fonte, tr: _fh.tr === undefined ? _fc.tr : _fh.tr, caixaAlta: _fh.caixaAlta || _fc.caixaAlta });
_fj = caixa(_fi); _fi.translate(new UnitValue(_fd + _fk - _fj.x, 'px'), new UnitValue(0, 'px')); _fj = caixa(_fi);
if (_fh.fundo) {
_fl = am.forma(_f7, 'ret', _fj.x - _fk, _fj.y - _fk * 0.8, _fj.l + _fk * 2, _fj.a + _fk * 1.6, _fh.fundo, { nome: 'Destaque', raio: _fh.raio || 0 });
try { _fl.move(_fi, ElementPlacement.PLACEAFTER); } catch (eM) {}
_ff.push(idDe(_fl));
}
_ff.push(idDe(_fi));
_fd = _fj.x2 + _fk + _fe;
}
return { x2: _fd - _fe, camadas: _ff };
};
am.chip = function (_fm, _fn, _fo, _fp, _fq) {
_fq = _fq || {}; var _fr = Number(_fq.tam) || 22, _fs = Number(_fq.altura) || Math.round(_fr * 2), _ft = Math.round(_fr * 0.8);
var _fu = am.texto(_fm, _fp, Number(_fn) + _ft, 0, _fr, _fq.cor || '#FFFFFF', { fonte: _fq.fonte, tr: _fq.tr === undefined ? 20 : _fq.tr, nome: 'Chip · ' + _fp });
var _fv = caixa(_fu); _fu.translate(new UnitValue(0, 'px'), new UnitValue(Number(_fo) + (_fs - _fv.a) / 2 - _fv.y, 'px')); _fv = caixa(_fu);
var _fw = am.forma(_fm, 'ret', Number(_fn), Number(_fo), _fv.l + _ft * 2, _fs, _fq.fundo || '#000000', { raio: _fq.raio === undefined ? _fs / 2 : _fq.raio, nome: 'Chip · fundo', op: _fq.op });
try { _fw.move(_fu, ElementPlacement.PLACEAFTER); } catch (e) {}
return { x2: Number(_fn) + _fv.l + _ft * 2, id: idDe(_fu) };
};
am.imagem = function (_fx, _fy, _fz, _g0, _g1, _g2, _g3) {
_g3 = _g3 || {}; var _g4 = docAtivo(), _g5 = null, _g6;
_fz = Number(_fz); _g0 = Number(_g0); _g1 = Number(_g1); _g2 = Number(_g2);
if (!_g3.semRecorte) { _g5 = am.forma(_fx, _g3.forma === 'elipse' ? 'elipse' : 'ret', _fz, _g0, _g1, _g2, '#808080', { raio: _g3.raio, nome: (_g3.nome || 'Foto') + ' · moldura' }); selecionar(_g5); }
else if (_fx) { try { selecionar(_fx.typename === 'LayerSet' && _fx.layers.length ? _fx.layers[0] : _fx); } catch (e0) {} }
_g6 = colocarArquivo(_fy);
if (_g5) { try { _g6.move(_g5, ElementPlacement.PLACEBEFORE); } catch (e1) {} } else { noTopo(_g6, _fx); }
encaixar(_g6, _fz, _g0, _g1, _g2, _g3.ajuste === 'caber' ? 'caber' : 'cobrir');
if (_g5) { try { _g6.grouped = true; } catch (e2) { avisar('Não consegui recortar a foto na moldura: confira a camada "' + _g6.name + '".'); } }
_g6.name = _g3.nome || ('Foto · ' + nomeDoArquivo(_fy));
return _g6;
};
am.seta = function (_g7, _g8, _g9, _ga, _gb, _gc, _gd) {
_gd = _gd || {}; var _ge = docAtivo(), _gf = camadaPixel(_g7, _gd.nome || 'Seta'), _gg = (Number(_gc) || 0) * Math.PI / 180, _gh = Number(_ga), _gi = Math.max(1.6, _gh * 0.09);
var _gj = [[-_gh / 2, -_gi], [_gh / 2 - _gh * 0.32, -_gi], [_gh / 2 - _gh * 0.32, -_gh * 0.3], [_gh / 2, 0], [_gh / 2 - _gh * 0.32, _gh * 0.3], [_gh / 2 - _gh * 0.32, _gi], [-_gh / 2, _gi]], _gk = [], _gl;
for (_gl = 0; _gl < _gj.length; _gl++) { _gk.push([Number(_g8) + _gj[_gl][0] * Math.cos(_gg) - _gj[_gl][1] * Math.sin(_gg), Number(_g9) + _gj[_gl][0] * Math.sin(_gg) + _gj[_gl][1] * Math.cos(_gg)]); }
_ge.selection.select(_gk); _ge.selection.fill(am.cor(_gb)); _ge.selection.deselect();
return nomear(_gf, null, _gd.op);
};
am.anotar = function (_gm, _gn, _go, _gp, _gq, _gr, _gs) {
_gs = _gs || {}; var _gt = _gs.cor || '#2EE6D6', _gu = am.grupo('Anotação' + (_gr ? ' · ' + _gr : ''), _gm), _gv, _gw = [[_gn, _go], [_gn + _gp, _go], [_gn, _go + _gq], [_gn + _gp, _go + _gq]];
am.borda(_gu, _gn, _go, _gp, _gq, _gt, 2, { nome: 'Seleção' });
for (_gv = 0; _gv < 4; _gv++) { am.forma(_gu, 'ret', _gw[_gv][0] - 7, _gw[_gv][1] - 7, 14, 14, '#FFFFFF', { nome: 'Alça' }); am.borda(_gu, _gw[_gv][0] - 7, _gw[_gv][1] - 7, 14, 14, _gt, 2, { nome: 'Alça · borda' }); }
if (_gr) { am.chip(_gu, _gn, _go - 40, _gr, { tam: 16, altura: 32, raio: 4, fundo: _gt, cor: _gs.corTexto || '#00141A', fonte: _gs.fonte }); }
return _gu;
};
am.exportarSlides = function (_gx, _gy) {
var _gz = infoCarrossel(), _h0 = docPorId(_gz.doc), _h1 = pastaPara(_h0, _gy, 'Exportados/' + nomeSeguro(_gx || semExtensao(_h0.name))), _h2 = [], _h3, _h4, _h5;
for (_h3 = 0; _h3 < _gz.n; _h3++) {
_h4 = null;
try {
_h4 = copiaAchatada(_h0, '__arcano_slide');
_h4.crop([new UnitValue(_h3 * _gz.w, 'px'), new UnitValue(0, 'px'), new UnitValue((_h3 + 1) * _gz.w, 'px'), new UnitValue(_gz.h, 'px')]);
paraRGB8(_h4);
_h5 = arquivoLivre(_h1, nomeSeguro(_gx || 'slide') + '_' + (_h3 < 9 ? '0' : '') + (_h3 + 1), 'png');
salvarPNG(_h4, _h5.fsName); _h2.push(_h5.fsName);
} finally { if (_h4) { fechar(_h4); } ativar(_h0); }
}
return { pasta: _h1.fsName, arquivos: _h2 };
};
am.montar = function (_h6) {
_h6 = _h6 || {};
return historico('montar ' + (_h6.novoGrupo || (_h6.slide !== undefined ? 'card ' + (Number(_h6.slide) + 1) : 'bloco')), function () {
var _h7 = null, _h8 = 0, _h9 = [], _ha = [], _hb, _hc, _hd, _he, _hf, _hg, _hh = {};
if (_h6.slide !== undefined && _h6.slide !== null && _h6.slide !== '') { _h7 = am.slide(Number(_h6.slide)); _h8 = am.slideX(Number(_h6.slide)); }
if (_h6.grupo !== undefined && _h6.grupo !== null && _h6.grupo !== '') { _h7 = camada(_h6.grupo); }
if (_h6.novoGrupo) { _h7 = am.grupo(_h6.novoGrupo, _h7); }
var _hi = _h6.itens || [];
for (_hb = 0; _hb < _hi.length; _hb++) {
_hc = _hi[_hb] || {}; _hd = null; _he = null;
_hf = {}; for (_hg in _hc) { if (_hc.hasOwnProperty(_hg)) { _hf[_hg] = _hc[_hg]; } }
var _hj = _hc.dentro && _hh[_hc.dentro] ? _hh[_hc.dentro] : _h7;
var _hk = Number(_hc.x || 0) + _h8, _hl = Number(_hc.y || 0);
try {
if (_hc.tipo === 'grupo') { _hd = am.grupo(_hc.nome || 'Grupo', _hj); _hh[_hc.nome || 'Grupo'] = _hd; }
else if (_hc.tipo === 'forma') { _hd = am.forma(_hj, _hc.forma === 'elipse' ? 'elipse' : 'ret', _hk, _hl, _hc.w, _hc.h, _hc.cor || '#FFFFFF', _hf); }
else if (_hc.tipo === 'borda') { _hd = am.borda(_hj, _hk, _hl, _hc.w, _hc.h, _hc.cor || '#FFFFFF', _hc.largura || 2, _hf); }
else if (_hc.tipo === 'sombra') { _hd = am.sombra(_hj, _hk, _hl, _hc.w, _hc.h, _hf); }
else if (_hc.tipo === 'texto') { _hd = am.texto(_hj, _hc.texto === undefined ? '' : _hc.texto, _hk, _hl, _hc.tam || 40, _hc.cor || '#FFFFFF', _hf); }
else if (_hc.tipo === 'linha') { _he = am.linha(_hj, _hk, _hl, _hc.partes || [], _hc.tam || 40, _hf); }
else if (_hc.tipo === 'chip') { _he = am.chip(_hj, _hk, _hl, _hc.rotulo || '', _hf); }
else if (_hc.tipo === 'imagem') { _hd = am.imagem(_hj, _hc.caminho, _hk, _hl, _hc.w, _hc.h, _hf); }
else if (_hc.tipo === 'seta') { _hd = am.seta(_hj, _hk, _hl, _hc.tam || 40, _hc.cor || '#FFFFFF', _hc.angulo || 0, _hf); }
else { throw new Error('tipo desconhecido: ' + _hc.tipo + ' (use forma, borda, sombra, texto, linha, chip, imagem, seta ou grupo)'); }
var _hm = null; try { if (_hd) { _hm = caixa(_hd); } } catch (eC) {}
_h9.push({ i: _hb, tipo: _hc.tipo, id: _hd ? _hd.id : (_he && _he.id ? _he.id : null), nome: _hd ? _hd.name : (_hc.nome || ''), caixa: _hm ? { x: Math.round(_hm.x - _h8), y: Math.round(_hm.y), l: Math.round(_hm.l), a: Math.round(_hm.a) } : null });
} catch (e) {
_ha.push({ i: _hb, tipo: _hc.tipo, erro: String(e && e.message ? e.message : e) });
}
}
return { ok: _ha.length === 0, grupo: _h7 ? _h7.id : null, feitos: _h9, erros: _ha, avisos: am.avisos() };
});
};
function refsLista(_hn) { if (_hn === undefined || _hn === null || _hn === '') { return []; } return (_hn instanceof Array) ? _hn : [_hn]; }
function camadasDe(_ho) { var _hp = refsLista(_ho), _hq = [], _hr; for (_hr = 0; _hr < _hp.length; _hr++) { _hq.push(camada(_hp[_hr])); } return _hq; }
function mostrarEmLote(_hs, _ht) {
if (!_hs.length) { return; }
try {
var _hu = new ActionDescriptor(), _hv = new ActionList(), _hw;
for (_hw = 0; _hw < _hs.length; _hw++) { var _hx = new ActionReference(); _hx.putIdentifier(cTID('Lyr '), idDe(_hs[_hw])); _hv.putReference(_hx); }
_hu.putList(cTID('null'), _hv);
executeAction(cTID(_ht ? 'Shw ' : 'Hd  '), _hu, DialogModes.NO);
} catch (e) { for (var _hy = 0; _hy < _hs.length; _hy++) { _hs[_hy].visible = !!_ht; } }
}
function paraObjetoInteligente(_hz) {
if (tipoCamada(_hz) === 'smart') { return _hz; }
selecionar(_hz);
executeAction(sTID('newPlacedLayer'), undefined, DialogModes.NO);
return app.activeDocument.activeLayer;
}
function areaDoCard(_i0) {
var _i1 = infoCarrossel(), _i2 = Number(_i0);
return { x: am.slideX(_i2), y: 0, x2: am.slideX(_i2) + _i1.w, y2: _i1.h, l: _i1.w, a: _i1.h };
}
function cxRel(_i3, _i4) { return { x: Math.round(_i3.x - (_i4 ? _i4.x : 0)), y: Math.round(_i3.y - (_i4 ? _i4.y : 0)), l: Math.round(_i3.l), a: Math.round(_i3.a) }; }
am.ajustar = function (_i5) {
_i5 = _i5 || {};
var _i6 = (_i5.slide !== undefined && _i5.slide !== null && _i5.slide !== '') ? areaDoCard(_i5.slide) : null;
return historico(_i5.rotulo || 'ajustar camadas', function () {
var _i7 = [], _i8 = [], _i9 = _i5.ops || [], _ia, _ib, _ic, _id, _ie, _if, _ig = _i6 ? _i6.x : 0;
for (_ia = 0; _ia < _i9.length; _ia++) {
_ib = _i9[_ia] || {}; var _ih = { i: _ia, op: _ib.op };
try {
_ic = camadasDe(_ib.camadas !== undefined ? _ib.camadas : _ib.camada);
if (_ib.op === 'mover') {
for (_id = 0; _id < _ic.length; _id++) {
_if = caixa(_ic[_id]);
var _ii = _ib.dx !== undefined ? Number(_ib.dx) : (_ib.x !== undefined ? Number(_ib.x) + _ig - _if.x : 0);
var _ij = _ib.dy !== undefined ? Number(_ib.dy) : (_ib.y !== undefined ? Number(_ib.y) - _if.y : 0);
if (_ii || _ij) { _ic[_id].translate(new UnitValue(_ii, 'px'), new UnitValue(_ij, 'px')); }
}
} else if (_ib.op === 'alinhar') {
var _ik = null, _il = Number(_ib.margem || 0);
if (_ib.com === 'card' || (!_ib.com && _i6)) { _ik = _i6; }
else if (_ib.com === 'primeira' || !_ib.com) { _ik = caixa(_ic[0]); }
else { _ik = caixa(camada(_ib.com)); }
for (_id = 0; _id < _ic.length; _id++) {
_if = caixa(_ic[_id]); var _im = 0, _in = 0;
if (_ib.a === 'esq') { _im = _ik.x + _il - _if.x; } else if (_ib.a === 'dir') { _im = (_ik.x + _ik.l - _il) - (_if.x + _if.l); }
else if (_ib.a === 'centro') { _im = (_ik.x + _ik.l / 2) - (_if.x + _if.l / 2); }
else if (_ib.a === 'topo') { _in = _ik.y + _il - _if.y; } else if (_ib.a === 'base') { _in = (_ik.y + _ik.a - _il) - (_if.y + _if.a); }
else if (_ib.a === 'meio') { _in = (_ik.y + _ik.a / 2) - (_if.y + _if.a / 2); }
else { throw new Error('a: esq, centro, dir, topo, meio ou base'); }
if (_im || _in) { _ic[_id].translate(new UnitValue(_im, 'px'), new UnitValue(_in, 'px')); }
}
} else if (_ib.op === 'distribuir') {
var _io = _ib.eixo === 'x' ? 'x' : 'y', _ip = _ic.slice(0);
_ip.sort(function (_ja, _jb) { return caixa(_ja)[_io] - caixa(_jb)[_io]; });
var _iq = []; for (_id = 0; _id < _ip.length; _id++) { _iq.push(caixa(_ip[_id])); }
var _ir = _io === 'x' ? 'l' : 'a', _is;
if (_ib.espaco !== undefined) { _is = Number(_ib.espaco); }
else { var _it = 0; for (_id = 0; _id < _iq.length; _id++) { _it += _iq[_id][_ir]; } _is = ((_iq[_iq.length - 1][_io] + _iq[_iq.length - 1][_ir]) - _iq[0][_io] - _it) / Math.max(1, _iq.length - 1); }
var _iu = _iq[0][_io] + _iq[0][_ir] + _is;
for (_id = 1; _id < _ip.length; _id++) {
var _iv = _iu - _iq[_id][_io];
if (_iv) { _ip[_id].translate(new UnitValue(_io === 'x' ? _iv : 0, 'px'), new UnitValue(_io === 'y' ? _iv : 0, 'px')); }
_iu += _iq[_id][_ir] + _is;
}
} else if (_ib.op === 'escala') {
for (_id = 0; _id < _ic.length; _id++) {
_if = caixa(_ic[_id]); var _iw = _ib.pct !== undefined ? Number(_ib.pct) : (_ib.l ? Number(_ib.l) / _if.l * 100 : (_ib.a ? Number(_ib.a) / _if.a * 100 : 100));
var _ix = { centro: AnchorPosition.MIDDLECENTER, topo: AnchorPosition.TOPCENTER, base: AnchorPosition.BOTTOMCENTER, esq: AnchorPosition.MIDDLELEFT, dir: AnchorPosition.MIDDLERIGHT }[_ib.ancora || 'centro'] || AnchorPosition.MIDDLECENTER;
if (Math.abs(_iw - 100) > 0.01) { _ic[_id].resize(_iw, _iw, _ix); }
}
} else if (_ib.op === 'mostrar' || _ib.op === 'esconder') {
mostrarEmLote(_ic, _ib.op === 'mostrar');
} else if (_ib.op === 'renomear') {
if (_ic.length === 1) { _ic[0].name = String(_ib.nome); }
else { for (_id = 0; _id < _ic.length; _id++) { _ic[_id].name = String(_ib.nome) + ' ' + (_id + 1); } }
} else if (_ib.op === 'opacidade') {
for (_id = 0; _id < _ic.length; _id++) { _ic[_id].opacity = Math.max(0, Math.min(100, Number(_ib.valor))); }
} else if (_ib.op === 'mescla') {
var _iy = { normal: BlendMode.NORMAL, multiplicar: BlendMode.MULTIPLY, tela: BlendMode.SCREEN, sobrepor: BlendMode.OVERLAY, luz_suave: BlendMode.SOFTLIGHT, cor: BlendMode.COLORBLEND, luminosidade: BlendMode.LUMINOSITY }[_ib.valor];
if (!_iy) { throw new Error('mescla: normal, multiplicar, tela, sobrepor, luz_suave, cor ou luminosidade'); }
for (_id = 0; _id < _ic.length; _id++) { _ic[_id].blendMode = _iy; }
} else if (_ib.op === 'texto') {
for (_id = 0; _id < _ic.length; _id++) {
if (tipoCamada(_ic[_id]) !== 'texto') { throw new Error('"' + _ic[_id].name + '" não é camada de texto'); }
var _iz = _ic[_id].textItem, _j0 = app.activeDocument, _j1 = caixa(_ic[_id]);
if (_ib.texto !== undefined) { _iz.contents = String(_ib.texto).replace(/\n/g, '\r'); }
if (_ib.fonte) { _iz.font = String(_ib.fonte); }
if (_ib.tam) { _iz.size = new UnitValue(ptDe(_j0, _ib.tam), 'pt'); }
if (_ib.cor) { _iz.color = am.cor(_ib.cor); }
if (_ib.tr !== undefined) { _iz.tracking = Number(_ib.tr); }
if (_ib.entrelinha) { _iz.useAutoLeading = false; _iz.leading = new UnitValue(ptDe(_j0, _ib.entrelinha), 'pt'); }
if (_ib.alinhar) { _iz.justification = { esq: Justification.LEFT, centro: Justification.CENTER, dir: Justification.RIGHT }[_ib.alinhar] || Justification.LEFT; }
if (_ib.manterTopo !== false) { var _j2 = caixa(_ic[_id]); if (Math.abs(_j2.y - _j1.y) > 0.5) { _ic[_id].translate(new UnitValue(0, 'px'), new UnitValue(_j1.y - _j2.y, 'px')); } }
}
} else if (_ib.op === 'ordem') {
for (_id = 0; _id < _ic.length; _id++) {
var _j3 = false; try { _j3 = _ic[_id].grouped; } catch (eG) {}
if (_ib.acima) { _ic[_id].move(camada(_ib.acima), ElementPlacement.PLACEBEFORE); }
else if (_ib.abaixo) { _ic[_id].move(camada(_ib.abaixo), ElementPlacement.PLACEAFTER); }
else if (_ib.dentro) { _ic[_id].move(camada(_ib.dentro), _ib.fim ? ElementPlacement.PLACEATEND : ElementPlacement.PLACEATBEGINNING); }
else { throw new Error('ordem: acima, abaixo ou dentro'); }
try { if (_ic[_id].typename === 'ArtLayer' && _ic[_id].grouped && !_j3 && !_ib.clip) { _ic[_id].grouped = false; } } catch (eG2) {}
}
} else if (_ib.op === 'clipar' || _ib.op === 'soltar') {
for (_id = 0; _id < _ic.length; _id++) { if (_ic[_id].typename === 'ArtLayer') { var _j4 = _ib.op === 'clipar'; if (_ic[_id].grouped !== _j4) { _ic[_id].grouped = _j4; } } }
} else if (_ib.op === 'duplicar') {
_ih.ids = [];
for (_id = 0; _id < _ic.length; _id++) {
var _j5 = _ic[_id].duplicate(); if (_ib.nome) { _j5.name = String(_ib.nome); }
if (_ib.dx || _ib.dy) { _j5.translate(new UnitValue(Number(_ib.dx || 0), 'px'), new UnitValue(Number(_ib.dy || 0), 'px')); }
_ih.ids.push(idDe(_j5));
}
} else if (_ib.op === 'desfoque') {
_ih.ids = [];
for (_id = 0; _id < _ic.length; _id++) {
_ie = paraObjetoInteligente(_ic[_id]); selecionar(_ie);
var _j6 = new ActionDescriptor(); _j6.putUnitDouble(cTID('Rds '), cTID('#Pxl'), Number(_ib.raio || 8));
executeAction(cTID('GsnB'), _j6, DialogModes.NO);
_ih.ids.push(idDe(_ie));
}
} else if (_ib.op === 'caixas') {
_ih.caixas = [];
if (!_ic.length && _i6) { _ic = []; var _j7 = am.slide(Number(_i5.slide)); for (_id = 0; _id < _j7.layers.length; _id++) { _ic.push(_j7.layers[_id]); } }
for (_id = 0; _id < _ic.length; _id++) {
var _j8 = { id: idDe(_ic[_id]), nome: _ic[_id].name, tipo: tipoCamada(_ic[_id]), caixa: cxRel(caixa(_ic[_id]), _i6) };
try { if (!_ic[_id].visible) { _j8.visivel = false; } } catch (eV) {}
if (_j8.tipo === 'texto') { try { var _j9 = infoTexto(_ic[_id]); _j8.fonte = _j9.fonte; _j8.tam = _j9.tamanho; _j8.cor = _j9.cor; _j8.texto = String(_j9.conteudo || '').slice(0, 60); } catch (eT) {} }
_ih.caixas.push(_j8);
}
} else {
throw new Error('op desconhecida: ' + _ib.op + ' (mover, alinhar, distribuir, escala, mostrar, esconder, renomear, opacidade, mescla, texto, ordem, clipar, soltar, duplicar, desfoque, caixas)');
}
if (_ib.op !== 'caixas' && _ic.length) {
_ih.caixas = []; for (_id = 0; _id < _ic.length && _id < 12; _id++) { try { _ih.caixas.push({ id: idDe(_ic[_id]), caixa: cxRel(caixa(_ic[_id]), _i6) }); } catch (eC) {} }
}
_i7.push(_ih);
} catch (e) { _i8.push({ i: _ia, op: _ib.op, erro: String(e && e.message ? e.message : e) }); }
}
return { ok: _i8.length === 0, feitos: _i7, erros: _i8 };
});
};
am.conferir = function (_jc) {
_jc = _jc || {};
var _jd = infoCarrossel(), _je = [], _jf = Number(_jc.margem || 60), _jg = 0, _jh = _jd.n - 1, _ji, _jj, _jk;
if (_jc.slide !== undefined && _jc.slide !== null && _jc.slide !== '') { _jg = _jh = Number(_jc.slide); }
var _jl = listaFontes();
for (_ji = _jg; _ji <= _jh; _ji++) {
var _jm = areaDoCard(_ji), _jn = am.slide(_ji), _jo = todas(_jn), _jp = [];
for (_jj = 0; _jj < _jo.length; _jj++) {
var _jq = _jo[_jj], _jr = true; try { _jr = _jq.visible; } catch (eV) {}
if (!_jr || _jq.typename === 'LayerSet') { continue; }
var _js = tipoCamada(_jq), _jt = caixa(_jq);
if (_jt.l < 1 || _jt.a < 1) { if (_js !== 'ajuste') { _je.push({ card: _ji + 1, id: idDe(_jq), nome: _jq.name, problema: 'camada visível vazia' }); } continue; }
if (_js !== 'texto') { continue; }
_jp.push({ l: _jq, c: _jt });
if (_jt.x < _jm.x || _jt.x2 > _jm.x2 || _jt.y < 0 || _jt.y2 > _jm.y2) { _je.push({ card: _ji + 1, id: idDe(_jq), nome: _jq.name, problema: 'texto passa da borda do card', caixa: cxRel(_jt, _jm) }); }
else if (_jt.x - _jm.x < _jf || _jm.x2 - _jt.x2 < _jf || _jt.y < _jf || _jm.y2 - _jt.y2 < _jf) { _je.push({ card: _ji + 1, id: idDe(_jq), nome: _jq.name, problema: 'texto a menos de ' + _jf + ' px da borda', caixa: cxRel(_jt, _jm) }); }
try { var _ju = _jq.textItem.font; if (_ju && !_jl.ps[_ju]) { _je.push({ card: _ji + 1, id: idDe(_jq), nome: _jq.name, problema: 'fonte não instalada: ' + _ju }); } } catch (eF) {}
}
for (_jj = 0; _jj < _jp.length; _jj++) {
for (_jk = _jj + 1; _jk < _jp.length; _jk++) {
var _jv = _jp[_jj].c, _jw = _jp[_jk].c;
var _jx = Math.min(_jv.x2, _jw.x2) - Math.max(_jv.x, _jw.x), _jy = Math.min(_jv.y2, _jw.y2) - Math.max(_jv.y, _jw.y);
if (_jx > 4 && _jy > 4) { _je.push({ card: _ji + 1, ids: [idDe(_jp[_jj].l), idDe(_jp[_jk].l)], nomes: [_jp[_jj].l.name, _jp[_jk].l.name], problema: 'textos um em cima do outro (' + Math.round(_jx) + 'x' + Math.round(_jy) + ' px)' }); }
}
}
}
return { cards: (_jh - _jg + 1), problemas: _je, ok: _je.length === 0, lembrete: 'Isto confere posição e fonte. Contraste, foto cortada e estética continuam no ps_ver.' };
};
am.pastaDocumentos = function () { return { pasta: Folder.myDocuments.fsName }; };
am.pastaPlugin = function (_jz) { am._pastaPlugin = _jz ? String(_jz) : ''; return { pasta: am._pastaPlugin }; };
am.call = function (_k0, _k1) {
try {
if (typeof am[_k0] !== 'function') { throw new Error('Função desconhecida no Arcano Design: ' + _k0); }
if (SEM_AMBIENTE[_k0]) { return ser({ ok: true, resultado: am[_k0].apply(null, _k1 || []) }); }
return ser({ ok: true, resultado: comAmbiente(function () { return am[_k0].apply(null, _k1 || []); }) });
} catch (e) {
return ser({ ok: false, erro: String(e && e.message ? e.message : e), linha: (e && e.line) ? e.line : null });
}
};
$.global.__am = am;
})();
