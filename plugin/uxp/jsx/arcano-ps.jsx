(function () {
var am = {};
am.v = '1.6.20';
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
var IDX = null;
function chaveDoc(_11) { try { return String(_11.id); } catch (e) { try { return _11.name; } catch (e2) { return ''; } } }
function indiceCamadas(_12, _13) {
var _14 = chaveDoc(_12);
if (!_13 && IDX && IDX.doc === _14) { return IDX; }
var _15 = todas(_12), _16, _17, _18, _19, _1a = {}, _1b = {}, _1c = {};
for (_16 = 0; _16 < _15.length; _16++) {
_17 = _15[_16]; _18 = idDe(_17); _19 = _17.name;
if (_18 !== null) { _1a[_18] = _17; }
if (!_1b.hasOwnProperty(_19)) { _1b[_19] = _17; }
if (!_1c.hasOwnProperty(_19.toLowerCase())) { _1c[_19.toLowerCase()] = _17; }
}
IDX = { doc: _14, porId: _1a, porNome: _1b, porMin: _1c };
return IDX;
}
am.limparIndice = function () { IDX = null; };
function camada(_1d, _1e) {
_1e = _1e || docAtivo();
var _1f = null, _1g;
if (_1d === undefined || _1d === null || _1d === '') {
try { return _1e.activeLayer; } catch (e) { throw new Error('Nenhuma camada selecionada.'); }
}
if (typeof _1d === 'object' && _1d.typename) { return _1d; }
_1g = String(_1d);
if (/^(id:)?\d+$/.test(_1g)) { _1f = parseInt(_1g.replace('id:', ''), 10); }
var _1h, _1i, _1j, _1k;
for (_1h = 0; _1h < 2; _1h++) {
_1i = indiceCamadas(_1e, _1h === 1);
_1j = _1f !== null && _1i.porId.hasOwnProperty(_1f) ? _1i.porId[_1f] : null;
_1k = _1i.porNome.hasOwnProperty(_1g) ? _1i.porNome[_1g] : null;
if (_1j || _1k || _1i.porMin.hasOwnProperty(_1g.toLowerCase())) { break; }
}
if (_1j && _1k && idDe(_1j) !== idDe(_1k) && typeof _1d !== 'number' && !/^id:/.test(_1g)) {
throw new Error('"' + _1g + '" é o id de "' + _1j.name + '" e também o nome de outra camada. Use "id:' + _1g + '" para a do id ou o nome exato da outra.');
}
if (_1j) { return _1j; }
if (_1k) { return _1k; }
if (_1i.porMin.hasOwnProperty(_1g.toLowerCase())) { return _1i.porMin[_1g.toLowerCase()]; }
throw new Error('Não achei a camada "' + _1g + '" no documento "' + _1e.name + '". Use o id que o ps_documento_info mostra.');
}
function lerAM(_1l) {
var _1m = idDe(_1l);
if (_1m === null) { return null; }
try {
var _1n = new ActionReference(); _1n.putIdentifier(cTID('Lyr '), _1m);
var _1o = executeActionGet(_1n), _1p = null, _1q = { id: _1m };
try { _1p = _1o.getObjectValue(sTID('boundsNoEffects')); } catch (e1) { _1p = null; }
if (!_1p) { _1p = _1o.getObjectValue(sTID('bounds')); }
var _1r = _1p.getUnitDoubleValue(sTID('left')), _1s = _1p.getUnitDoubleValue(sTID('top')), _1t = _1p.getUnitDoubleValue(sTID('right')), _1u = _1p.getUnitDoubleValue(sTID('bottom'));
_1q.caixa = { x: arred(_1r), y: arred(_1s), x2: arred(_1t), y2: arred(_1u), l: arred(_1t - _1r), a: arred(_1u - _1s) };
try { _1q.nome = _1o.getString(sTID('name')); } catch (e2) {}
try { _1q.visivel = _1o.getBoolean(sTID('visible')); } catch (e3) {}
return _1q;
} catch (e) { return null; }
}
am.camada = function (_1v) { return camada(_1v); };
function selecionar(_1w) {
var _1x = idDe(_1w);
if (_1x !== null) {
try {
var _1y = new ActionDescriptor(), _1z = new ActionReference();
_1z.putIdentifier(cTID('Lyr '), _1x);
_1y.putReference(cTID('null'), _1z);
_1y.putBoolean(cTID('MkVs'), false);
executeAction(cTID('slct'), _1y, DialogModes.NO);
return _1w;
} catch (e) {}
}
var _20 = _1w.visible;
app.activeDocument.activeLayer = _1w;
try { if (_1w.visible !== _20) { _1w.visible = _20; } } catch (e3) {}
return _1w;
}
am.selecionar = selecionar;
function caixa(_21) {
var _22 = null;
try { _22 = _21.boundsNoEffects; } catch (e) { _22 = null; }
if (!_22 || !_22.length) { _22 = _21.bounds; }
var _23 = px(_22[0]), _24 = px(_22[1]), _25 = px(_22[2]), _26 = px(_22[3]);
return { x: arred(_23), y: arred(_24), x2: arred(_25), y2: arred(_26), l: arred(_25 - _23), a: arred(_26 - _24) };
}
am.caixa = caixa;
function caixaNaTela(_27, _28) {
var _29 = caixa(_27), _2a = px(_28.width), _2b = px(_28.height);
var _2c = Math.max(0, _29.x), _2d = Math.max(0, _29.y), _2e = Math.min(_2a, _29.x2), _2f = Math.min(_2b, _29.y2);
if (_2e - _2c < 1 || _2f - _2d < 1) { return null; }
return { x: Math.round(_2c), y: Math.round(_2d), x2: Math.round(_2e), y2: Math.round(_2f), l: Math.round(_2e) - Math.round(_2c), a: Math.round(_2f) - Math.round(_2d) };
}
am.cor = function (_2g) {
var _2h = /^#?([0-9a-f]{6})$/i.exec(String(_2g || '')), _2i = new SolidColor();
if (!_2h) { throw new Error('Cor inválida: "' + _2g + '" (use #rrggbb).'); }
_2i.rgb.hexValue = _2h[1].toUpperCase();
return _2i;
};
am.mover = function (_2j, _2k, _2l) { var _2m = caixa(_2j); _2j.translate(new UnitValue(Number(_2k) - _2m.x, 'px'), new UnitValue(Number(_2l) - _2m.y, 'px')); return caixa(_2j); };
function encaixar(_2n, _2o, _2p, _2q, _2r, _2s) {
var _2t = caixa(_2n), _2u;
if (_2t.l <= 0 || _2t.a <= 0) { return _2t; }
_2u = (_2s === 'caber') ? Math.min(_2q / _2t.l, _2r / _2t.a) : Math.max(_2q / _2t.l, _2r / _2t.a);
if (Math.abs(_2u - 1) > 0.0005) { _2n.resize(_2u * 100, _2u * 100, AnchorPosition.MIDDLECENTER); }
_2t = caixa(_2n);
_2n.translate(new UnitValue((_2o + _2q / 2) - (_2t.x + _2t.l / 2), 'px'), new UnitValue((_2p + _2r / 2) - (_2t.y + _2t.a / 2), 'px'));
return caixa(_2n);
}
am.encaixar = function (_2v, _2w, _2x, _2y, _2z, _30) { return encaixar(_2v, Number(_2w), Number(_2x), Number(_2y), Number(_2z), _30); };
function caixaExata(_31, _32, _33, _34, _35) {
var _36 = caixa(_31);
if (_36.l <= 0 || _36.a <= 0 || !(_34 > 0) || !(_35 > 0)) { return _36; }
var _37 = _34 / _36.l * 100, _38 = _35 / _36.a * 100;
if (Math.abs(_37 - 100) > 0.05 || Math.abs(_38 - 100) > 0.05) { _31.resize(_37, _38, AnchorPosition.TOPLEFT); }
_36 = caixa(_31);
_31.translate(new UnitValue(_32 - _36.x, 'px'), new UnitValue(_33 - _36.y, 'px'));
return caixa(_31);
}
am.cTID = cTID; am.sTID = sTID;
$.global.cTID = cTID; $.global.sTID = sTID;
var TIPOS = {};
function tipoCamada(_39) {
if (_39.typename === 'LayerSet') { return 'grupo'; }
var _3a;
try { _3a = _39.kind; } catch (e) { return 'pixel'; }
if (!TIPOS.ok) {
TIPOS.ok = true;
try {
TIPOS[String(LayerKind.NORMAL)] = 'pixel'; TIPOS[String(LayerKind.TEXT)] = 'texto'; TIPOS[String(LayerKind.SMARTOBJECT)] = 'smart';
TIPOS[String(LayerKind.SOLIDFILL)] = 'preenchimento'; TIPOS[String(LayerKind.GRADIENTFILL)] = 'preenchimento'; TIPOS[String(LayerKind.PATTERNFILL)] = 'preenchimento';
TIPOS[String(LayerKind.VIDEO)] = 'video'; TIPOS[String(LayerKind.LAYER3D)] = '3d';
} catch (e2) {}
}
return TIPOS[String(_3a)] || 'ajuste';
}
function temImagem(_3b) { var _3c = tipoCamada(_3b); return _3c === 'pixel' || _3c === 'smart' || _3c === 'grupo' || _3c === 'preenchimento'; }
function nomeEnum(_3d) { return String(_3d).replace(/^[A-Za-z]+\./, '').toLowerCase(); }
function textoAM(_3e) {
var _3f = { estilos: 1, escala: 1 };
try {
var _3g = new ActionReference();
_3g.putIdentifier(cTID('Lyr '), idDe(_3e));
var _3h = executeActionGet(_3g).getObjectValue(sTID('textKey'));
try {
var _3i = _3h.getList(sTID('textStyleRange')), _3j = {}, _3k = 0, _3l;
for (_3l = 0; _3l < _3i.count; _3l++) {
var _3m = _3i.getObjectValue(_3l).getObjectValue(sTID('textStyle')), _3n = '';
try { _3n += _3m.getString(sTID('fontPostScriptName')); } catch (e1) {}
try { _3n += '|' + _3m.getUnitDoubleValue(sTID('size')); } catch (e2) { try { _3n += '|' + _3m.getDouble(sTID('size')); } catch (e2b) {} }
try { var _3o = _3m.getObjectValue(sTID('color')); _3n += '|' + Math.round(_3o.getDouble(sTID('red'))) + ',' + Math.round(_3o.getDouble(sTID('grain'))) + ',' + Math.round(_3o.getDouble(sTID('blue'))); } catch (e3) {}
if (!_3j[_3n]) { _3j[_3n] = true; _3k++; }
}
_3f.estilos = Math.max(1, _3k);
} catch (e4) {}
try {
if (_3h.hasKey(sTID('transform'))) {
var _3p = _3h.getObjectValue(sTID('transform')), _3q = _3p.getDouble(sTID('yx')), _3r = _3p.getDouble(sTID('yy'));
var _3s = Math.sqrt(_3q * _3q + _3r * _3r);
if (_3s > 0.001) { _3f.escala = _3s; }
}
} catch (e5) {}
} catch (e) {}
return _3f;
}
function infoTexto(_3t) {
var _3u = _3t.textItem, _3v = {};
try { _3v.conteudo = String(_3u.contents).replace(/\r/g, '\n'); if (_3v.conteudo.length > 400) { _3v.conteudo = _3v.conteudo.slice(0, 400) + '…'; } } catch (e1) {}
try { _3v.fonte = _3u.font; } catch (e2) {}
var _3w = textoAM(_3t);
try { _3v.tamanho = arred((_3u.size.as ? _3u.size.as('pt') : Number(_3u.size)) * _3w.escala); } catch (e3) {}
if (_3w.estilos > 1) { _3v.estilos = _3w.estilos; }
try { _3v.cor = '#' + _3u.color.rgb.hexValue.toLowerCase(); } catch (e4) {}
try { if (_3u.kind === TextType.PARAGRAPHTEXT) { _3v.paragrafo = true; } } catch (e5) {}
return _3v;
}
function infoCamada(_3x, _3y, _3z, _40) {
_40.n++;
var _41 = { id: idDe(_3x), nome: _3x.name, tipo: tipoCamada(_3x) }, _42;
try { if (!_3x.visible) { _41.visivel = false; } } catch (e1) {}
try { if (_3x.opacity < 100) { _41.opacidade = Math.round(_3x.opacity); } } catch (e2) {}
try { var _43 = nomeEnum(_3x.blendMode); if (_43 !== 'normal' && _43 !== 'passthrough') { _41.mescla = _43; } } catch (e3) {}
try { if (_3x.typename === 'ArtLayer' && _3x.grouped) { _41.clip = true; } } catch (e4) {}
try { if (_3x.allLocked) { _41.bloqueada = true; } else if (_3x.typename === 'ArtLayer' && _3x.positionLocked) { _41.bloqueada = 'posicao'; } } catch (e5) {}
try { if (_3x.typename === 'ArtLayer' && _3x.isBackgroundLayer) { _41.fundo = true; } } catch (e6) {}
try { _42 = caixa(_3x); _41.caixa = { x: Math.round(_42.x), y: Math.round(_42.y), l: Math.round(_42.l), a: Math.round(_42.a) }; } catch (e7) {}
if (_41.tipo === 'texto') { _41.texto = infoTexto(_3x); }
if (_3x.typename === 'LayerSet') {
_41.qtd = _3x.layers.length;
if (_3y < _3z && _40.n < 500) {
_41.filhas = [];
for (var _44 = 0; _44 < _3x.layers.length && _40.n < 500; _44++) { _41.filhas.push(infoCamada(_3x.layers[_44], _3y + 1, _3z, _40)); }
}
}
return _41;
}
function caminhoDoc(_45) { try { return _45.fullName.fsName; } catch (e) { return null; } }
am.documentoInfo = function (_46, _47) {
var _48 = docAtivo(), _49 = [], _4a, _4b = { n: 0 }, _4c = Math.max(0, Math.min(12, Number(_46) || 6)), _4d = _48, _4e = [];
for (_4a = 0; _4a < app.documents.length; _4a++) { _49.push({ nome: app.documents[_4a].name, id: idDe(app.documents[_4a]), ativo: idDe(app.documents[_4a]) === idDe(_48) }); }
if (_47) { _4d = camada(_47, _48); if (_4d.typename !== 'LayerSet') { return { camada: infoCamada(_4d, 0, _4c, _4b) }; } }
for (_4a = 0; _4a < _4d.layers.length && _4b.n < 500; _4a++) { _4e.push(infoCamada(_4d.layers[_4a], 0, _4c, _4b)); }
var _4f = {
documentos: _49,
ativo: { nome: _48.name, id: idDe(_48), arquivo: caminhoDoc(_48), largura: Math.round(px(_48.width)), altura: Math.round(px(_48.height)), resolucao: Math.round(Number(_48.resolution) || 72), modo: nomeEnum(_48.mode), bits: nomeEnum(_48.bitsPerChannel), salvo: (function () { try { return _48.saved; } catch (e) { return null; } })() },
selecionada: (function () { try { return { id: idDe(_48.activeLayer), nome: _48.activeLayer.name }; } catch (e) { return null; } })(),
camadas: _4e,
ordem: 'de cima para baixo'
};
if (_4b.n >= 500) { _4f.aviso = 'Documento com muitas camadas: mostrei as primeiras 500. Use o parâmetro grupo para ver um grupo.'; }
if (_47) { _4f.grupo = { id: idDe(_4d), nome: _4d.name }; }
return _4f;
};
am.run = function (codigo, rotulo) {
var fn = eval('(function () {\n' + codigo + '\n})');
var r = historico(rotulo || 'ação', fn);
return { resultado: (r === undefined ? null : r) };
};
function paraRGB8(_4g) {
try { if (_4g.mode !== DocumentMode.RGB) { _4g.changeMode(ChangeMode.RGB); } }
catch (e) { try { _4g.changeMode(ChangeMode.GRAYSCALE); _4g.changeMode(ChangeMode.RGB); } catch (e2) {} }
try { if (_4g.bitsPerChannel !== BitsPerChannelType.EIGHT) { _4g.bitsPerChannel = BitsPerChannelType.EIGHT; } } catch (e3) {}
}
function reduzir(_4h, _4i) {
var _4j = px(_4h.width), _4k = px(_4h.height), _4l;
if (!_4i || Math.max(_4j, _4k) <= _4i) { return; }
_4l = _4i / Math.max(_4j, _4k);
_4h.resizeImage(new UnitValue(Math.max(1, Math.round(_4j * _4l)), 'px'), new UnitValue(Math.max(1, Math.round(_4k * _4l)), 'px'), undefined, ResampleMethod.BICUBIC);
}
function salvarJPG(_4m, _4n, _4o) {
var _4p = new JPEGSaveOptions();
_4p.quality = _4o || 10; _4p.embedColorProfile = true; _4p.formatOptions = FormatOptions.STANDARDBASELINE; _4p.matte = MatteType.WHITE;
_4m.saveAs(new File(_4n), _4p, true, Extension.LOWERCASE);
}
function salvarPNG(_4q, _4r) {
var _4s = new PNGSaveOptions();
try { _4s.compression = 6; } catch (e) {}
_4s.interlaced = false;
_4q.saveAs(new File(_4r), _4s, true, Extension.LOWERCASE);
}
function fechar(_4t) { try { _4t.close(SaveOptions.DONOTSAVECHANGES); } catch (e) {} }
function copiaAchatada(_4u, _4v) {
ativar(_4u);
var _4w = _4u.duplicate(_4v || '__arcano_copia', true);
ativar(_4w);
return _4w;
}
function copiaDaCamada(_4x, _4y) {
var _4z = caixaNaTela(_4y, _4x);
if (!_4z) { throw new Error('A camada "' + _4y.name + '" está vazia ou fora da tela.'); }
ativar(_4x);
selecionar(_4y);
var _50 = null;
try {
var _51 = new ActionDescriptor(), _52 = new ActionReference(), _53 = new ActionReference();
_52.putClass(cTID('Dcmn')); _51.putReference(cTID('null'), _52);
_51.putString(cTID('Nm  '), '__arcano_camada');
_53.putEnumerated(cTID('Lyr '), cTID('Ordn'), cTID('Trgt')); _51.putReference(cTID('Usng'), _53);
_51.putInteger(cTID('Vrsn'), 5);
executeAction(cTID('Mk  '), _51, DialogModes.NO);
_50 = app.activeDocument;
if (idDe(_50) === idDe(_4x)) { _50 = null; }
} catch (e) { _50 = null; }
if (!_50) {
_50 = app.documents.add(_4x.width, _4x.height, _4x.resolution, '__arcano_camada', NewDocumentMode.RGB, DocumentFill.TRANSPARENT);
ativar(_4x);
_4y.duplicate(_50, ElementPlacement.PLACEATBEGINNING);
ativar(_50);
while (_50.layers.length > 1) { _50.layers[_50.layers.length - 1].remove(); }
}
ativar(_50);
try { for (var _54 = 0; _54 < _50.layers.length; _54++) { _50.layers[_54].visible = true; } } catch (e2) {}
try { if (_50.layers[0].typename === 'ArtLayer' && _50.layers[0].grouped) { _50.layers[0].grouped = false; } } catch (e3) {}
_50.crop([new UnitValue(_4z.x, 'px'), new UnitValue(_4z.y, 'px'), new UnitValue(_4z.x2, 'px'), new UnitValue(_4z.y2, 'px')]);
return { doc: _50, caixa: _4z };
}
am.previa = function (_55, _56, _57) {
var _58 = docAtivo(), _59 = new File(_57), _5a = null, _5b;
if (_59.exists) { _59.remove(); }
try {
if (_55) {
var _5c = camada(_55, _58), _5d = copiaDaCamada(_58, _5c);
_5a = _5d.doc;
reduzir(_5a, _56); paraRGB8(_5a); salvarPNG(_5a, _57);
_5b = { documento: _58.name, camada: _5c.name, id: idDe(_5c), tipo: tipoCamada(_5c), caixa: { x: _5d.caixa.x, y: _5d.caixa.y, l: _5d.caixa.l, a: _5d.caixa.a }, visivel: _5c.visible, previa: Math.round(px(_5a.width)) + 'x' + Math.round(px(_5a.height)) };
} else {
_5a = copiaAchatada(_58, '__arcano_previa');
try { _5a.flatten(); } catch (eF) {}
reduzir(_5a, _56); paraRGB8(_5a); salvarJPG(_5a, _57, 9);
_5b = { documento: _58.name, largura: Math.round(px(_58.width)), altura: Math.round(px(_58.height)), previa: Math.round(px(_5a.width)) + 'x' + Math.round(px(_5a.height)) };
}
} finally {
if (_5a) { fechar(_5a); }
ativar(_58);
}
return _5b;
};
function semExtensao(_5e) { return String(_5e || '').replace(/\.[^.]+$/, ''); }
function nomeSeguro(_5f) { return String(_5f || 'arte').replace(/[\\\/:*?"<>|\r\n]+/g, '_').replace(/^\s+|\s+$/g, '').slice(0, 80) || 'arte'; }
function carimbo() { var _5g = new Date(), _5h = function (_5i) { return (_5i < 10 ? '0' : '') + _5i; }; return _5g.getFullYear() + _5h(_5g.getMonth() + 1) + _5h(_5g.getDate()) + '-' + _5h(_5g.getHours()) + _5h(_5g.getMinutes()) + _5h(_5g.getSeconds()); }
function criarPasta(_5j) { if (!_5j || _5j.exists) { return; } criarPasta(_5j.parent); _5j.create(); }
function pastaPara(_5k, _5l, _5m, _5n) {
var _5o = null, _5p;
if (!_5n && am._pastaPlugin) { _5n = true; _5l = am._pastaPlugin; }
if (_5n && _5l) {
_5o = _5l;
try { if (_5k.fullName) { _5o += '/' + nomeSeguro(semExtensao(_5k.name)).slice(0, 40); } } catch (e0) {}
}
if (!_5o) { try { _5o = _5k.fullName.parent.fsName + '/Arcano Design'; } catch (e) { _5o = null; } }
if (!_5o) { _5o = _5l || (Folder.myDocuments.fsName + '/Arcano Design'); }
_5p = new Folder(_5o + (_5m ? '/' + _5m : ''));
criarPasta(_5p);
return _5p;
}
function arquivoLivre(_5q, _5r, _5s) {
var _5t = new File(_5q.fsName + '/' + _5r + '.' + _5s), _5u = 1;
while (_5t.exists) { _5u++; _5t = new File(_5q.fsName + '/' + _5r + ' (' + _5u + ').' + _5s); }
return _5t;
}
am.exportar = function (_5v, _5w, _5x, _5y, _5z) {
var _60 = docAtivo(), _61 = /^(png|psd)$/i.test(_5v) ? String(_5v).toLowerCase() : 'jpg';
var _62 = pastaPara(_60, _5y, 'Exportados', _5z), _63 = arquivoLivre(_62, nomeSeguro(_5w || semExtensao(_60.name)), _61), _64 = null, _65, _66;
if (_61 === 'psd') {
var _67 = new PhotoshopSaveOptions(); _67.layers = true; _67.embedColorProfile = true;
_60.saveAs(_63, _67, true, Extension.LOWERCASE);
return { arquivo: _63.fsName, formato: 'psd', largura: Math.round(px(_60.width)), altura: Math.round(px(_60.height)) };
}
try {
_64 = copiaAchatada(_60, '__arcano_exportar');
if (_61 === 'jpg') { try { _64.flatten(); } catch (eF) {} }
paraRGB8(_64);
if (Number(_5x) > 0 && Math.abs(Number(_5x) - px(_64.width)) >= 1) {
var _68 = Number(_5x) / px(_64.width);
_64.resizeImage(new UnitValue(Math.round(Number(_5x)), 'px'), new UnitValue(Math.max(1, Math.round(px(_64.height) * _68)), 'px'), undefined, ResampleMethod.BICUBIC);
}
_65 = Math.round(px(_64.width)); _66 = Math.round(px(_64.height));
if (_61 === 'jpg') { salvarJPG(_64, _63.fsName, 11); } else { salvarPNG(_64, _63.fsName); }
} finally {
if (_64) { fechar(_64); }
ativar(_60);
}
return { arquivo: _63.fsName, formato: _61, largura: _65, altura: _66 };
};
am.salvar = function (_69, _6a) {
var _6b = docAtivo(), _6c = caminhoDoc(_6b);
if (_6c && /\.(psd|psb)$/i.test(_6c)) { _6b.save(); return { arquivo: _6c, salvo: true }; }
var _6d = new Folder(_6a || (Folder.myDocuments.fsName + '/Arcano Design'));
if (!_6d.exists) { _6d.create(); }
var _6e = arquivoLivre(_6d, nomeSeguro(_69 || semExtensao(_6b.name)), 'psd'), _6f = new PhotoshopSaveOptions();
_6f.layers = true; _6f.embedColorProfile = true;
_6b.saveAs(_6e, _6f, false, Extension.LOWERCASE);
return { arquivo: _6e.fsName, salvo: true, novo: true };
};
function listaFontes() {
var _6g = $.global.__amFontesCache;
if (_6g && (new Date().getTime()) - _6g.em < 300000) { return _6g; }
var _6h = {}, _6i = [], _6j = {}, _6k, _6l, _6m, _6n;
try {
var _6o = new ActionReference();
_6o.putProperty(sTID('property'), sTID('fontList'));
_6o.putEnumerated(sTID('application'), sTID('ordinal'), sTID('targetEnum'));
var _6p = executeActionGet(_6o).getObjectValue(sTID('fontList'));
var _6q = _6p.getList(sTID('fontFamilyName')), _6r = _6p.getList(sTID('fontStyleName')), _6s = _6p.getList(sTID('fontPostScriptName'));
_6n = _6s.count;
for (_6k = 0; _6k < _6n; _6k++) {
_6m = String(_6q.getString(_6k)); var _6t = String(_6s.getString(_6k)), _6u = String(_6r.getString(_6k));
if (!_6h[_6m]) { _6h[_6m] = []; _6i.push(_6m); }
_6h[_6m].push(_6u + ' = ' + _6t);
if (_6t) { _6j[_6t] = true; }
}
if (_6n > 0) { _6i.sort(); _6g = { em: new Date().getTime(), fams: _6h, nomes: _6i, ps: _6j }; $.global.__amFontesCache = _6g; return _6g; }
} catch (eAM) { _6h = {}; _6i = []; _6j = {}; }
_6n = app.fonts.length;
for (_6k = 0; _6k < _6n; _6k++) {
_6l = app.fonts[_6k];
try { _6m = String(_6l.family); } catch (e) { continue; }
if (!_6h[_6m]) { _6h[_6m] = []; _6i.push(_6m); }
var _6v = '', _6w = '';
try { _6v = String(_6l.postScriptName); _6w = String(_6l.style); } catch (e2) {}
_6h[_6m].push(_6w + ' = ' + _6v);
if (_6v) { _6j[_6v] = true; }
}
_6i.sort();
_6g = { em: new Date().getTime(), fams: _6h, nomes: _6i, ps: _6j };
$.global.__amFontesCache = _6g;
return _6g;
}
function fontesDoDocumento(_6x) {
var _6y = todas(_6x), _6z = {}, _70 = [], _71;
for (_71 = 0; _71 < _6y.length && _71 < 300; _71++) {
if (tipoCamada(_6y[_71]) !== 'texto') { continue; }
try { var _72 = _6y[_71].textItem.font; if (_72 && !_6z[_72]) { _6z[_72] = true; _70.push(_72); } } catch (e) {}
}
return _70;
}
am.fontes = function (_73) {
var _74 = listaFontes(), _75 = _73 ? String(_73).toLowerCase() : '', _76 = {}, _77, _78 = null;
if (!_75) { _76.total = _74.nomes.length; _76.familias = _74.nomes; }
else {
_76.busca = _73; _76.familias = [];
for (_77 = 0; _77 < _74.nomes.length; _77++) { if (_74.nomes[_77].toLowerCase().indexOf(_75) >= 0) { _76.familias.push({ familia: _74.nomes[_77], estilos: _74.fams[_74.nomes[_77]] }); } }
}
try { _78 = app.activeDocument; } catch (e) { _78 = null; }
if (_78 && !_75) {
var _79 = fontesDoDocumento(_78), _7a = [];
for (_77 = 0; _77 < _79.length; _77++) { if (!_74.ps[_79[_77]]) { _7a.push(_79[_77]); } }
_76.documento = { usadas: _79, faltando: _7a };
}
return _76;
};
am.trocarTexto = function (_7b, _7c, _7d) {
_7d = _7d || {};
var _7e = docAtivo(), _7f = camada(_7b, _7e);
if (tipoCamada(_7f) !== 'texto') { throw new Error('A camada "' + _7f.name + '" não é de texto (é ' + tipoCamada(_7f) + ').'); }
if (_7d.fonte) {
var _7g = listaFontes();
if (!_7g.ps[_7d.fonte]) { throw new Error('A fonte "' + _7d.fonte + '" não está instalada (use o nome PostScript que o ps_fontes mostra).'); }
}
var _7h = _7d.cor ? am.cor(_7d.cor) : null, _7i = textoAM(_7f);
if (_7i.estilos > 1 && !_7d.estiloUnico) {
throw new Error('A camada "' + _7f.name + '" tem ' + _7i.estilos + ' estilos misturados (cores/fontes/tamanhos). Trocar o texto deixaria tudo com o estilo do primeiro caractere. Separe em camadas com ps_run_jsx, ou chame de novo com estilo_unico true se ficar com um estilo só.');
}
return historico('texto "' + _7f.name + '"', function () {
var _7j = _7f.textItem;
_7j.contents = String(_7c).replace(/\r\n|\n/g, '\r');
if (_7d.fonte) { _7j.font = _7d.fonte; }
if (_7d.tamanho > 0) { _7j.size = new UnitValue(Number(_7d.tamanho) / _7i.escala, 'pt'); }
if (_7h) { _7j.color = _7h; }
if (_7d.caixaAlta) { try { _7j.capitalization = TextCase.ALLCAPS; } catch (e) {} }
var _7k = caixa(_7f), _7l = infoTexto(_7f);
return { id: idDe(_7f), nome: _7f.name, texto: _7l.conteudo, fonte: _7l.fonte, tamanho: _7l.tamanho, cor: _7l.cor, caixa: { x: Math.round(_7k.x), y: Math.round(_7k.y), l: Math.round(_7k.l), a: Math.round(_7k.a) } };
});
};
function colocarArquivo(_7m) {
var _7n = new File(_7m);
if (!_7n.exists) { throw new Error('Arquivo não encontrado: ' + _7m); }
var _7o = new ActionDescriptor();
_7o.putPath(cTID('null'), _7n);
_7o.putEnumerated(cTID('FTcs'), cTID('QCSt'), cTID('Qcsa'));
var _7p = new ActionDescriptor();
_7p.putUnitDouble(cTID('Hrzn'), cTID('#Pxl'), 0); _7p.putUnitDouble(cTID('Vrtc'), cTID('#Pxl'), 0);
_7o.putObject(cTID('Ofst'), cTID('Ofst'), _7p);
executeAction(cTID('Plc '), _7o, DialogModes.NO);
return app.activeDocument.activeLayer;
}
function mascararNaCaixa(_7q, _7r, _7s) {
selecionar(_7r);
_7q.selection.select([[_7s.x, _7s.y], [_7s.x2, _7s.y], [_7s.x2, _7s.y2], [_7s.x, _7s.y2]]);
try {
var _7t = new ActionDescriptor(), _7u = new ActionReference();
_7t.putClass(cTID('Nw  '), cTID('Chnl'));
_7u.putEnumerated(cTID('Chnl'), cTID('Chnl'), cTID('Msk '));
_7t.putReference(cTID('At  '), _7u);
_7t.putEnumerated(cTID('Usng'), cTID('UsrM'), cTID('RvlS'));
executeAction(cTID('Mk  '), _7t, DialogModes.NO);
} finally { try { _7q.selection.deselect(); } catch (e) {} }
}
function nomeDoArquivo(_7v) { return semExtensao(decodeURI(new File(_7v).name)); }
function colocar(_7w, _7x, _7y, _7z, _80, _81) {
var _82, _83, _84 = px(_7w.width), _85 = px(_7w.height);
if (_7z === 'conteudo') {
if (!_7y || tipoCamada(_7y) !== 'smart') { throw new Error('O modo "conteudo" só funciona numa camada Smart Object.'); }
selecionar(_7y);
var _86 = new ActionDescriptor();
_86.putPath(cTID('null'), new File(_7x));
executeAction(sTID('placedLayerReplaceContents'), _86, DialogModes.NO);
_83 = _7w.activeLayer;
_82 = caixa(_83);
return { camada: _83.name, id: idDe(_83), modo: _7z, caixa: { x: Math.round(_82.x), y: Math.round(_82.y), l: Math.round(_82.l), a: Math.round(_82.a) } };
}
if (_7y && _7z === 'recorte') {
var _87 = false; try { _87 = _7y.isBackgroundLayer; } catch (eB) {}
if (_87 || _7y.typename === 'LayerSet') { throw new Error('Não dá para recortar dentro de "' + _7y.name + '" (é ' + (_87 ? 'o Fundo travado' : 'um grupo') + '). Use o modo "substituir" ou mire a forma/foto da moldura.'); }
}
if (_7y && _7z !== 'novo') {
_82 = caixaNaTela(_7y, _7w);
if (!_82) { throw new Error('A camada alvo "' + _7y.name + '" está vazia ou fora da tela.'); }
selecionar(_7y);
} else {
_82 = { x: 0, y: 0, x2: _84, y2: _85, l: _84, a: _85 };
try { selecionar(_7w.layers[0]); } catch (e0) {}
}
_83 = colocarArquivo(_7x);
if (_7y && _7z !== 'novo') { try { _83.move(_7y, ElementPlacement.PLACEBEFORE); } catch (eM) {} }
else { try { _83.move(_7w, ElementPlacement.PLACEATBEGINNING); } catch (eM2) {} }
encaixar(_83, _82.x, _82.y, _82.l, _82.a, _80 === 'caber' ? 'caber' : 'cobrir');
if (_7z === 'recorte' && _7y) { _83.grouped = true; }
else {
var _88 = false; try { _88 = _7y && _7y.typename === 'ArtLayer' && _7y.grouped; } catch (eR) {}
if (_88 && _7z !== 'novo') { try { _83.grouped = true; } catch (eG) {} }
if (_7y && _7z !== 'novo' && _80 !== 'caber') { try { mascararNaCaixa(_7w, _83, _82); } catch (eK) {} }
}
if (_7z === 'substituir' && _7y) { try { _7y.visible = false; } catch (eV) {} }
_83.name = _81 || ('Arcano · ' + nomeDoArquivo(_7x));
var _89 = caixa(_83);
return { camada: _83.name, id: idDe(_83), modo: _7z, original: _7y ? _7y.name : null, originalDesligada: _7z === 'substituir' && !!_7y, caixa: { x: Math.round(_89.x), y: Math.round(_89.y), l: Math.round(_89.l), a: Math.round(_89.a) } };
}
am.colocarImagem = function (_8a, _8b, _8c, _8d, _8e) {
var _8f = docAtivo();
_8c = /^(substituir|acima|recorte|conteudo|novo)$/.test(_8c) ? _8c : 'substituir';
var _8g = _8b ? camada(_8b, _8f) : null;
if (!_8g && (_8c === 'conteudo' || _8c === 'recorte')) { throw new Error('Diga qual camada (id ou nome) para o modo "' + _8c + '".'); }
return historico('imagem ' + nomeDoArquivo(_8a), function () { return colocar(_8f, _8a, _8g, _8g ? _8c : 'novo', _8d, _8e); });
};
am.abrirArquivo = function (_8h) {
var _8i = new File(_8h);
if (!_8i.exists) { throw new Error('Arquivo não encontrado: ' + _8h); }
var _8j = app.open(_8i), _8k = { documento: _8j.name, id: idDe(_8j), largura: Math.round(px(_8j.width)), altura: Math.round(px(_8j.height)), camadas: 0 };
try { _8k.camadas = todas(_8j).length; } catch (e) {}
try {
var _8l = listaFontes(), _8m = fontesDoDocumento(_8j), _8n = [], _8o;
for (_8o = 0; _8o < _8m.length; _8o++) { if (!_8l.ps[_8m[_8o]]) { _8n.push(_8m[_8o]); } }
_8k.fontesFaltando = _8n;
} catch (e2) {}
return _8k;
};
function infoIA(_8p, _8q) {
var _8r = { comp: _8p.name, compId: idDe(_8p), largura: Math.round(px(_8p.width)), altura: Math.round(px(_8p.height)), tempo: 0, duracao: 0, projeto: caminhoDoc(_8p), camada: null };
if (_8q) {
var _8s = null;
try { _8s = caixaNaTela(_8q, _8p); } catch (e) {}
_8r.camada = { indice: idDe(_8q), nome: _8q.name, tipo: tipoCamada(_8q), temFonte: temImagem(_8q) && !!_8s, arquivo: null, largura: _8s ? _8s.l : 0, altura: _8s ? _8s.a : 0 };
}
return _8r;
}
am.camadaIA = function () {
var _8t = docAtivo(), _8u = null;
try { _8u = _8t.activeLayer; } catch (e) { _8u = null; }
return infoIA(_8t, _8u);
};
am.camadaIAAlvo = function (_8v, _8w) {
var _8x = _8v ? docPorId(_8v) : docAtivo(), _8y = null;
if (_8w !== undefined && _8w !== null && _8w !== '') { _8y = camada(_8w, _8x); }
else { try { _8y = _8x.activeLayer; } catch (e) { _8y = null; } }
return infoIA(_8x, _8y);
};
am.exportarImagemIA = function (_8z, _90, _91, _92) {
var _93 = docPorId(_8z), _94 = null, _95 = null, _96 = new File(_92), _97, _98;
try { _94 = app.activeDocument; } catch (e0) {}
if (_96.exists) { _96.remove(); }
try {
if (_91 === 'frame') { _95 = copiaAchatada(_93, '__arcano_ia'); }
else {
var _99 = camada(_90, _93);
if (!temImagem(_99)) { throw new Error('A camada "' + _99.name + '" não tem imagem própria (texto ou ajuste). Use origem "documento".'); }
_95 = copiaDaCamada(_93, _99).doc;
}
paraRGB8(_95); reduzir(_95, 2560); salvarPNG(_95, _92);
_97 = Math.round(px(_95.width)); _98 = Math.round(px(_95.height));
} finally {
if (_95) { fechar(_95); }
try { ativar(_94 || _93); } catch (e1) {}
}
return { tmpId: null, largura: _97, altura: _98 };
};
am.removerTempIA = function () { return true; };
function definirPincelDeImagem(_9a, _9b) {
var _9c = null; try { _9c = app.activeDocument; } catch (e0) {}
var _9d = app.open(_9a), _9e = new SolidColor(), _9f = new SolidColor();
_9e.rgb.red = 0; _9e.rgb.green = 0; _9e.rgb.blue = 0; _9f.rgb.red = 255; _9f.rgb.green = 255; _9f.rgb.blue = 255;
try {
if (_9d.mode !== DocumentMode.RGB) { _9d.changeMode(ChangeMode.RGB); }
var _9g = Math.max(px(_9d.width), px(_9d.height));
if (_9g > 2500) { _9d.resizeImage(UnitValue(px(_9d.width) * 2500 / _9g, 'px'), UnitValue(px(_9d.height) * 2500 / _9g, 'px'), null, ResampleMethod.BICUBIC); }
var _9h = _9d.activeLayer;
if (!_9h.isBackgroundLayer) {
_9d.activeLayer = _9h;
selecionarTransparencia();
var _9i = _9d.artLayers.add();
_9d.selection.fill(_9e);
_9d.selection.deselect();
_9h.visible = false;
var _9j = _9d.artLayers.add();
_9j.move(_9i, ElementPlacement.PLACEAFTER);
_9d.activeLayer = _9j; _9d.selection.selectAll(); _9d.selection.fill(_9f); _9d.selection.deselect();
_9h.remove();
}
_9d.flatten();
_9d.selection.selectAll();
var _9k = new ActionDescriptor(), _9l = new ActionReference(), _9m = new ActionReference();
_9l.putClass(cTID('Brsh')); _9k.putReference(cTID('null'), _9l);
_9k.putString(cTID('Nm  '), _9b);
_9m.putProperty(cTID('Prpr'), sTID('selection')); _9m.putEnumerated(cTID('Dcmn'), cTID('Ordn'), cTID('Trgt'));
_9k.putReference(cTID('Usng'), _9m);
executeAction(cTID('Mk  '), _9k, DialogModes.NO);
} finally {
try { _9d.close(SaveOptions.DONOTSAVECHANGES); } catch (eC) {}
try { if (_9c) { app.activeDocument = _9c; } } catch (eA) {}
}
return { tipo: 'pincel', nome: _9b };
}
am.usarBibliotecaPS = function (_9n, _9o, _9p) {
var _9q = new File(_9n);
if (!_9q.exists) { throw new Error('Arquivo não encontrado: ' + _9n); }
var _9r = String((/\.([a-z0-9]+)$/i.exec(_9n) || ['', ''])[1]).toLowerCase();
if (/^(abr|pat|asl|grd|atn|aco|csh)$/.test(_9r)) { app.load(_9q); return { tipo: 'preset', ext: _9r }; }
if (_9p && /^(png|jpe?g|webp|psd)$/.test(_9r)) { return definirPincelDeImagem(_9q, _9o || nomeDoArquivo(_9n)); }
var _9s = null;
try { _9s = app.activeDocument; } catch (e) { _9s = null; }
if (!_9s) { var _9t = app.open(_9q); return { tipo: 'aberto', documento: _9t.name }; }
return historico('biblioteca ' + _9o, function () {
var _9u = colocar(_9s, _9n, null, 'novo', 'caber', _9o || nomeDoArquivo(_9n));
_9u.tipo = 'colocado';
return _9u;
});
};
function selecionarTransparencia() {
var _9v = new ActionDescriptor(), _9w = new ActionReference(), _9x = new ActionReference();
_9w.putProperty(cTID('Chnl'), cTID('fsel')); _9v.putReference(cTID('null'), _9w);
_9x.putEnumerated(cTID('Chnl'), cTID('Chnl'), cTID('Trsp')); _9v.putReference(cTID('T   '), _9x);
executeAction(cTID('setd'), _9v, DialogModes.NO);
}
am.exportarParaUpscale = function (_9y, _9z, _a0, _a1) {
var _a2 = docPorId(_9y), _a3 = null, _a4 = null, _a5 = new File(_a0), _a6, _a7, _a8, _a9 = false;
try { _a3 = app.activeDocument; } catch (e0) {}
if (_a5.exists) { _a5.remove(); }
try {
_a8 = camada(_9z, _a2);
if (!temImagem(_a8)) { throw new Error('A camada "' + _a8.name + '" não tem imagem (texto ou ajuste). Selecione a foto ou imagem.'); }
_a4 = copiaDaCamada(_a2, _a8).doc;
try {
selecionarTransparencia();
var _aa = _a4.selection.bounds, _ab = px(_a4.width), _ac = px(_a4.height);
_a9 = !(_a4.selection.solid && px(_aa[0]) <= 0 && px(_aa[1]) <= 0 && px(_aa[2]) >= _ab && px(_aa[3]) >= _ac);
} catch (eT) { _a9 = false; }
try { _a4.selection.deselect(); } catch (eD) {}
if (_a1 === 'site') { _a1 = Math.max(px(_a4.width), px(_a4.height)) > 2000 ? 1536 : 0; }
paraRGB8(_a4); if (_a1 !== 0) { reduzir(_a4, _a1 || 1024); }
try { _a4.flatten(); } catch (eF) {}
salvarJPG(_a4, _a0, 11);
_a6 = Math.round(px(_a4.width)); _a7 = Math.round(px(_a4.height));
} finally {
if (_a4) { fechar(_a4); }
try { ativar(_a3 || _a2); } catch (e1) {}
}
return { largura: _a6, altura: _a7, camada: _a8.name, id: idDe(_a8), transparente: _a9 };
};
am.colocarResultadoIA = function (_ad, _ae, _af, _ag) {
var _ah = docPorId(_ad), _ai = camada(_ae, _ah);
ativar(_ah);
return historico(_ag, function () { return colocar(_ah, _af, _ai, 'substituir', 'caber', _ag); });
};
am.colocarUpscale = function (_aj, _ak, _al, _am, _an) {
var _ao = docPorId(_aj), _ap = camada(_ak, _ao);
ativar(_ao);
return historico('Upscale Arcano', function () {
var _aq = colocar(_ao, _al, _ap, 'substituir', 'cobrir', _am), _ar = camada(_aq.id, _ao);
_aq.mascara = 'caixa';
if (_an) {
try {
selecionar(_ar);
try {
var _as = new ActionDescriptor(), _at = new ActionReference();
_at.putEnumerated(cTID('Chnl'), cTID('Chnl'), cTID('Msk ')); _as.putReference(cTID('null'), _at);
executeAction(cTID('Dlt '), _as, DialogModes.NO);
} catch (eSem) {}
selecionar(_ap); selecionarTransparencia(); selecionar(_ar);
var _au = new ActionDescriptor(), _av = new ActionReference();
_au.putClass(cTID('Nw  '), cTID('Chnl'));
_av.putEnumerated(cTID('Chnl'), cTID('Chnl'), cTID('Msk '));
_au.putReference(cTID('At  '), _av);
_au.putEnumerated(cTID('Usng'), cTID('UsrM'), cTID('RvlS'));
executeAction(cTID('Mk  '), _au, DialogModes.NO);
_aq.mascara = 'recorte';
} catch (eM) { _aq.mascara = 'caixa'; }
try { _ao.selection.deselect(); } catch (eDs) {}
try { selecionar(_ar); } catch (eS) {}
}
return _aq;
});
};
am.importarImagemIA = function (_aw, _ax, _ay, _az, _b0) {
var _b1 = docPorId(_aw), _b2 = null;
ativar(_b1);
if (_ax !== null && _ax !== undefined && _ax !== '') { try { _b2 = camada(_ax, _b1); } catch (e) { _b2 = null; } }
if (!_b2 && _ay) { try { _b2 = camada(_ay, _b1); } catch (e2) { _b2 = null; } }
var _b3 = historico('imagem da IA', function () {
return _b2 ? colocar(_b1, _az, _b2, 'acima', 'cobrir', _b0) : colocar(_b1, _az, null, 'novo', 'caber', _b0);
});
var _b4 = caixa(_b1.activeLayer);
return { camada: _b3.camada, id: _b3.id, indice: _b3.id, comp: _b1.name, largura: Math.round(_b4.l), altura: Math.round(_b4.a), original: _b2 ? _b2.name : null };
};
am.importarWeb = function (_b5, _b6, _b7) {
if (!_b7) { return {}; }
if (/\.(mp4|mov|webm|m4v|avi)$/i.test(_b5)) { throw new Error('Vídeo não vai para o documento do Photoshop: só imagens.'); }
var _b8 = docAtivo();
return historico('imagem da internet', function () {
var _b9 = px(_b8.width), _ba = px(_b8.height);
try { selecionar(_b8.layers[0]); } catch (e0) {}
var _bb = colocarArquivo(_b5);
try { _bb.move(_b8, ElementPlacement.PLACEATBEGINNING); } catch (eM) {}
encaixar(_bb, _b9 * 0.1, _ba * 0.1, _b9 * 0.8, _ba * 0.8, 'caber');
_bb.name = 'Web · ' + nomeDoArquivo(_b5);
var _bc = caixa(_bb);
return { camada: _bb.name, id: idDe(_bb), documento: _b8.name, caixa: { x: Math.round(_bc.x), y: Math.round(_bc.y), l: Math.round(_bc.l), a: Math.round(_bc.a) } };
});
};
am.exportarParaSeparar = function (_bd, _be, _bf) {
var _bg = docPorId(_bd), _bh = null, _bi = null, _bj = new File(_bf), _bk, _bl, _bm, _bn, _bo;
try { _bh = app.activeDocument; } catch (e0) {}
if (_bj.exists) { _bj.remove(); }
try {
_bk = camada(_be, _bg);
if (!temImagem(_bk)) { throw new Error('A camada "' + _bk.name + '" não tem imagem própria (texto ou ajuste). Selecione uma foto, arte, smart object ou grupo.'); }
_bl = copiaDaCamada(_bg, _bk);
_bi = _bl.doc;
paraRGB8(_bi); reduzir(_bi, 2560);
_bm = px(_bi.width); _bn = px(_bi.height);
if (_bm * _bn < 262144) {
_bo = Math.sqrt(262144 / (_bm * _bn)) * 1.02;
_bi.resizeImage(new UnitValue(Math.ceil(_bm * _bo), 'px'), new UnitValue(Math.ceil(_bn * _bo), 'px'), undefined, ResampleMethod.BICUBIC);
}
salvarPNG(_bi, _bf);
_bm = Math.round(px(_bi.width)); _bn = Math.round(px(_bi.height));
} finally {
if (_bi) { fechar(_bi); }
try { ativar(_bh || _bg); } catch (e1) {}
}
return { largura: _bm, altura: _bn, camada: _bk.name, id: idDe(_bk), documento: _bg.name, documentoId: idDe(_bg), projeto: caminhoDoc(_bg), caixa: { x: _bl.caixa.x, y: _bl.caixa.y, l: _bl.caixa.l, a: _bl.caixa.a } };
};
am.montarCamadas = function (_bp, _bq, _br, _bs) {
var _bt = docPorId(_bp);
ativar(_bt);
var _bu = null;
if (_bq !== null && _bq !== undefined && _bq !== '') { try { _bu = camada('id:' + _bq, _bt); } catch (eC) { _bu = null; } }
return historico('separar em camadas', function () {
var _bv, _bw, _bx, _by, _bz = [];
if (_bu) { selecionar(_bu); } else { try { selecionar(_bt.layers[0]); } catch (eT) {} }
_bv = _bt.layerSets.add();
_bv.name = String(_bs || 'Camadas').slice(0, 100);
if (_bu) { try { _bv.move(_bu, ElementPlacement.PLACEBEFORE); } catch (eG) {} }
else { try { _bv.move(_bt, ElementPlacement.PLACEATBEGINNING); } catch (eG2) {} }
for (_bw = 0; _bw < _br.length; _bw++) {
_bx = _br[_bw];
try { selecionar(_bv.layers.length ? _bv.layers[0] : _bv); } catch (eS) {}
_by = colocarArquivo(_bx.arquivo);
if (_bv.layers.length && idDe(_bv.layers[0]) !== idDe(_by)) { try { _by.move(_bv.layers[0], ElementPlacement.PLACEBEFORE); } catch (eM) {} }
else if (!_bv.layers.length || idDe(_by.parent) !== idDe(_bv)) { try { _by.move(_bv, ElementPlacement.INSIDE); } catch (eM2) { try { _by.move(_bv, ElementPlacement.PLACEATBEGINNING); } catch (eM3) {} } }
caixaExata(_by, Number(_bx.x), Number(_bx.y), Number(_bx.w), Number(_bx.h));
_by.name = String(_bx.nome || ('Camada ' + (_bw + 1))).slice(0, 100);
_bz.push({ id: idDe(_by), nome: _by.name });
}
if (_bu) { try { _bu.visible = false; } catch (eV) {} }
_bz.reverse();
return { grupo: _bv.name, grupoId: idDe(_bv), documento: _bt.name, original: _bu ? _bu.name : null, originalId: _bu ? idDe(_bu) : null, camadas: _bz };
});
};
am.projetoAtual = function () {
var _c0 = null;
try { _c0 = app.activeDocument; } catch (e) { _c0 = null; }
return { projeto: _c0 ? caminhoDoc(_c0) : null, documento: _c0 ? _c0.name : null };
};
am.projectInfo = function () {
var _c1 = [], _c2, _c3 = null;
for (_c2 = 0; _c2 < app.documents.length; _c2++) { _c1.push(app.documents[_c2].name); }
try { _c3 = app.activeDocument.name; } catch (e) {}
return { versao: app.version, idioma: (function () { try { return app.locale; } catch (e2) { return '?'; } })(), documentos: _c1, ativo: _c3 };
};
am.testeEscrita = function (_c4) {
var _c5 = new File(_c4);
if (!_c5.open('w')) { throw new Error('O Photoshop bloqueou a gravação de arquivos'); }
_c5.write('ok');
_c5.close();
_c5.remove();
return 'OK';
};
var SEM_AMBIENTE = { projetoAtual: true, projectInfo: true, testeEscrita: true, pastaDocumentos: true };
var avisosDesenho = [];
function avisar(_c6) { var _c7; for (_c7 = 0; _c7 < avisosDesenho.length; _c7++) { if (avisosDesenho[_c7] === _c6) { return; } } avisosDesenho.push(_c6); }
am.avisos = function () { var _c8 = avisosDesenho; avisosDesenho = []; return _c8; };
function rgbDe(_c9) { var _ca = am.cor(_c9); return { r: _ca.rgb.red, g: _ca.rgb.green, b: _ca.rgb.blue, c: _ca }; }
function ptDe(_cb, _cc) { var _cd = 72; try { _cd = _cb.resolution; } catch (e) {} return Number(_cc) * 72 / (_cd || 72); }
function noTopo(_ce, _cf) {
if (!_cf) { return _ce; }
if (_cf.typename === 'Document') { try { _ce.move(_cf, ElementPlacement.PLACEATBEGINNING); } catch (e0) {} return _ce; }
try { _ce.move(_cf, ElementPlacement.PLACEATBEGINNING); return _ce; } catch (e1) {}
try { _ce.move(_cf, ElementPlacement.INSIDE); } catch (e2) {}
return _ce;
}
function nomear(_cg, _ch, _ci) { if (_ch) { _cg.name = String(_ch); } if (_ci !== undefined && _ci !== null) { _cg.opacity = Number(_ci); } return _cg; }
function ptsRet(_cj, _ck, _cl, _cm) { return [[_cj, _ck], [_cj + _cl, _ck], [_cj + _cl, _ck + _cm], [_cj, _ck + _cm]]; }
function ptsRetRedondo(_cn, _co, _cp, _cq, _cr) {
_cr = Math.max(0, Math.min(Number(_cr) || 0, _cp / 2, _cq / 2));
if (!_cr) { return ptsRet(_cn, _co, _cp, _cq); }
var _cs = [], _ct = 8, _cu = [[_cn + _cp - _cr, _co + _cr, -Math.PI / 2], [_cn + _cp - _cr, _co + _cq - _cr, 0], [_cn + _cr, _co + _cq - _cr, Math.PI / 2], [_cn + _cr, _co + _cr, Math.PI]], _cv, _cw, _cx;
for (_cv = 0; _cv < 4; _cv++) { for (_cw = 0; _cw <= _ct; _cw++) { _cx = _cu[_cv][2] + (Math.PI / 2) * _cw / _ct; _cs.push([_cu[_cv][0] + _cr * Math.cos(_cx), _cu[_cv][1] + _cr * Math.sin(_cx)]); } }
return _cs;
}
function ptsElipse(_cy, _cz, _d0, _d1) { var _d2 = [], _d3 = 72, _d4, _d5; for (_d4 = 0; _d4 < _d3; _d4++) { _d5 = 2 * Math.PI * _d4 / _d3; _d2.push([_cy + _d0 / 2 + (_d0 / 2) * Math.cos(_d5), _cz + _d1 / 2 + (_d1 / 2) * Math.sin(_d5)]); } return _d2; }
function grupoDe(_d6) { return _d6 || docAtivo(); }
function camadaPixel(_d7, _d8) {
var _d9 = docAtivo(), _da;
_da = (_d7 && _d7.typename === 'LayerSet') ? _d7.artLayers.add() : _d9.artLayers.add();
_da.name = _d8 || 'Forma';
return noTopo(_da, _d7);
}
am.arteNova = function (_db, _dc, _dd, _de) {
var _df = app.documents.add(new UnitValue(Number(_dc), 'px'), new UnitValue(Number(_dd), 'px'), 72, String(_db || 'Arte Arcano'), NewDocumentMode.RGB, DocumentFill.WHITE);
if (_de) { try { _df.selection.selectAll(); _df.selection.fill(am.cor(_de)); _df.selection.deselect(); } catch (e) {} }
return _df;
};
am.grupo = function (_dg, _dh) {
var _di = docAtivo(), _dj = (_dh && _dh.typename === 'LayerSet') ? _dh.layerSets.add() : _di.layerSets.add();
_dj.name = String(_dg || 'Grupo');
return noTopo(_dj, _dh);
};
am.carrossel = function (_dk, _dl, _dm, _dn, _do) {
_dl = Math.max(1, Math.min(20, Number(_dl) || 1)); _dm = Number(_dm) || 1080; _dn = Number(_dn) || 1350;
var _dp = am.arteNova(_dk || 'Carrossel', _dm * _dl, _dn, _do), _dq = [], _dr, _ds;
for (_dr = _dl; _dr >= 1; _dr--) { _ds = _dp.layerSets.add(); _ds.name = 'Slide ' + (_dr < 10 ? '0' : '') + _dr; }
for (_dr = 0; _dr < _dp.layerSets.length; _dr++) { _dq.push(idDe(_dp.layerSets[_dr])); }
$.global.__amCarrossel = { doc: idDe(_dp), n: _dl, w: _dm, h: _dn };
return { documento: _dp.name, slides: _dl, largura: _dm, altura: _dn, grupos: _dq };
};
function infoCarrossel() {
var _dt = $.global.__amCarrossel;
if (!_dt) {
try {
var _du = app.activeDocument, _dv = 0, _dw;
for (_dw = 0; _dw < _du.layerSets.length; _dw++) { if (/^Slide \d+$/.test(_du.layerSets[_dw].name)) { _dv++; } }
if (_dv > 0) {
var _dx = Number(_du.height.as('px')), _dy = Math.round(Number(_du.width.as('px')) / _dv);
_dt = $.global.__amCarrossel = { doc: idDe(_du), n: _dv, w: _dy, h: _dx };
}
} catch (eC) {}
}
if (!_dt) { throw new Error('Nenhum carrossel criado nesta sessão: use __am.carrossel(nome, n, largura, altura) primeiro (ou ative o documento do carrossel).'); }
return _dt;
}
am.slide = function (_dz) {
var _e0 = infoCarrossel(), _e1 = docPorId(_e0.doc), _e2 = 'Slide ' + (_dz + 1 < 10 ? '0' : '') + (_dz + 1), _e3;
for (_e3 = 0; _e3 < _e1.layerSets.length; _e3++) { if (_e1.layerSets[_e3].name === _e2) { return _e1.layerSets[_e3]; } }
throw new Error('Não achei o grupo "' + _e2 + '".');
};
am.slideX = function (_e4) { return infoCarrossel().w * _e4; };
function formaVetor(_e5, _e6, _e7, _e8, _e9, _ea, _eb, _ec) {
var _ed = rgbDe(_ea), _ee = new ActionDescriptor(), _ef = new ActionReference(), _eg = new ActionDescriptor(), _eh = new ActionDescriptor(), _ei = new ActionDescriptor(), _ej = new ActionDescriptor();
_ef.putClass(sTID('contentLayer')); _ee.putReference(cTID('null'), _ef);
_ei.putDouble(cTID('Rd  '), _ed.r); _ei.putDouble(cTID('Grn '), _ed.g); _ei.putDouble(cTID('Bl  '), _ed.b);
_eh.putObject(cTID('Clr '), cTID('RGBC'), _ei);
_eg.putObject(cTID('Type'), sTID('solidColorLayer'), _eh);
if (_ec) { _ej.putInteger(sTID('unitValueQuadVersion'), 1); }
_ej.putUnitDouble(cTID('Top '), cTID('#Pxl'), _e7); _ej.putUnitDouble(cTID('Left'), cTID('#Pxl'), _e6);
_ej.putUnitDouble(cTID('Btom'), cTID('#Pxl'), _e7 + _e9); _ej.putUnitDouble(cTID('Rght'), cTID('#Pxl'), _e6 + _e8);
if (_e5 !== 'elipse' && _eb > 0 && _ec) {
_ej.putUnitDouble(sTID('topRight'), cTID('#Pxl'), _eb); _ej.putUnitDouble(sTID('topLeft'), cTID('#Pxl'), _eb);
_ej.putUnitDouble(sTID('bottomLeft'), cTID('#Pxl'), _eb); _ej.putUnitDouble(sTID('bottomRight'), cTID('#Pxl'), _eb);
}
_eg.putObject(cTID('Shp '), _e5 === 'elipse' ? cTID('Elps') : cTID('Rctn'), _ej);
_ee.putObject(cTID('Usng'), sTID('contentLayer'), _eg);
executeAction(cTID('Mk  '), _ee, DialogModes.NO);
return app.activeDocument.activeLayer;
}
am.forma = function (_ek, _el, _em, _en, _eo, _ep, _eq, _er) {
_er = _er || {}; _em = Number(_em); _en = Number(_en); _eo = Number(_eo); _ep = Number(_ep);
var _es = docAtivo(), _et = Number(_er.raio) || 0, _eu = null;
try { if (_ek) { selecionar(_ek.typename === 'LayerSet' && _ek.layers.length ? _ek.layers[0] : _ek); } } catch (e0) {}
try { _eu = formaVetor(_el, _em, _en, _eo, _ep, _eq, _et, true); } catch (e1) {
try { _eu = formaVetor(_el, _em, _en, _eo, _ep, _eq, 0, false); if (_et > 0) { avisar('Este Photoshop não aceitou canto arredondado em forma vetorial: o canto saiu reto.'); } } catch (e2) { _eu = null; }
}
if (!_eu) {
_eu = camadaPixel(_ek, _er.nome || 'Forma');
_es.selection.select(_el === 'elipse' ? ptsElipse(_em, _en, _eo, _ep) : ptsRetRedondo(_em, _en, _eo, _ep, _et));
_es.selection.fill(am.cor(_eq)); _es.selection.deselect();
avisar('Formas saíram em pixels (o Photoshop recusou a camada de forma).');
}
noTopo(_eu, _ek);
return nomear(_eu, _er.nome || (_el === 'elipse' ? 'Elipse' : 'Retângulo'), _er.op);
};
am.borda = function (_ev, _ew, _ex, _ey, _ez, _f0, _f1, _f2) {
_f2 = _f2 || {}; var _f3 = docAtivo(), _f4 = camadaPixel(_ev, _f2.nome || 'Contorno');
_f3.selection.select(_f2.tipo === 'elipse' ? ptsElipse(Number(_ew), Number(_ex), Number(_ey), Number(_ez)) : ptsRetRedondo(Number(_ew), Number(_ex), Number(_ey), Number(_ez), _f2.raio));
_f3.selection.stroke(am.cor(_f0), Math.max(1, Number(_f1) || 2), StrokeLocation.INSIDE); _f3.selection.deselect();
return nomear(_f4, null, _f2.op);
};
am.sombra = function (_f5, _f6, _f7, _f8, _f9, _fa) {
_fa = _fa || {}; var _fb = docAtivo(), _fc = camadaPixel(_f5, _fa.nome || 'Sombra'), _fd = _fa.dy === undefined ? 24 : Number(_fa.dy);
_fb.selection.select(ptsRetRedondo(Number(_f6) + 8, Number(_f7) + _fd, Number(_f8) - 16, Number(_f9), _fa.raio));
_fb.selection.fill(am.cor(_fa.cor || '#000000')); _fb.selection.deselect();
try { _fc.applyGaussianBlur(_fa.desfoque === undefined ? 36 : Number(_fa.desfoque)); } catch (e) {}
_fc.opacity = _fa.op === undefined ? 30 : Number(_fa.op);
return _fc;
};
am.fonte = function (_fe) {
var _ff = listaFontes(), _fg;
if (!(_fe instanceof Array)) { _fe = [_fe]; }
for (_fg = 0; _fg < _fe.length; _fg++) { if (_fe[_fg] && _ff.ps[_fe[_fg]]) { return _fe[_fg]; } }
avisar('Fonte não instalada: ' + _fe.join(', ') + '. Ficou a padrão do Photoshop: troque por uma instalada (ps_fontes).');
return null;
};
am.texto = function (_fh, _fi, _fj, _fk, _fl, _fm, _fn) {
_fn = _fn || {}; var _fo = docAtivo(), _fp = (_fh && _fh.typename === 'LayerSet') ? _fh.artLayers.add() : _fo.artLayers.add(), _fq, _fr, _fs;
noTopo(_fp, _fh);
_fp.kind = LayerKind.TEXT; _fq = _fp.textItem;
if (_fn.largura) { _fq.kind = TextType.PARAGRAPHTEXT; _fq.width = new UnitValue(Number(_fn.largura), 'px'); _fq.height = new UnitValue(Number(_fn.altura) || Number(_fl) * 12, 'px'); }
_fq.contents = String(_fi).replace(/\n/g, '\r');
_fr = _fn.fonte ? am.fonte(_fn.fonte) : null; if (_fr) { _fq.font = _fr; }
_fq.size = new UnitValue(ptDe(_fo, _fl), 'pt');
_fq.color = am.cor(_fm || '#FFFFFF');
if (_fn.tr !== undefined) { _fq.tracking = Number(_fn.tr); }
if (_fn.entrelinha) { _fq.useAutoLeading = false; _fq.leading = new UnitValue(ptDe(_fo, _fn.entrelinha), 'pt'); }
if (_fn.caixaAlta) { _fq.capitalization = TextCase.ALLCAPS; }
if (_fn.alinhar === 'centro') { _fq.justification = Justification.CENTER; } else if (_fn.alinhar === 'dir') { _fq.justification = Justification.RIGHT; }
_fq.position = [new UnitValue(Number(_fj), 'px'), new UnitValue(Number(_fk) + Number(_fl), 'px')];
_fs = caixa(_fp);
if (_fs.a > 0) { _fp.translate(new UnitValue(0, 'px'), new UnitValue(Number(_fk) - _fs.y, 'px')); }
return nomear(_fp, _fn.nome || String(_fi).replace(/[\r\n]+/g, ' ').slice(0, 40), _fn.op);
};
am.linha = function (_ft, _fu, _fv, _fw, _fx, _fy) {
_fy = _fy || {}; var _fz = Number(_fu), _g0 = _fy.espaco === undefined ? Number(_fx) * 0.24 : Number(_fy.espaco), _g1 = [], _g2, _g3, _g4, _g5, _g6, _g7;
for (_g2 = 0; _g2 < _fw.length; _g2++) {
_g3 = typeof _fw[_g2] === 'string' ? { t: _fw[_g2] } : _fw[_g2];
_g6 = _g3.fundo ? Number(_fx) * 0.12 : 0;
_g4 = am.texto(_ft, _g3.t, _fz + _g6, _fv, _fx, _g3.cor || _fy.cor || '#FFFFFF', { fonte: _g3.fonte || _fy.fonte, tr: _g3.tr === undefined ? _fy.tr : _g3.tr, caixaAlta: _g3.caixaAlta || _fy.caixaAlta });
_g5 = caixa(_g4); _g4.translate(new UnitValue(_fz + _g6 - _g5.x, 'px'), new UnitValue(0, 'px')); _g5 = caixa(_g4);
if (_g3.fundo) {
_g7 = am.forma(_ft, 'ret', _g5.x - _g6, _g5.y - _g6 * 0.8, _g5.l + _g6 * 2, _g5.a + _g6 * 1.6, _g3.fundo, { nome: 'Destaque', raio: _g3.raio || 0 });
try { _g7.move(_g4, ElementPlacement.PLACEAFTER); } catch (eM) {}
_g1.push(idDe(_g7));
}
_g1.push(idDe(_g4));
_fz = _g5.x2 + _g6 + _g0;
}
return { x2: _fz - _g0, camadas: _g1 };
};
am.chip = function (_g8, _g9, _ga, _gb, _gc) {
_gc = _gc || {}; var _gd = Number(_gc.tam) || 22, _ge = Number(_gc.altura) || Math.round(_gd * 2), _gf = Math.round(_gd * 0.8);
var _gg = am.texto(_g8, _gb, Number(_g9) + _gf, 0, _gd, _gc.cor || '#FFFFFF', { fonte: _gc.fonte, tr: _gc.tr === undefined ? 20 : _gc.tr, nome: 'Chip · ' + _gb });
var _gh = caixa(_gg); _gg.translate(new UnitValue(0, 'px'), new UnitValue(Number(_ga) + (_ge - _gh.a) / 2 - _gh.y, 'px')); _gh = caixa(_gg);
var _gi = am.forma(_g8, 'ret', Number(_g9), Number(_ga), _gh.l + _gf * 2, _ge, _gc.fundo || '#000000', { raio: _gc.raio === undefined ? _ge / 2 : _gc.raio, nome: 'Chip · fundo', op: _gc.op });
try { _gi.move(_gg, ElementPlacement.PLACEAFTER); } catch (e) {}
return { x2: Number(_g9) + _gh.l + _gf * 2, id: idDe(_gg) };
};
am.imagem = function (_gj, _gk, _gl, _gm, _gn, _go, _gp) {
_gp = _gp || {}; var _gq = docAtivo(), _gr = null, _gs;
_gl = Number(_gl); _gm = Number(_gm); _gn = Number(_gn); _go = Number(_go);
if (!_gp.semRecorte) { _gr = am.forma(_gj, _gp.forma === 'elipse' ? 'elipse' : 'ret', _gl, _gm, _gn, _go, '#808080', { raio: _gp.raio, nome: (_gp.nome || 'Foto') + ' · moldura' }); selecionar(_gr); }
else if (_gj) { try { selecionar(_gj.typename === 'LayerSet' && _gj.layers.length ? _gj.layers[0] : _gj); } catch (e0) {} }
_gs = colocarArquivo(_gk);
if (_gr) { try { _gs.move(_gr, ElementPlacement.PLACEBEFORE); } catch (e1) {} } else { noTopo(_gs, _gj); }
encaixar(_gs, _gl, _gm, _gn, _go, _gp.ajuste === 'caber' ? 'caber' : 'cobrir');
if (_gr) { try { _gs.grouped = true; } catch (e2) { avisar('Não consegui recortar a foto na moldura: confira a camada "' + _gs.name + '".'); } }
_gs.name = _gp.nome || ('Foto · ' + nomeDoArquivo(_gk));
return _gs;
};
am.seta = function (_gt, _gu, _gv, _gw, _gx, _gy, _gz) {
_gz = _gz || {}; var _h0 = docAtivo(), _h1 = camadaPixel(_gt, _gz.nome || 'Seta'), _h2 = (Number(_gy) || 0) * Math.PI / 180, _h3 = Number(_gw), _h4 = Math.max(1.6, _h3 * 0.09);
var _h5 = [[-_h3 / 2, -_h4], [_h3 / 2 - _h3 * 0.32, -_h4], [_h3 / 2 - _h3 * 0.32, -_h3 * 0.3], [_h3 / 2, 0], [_h3 / 2 - _h3 * 0.32, _h3 * 0.3], [_h3 / 2 - _h3 * 0.32, _h4], [-_h3 / 2, _h4]], _h6 = [], _h7;
for (_h7 = 0; _h7 < _h5.length; _h7++) { _h6.push([Number(_gu) + _h5[_h7][0] * Math.cos(_h2) - _h5[_h7][1] * Math.sin(_h2), Number(_gv) + _h5[_h7][0] * Math.sin(_h2) + _h5[_h7][1] * Math.cos(_h2)]); }
_h0.selection.select(_h6); _h0.selection.fill(am.cor(_gx)); _h0.selection.deselect();
return nomear(_h1, null, _gz.op);
};
am.anotar = function (_h8, _h9, _ha, _hb, _hc, _hd, _he) {
_he = _he || {}; var _hf = _he.cor || '#2EE6D6', _hg = am.grupo('Anotação' + (_hd ? ' · ' + _hd : ''), _h8), _hh, _hi = [[_h9, _ha], [_h9 + _hb, _ha], [_h9, _ha + _hc], [_h9 + _hb, _ha + _hc]];
am.borda(_hg, _h9, _ha, _hb, _hc, _hf, 2, { nome: 'Seleção' });
for (_hh = 0; _hh < 4; _hh++) { am.forma(_hg, 'ret', _hi[_hh][0] - 7, _hi[_hh][1] - 7, 14, 14, '#FFFFFF', { nome: 'Alça' }); am.borda(_hg, _hi[_hh][0] - 7, _hi[_hh][1] - 7, 14, 14, _hf, 2, { nome: 'Alça · borda' }); }
if (_hd) { am.chip(_hg, _h9, _ha - 40, _hd, { tam: 16, altura: 32, raio: 4, fundo: _hf, cor: _he.corTexto || '#00141A', fonte: _he.fonte }); }
return _hg;
};
am.exportarSlides = function (_hj, _hk) {
var _hl = infoCarrossel(), _hm = docPorId(_hl.doc), _hn = pastaPara(_hm, _hk, 'Exportados/' + nomeSeguro(_hj || semExtensao(_hm.name))), _ho = [], _hp, _hq, _hr;
for (_hp = 0; _hp < _hl.n; _hp++) {
_hq = null;
try {
_hq = copiaAchatada(_hm, '__arcano_slide');
_hq.crop([new UnitValue(_hp * _hl.w, 'px'), new UnitValue(0, 'px'), new UnitValue((_hp + 1) * _hl.w, 'px'), new UnitValue(_hl.h, 'px')]);
paraRGB8(_hq);
_hr = arquivoLivre(_hn, nomeSeguro(_hj || 'slide') + '_' + (_hp < 9 ? '0' : '') + (_hp + 1), 'png');
salvarPNG(_hq, _hr.fsName); _ho.push(_hr.fsName);
} finally { if (_hq) { fechar(_hq); } ativar(_hm); }
}
return { pasta: _hn.fsName, arquivos: _ho };
};
am.montar = function (_hs) {
_hs = _hs || {};
return historico('montar ' + (_hs.novoGrupo || (_hs.slide !== undefined ? 'card ' + (Number(_hs.slide) + 1) : 'bloco')), function () {
var _ht = null, _hu = 0, _hv = [], _hw = [], _hx, _hy, _hz, _i0, _i1, _i2, _i3 = {};
if (_hs.slide !== undefined && _hs.slide !== null && _hs.slide !== '') { _ht = am.slide(Number(_hs.slide)); _hu = am.slideX(Number(_hs.slide)); }
if (_hs.grupo !== undefined && _hs.grupo !== null && _hs.grupo !== '') { _ht = camada(_hs.grupo); }
if (_hs.novoGrupo) { _ht = am.grupo(_hs.novoGrupo, _ht); }
var _i4 = _hs.itens || [];
for (_hx = 0; _hx < _i4.length; _hx++) {
_hy = _i4[_hx] || {}; _hz = null; _i0 = null;
_i1 = {}; for (_i2 in _hy) { if (_hy.hasOwnProperty(_i2)) { _i1[_i2] = _hy[_i2]; } }
var _i5 = _hy.dentro && _i3[_hy.dentro] ? _i3[_hy.dentro] : _ht;
var _i6 = Number(_hy.x || 0) + _hu, _i7 = Number(_hy.y || 0);
try {
if (_hy.tipo === 'grupo') { _hz = am.grupo(_hy.nome || 'Grupo', _i5); _i3[_hy.nome || 'Grupo'] = _hz; }
else if (_hy.tipo === 'forma') { _hz = am.forma(_i5, _hy.forma === 'elipse' ? 'elipse' : 'ret', _i6, _i7, _hy.w, _hy.h, _hy.cor || '#FFFFFF', _i1); }
else if (_hy.tipo === 'borda') { _hz = am.borda(_i5, _i6, _i7, _hy.w, _hy.h, _hy.cor || '#FFFFFF', _hy.largura || 2, _i1); }
else if (_hy.tipo === 'sombra') { _hz = am.sombra(_i5, _i6, _i7, _hy.w, _hy.h, _i1); }
else if (_hy.tipo === 'texto') { _hz = am.texto(_i5, _hy.texto === undefined ? '' : _hy.texto, _i6, _i7, _hy.tam || 40, _hy.cor || '#FFFFFF', _i1); }
else if (_hy.tipo === 'linha') { _i0 = am.linha(_i5, _i6, _i7, _hy.partes || [], _hy.tam || 40, _i1); }
else if (_hy.tipo === 'chip') { _i0 = am.chip(_i5, _i6, _i7, _hy.rotulo || '', _i1); }
else if (_hy.tipo === 'imagem') { _hz = am.imagem(_i5, _hy.caminho, _i6, _i7, _hy.w, _hy.h, _i1); }
else if (_hy.tipo === 'seta') { _hz = am.seta(_i5, _i6, _i7, _hy.tam || 40, _hy.cor || '#FFFFFF', _hy.angulo || 0, _i1); }
else { throw new Error('tipo desconhecido: ' + _hy.tipo + ' (use forma, borda, sombra, texto, linha, chip, imagem, seta ou grupo)'); }
var _i8 = null; try { if (_hz) { _i8 = caixa(_hz); } } catch (eC) {}
_hv.push({ i: _hx, tipo: _hy.tipo, id: _hz ? _hz.id : (_i0 && _i0.id ? _i0.id : null), nome: _hz ? _hz.name : (_hy.nome || ''), caixa: _i8 ? { x: Math.round(_i8.x - _hu), y: Math.round(_i8.y), l: Math.round(_i8.l), a: Math.round(_i8.a) } : null });
} catch (e) {
_hw.push({ i: _hx, tipo: _hy.tipo, erro: String(e && e.message ? e.message : e) });
}
}
return { ok: _hw.length === 0, grupo: _ht ? _ht.id : null, feitos: _hv, erros: _hw, avisos: am.avisos() };
});
};
function refsLista(_i9) { if (_i9 === undefined || _i9 === null || _i9 === '') { return []; } return (_i9 instanceof Array) ? _i9 : [_i9]; }
function camadasDe(_ia) { var _ib = refsLista(_ia), _ic = [], _id; for (_id = 0; _id < _ib.length; _id++) { _ic.push(camada(_ib[_id])); } return _ic; }
function mostrarEmLote(_ie, _if) {
if (!_ie.length) { return; }
try {
var _ig = new ActionDescriptor(), _ih = new ActionList(), _ii;
for (_ii = 0; _ii < _ie.length; _ii++) { var _ij = new ActionReference(); _ij.putIdentifier(cTID('Lyr '), idDe(_ie[_ii])); _ih.putReference(_ij); }
_ig.putList(cTID('null'), _ih);
executeAction(cTID(_if ? 'Shw ' : 'Hd  '), _ig, DialogModes.NO);
} catch (e) { for (var _ik = 0; _ik < _ie.length; _ik++) { _ie[_ik].visible = !!_if; } }
}
function paraObjetoInteligente(_il) {
if (tipoCamada(_il) === 'smart') { return _il; }
selecionar(_il);
executeAction(sTID('newPlacedLayer'), undefined, DialogModes.NO);
return app.activeDocument.activeLayer;
}
function areaDoCard(_im) {
var _in = infoCarrossel(), _io = Number(_im);
return { x: am.slideX(_io), y: 0, x2: am.slideX(_io) + _in.w, y2: _in.h, l: _in.w, a: _in.h };
}
function cxRel(_ip, _iq) { return { x: Math.round(_ip.x - (_iq ? _iq.x : 0)), y: Math.round(_ip.y - (_iq ? _iq.y : 0)), l: Math.round(_ip.l), a: Math.round(_ip.a) }; }
function caixaRapida(_ir) { var _is = lerAM(_ir); return _is ? _is.caixa : caixa(_ir); }
am.ajustar = function (_it) {
_it = _it || {};
var _iu = (_it.slide !== undefined && _it.slide !== null && _it.slide !== '') ? areaDoCard(_it.slide) : null;
return historico(_it.rotulo || 'ajustar camadas', function () {
var _iv = [], _iw = [], _ix = _it.ops || [], _iy, _iz, _j0, _j1, _j2, _j3, _j4 = _iu ? _iu.x : 0;
for (_iy = 0; _iy < _ix.length; _iy++) {
_iz = _ix[_iy] || {}; var _j5 = { i: _iy, op: _iz.op };
$.global.__amProgresso = { comando: 'ajustar', feitas: _iy, total: _ix.length };
try {
_j0 = camadasDe(_iz.camadas !== undefined ? _iz.camadas : _iz.camada);
if (_iz.op === 'mover') {
for (_j1 = 0; _j1 < _j0.length; _j1++) {
_j3 = caixaRapida(_j0[_j1]);
var _j6 = _iz.dx !== undefined ? Number(_iz.dx) : (_iz.x !== undefined ? Number(_iz.x) + _j4 - _j3.x : 0);
var _j7 = _iz.dy !== undefined ? Number(_iz.dy) : (_iz.y !== undefined ? Number(_iz.y) - _j3.y : 0);
if (_j6 || _j7) { _j0[_j1].translate(new UnitValue(_j6, 'px'), new UnitValue(_j7, 'px')); }
}
} else if (_iz.op === 'alinhar') {
var _j8 = null, _j9 = Number(_iz.margem || 0);
if (_iz.com === 'card' || (!_iz.com && _iu)) { _j8 = _iu; }
else if (_iz.com === 'primeira' || !_iz.com) { _j8 = caixaRapida(_j0[0]); }
else { _j8 = caixaRapida(camada(_iz.com)); }
for (_j1 = 0; _j1 < _j0.length; _j1++) {
_j3 = caixaRapida(_j0[_j1]); var _ja = 0, _jb = 0;
if (_iz.a === 'esq') { _ja = _j8.x + _j9 - _j3.x; } else if (_iz.a === 'dir') { _ja = (_j8.x + _j8.l - _j9) - (_j3.x + _j3.l); }
else if (_iz.a === 'centro') { _ja = (_j8.x + _j8.l / 2) - (_j3.x + _j3.l / 2); }
else if (_iz.a === 'topo') { _jb = _j8.y + _j9 - _j3.y; } else if (_iz.a === 'base') { _jb = (_j8.y + _j8.a - _j9) - (_j3.y + _j3.a); }
else if (_iz.a === 'meio') { _jb = (_j8.y + _j8.a / 2) - (_j3.y + _j3.a / 2); }
else { throw new Error('a: esq, centro, dir, topo, meio ou base'); }
if (_ja || _jb) { _j0[_j1].translate(new UnitValue(_ja, 'px'), new UnitValue(_jb, 'px')); }
}
} else if (_iz.op === 'distribuir') {
var _jc = _iz.eixo === 'x' ? 'x' : 'y', _jd = _j0.slice(0);
_jd.sort(function (_k0, _k1) { return caixaRapida(_k0)[_jc] - caixaRapida(_k1)[_jc]; });
var _je = []; for (_j1 = 0; _j1 < _jd.length; _j1++) { _je.push(caixaRapida(_jd[_j1])); }
var _jf = _jc === 'x' ? 'l' : 'a', _jg;
if (_iz.espaco !== undefined) { _jg = Number(_iz.espaco); }
else { var _jh = 0; for (_j1 = 0; _j1 < _je.length; _j1++) { _jh += _je[_j1][_jf]; } _jg = ((_je[_je.length - 1][_jc] + _je[_je.length - 1][_jf]) - _je[0][_jc] - _jh) / Math.max(1, _je.length - 1); }
var _ji = _je[0][_jc] + _je[0][_jf] + _jg;
for (_j1 = 1; _j1 < _jd.length; _j1++) {
var _jj = _ji - _je[_j1][_jc];
if (_jj) { _jd[_j1].translate(new UnitValue(_jc === 'x' ? _jj : 0, 'px'), new UnitValue(_jc === 'y' ? _jj : 0, 'px')); }
_ji += _je[_j1][_jf] + _jg;
}
} else if (_iz.op === 'escala') {
for (_j1 = 0; _j1 < _j0.length; _j1++) {
_j3 = caixaRapida(_j0[_j1]); var _jk = _iz.pct !== undefined ? Number(_iz.pct) : (_iz.l ? Number(_iz.l) / _j3.l * 100 : (_iz.a ? Number(_iz.a) / _j3.a * 100 : 100));
var _jl = { centro: AnchorPosition.MIDDLECENTER, topo: AnchorPosition.TOPCENTER, base: AnchorPosition.BOTTOMCENTER, esq: AnchorPosition.MIDDLELEFT, dir: AnchorPosition.MIDDLERIGHT }[_iz.ancora || 'centro'] || AnchorPosition.MIDDLECENTER;
if (Math.abs(_jk - 100) > 0.01) { _j0[_j1].resize(_jk, _jk, _jl); }
}
} else if (_iz.op === 'mostrar' || _iz.op === 'esconder') {
mostrarEmLote(_j0, _iz.op === 'mostrar');
} else if (_iz.op === 'renomear') {
if (_j0.length === 1) { _j0[0].name = String(_iz.nome); }
else { for (_j1 = 0; _j1 < _j0.length; _j1++) { _j0[_j1].name = String(_iz.nome) + ' ' + (_j1 + 1); } }
} else if (_iz.op === 'opacidade') {
for (_j1 = 0; _j1 < _j0.length; _j1++) { _j0[_j1].opacity = Math.max(0, Math.min(100, Number(_iz.valor))); }
} else if (_iz.op === 'mescla') {
var _jm = { normal: BlendMode.NORMAL, multiplicar: BlendMode.MULTIPLY, tela: BlendMode.SCREEN, sobrepor: BlendMode.OVERLAY, luz_suave: BlendMode.SOFTLIGHT, cor: BlendMode.COLORBLEND, luminosidade: BlendMode.LUMINOSITY }[_iz.valor];
if (!_jm) { throw new Error('mescla: normal, multiplicar, tela, sobrepor, luz_suave, cor ou luminosidade'); }
for (_j1 = 0; _j1 < _j0.length; _j1++) { _j0[_j1].blendMode = _jm; }
} else if (_iz.op === 'texto') {
for (_j1 = 0; _j1 < _j0.length; _j1++) {
if (tipoCamada(_j0[_j1]) !== 'texto') { throw new Error('"' + _j0[_j1].name + '" não é camada de texto'); }
var _jn = _j0[_j1].textItem, _jo = app.activeDocument, _jp = caixaRapida(_j0[_j1]);
if (_iz.texto !== undefined) { _jn.contents = String(_iz.texto).replace(/\n/g, '\r'); }
if (_iz.fonte) { _jn.font = String(_iz.fonte); }
if (_iz.tam) { _jn.size = new UnitValue(ptDe(_jo, _iz.tam), 'pt'); }
if (_iz.cor) { _jn.color = am.cor(_iz.cor); }
if (_iz.tr !== undefined) { _jn.tracking = Number(_iz.tr); }
if (_iz.entrelinha) { _jn.useAutoLeading = false; _jn.leading = new UnitValue(ptDe(_jo, _iz.entrelinha), 'pt'); }
if (_iz.alinhar) { _jn.justification = { esq: Justification.LEFT, centro: Justification.CENTER, dir: Justification.RIGHT }[_iz.alinhar] || Justification.LEFT; }
if (_iz.manterTopo !== false) { var _jq = caixaRapida(_j0[_j1]); if (Math.abs(_jq.y - _jp.y) > 0.5) { _j0[_j1].translate(new UnitValue(0, 'px'), new UnitValue(_jp.y - _jq.y, 'px')); } }
}
} else if (_iz.op === 'ordem') {
for (_j1 = 0; _j1 < _j0.length; _j1++) {
var _jr = false; try { _jr = _j0[_j1].grouped; } catch (eG) {}
if (_iz.acima) { _j0[_j1].move(camada(_iz.acima), ElementPlacement.PLACEBEFORE); }
else if (_iz.abaixo) { _j0[_j1].move(camada(_iz.abaixo), ElementPlacement.PLACEAFTER); }
else if (_iz.dentro) { _j0[_j1].move(camada(_iz.dentro), _iz.fim ? ElementPlacement.PLACEATEND : ElementPlacement.PLACEATBEGINNING); }
else { throw new Error('ordem: acima, abaixo ou dentro'); }
try { if (_j0[_j1].typename === 'ArtLayer' && _j0[_j1].grouped && !_jr && !_iz.clip) { _j0[_j1].grouped = false; } } catch (eG2) {}
}
} else if (_iz.op === 'clipar' || _iz.op === 'soltar') {
for (_j1 = 0; _j1 < _j0.length; _j1++) { if (_j0[_j1].typename === 'ArtLayer') { var _js = _iz.op === 'clipar'; if (_j0[_j1].grouped !== _js) { _j0[_j1].grouped = _js; } } }
} else if (_iz.op === 'duplicar') {
_j5.ids = [];
for (_j1 = 0; _j1 < _j0.length; _j1++) {
var _jt = _j0[_j1].duplicate(); if (_iz.nome) { _jt.name = String(_iz.nome); }
if (_iz.dx || _iz.dy) { _jt.translate(new UnitValue(Number(_iz.dx || 0), 'px'), new UnitValue(Number(_iz.dy || 0), 'px')); }
_j5.ids.push(idDe(_jt));
}
} else if (_iz.op === 'desfoque') {
_j5.ids = [];
for (_j1 = 0; _j1 < _j0.length; _j1++) {
_j2 = paraObjetoInteligente(_j0[_j1]); selecionar(_j2);
var _ju = new ActionDescriptor(); _ju.putUnitDouble(cTID('Rds '), cTID('#Pxl'), Number(_iz.raio || 8));
executeAction(cTID('GsnB'), _ju, DialogModes.NO);
_j5.ids.push(idDe(_j2));
}
} else if (_iz.op === 'caixas') {
_j5.caixas = [];
if (!_j0.length && _iu) { _j0 = []; var _jv = am.slide(Number(_it.slide)); for (_j1 = 0; _j1 < _jv.layers.length; _j1++) { _j0.push(_jv.layers[_j1]); } }
for (_j1 = 0; _j1 < _j0.length; _j1++) {
var _jw = lerAM(_j0[_j1]), _jx;
if (_jw) { _jx = { id: _jw.id, nome: _jw.nome, tipo: tipoCamada(_j0[_j1]), caixa: cxRel(_jw.caixa, _iu) }; if (_jw.visivel === false) { _jx.visivel = false; } }
else { _jx = { id: idDe(_j0[_j1]), nome: _j0[_j1].name, tipo: tipoCamada(_j0[_j1]), caixa: cxRel(caixaRapida(_j0[_j1]), _iu) }; try { if (!_j0[_j1].visible) { _jx.visivel = false; } } catch (eV) {} }
if (_jx.tipo === 'texto') { try { var _jy = infoTexto(_j0[_j1]); _jx.fonte = _jy.fonte; _jx.tam = _jy.tamanho; _jx.cor = _jy.cor; _jx.texto = String(_jy.conteudo || '').slice(0, 60); } catch (eT) {} }
_j5.caixas.push(_jx);
}
} else {
throw new Error('op desconhecida: ' + _iz.op + ' (mover, alinhar, distribuir, escala, mostrar, esconder, renomear, opacidade, mescla, texto, ordem, clipar, soltar, duplicar, desfoque, caixas)');
}
if (_iz.op !== 'caixas' && _j0.length) {
_j5.caixas = []; for (_j1 = 0; _j1 < _j0.length && _j1 < 12; _j1++) { try { var _jz = lerAM(_j0[_j1]); _j5.caixas.push({ id: idDe(_j0[_j1]), caixa: cxRel(_jz ? _jz.caixa : caixaRapida(_j0[_j1]), _iu) }); } catch (eC) {} }
}
_iv.push(_j5);
} catch (e) { _iw.push({ i: _iy, op: _iz.op, erro: String(e && e.message ? e.message : e) }); }
}
return { ok: _iw.length === 0, feitos: _iv, erros: _iw };
});
};
am.conferir = function (_k2) {
_k2 = _k2 || {};
var _k3 = infoCarrossel(), _k4 = [], _k5 = Number(_k2.margem || 60), _k6 = 0, _k7 = _k3.n - 1, _k8, _k9, _ka;
if (_k2.slide !== undefined && _k2.slide !== null && _k2.slide !== '') { _k6 = _k7 = Number(_k2.slide); }
var _kb = listaFontes();
for (_k8 = _k6; _k8 <= _k7; _k8++) {
var _kc = areaDoCard(_k8), _kd = am.slide(_k8), _ke = todas(_kd), _kf = [];
for (_k9 = 0; _k9 < _ke.length; _k9++) {
var _kg = _ke[_k9], _kh = true; try { _kh = _kg.visible; } catch (eV) {}
if (!_kh || _kg.typename === 'LayerSet') { continue; }
var _ki = tipoCamada(_kg), _kj = caixa(_kg);
if (_kj.l < 1 || _kj.a < 1) { if (_ki !== 'ajuste') { _k4.push({ card: _k8 + 1, id: idDe(_kg), nome: _kg.name, problema: 'camada visível vazia' }); } continue; }
if (_ki !== 'texto') { continue; }
_kf.push({ l: _kg, c: _kj });
if (_kj.x < _kc.x || _kj.x2 > _kc.x2 || _kj.y < 0 || _kj.y2 > _kc.y2) { _k4.push({ card: _k8 + 1, id: idDe(_kg), nome: _kg.name, problema: 'texto passa da borda do card', caixa: cxRel(_kj, _kc) }); }
else if (_kj.x - _kc.x < _k5 || _kc.x2 - _kj.x2 < _k5 || _kj.y < _k5 || _kc.y2 - _kj.y2 < _k5) { _k4.push({ card: _k8 + 1, id: idDe(_kg), nome: _kg.name, problema: 'texto a menos de ' + _k5 + ' px da borda', caixa: cxRel(_kj, _kc) }); }
try { var _kk = _kg.textItem.font; if (_kk && !_kb.ps[_kk]) { _k4.push({ card: _k8 + 1, id: idDe(_kg), nome: _kg.name, problema: 'fonte não instalada: ' + _kk }); } } catch (eF) {}
}
for (_k9 = 0; _k9 < _kf.length; _k9++) {
for (_ka = _k9 + 1; _ka < _kf.length; _ka++) {
var _kl = _kf[_k9].c, _km = _kf[_ka].c;
var _kn = Math.min(_kl.x2, _km.x2) - Math.max(_kl.x, _km.x), _ko = Math.min(_kl.y2, _km.y2) - Math.max(_kl.y, _km.y);
if (_kn > 4 && _ko > 4) { _k4.push({ card: _k8 + 1, ids: [idDe(_kf[_k9].l), idDe(_kf[_ka].l)], nomes: [_kf[_k9].l.name, _kf[_ka].l.name], problema: 'textos um em cima do outro (' + Math.round(_kn) + 'x' + Math.round(_ko) + ' px)' }); }
}
}
}
return { cards: (_k7 - _k6 + 1), problemas: _k4, ok: _k4.length === 0, lembrete: 'Isto confere posição e fonte. Contraste, foto cortada e estética continuam no ps_ver.' };
};
am.pastaDocumentos = function () { return { pasta: Folder.myDocuments.fsName }; };
am.pastaPlugin = function (_kp) { am._pastaPlugin = _kp ? String(_kp) : ''; return { pasta: am._pastaPlugin }; };
am.call = function (_kq, _kr) {
IDX = null;
try {
if (typeof am[_kq] !== 'function') { throw new Error('Função desconhecida no Arcano Design: ' + _kq); }
if (SEM_AMBIENTE[_kq]) { return ser({ ok: true, resultado: am[_kq].apply(null, _kr || []) }); }
return ser({ ok: true, resultado: comAmbiente(function () { return am[_kq].apply(null, _kr || []); }) });
} catch (e) {
return ser({ ok: false, erro: String(e && e.message ? e.message : e), linha: (e && e.line) ? e.line : null });
}
};
$.global.__am = am;
})();
