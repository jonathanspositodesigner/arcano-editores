
(function () {
var _0 = (typeof ARCANO_LUT_JOB !== 'undefined') ? ARCANO_LUT_JOB : null;
if (!_0) { return; }

function _1(_q) { return charIDToTypeID(_q); }
function _2(_r) { return stringIDToTypeID(_r); }

function _3(_s) {
_s = String(_s);
var _t = '"', _u, _v, _w, _x;
for (_u = 0; _u < _s.length; _u++) {
_v = _s.charAt(_u); _w = _s.charCodeAt(_u);
if (_v === '"') { _t += '\\"'; } else if (_v === '\\') { _t += '\\\\'; }
else if (_w < 32 || _w > 126) { _x = _w.toString(16); while (_x.length < 4) { _x = '0' + _x; } _t += '\\u' + _x; }
else { _t += _v; }
}
return _t + '"';
}
function _4(_y) {
var _z, _10, _11 = [];
if (_y === null || _y === undefined) { return 'null'; }
if (typeof _y === 'boolean') { return _y ? 'true' : 'false'; }
if (typeof _y === 'number') { return isFinite(_y) ? String(_y) : 'null'; }
if (typeof _y === 'string') { return _3(_y); }
if (_y instanceof Array) { for (_z = 0; _z < _y.length; _z++) { _11.push(_4(_y[_z])); } return '[' + _11.join(',') + ']'; }
for (_10 in _y) { if (_y.hasOwnProperty(_10)) { _11.push(_3(_10) + ':' + _4(_y[_10])); } }
return '{' + _11.join(',') + '}';
}
function _5(_12, _13) {
var _14 = new File(_12 + '.tmp'), _15 = new File(_12);
_14.encoding = 'UTF-8'; _14.open('w'); _14.write(_13); _14.close();
if (_15.exists) { _15.remove(); }
_14.rename(_15.name);
}


try { if (_0.inicio) { _5(_0.inicio, 'ok'); } } catch (eI) {}

var _6 = { ok: false, ajustes: [], ignoradas: 0, recortes: 0, grupos: 0, bits: 16 };
var _7 = app.displayDialogs, _8 = app.preferences.rulerUnits;
var _9 = null, _a = false, _b = null, _c = null, _d = null;


var _e = ['BLACKANDWHITE', 'BRIGHTNESSCONTRAST', 'CHANNELMIXER', 'COLORBALANCE', 'CURVES', 'EXPOSURE', 'GRADIENTMAP',
'HUESATURATION', 'INVERSION', 'LEVELS', 'PHOTOFILTER', 'POSTERIZE', 'SELECTIVECOLOR', 'THRESHOLD', 'VIBRANCE', 'COLORLOOKUP'];
function _f(_16) {
var _17 = new ActionReference();
_17.putIdentifier(_1('Lyr '), _16.id);
return executeActionGet(_17);
}
function _g(_18) {
if (_18.typename === 'LayerSet') { return 'grupo'; }
var _19 = null, _1a;
try { var _1b = _f(_18); if (_1b.hasKey(_2('layerKind'))) { _19 = _1b.getInteger(_2('layerKind')); } } catch (e) {}
if (_19 === 2) { return 'ajuste'; }
if (_19 === 11) { return 'cor'; }
if (_19 !== null) { return 'outra'; }
for (_1a = 0; _1a < _e.length; _1a++) { try { if (LayerKind[_e[_1a]] !== undefined && _18.kind === LayerKind[_e[_1a]]) { return 'ajuste'; } } catch (e2) {} }
try { if (_18.kind === LayerKind.SOLIDFILL) { return 'cor'; } } catch (e3) {}
return 'outra';
}
function _h(_1c) { try { return _d !== null && _1c.id === _d; } catch (e) { return false; } }


function _i(_1d) {
var _1e = 0, _1f, _1g, _1h, _1i;
for (_1f = _1d.length - 1; _1f >= 0; _1f--) {
_1g = _1d[_1f];
if (_h(_1g)) { _1e++; continue; }
_1h = _g(_1g);
if (!_1g.visible) { _1g.remove(); continue; }
if (_1h === 'grupo') {
_1i = _i(_1g.layers);
if (!_1i) { _1g.remove(); continue; }


try { if (_1g.blendMode === BlendMode.NORMAL) { _1g.blendMode = BlendMode.PASSTHROUGH; _6.grupos++; } } catch (eB) {}
_j(_1g);
_1e++;
continue;
}
if (_1h === 'ajuste' || _1h === 'cor') {
_6.ajustes.push(_1g.name);
try { if (_1g.grouped) { _1g.grouped = false; _6.recortes++; } } catch (eG) {}
_j(_1g);
_1e++;
continue;
}
_6.ignoradas++;
try { if (_1g.isBackgroundLayer) { _1g.isBackgroundLayer = false; } } catch (eF) {}
_1g.remove();
}
return _1e;
}


function _j(_1j) {
var _1k, _1l = false, _1m = false;
try { _1k = _f(_1j); } catch (e) { return; }
try { _1l = _1k.hasKey(_2('hasUserMask')) && _1k.getBoolean(_2('hasUserMask')); } catch (e1) {}
try { _1m = _1k.hasKey(_2('hasVectorMask')) && _1k.getBoolean(_2('hasVectorMask')); } catch (e2) {}
function _1n(_1o) {
try {
var _1p = new ActionDescriptor(), _1q = new ActionReference(), _1r = new ActionDescriptor();
_1q.putIdentifier(_1('Lyr '), _1j.id);
_1p.putReference(_1('null'), _1q);
_1r.putBoolean(_2(_1o), false);
_1p.putObject(_1('T   '), _1('Lyr '), _1r);
executeAction(_1('setd'), _1p, DialogModes.NO);
} catch (e3) {}
}
if (_1l) { _1n('userMaskEnabled'); }
if (_1m) { _1n('vectorMaskEnabled'); }
}

try {
app.displayDialogs = DialogModes.NO;
app.preferences.rulerUnits = Units.PIXELS;

var _k = new File(_0.psd), _l;
if (!_k.exists) { throw new Error('Não achei o PSD: ' + _0.psd); }
for (_l = 0; _l < app.documents.length && !_9; _l++) {
try { if (app.documents[_l].fullName.fsName.toLowerCase() === _k.fsName.toLowerCase()) { _9 = app.documents[_l]; } } catch (eD) {}
}
if (!_9) { _9 = app.open(_k); _a = true; }
app.activeDocument = _9;
if (_9.mode !== DocumentMode.RGB) { throw new Error('O PSD não está em RGB. No Photoshop: Imagem > Modo > Cor RGB, salve e tente de novo.'); }
if (_9.bitsPerChannel === BitsPerChannelType.THIRTYTWO) { throw new Error('O PSD está em 32 bits. No Photoshop: Imagem > Modo > 16 bits/canal, salve e tente de novo.'); }
var _m = null;
try { _m = _9.colorProfileName; } catch (eP) { _m = null; }


_b = _9.duplicate('Arcano LUT (temporario)', false);
app.activeDocument = _b;
if (_b.bitsPerChannel !== BitsPerChannelType.SIXTEEN) { _b.bitsPerChannel = BitsPerChannelType.SIXTEEN; }
_b.resizeCanvas(UnitValue(512, 'px'), UnitValue(512, 'px'), AnchorPosition.TOPLEFT);


_c = app.open(new File(_0.hald));
app.activeDocument = _c;
if (_c.bitsPerChannel !== BitsPerChannelType.SIXTEEN) { _c.bitsPerChannel = BitsPerChannelType.SIXTEEN; }
try { if (_m) { _c.colorProfileName = _m; } else { _c.colorProfileType = ColorProfile.NONE; } } catch (eA) {}
_c.selection.selectAll();
_c.selection.copy();
_c.close(SaveOptions.DONOTSAVECHANGES); _c = null;

app.activeDocument = _b;
_b.activeLayer = _b.layers[0];
_b.paste();
var _n = _b.activeLayer;
_n.name = 'Arcano neutra';
_d = _n.id;
var _o = _n.bounds;
if (_o[0].as('px') !== 0 || _o[1].as('px') !== 0) { _n.translate(-_o[0].as('px'), -_o[1].as('px')); }

_i(_b.layers);
if (!_6.ajustes.length) { throw new Error('Não achei nenhum ajuste de cor visível no PSD (Curvas, Níveis, Pesquisa de cores, Matiz/Saturação...).'); }


_n.move(_b, ElementPlacement.PLACEATEND);
try { _n.blendMode = BlendMode.NORMAL; _n.opacity = 100; _n.fillOpacity = 100; _n.visible = true; } catch (eH) {}

_b.flatten();
var _p = new PNGSaveOptions();
try { _p.compression = 1; } catch (eC) {}
try { _p.interlaced = false; } catch (eN) {}
_b.saveAs(new File(_0.saida), _p, true, Extension.LOWERCASE);
try { _6.bits = _b.bitsPerChannel === BitsPerChannelType.SIXTEEN ? 16 : 8; } catch (eBt) {}
_6.ok = true;
} catch (e) {
_6.ok = false;
_6.erro = String(e.message || e) + (e.line ? ' (linha ' + e.line + ')' : '');
} finally {
try { if (_c) { _c.close(SaveOptions.DONOTSAVECHANGES); } } catch (f1) {}
try { if (_b) { _b.close(SaveOptions.DONOTSAVECHANGES); } } catch (f2) {}
try { if (_a && _9) { _9.close(SaveOptions.DONOTSAVECHANGES); } } catch (f3) {}
try { app.preferences.rulerUnits = _8; } catch (f4) {}
try { app.displayDialogs = _7; } catch (f5) {}
}
try { _5(_0.resultado, _4(_6)); } catch (eW) {}
})();
