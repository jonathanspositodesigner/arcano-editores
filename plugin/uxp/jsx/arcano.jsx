(function () {
var am = {};
am.v = '1.5.65';
function esc(_0) {
_0 = String(_0);
var _1 = '"', _2, _3, _4, _5;
for (_2 = 0; _2 < _0.length; _2++) {
_3 = _0.charAt(_2);
_4 = _0.charCodeAt(_2);
if (_3 === '"') { _1 += '\\"'; }
else if (_3 === '\\') { _1 += '\\\\'; }
else if (_3 === '\n') { _1 += '\\n'; }
else if (_3 === '\r') { _1 += '\\r'; }
else if (_3 === '\t') { _1 += '\\t'; }
else if (_4 < 32 || _4 === 0x2028 || _4 === 0x2029) {
_5 = _4.toString(16);
while (_5.length < 4) { _5 = '0' + _5; }
_1 += '\\u' + _5;
} else { _1 += _3; }
}
return _1 + '"';
}
function ser(_6, _7) {
var _8, _9, _a = [], _b = false, _c = '', _d = '';
if (_7 === undefined) { _7 = 0; }
if (_6 === null || _6 === undefined) { return 'null'; }
if (typeof _6 === 'number') { return isFinite(_6) ? String(_6) : 'null'; }
if (typeof _6 === 'boolean') { return _6 ? 'true' : 'false'; }
if (typeof _6 === 'string') { return esc(_6); }
if (typeof _6 === 'function') { return 'null'; }
if (_7 > 8) { return esc('[profundidade maxima]'); }
if (_6 instanceof Array) {
for (_8 = 0; _8 < _6.length; _8++) { _a.push(ser(_6[_8], _7 + 1)); }
return '[' + _a.join(',') + ']';
}
try { _b = (_6.constructor === Object); } catch (e1) {}
if (!_b) {
try { _d = _6.reflect.name; } catch (e2) {}
try { if (_6.name !== undefined) { _c = ' "' + _6.name + '"'; } } catch (e3) {}
return esc('[' + (_d || 'objeto') + _c + ']');
}
for (_9 in _6) {
if (_6.hasOwnProperty(_9)) { _a.push(esc(_9) + ':' + ser(_6[_9], _7 + 1)); }
}
return '{' + _a.join(',') + '}';
}
am.ser = ser;
function ehComp(_e) { return _e && (_e instanceof CompItem); }
am.listarComps = function () {
var _f = app.project, _g = [], _h;
for (_h = 1; _h <= _f.numItems; _h++) {
if (ehComp(_f.item(_h))) { _g.push(_f.item(_h)); }
}
return _g;
};
am.compPassiva = function () {
var _i = app.project;
try { if (ehComp(_i.activeItem)) { return _i.activeItem; } } catch (e) {}
return null;
};
am.findComp = function (_j) {
var _k = app.project, _l, _m, _n;
if (_j === undefined || _j === null || _j === '') {
if (ehComp(_k.activeItem)) { return _k.activeItem; }
try {
if (app.activeViewer && app.activeViewer.type === ViewerType.VIEWER_COMPOSITION) {
app.activeViewer.setActive();
if (ehComp(_k.activeItem)) { return _k.activeItem; }
}
} catch (e) {}
_n = am.listarComps();
if (_n.length === 1) { return _n[0]; }
if (_n.length === 0) { throw new Error('O projeto nao tem nenhuma composicao.'); }
throw new Error('Nenhuma comp ativa. Clique na Timeline da comp desejada ou informe o nome da comp.');
}
var _o = null;
if (typeof _j === 'number') { _o = _j; }
else if (/^(id:)?\d+$/.test(String(_j))) { _o = parseInt(String(_j).replace('id:', ''), 10); }
for (_l = 1; _l <= _k.numItems; _l++) {
_m = _k.item(_l);
if (!ehComp(_m)) { continue; }
if ((_o !== null && _m.id === _o) || String(_j) === _m.name) { return _m; }
}
throw new Error('Comp nao encontrada: ' + _j);
};
am.projectInfo = function () {
var _p = app.project, _q = [], _r = am.listarComps(), _s, _t, _u = null, _v = [];
for (_s = 0; _s < _r.length && _s < 200; _s++) {
_t = _r[_s];
_q.push({ id: _t.id, nome: _t.name, largura: _t.width, altura: _t.height, fps: _t.frameRate, duracao: _t.duration, layers: _t.numLayers });
}
try {
_t = am.findComp();
_u = { id: _t.id, nome: _t.name, tempoAtual: _t.time };
for (_s = 0; _s < _t.selectedLayers.length; _s++) {
_v.push({ indice: _t.selectedLayers[_s].index, nome: _t.selectedLayers[_s].name });
}
} catch (e) {}
return {
after: app.version,
idioma: app.isoLanguage,
arquivo: _p.file ? _p.file.fsName : '(projeto ainda nao salvo)',
totalItens: _p.numItems,
comps: _q,
compAtiva: _u,
layersSelecionadas: _v
};
};
function tipoLayer(_w) {
try {
if (_w instanceof TextLayer) { return 'texto'; }
if (_w instanceof ShapeLayer) { return 'shape'; }
if (_w instanceof CameraLayer) { return 'camera'; }
if (_w instanceof LightLayer) { return 'luz'; }
if (_w.nullLayer) { return 'null'; }
if (_w.adjustmentLayer) { return 'ajuste'; }
if (_w.source instanceof CompItem) { return 'precomp'; }
if (_w.source && _w.source.mainSource instanceof SolidSource) { return 'solido'; }
} catch (e) {}
return 'footage';
}
function lerProp(_x, _y) {
var _z, _10;
try { _z = _x.property(_y); } catch (e) { return null; }
if (!_z) { return null; }
_10 = { numKeyframes: 0 };
try { _10.valor = _z.value; } catch (e1) { _10.valor = null; }
try { _10.numKeyframes = _z.numKeys; } catch (e2) {}
try { if (_z.expressionEnabled && _z.expression) { _10.expressao = _z.expression; } } catch (e3) {}
return _10;
}
am.compInfo = function (_11) {
var _12 = am.findComp(_11), _13 = [], _14, _15, _16, _17, _18, _19;
for (_14 = 1; _14 <= _12.numLayers && _14 <= 150; _14++) {
_15 = _12.layer(_14);
_16 = { indice: _14, nome: _15.name, tipo: tipoLayer(_15), ativo: _15.enabled, entrada: _15.inPoint, saida: _15.outPoint, pai: null };
try { if (_15.parent) { _16.pai = _15.parent.index; } } catch (e0) {}
try { _16.tresD = _15.threeDLayer; } catch (e1) {}
try { _17 = _15.property('ADBE Transform Group'); } catch (e2) { _17 = null; }
if (_17) {
_16.transform = {
anchor: lerProp(_17, 'ADBE Anchor Point'),
posicao: lerProp(_17, 'ADBE Position'),
escala: lerProp(_17, 'ADBE Scale'),
rotacao: lerProp(_17, 'ADBE Rotate Z'),
opacidade: lerProp(_17, 'ADBE Opacity')
};
}
try { _18 = _15.property('ADBE Effect Parade'); } catch (e3) { _18 = null; }
if (_18 && _18.numProperties > 0) {
_16.efeitos = [];
for (_19 = 1; _19 <= _18.numProperties; _19++) {
_16.efeitos.push({ nome: _18.property(_19).name, matchName: _18.property(_19).matchName });
}
}
_13.push(_16);
}
return {
id: _12.id, nome: _12.name, largura: _12.width, altura: _12.height, fps: _12.frameRate,
duracao: _12.duration, tempoAtual: _12.time, corDeFundo: _12.bgColor,
totalLayers: _12.numLayers, layers: _13
};
};
var NOMES_MODO = ['NORMAL', 'DISSOLVE', 'DARKEN', 'MULTIPLY', 'COLOR_BURN', 'LINEAR_BURN', 'DARKER_COLOR', 'LIGHTEN', 'SCREEN', 'COLOR_DODGE', 'LINEAR_DODGE', 'ADD', 'LIGHTER_COLOR', 'OVERLAY', 'SOFT_LIGHT', 'HARD_LIGHT', 'LINEAR_LIGHT', 'VIVID_LIGHT', 'PIN_LIGHT', 'HARD_MIX', 'DIFFERENCE', 'EXCLUSION', 'SUBTRACT', 'DIVIDE', 'HUE', 'SATURATION', 'COLOR', 'LUMINOSITY'];
function nomeModo(_1a) {
var _1b;
try {
for (_1b = 0; _1b < NOMES_MODO.length; _1b++) {
if (BlendingMode[NOMES_MODO[_1b]] !== undefined && _1a.blendingMode === BlendingMode[NOMES_MODO[_1b]]) { return NOMES_MODO[_1b].toLowerCase(); }
}
} catch (e) {}
return null;
}
function arred(_1c) {
var _1d, _1e;
if (typeof _1c === 'number') { return Math.round(_1c * 10) / 10; }
if (_1c instanceof Array) { _1e = []; for (_1d = 0; _1d < _1c.length; _1d++) { _1e.push(Math.round(_1c[_1d] * 10) / 10); } return _1e; }
return _1c;
}
am.compTree = function (_1f) {
var _1g = am.findComp(_1f), _1h = {}, _1i = [], _1j = 0;
function _1k(_1l, _1m) {
var _1n, _1o = [], _1p, _1q, _1r, _1s, _1t, _1u, _1v, _1w, _1x, _1y;
if (_1h[_1l.id] || _1m > 6) { return; }
_1h[_1l.id] = true;
_1n = { id: _1l.id, nome: _1l.name, largura: _1l.width, altura: _1l.height, fps: _1l.frameRate, duracao: arred(_1l.duration), nivel: _1m, layers: [] };
_1i.push(_1n);
for (_1p = 1; _1p <= _1l.numLayers; _1p++) {
if (_1j >= 400) { _1n.cortado = true; break; }
_1q = _1l.layer(_1p);
_1j++;
_1r = { i: _1p, nome: _1q.name, tipo: tipoLayer(_1q) };
try { if (!_1q.enabled) { _1r.oculto = true; } } catch (e0) {}
_1v = nomeModo(_1q);
if (_1v && _1v !== 'normal') { _1r.modo = _1v; }
try { if (_1q.parent) { _1r.pai = _1q.parent.index; } } catch (e1) {}
try { if (_1q.threeDLayer) { _1r.tresD = true; } } catch (e2) {}
try { if (_1q.adjustmentLayer) { _1r.ajuste = true; } } catch (e3) {}
try { if (_1q.source && _1q.source.width) { _1r.tam = [_1q.source.width, _1q.source.height]; } } catch (e4) {}
try {
_1s = _1q.property('ADBE Transform Group');
_1r.pos = arred(_1s.property('ADBE Position').value);
_1x = _1s.property('ADBE Scale').value;
if (_1x[0] !== 100 || _1x[1] !== 100) { _1r.escala = arred(_1x); }
_1w = _1s.property('ADBE Opacity').value;
if (_1w !== 100) { _1r.opac = arred(_1w); }
} catch (e5) {}
try {
_1t = _1q.property('ADBE Effect Parade');
if (_1t && _1t.numProperties > 0) { _1r.efeitos = []; for (_1u = 1; _1u <= _1t.numProperties; _1u++) { _1r.efeitos.push(_1t.property(_1u).name); } }
} catch (e6) {}
try { if (_1q.source instanceof CompItem) { _1r.precomp = { id: _1q.source.id, nome: _1q.source.name }; _1o.push(_1q.source); } } catch (e7) {}
_1n.layers.push(_1r);
}
for (_1y = 0; _1y < _1o.length; _1y++) { _1k(_1o[_1y], _1m + 1); }
}
_1k(_1g, 0);
return { raiz: _1g.name, totalComps: _1i.length, totalLayers: _1j, comps: _1i };
};
am.renderFrame = function (_1z, _20, _21) {
var _22 = am.findComp(_1z), _23, _24;
if (!_22.saveFrameToPng) { throw new Error('Esta versao do After nao permite exportar frame por script (saveFrameToPng).'); }
if (_20 === undefined || _20 === null) { _20 = _22.time; }
_24 = _22.duration - _22.frameDuration;
if (_20 > _24) { _20 = _24; }
if (_20 < 0) { _20 = 0; }
_23 = new File(_21);
if (_23.exists) { _23.remove(); }
_22.saveFrameToPng(_20, _23);
return { comp: _22.name, tempo: _20, largura: _22.width, altura: _22.height };
};
am.renderFrameCamadas = function (_25, _26, _27, _28) {
var _29 = am.findComp(_25), _2a, _2b, _2c, _2d, _2e = 0, _2f = [], _2g, _2h, _2i, _2j;
if (!_29.saveFrameToPng) { throw new Error('Esta versao do After nao permite exportar frame por script (saveFrameToPng).'); }
for (_2g = 0; _2g < _28.length; _2g++) { _2f.push(String(_28[_2g]).toLowerCase()); }
function _2k(_2l) {
var _2m = String(_2l).toLowerCase(), _2n;
for (_2n = 0; _2n < _2f.length; _2n++) { if (_2m === _2f[_2n]) { return true; } }
for (_2n = 0; _2n < _2f.length; _2n++) { if (_2f[_2n].length >= 3 && _2m.indexOf(_2f[_2n]) >= 0) { return true; } }
return false;
}
for (_2b = 1; _2b <= _29.numLayers; _2b++) { if (_2k(_29.layer(_2b).name)) { _2e++; } }
if (!_2e) { throw new Error('Nenhuma camada com esses nomes na comp ' + _29.name); }
_2a = _29.duplicate(); _2a.name = '[storyboard] ' + _29.name;
for (_2b = 1; _2b <= _2a.numLayers; _2b++) {
_2c = _2a.layer(_2b);
try { if (_2c.isTrackMatte || _2c.guideLayer) { continue; } } catch (e0) {}
_2j = _2k(_2c.name);
try { if (_2c.enabled !== _2j) { _2c.enabled = _2j; } } catch (e1) {}
}
if (_26 === undefined || _26 === null) { _26 = _29.time; }
_2h = _2a.duration - _2a.frameDuration;
if (_26 > _2h) { _26 = _2h; }
if (_26 < 0) { _26 = 0; }
_2i = new File(_27);
if (_2i.exists) { _2i.remove(); }
_2a.saveFrameToPng(_26, _2i);
return { comp: _29.name, tempo: _26, largura: _2a.width, altura: _2a.height, dup: _2a.id, camadas: _2e };
};
am.sbApagar = function (_2o) {
var _2p, _2q;
for (_2p = app.project.numItems; _2p >= 1; _2p--) { _2q = app.project.item(_2p); if (_2q.id === Number(_2o) && _2q instanceof CompItem && /^\[storyboard\] /.test(_2q.name)) { _2q.remove(); return { ok: true }; } }
return { ok: false };
};
am.renderizarVideo = function (_2r, _2s, _2t, _2u, _2v) {
var _2w = am.findComp(_2r), _2x = app.project.renderQueue, _2y, _2z, _30 = [], _31 = [], _32 = null, _33, _34 = null, _35, _36, _37, _38, _39;
var _3a = typeof __call === 'function', _3b = false;
if (_2x.rendering) { throw new Error('A fila de render do After ja esta renderizando. Espere terminar.'); }
for (_2y = 1; _2y <= _2x.numItems; _2y++) {
_2z = _2x.item(_2y);
try { if (_2z.render) { _2z.render = false; _30.push(_2z); _31.push(_2y); } } catch (e0) {}
}
try {
_32 = _2x.items.add(_2w);
_38 = (_2t !== undefined && _2t !== null && _2t !== '') ? Math.max(0, Number(_2t) || 0) : 0;
_39 = (_2u !== undefined && _2u !== null && Number(_2u) > 0) ? Number(_2u) : _2w.duration - _38;
if (_38 >= _2w.duration) { _38 = 0; }
_39 = Math.max(_2w.frameDuration, Math.min(_39, _2w.duration - _38));
_32.timeSpanStart = _38;
_32.timeSpanDuration = _39;
if (_2v) { try { _32.setSetting('Resolution', 'Half'); } catch (eR) {} }
_33 = _32.outputModule(1);
_35 = _33.templates;
for (_2y = 0; _2y < _35.length; _2y++) { if (/H\.?264/i.test(_35[_2y]) && /15/.test(_35[_2y])) { _34 = _35[_2y]; break; } }
if (!_34) { for (_2y = 0; _2y < _35.length; _2y++) { if (/H\.?264/i.test(_35[_2y])) { _34 = _35[_2y]; break; } } }
if (!_34) { throw new Error('Nao achei o formato H.264 nos modelos de saida do After (precisa do After 2023 ou mais novo).'); }
_33.applyTemplate(_34);
_36 = new File(_2s);
if (_36.exists) { _36.remove(); }
_33.file = _36;
_37 = new Date().getTime();
if (_3a) {
__call('renderQueue.render', { wait: false });
_3b = true;
return { pendente: true, arquivo: _36.fsName, comp: _2w.name, compId: _2w.id, largura: _2w.width, altura: _2w.height,
inicio: _38, duracao: _39, fps: _2w.frameRate, formato: _34, t0: _37, desligados: _31, idx: _2x.numItems };
}
try { app.beginSuppressDialogs(); } catch (e1) {}
try { _2x.render(); } finally { try { app.endSuppressDialogs(false); } catch (e2) {} }
_36 = _33.file;
if (!_36 || !_36.exists) { throw new Error('O After terminou o render mas o arquivo nao apareceu.'); }
return { arquivo: _36.fsName, tamanho: _36.length, comp: _2w.name, compId: _2w.id, largura: _2w.width, altura: _2w.height,
inicio: _38, duracao: _39, fps: _2w.frameRate, segundos: Math.round((new Date().getTime() - _37) / 100) / 10, formato: _34 };
} finally {
if (!_3b) {
try { if (_32) { _32.remove(); } } catch (e3) {}
for (_2y = 0; _2y < _30.length; _2y++) { try { _30[_2y].render = true; } catch (e4) {} }
}
}
};
am.renderizarVideoAndamento = function () {
var _3c = __call('renderQueue.list', {}) || {}, _3d = _3c.progress || null;
return { renderizando: !!_3c.rendering, feitos: _3d ? _3d.done : null, total: _3d ? _3d.total : null };
};
am.renderizarVideoFim = function (_3e) {
var _3f = app.project.renderQueue, _3g = new File(_3e.arquivo), _3h = String(_3g.fsName).replace(/\\/g, '/').toLowerCase(), _3i, _3j, _3k, _3l = '';
for (_3i = _3f.numItems; _3i >= 1; _3i--) {
_3j = _3f.item(_3i);
try { _3k = _3j.outputModule(1).file; } catch (e0) { _3k = null; }
if (_3k && String(_3k.fsName).replace(/\\/g, '/').toLowerCase() === _3h) {
try { _3l = String(_3j.status); } catch (e1) {}
try { _3j.remove(); } catch (e2) {}
_3e.idx = 0;
break;
}
}
if (_3e.idx && _3e.idx <= _3f.numItems) {
try { _3j = _3f.item(_3e.idx); if (_3j.comp && _3j.comp.id === _3e.compId) { _3l = String(_3j.status); _3j.remove(); } } catch (e5) {}
}
for (_3i = 0; _3i < (_3e.desligados || []).length; _3i++) { try { _3f.item(_3e.desligados[_3i]).render = true; } catch (e3) {} }
_3g = new File(_3e.arquivo);
if (!_3g.exists) { throw new Error('O render terminou mas o arquivo nao apareceu' + (_3l ? ' (' + _3l + ')' : '') + '.'); }
_3e.tamanho = _3g.length;
_3e.segundos = Math.round((new Date().getTime() - _3e.t0) / 100) / 10;
delete _3e.pendente; delete _3e.desligados; delete _3e.t0; delete _3e.idx;
return _3e;
};
am.testeEscrita = function (_3m) {
var _3n = new File(_3m);
if (!_3n.open('w')) { throw new Error('O After bloqueou a gravacao de arquivos'); }
_3n.write('ok');
_3n.close();
_3n.remove();
return 'OK';
};
am.run = function (codigo, rotulo) {
var fn, r;
app.beginUndoGroup('Arcano Motion: ' + (rotulo || 'acao'));
try {
fn = eval('(function () {\n' + codigo + '\n})');
r = fn();
app.endUndoGroup();
return { resultado: (r === undefined ? null : r) };
} catch (e) {
try { app.endUndoGroup(); } catch (e2) {}
throw e;
}
};
var EXT_IMAGEM = /\.(jpe?g|png|webp)$/i;
am.camadaIA = function (_3o) {
var _3p = _3o ? am.compPassiva() : am.findComp();
if (!_3p) { return { comp: null, camada: null, passivo: true }; }
var _3q = { comp: _3p.name, compId: _3p.id, largura: _3p.width, altura: _3p.height, tempo: _3p.time, projeto: app.project.file ? app.project.file.fsName : null, camada: null };
if (_3p.selectedLayers.length) {
var _3r = _3p.selectedLayers[0], _3s = { indice: _3r.index, nome: _3r.name, temFonte: false, arquivo: null };
try {
if (_3r.source && _3r.source.width) {
_3s.temFonte = true;
_3s.largura = _3r.source.width;
_3s.altura = _3r.source.height;
try {
if (_3r.source.mainSource && _3r.source.mainSource.file && EXT_IMAGEM.test(_3r.source.mainSource.file.name) && _3r.source.mainSource.isStill) {
_3s.arquivo = _3r.source.mainSource.file.fsName;
}
} catch (e1) {}
}
} catch (e2) {}
_3q.camada = _3s;
}
return _3q;
};
am.camadaIAAlvo = function (_3t, _3u) {
var _3v = am.findComp(_3t || null), _3w = null, _3x;
var _3y = { comp: _3v.name, compId: _3v.id, largura: _3v.width, altura: _3v.height, tempo: _3v.time, duracao: _3v.duration, projeto: app.project.file ? app.project.file.fsName : null, camada: null };
if (_3u !== undefined && _3u !== null && _3u !== '') {
if (!isNaN(Number(_3u)) && Number(_3u) >= 1 && Number(_3u) <= _3v.numLayers) { _3w = _3v.layer(Number(_3u)); }
if (!_3w) { for (_3x = 1; _3x <= _3v.numLayers; _3x++) { if (_3v.layer(_3x).name === String(_3u)) { _3w = _3v.layer(_3x); break; } } }
if (!_3w) { throw new Error('Não achei a camada "' + _3u + '" na comp "' + _3v.name + '".'); }
} else if (_3v.selectedLayers.length) { _3w = _3v.selectedLayers[0]; }
if (_3w) {
var _3z = { indice: _3w.index, nome: _3w.name, temFonte: false, arquivo: null };
try {
if (_3w.source && _3w.source.width && !(_3w instanceof TextLayer) && !(_3w instanceof ShapeLayer)) {
_3z.temFonte = true; _3z.largura = _3w.source.width; _3z.altura = _3w.source.height;
try { if (_3w.source.mainSource && _3w.source.mainSource.file && EXT_IMAGEM.test(_3w.source.mainSource.file.name) && _3w.source.mainSource.isStill) { _3z.arquivo = _3w.source.mainSource.file.fsName; } } catch (e1) {}
}
} catch (e2) {}
_3y.camada = _3z;
}
return _3y;
};
am.exportarImagemIA = function (_40, _41, _42, _43, _44, _45) {
var _46 = am.findComp('id:' + _40), _47 = new File(_43), _48, _49, _4a;
if (_47.exists) { _47.remove(); }
if (_42 === 'frame') {
_46.saveFrameToPng(Math.min(_46.time, _46.duration - _46.frameDuration), _47);
return { tmpId: null, largura: _46.width, altura: _46.height };
}
_49 = _46.layer(_41);
if (!_49 || !_49.source || !_49.source.width) { throw new Error('A camada selecionada não tem imagem própria (texto ou shape). Use a opção "Frame atual da comp".'); }
_4a = _46.time - _49.startTime;
if (_4a < 0) { _4a = 0; }
var _4b = Math.max(0, Math.min(0.4, Number(_45) || 0)), _4c = Math.round(_49.source.width * (1 + 2 * _4b)), _4d = Math.round(_49.source.height * (1 + 2 * _4b));
_48 = app.project.items.addComp('__arcano_ia_tmp', _4c, _4d, 1, Math.max(_49.source.duration || 1, 1), _46.frameRate);
var _4e = _48.layers.add(_49.source);
try { _4e.property('ADBE Transform Group').property('ADBE Position').setValue([_4c / 2, _4d / 2]); } catch (eP) {}
if (_44) {
var _4f = /^#?([0-9a-f]{6})$/i.exec(String(_44)), _4g = _4f ? _4f[1] : '00b140';
var _4h = _48.layers.addSolid([parseInt(_4g.substr(0, 2), 16) / 255, parseInt(_4g.substr(2, 2), 16) / 255, parseInt(_4g.substr(4, 2), 16) / 255], 'fundo', _4c, _4d, 1); _4h.moveToEnd();
}
if (_4a > _48.duration - _48.frameDuration) { _4a = 0; }
_48.saveFrameToPng(_4a, _47);
return { tmpId: _48.id, largura: _4c, altura: _4d };
};
am.arvoreCamadas = function () {
var _4i = am.findComp(), _4j = [], _4k = {};
function _4l(_4m, _4n, _4o) {
if (_4k[_4m.id] || _4n > 5) { return; }
_4k[_4m.id] = true;
for (var _4p = 1; _4p <= _4m.numLayers; _4p++) {
var _4q = _4m.layer(_4p), _4r = false, _4s = false;
try { _4s = _4q.source instanceof CompItem; _4r = !!(_4q.source && _4q.source.width) && !(_4q instanceof TextLayer) && !(_4q instanceof ShapeLayer) && !_4q.nullLayer && !_4q.adjustmentLayer; } catch (e) {}
if (_4q instanceof CameraLayer || _4q instanceof LightLayer) { continue; }
var _4t = ''; try { _4t = String(_4q.blendingMode).replace(/^BlendingMode\./, ''); } catch (e2) {}
_4j.push({ compId: _4m.id, comp: _4m.name, caminho: _4o, nivel: _4n, indice: _4p, nome: _4q.name, imagem: _4r, precomp: _4s, ligada: _4q.enabled,
largura: _4r ? _4q.source.width : 0, altura: _4r ? _4q.source.height : 0, video: _4r && !_4s && _4q.source.duration > 0 && !(_4q.source.mainSource && _4q.source.mainSource.isStill) });
if (_4s) { _4l(_4q.source, _4n + 1, _4o + ' › ' + _4q.name); }
}
}
_4l(_4i, 0, _4i.name);
return { comp: _4i.name, compId: _4i.id, largura: _4i.width, altura: _4i.height, tempo: _4i.time, duracao: _4i.duration, camadas: _4j };
};
am.trocarPorVideo = function (_4u, _4v, _4w, _4x) {
_4x = _4x || {};
return desfazivel('trocar pelo vídeo da IA', function () {
var _4y = am.findComp(_4u || null), _4z;
function _50(_5z) {
if (_5z !== undefined && _5z !== null && !isNaN(Number(_5z)) && Number(_5z) >= 1 && Number(_5z) <= _4y.numLayers) { return _4y.layer(Number(_5z)); }
for (_4z = 1; _4z <= _4y.numLayers; _4z++) { if (_4y.layer(_4z).name === String(_5z)) { return _4y.layer(_4z); } }
throw new Error('Não achei a camada "' + _5z + '" na comp "' + _4y.name + '".');
}
var _51 = _50(_4w), _52 = _51.source;
var _53 = (_4v === undefined || _4v === null || _4v === '') ? (_51.index < _4y.numLayers ? _4y.layer(_51.index + 1) : null) : _50(_4v);
if (!_53 || _53 === _51) { throw new Error('Diga qual é a camada original (nome ou índice).'); }
if (!(_52 instanceof FootageItem) || !_52.width) { throw new Error('A camada "' + _51.name + '" não é um vídeo importado.'); }
if (!_53.source || !_53.source.width) { throw new Error('A camada "' + _53.name + '" não tem imagem para trocar.'); }
var _54 = _53.source.width, _55 = _53.source.height, _56 = _52.width, _57 = _52.height;
var _58 = Math.max(0, Math.min(0.4, Number(_4x.margem) || 0));
var _59 = Math.max(_54 * (1 + 2 * _58) / _56, _55 * (1 + 2 * _58) / _57), _5a = _53.name, _5b = _53.inPoint, _5c = _53.outPoint;
var _5d = _53.duplicate();
_5d.moveAfter(_53);
_5d.enabled = false;
try { _5d.name = _5a + ' (imagem original)'; } catch (eN) {}
var _5e = function (_60) {
if (!_60) { return null; }
var _61 = { p: _60, keys: [] };
if (_60.numKeys) { for (var _62 = 1; _62 <= _60.numKeys; _62++) { _61.keys.push(_60.keyValue(_62)); } } else { _61.valor = _60.value; }
return _61;
};
var _5f = function (_63, _64) {
if (!_63) { return; }
if (_63.keys.length) { for (var _65 = 1; _65 <= _63.keys.length && _65 <= _63.p.numKeys; _65++) { _63.p.setValueAtKey(_65, _64(_63.keys[_65 - 1])); } } else { _63.p.setValue(_64(_63.valor)); }
};
var _5g = _53.property('ADBE Transform Group');
var _5h = _5e(_5g.property('ADBE Anchor Point')), _5i = _5e(_5g.property('ADBE Scale')), _5j = [];
var _5k = _53.property('ADBE Mask Parade');
if (_5k) { for (_4z = 1; _4z <= _5k.numProperties; _4z++) { _5j.push(_5e(_5k.property(_4z).property('ADBE Mask Shape'))); } }
_53.replaceSource(_52, false);
try { if (_53.hasAudio) { _53.audioEnabled = false; } } catch (eAu) {}
try { if (_51.hasAudio) { _51.audioEnabled = false; } } catch (eAu2) {}
try { _53.name = _5a + ' (IA)'; } catch (eN2) {}
var _5l = function (_66) { var _67 = [(_66[0] - _54 / 2) / _59 + _56 / 2, (_66[1] - _55 / 2) / _59 + _57 / 2]; if (_66.length > 2) { _67.push(_66[2]); } return _67; };
_5f(_5h, _5l);
_5f(_5i, function (_68) { var _69 = [_68[0] * _59, _68[1] * _59]; if (_68.length > 2) { _69.push(_68[2]); } return _69; });
for (_4z = 0; _4z < _5j.length; _4z++) {
_5f(_5j[_4z], function (_6a) {
var _6b = new Shape(), _6c = [], _6d;
for (_6d = 0; _6d < _6a.vertices.length; _6d++) { _6c.push(_5l(_6a.vertices[_6d])); }
_6b.vertices = _6c;
var _6e = [], _6f = []; for (_6d = 0; _6d < _6a.inTangents.length; _6d++) { _6e.push([_6a.inTangents[_6d][0] / _59, _6a.inTangents[_6d][1] / _59]); _6f.push([_6a.outTangents[_6d][0] / _59, _6a.outTangents[_6d][1] / _59]); }
_6b.inTangents = _6e; _6b.outTangents = _6f; _6b.closed = _6a.closed;
return _6b;
});
}
var _5m = _4x['final'], _5n = _5m === 'inverter' ? 'inverter' : (_5m === 'segurar' || _4x.loop === false ? 'segurar' : 'loop');
try {
_53.timeRemapEnabled = true;
var _5o = _53.property('ADBE Time Remapping');
if (_5n === 'loop') {
_5o.expression = 'loopOut("cycle")';
} else {
try { _5o.expression = ''; } catch (eX) {}
while (_5o.numKeys > 0) { _5o.removeKey(1); }
var _5p = _52.frameDuration || _4y.frameDuration, _5q = Math.max(0, _52.duration - _5p), _5r = _5b;
if (_5n === 'inverter' && _5b + _5q > _5c) { _5r = _5c - _5q; }
_5o.setValueAtTime(_5r, _5n === 'inverter' ? _5q : 0);
_5o.setValueAtTime(_5r + _5q, _5n === 'inverter' ? 0 : _5q);
}
_53.inPoint = _5b; _53.outPoint = _5c;
} catch (eL) {}
var _5s = null;
if (_4x.chroma) {
var _5t = _53.property('ADBE Effect Parade');
if (!_5t.canAddProperty('Keylight 906')) { throw new Error('O Keylight não está disponível neste After para o chroma key.'); }
_5s = _5t.addProperty('Keylight 906');
try { _5s.name = 'Arcano Chroma'; } catch (eK) {}
var _5u = /^#?([0-9a-f]{6})$/i.exec(String(_4x.cor || '#00b140')), _5v = _5u ? _5u[1] : '00b140';
var _5w = acharControle(_5s, ['Screen Colour', 'Screen Color']);
if (_5w) { try { _5w.setValue([parseInt(_5v.substr(0, 2), 16) / 255, parseInt(_5v.substr(2, 2), 16) / 255, parseInt(_5v.substr(4, 2), 16) / 255, 1]); } catch (eC) {} }
var _5x = acharControle(_5s, ['Clip Black']); if (_5x) { try { _5x.setValue(10); } catch (eB) {} }
var _5y = acharControle(_5s, ['Clip White']); if (_5y) { try { _5y.setValue(90); } catch (eW) {} }
try { _5s.moveTo(1); } catch (eM) {}
}
if (_51 !== _53) { try { _51.remove(); } catch (eR) {} }
return { camada: _53.name, indice: _53.index, original: _5d.name, comp: _4y.name, escala: _59, chroma: !!_5s, loop: _5n === 'loop', 'final': _5n,
mensagem: 'Trocado: "' + _53.name + '" com os mesmos efeitos, máscaras, mesclagem e lugar. A imagem original ficou desligada logo abaixo ("' + _5d.name + '").' };
});
};
am.gpImportar = function (_6g) {
var _6h = app.project.importFile(new ImportOptions(new File(_6g)));
if (!_6h.width || !_6h.height || !_6h.duration) { try { _6h.remove(); } catch (e0) {} throw new Error('O After não leu esse arquivo como vídeo.'); }
var _6i = _6h.frameRate || 30, _6j = app.project.items.addComp('__arcano_gp_tmp', _6h.width, _6h.height, _6h.pixelAspect || 1, _6h.duration, _6i);
_6j.layers.add(_6h);
return { compId: _6j.id, itemId: _6h.id, duracao: _6h.duration, largura: _6h.width, altura: _6h.height, fps: _6i };
};
am.gpRemover = function (_6k, _6l) {
var _6m, _6n;
for (_6m = app.project.numItems; _6m >= 1; _6m--) {
_6n = app.project.item(_6m);
if ((_6n instanceof CompItem && _6n.id === _6k && _6n.name === '__arcano_gp_tmp') || (_6n.id === _6l && _6n instanceof FootageItem)) { try { _6n.remove(); } catch (e) {} }
}
return true;
};
am.removerTempIA = function (_6o) {
var _6p, _6q;
for (_6p = app.project.numItems; _6p >= 1; _6p--) {
_6q = app.project.item(_6p);
if (_6q instanceof CompItem && _6q.id === _6o && _6q.name === '__arcano_ia_tmp') { _6q.remove(); return true; }
}
return false;
};
function pastaIA() {
var _6r = app.project, _6s, _6t;
for (_6s = 1; _6s <= _6r.numItems; _6s++) {
_6t = _6r.item(_6s);
if (_6t instanceof FolderItem && _6t.name === 'Arcano IA') { return _6t; }
}
return _6r.items.addFolder('Arcano IA');
}
am.importarVideoIA = function (_6u, _6v, _6w, _6x, _6y) {
return colocarMidiaIA(_6u, _6v, _6w, _6x, _6y, false);
};
am.importarWeb = function (_6z, _70, _71) {
return desfazivel('arquivo da internet', function () {
var _72 = app.project.importFile(new ImportOptions(new File(_6z))), _73 = null, _74 = app.project, _75, _76, _77;
for (_75 = 1; _75 <= _74.numItems; _75++) { _76 = _74.item(_75); if (_76 instanceof FolderItem && _76.name === 'Arcano Web') { _73 = _76; break; } }
if (!_73) { _73 = _74.items.addFolder('Arcano Web'); }
try { _72.parentFolder = _73; } catch (e0) {}
_77 = { item: _72.name, itemId: _72.id, largura: _72.width || 0, altura: _72.height || 0, duracao: _72.duration || 0 };
if (_71) {
var _78 = am.findComp(_70 || null), _79 = _78.layers.add(_72), _7a;
if (_72.width && _72.height) {
_7a = Math.min(_78.width * 0.8 / _72.width, _78.height * 0.8 / _72.height, 1) * 100;
_79.property('ADBE Transform Group').property('ADBE Scale').setValue([_7a, _7a]);
}
_77.camada = _79.name; _77.indice = _79.index; _77.comp = _78.name; _77.compId = _78.id;
}
return _77;
});
};
am.importarArquivos = function (_7b) {
return desfazivel('arquivos do usuário', function () {
var _7c = app.project, _7d = null, _7e, _7f, _7g, _7h = [], _7i = 0;
for (_7e = 1; _7e <= _7c.numItems; _7e++) {
_7g = _7c.item(_7e);
if (_7g.id > _7i) { _7i = _7g.id; }
if (!_7d && _7g instanceof FolderItem && _7g.name === 'Arcano Arquivos') { _7d = _7g; }
}
if (!_7d) { _7d = _7c.items.addFolder('Arcano Arquivos'); }
for (_7e = 0; _7e < _7b.length; _7e++) {
var _7j = _7b[_7e], _7k = { nome: _7j.nome }, _7l, _7m;
try {
_7l = new ImportOptions(new File(_7j.caminho));
if (/\.(psd|psb)$/i.test(_7j.caminho)) {
try {
if (_7l.canImportAs(ImportAsType.COMP_CROPPED_LAYERS)) { _7l.importAs = ImportAsType.COMP_CROPPED_LAYERS; }
else if (_7l.canImportAs(ImportAsType.COMP)) { _7l.importAs = ImportAsType.COMP; }
} catch (e1) {}
}
_7m = _7c.importFile(_7l);
try { _7m.parentFolder = _7d; } catch (e2) {}
_7k.item = _7m.name; _7k.id = _7m.id;
_7k.tipo = (_7m instanceof CompItem) ? 'comp' : 'footage';
_7k.largura = _7m.width || 0; _7k.altura = _7m.height || 0; _7k.duracao = _7m.duration || 0;
if (_7m instanceof CompItem) {
_7k.camadas = _7m.numLayers; _7k.nomesCamadas = [];
for (_7f = 1; _7f <= _7m.numLayers && _7f <= 40; _7f++) { _7k.nomesCamadas.push(_7m.layer(_7f).name); }
}
} catch (e) { _7k.erro = String(e && e.message ? e.message : e); }
_7h.push(_7k);
}
for (_7e = _7c.numItems; _7e >= 1; _7e--) {
_7g = _7c.item(_7e);
if (_7g.id > _7i && _7g instanceof FolderItem && _7g !== _7d && _7g.parentFolder === _7c.rootFolder) {
try { _7g.parentFolder = _7d; } catch (e3) {}
}
}
return _7h;
});
};
var NOMES_AUDIO = { narracao: '[AUDIO] Narração', sfx: '[AUDIO] Efeitos sonoros', trilha: '[AUDIO] Trilha sonora' };
function soAudio(_7n) { try { return _7n.hasAudio && !_7n.hasVideo && !(_7n.source instanceof CompItem); } catch (e) { return false; } }
function tipoDoAudio(_7o) {
if (/narra|voz|voice|locu/i.test(_7o)) { return 'narracao'; }
if (/trilha|m[uú]sica|music|track|song|\bbgm\b|soundtrack/i.test(_7o)) { return 'trilha'; }
return 'sfx';
}
function compDeAudio(_7p, _7q, _7r) {
var _7s = NOMES_AUDIO[_7q], _7t, _7u, _7v = null, _7w = null;
for (_7t = 1; _7t <= _7p.numLayers && !_7v; _7t++) { _7u = _7p.layer(_7t); try { if (_7u.source instanceof CompItem && _7u.source.name === _7s) { _7v = _7u.source; _7w = _7u; } } catch (e) {} }
if (!_7v) {
_7v = app.project.items.addComp(_7s, _7p.width, _7p.height, _7p.pixelAspect, _7p.duration, _7p.frameRate);
try { _7v.parentFolder = pastaProjeto('Arcano Áudio'); } catch (e1) {}
_7w = _7p.layers.add(_7v); _7w.startTime = 0;
try { _7w.moveToEnd(); } catch (e2) {}
}
var _7x = Math.max(_7v.duration, _7p.duration, Number(_7r) || 0);
if (_7x > _7v.duration) { _7v.duration = _7x; }
try { if (_7w.startTime === 0 && _7w.outPoint < Math.min(_7v.duration, _7p.duration)) { _7w.outPoint = Math.min(_7v.duration, _7p.duration); } } catch (e3) {}
return _7v;
}
function organizarAudioSolto(_7y) {
var _7z, _80, _81 = [];
for (_7z = 1; _7z <= _7y.numLayers; _7z++) { _80 = _7y.layer(_7z); if (soAudio(_80)) { _81.push(_80); } }
for (_7z = 0; _7z < _81.length; _7z++) {
_80 = _81[_7z];
var _82 = compDeAudio(_7y, tipoDoAudio(_80.name + ' ' + (_80.source ? _80.source.name : '')), _80.outPoint);
try { _80.copyToComp(_82); _80.remove(); } catch (e) {}
}
}
function arquivarCamadasDeAudio(_83) {
var _84, _85, _86 = [];
for (_84 = 1; _84 <= _83.numLayers; _84++) { _85 = _83.layer(_84); if (!/^BACKUP · /.test(_85.name)) { _86.push(_85); } }
for (_84 = 0; _84 < _86.length; _84++) {
_85 = _86[_84];
try { _85.name = 'BACKUP · ' + _85.name; } catch (e1) {}
try { _85.audioEnabled = false; } catch (e2) {}
try { _85.moveToEnd(); } catch (e3) {}
}
}
am.organizarAudio = function (_87) {
return desfazivel('organizar áudio', function () {
var _88; try { _88 = am.findComp(_87 ? 'id:' + _87 : null); } catch (e0) { _88 = am.findComp(); }
organizarAudioSolto(_88);
return { comp: _88.name };
});
};
am.importarAudioIA = function (_89, _8a, _8b, _8c, _8d, _8e) {
return desfazivel('áudio da IA', function () {
var _8f, _8g, _8h, _8i = Number(_8c) || 0, _8j;
try { _8f = am.findComp(_89 ? 'id:' + _89 : null); } catch (e0) { _8f = am.findComp(); }
_8d = _8d === 'trilha' ? 'trilha' : (_8d === 'narracao' ? 'narracao' : tipoDoAudio(_8b));
organizarAudioSolto(_8f);
_8g = app.project.importFile(new ImportOptions(new File(_8a)));
try { _8g.parentFolder = pastaIA(); } catch (e1) {}
if (_8i < 0) { _8i = 0; }
_8j = compDeAudio(_8f, _8d, _8i + _8g.duration);
if (!_8e) { arquivarCamadasDeAudio(_8j); }
_8h = _8j.layers.add(_8g);
_8h.name = _8b;
_8h.startTime = _8i;
return { camada: _8h.name, indice: _8h.index, comp: _8j.name, compId: _8j.id, comp_principal: _8f.name, duracao: _8g.duration, inicio: _8h.startTime, comp_duracao: _8f.duration };
});
};
am.montarCamadasAE = function (_8k, _8l, _8m, _8n, _8o, _8p, _8q, _8r) {
app.beginUndoGroup('Arcano Motion: decompor em camadas');
var _8s = null, _8t = null, _8u = null;
try {
var _8v, _8w = null, _8x, _8y, _8z, _90, _91, _92, _93, _94, _95, _96, _97, _98, _99, _9a, _9b = [];
try { _8v = am.findComp('id:' + _8k); } catch (e0) { _8v = am.findComp(); }
if (!_8r) {
if (_8l && _8l <= _8v.numLayers && _8v.layer(_8l).name === _8m) { _8w = _8v.layer(_8l); }
if (!_8w && _8m) { try { _8w = _8v.layer(_8m); } catch (e1) { _8w = null; } }
}
_8p = Math.max(4, Math.round(Number(_8p) || 0)); _8q = Math.max(4, Math.round(Number(_8q) || 0));
var _9c = pastaProjeto('Arcano Camadas');
_8s = app.project.items.addComp(_8o, _8p, _8q, 1, _8v.duration, _8v.frameRate);
_8s.parentFolder = _9c;
_8t = app.project.items.addFolder(_8o + ' · arquivos'); _8t.parentFolder = _9c;
for (_8x = 0; _8x < _8n.length; _8x++) {
_8y = _8n[_8x];
_8z = app.project.importFile(new ImportOptions(new File(_8y.arquivo)));
_8z.parentFolder = _8t;
_90 = _8s.layers.add(_8z);
_90.name = String(_8y.nome || ('Camada ' + (_8x + 1))).substr(0, 100);
_91 = _90.property('ADBE Transform Group');
_91.property('ADBE Anchor Point').setValue([_8z.width / 2, _8z.height / 2]);
_91.property('ADBE Position').setValue([Number(_8y.x) + Number(_8y.w) / 2, Number(_8y.y) + Number(_8y.h) / 2]);
_9a = Number(_8y.w) / _8z.width * 100;
_91.property('ADBE Scale').setValue([_9a, _9a]);
_90.startTime = 0; _90.inPoint = 0; _90.outPoint = _8s.duration;
}
for (_8x = 1; _8x <= _8s.numLayers; _8x++) { _9b.push({ id: _8x, nome: _8s.layer(_8x).name }); }
_8u = _8v.layers.add(_8s);
_8u.name = _8o;
_92 = _8u.property('ADBE Transform Group');
_92.property('ADBE Anchor Point').setValue([_8p / 2, _8q / 2]);
if (_8w && _8w.source && _8w.source.width) {
_91 = _8w.property('ADBE Transform Group');
if (_91.property('ADBE Position').dimensionsSeparated) {
_93 = [_91.property('ADBE Position_0').value, _91.property('ADBE Position_1').value];
if (_8w.threeDLayer) { _93.push(_91.property('ADBE Position_2').value); }
} else { _93 = _91.property('ADBE Position').value; }
_94 = _91.property('ADBE Anchor Point').value;
_95 = _91.property('ADBE Scale').value;
_96 = _95[0] / 100; _97 = _95[1] / 100;
_98 = _93[0] + (_8w.source.width / 2 - _94[0]) * _96;
_99 = _93[1] + (_8w.source.height / 2 - _94[1]) * _97;
_9a = _8w.source.width * Math.abs(_96) / _8p * 100;
try { if (_8w.parent) { _8u.parent = _8w.parent; } } catch (e2) {}
if (_8w.threeDLayer) { _8u.threeDLayer = true; _92.property('ADBE Position').setValue([_98, _99, _93.length > 2 ? _93[2] : 0]); }
else { _92.property('ADBE Position').setValue([_98, _99]); }
_92.property('ADBE Scale').setValue(_8u.threeDLayer ? [_9a, _9a, 100] : [_9a, _9a]);
try { _92.property('ADBE Rotate Z').setValue(_91.property('ADBE Rotate Z').value); } catch (e3) {}
try { _92.property('ADBE Opacity').setValue(_91.property('ADBE Opacity').value); } catch (e5) {}
_8u.startTime = 0; _8u.inPoint = _8w.inPoint; _8u.outPoint = _8w.outPoint;
_8u.moveBefore(_8w);
_8w.enabled = false;
} else {
_9a = Math.min(_8v.width / _8p, _8v.height / _8q) * 100;
_92.property('ADBE Position').setValue([_8v.width / 2, _8v.height / 2]);
_92.property('ADBE Scale').setValue([_9a, _9a]);
_8u.startTime = 0; _8u.inPoint = 0; _8u.outPoint = _8v.duration;
_8u.moveToBeginning();
}
app.endUndoGroup();
return { grupo: _8s.name, grupoId: _8s.id, camada: _8u.name, indice: _8u.index, comp: _8v.name, compId: _8v.id, documento: _8v.name, original: _8w ? _8w.name : null, originalIndice: _8w ? _8w.index : null, largura: _8p, altura: _8q, camadas: _9b };
} catch (e) {
try { if (_8u) { _8u.remove(); } } catch (eR1) {}
try { if (_8s) { _8s.remove(); } } catch (eR2) {}
try { if (_8t) { _8t.remove(); } } catch (eR3) {}
try { app.endUndoGroup(); } catch (e4) {}
throw e;
}
};
am.importarImagemIA = function (_9d, _9e, _9f, _9g, _9h) {
return colocarMidiaIA(_9d, _9e, _9f, _9g, _9h, true);
};
function colocarMidiaIA(_9i, _9j, _9k, _9l, _9m, _9n) {
var _9o, _9p = null, _9q, _9r, _9s, _9t, _9u, _9v, _9w, _9x, _9y, _9z, _a0, _a1;
app.beginUndoGroup(_9n ? 'Arcano Motion: imagem da IA' : 'Arcano Motion: vídeo da IA');
try {
try { _9o = am.findComp('id:' + _9i); } catch (e0) { _9o = am.findComp(); }
if (_9j && _9j <= _9o.numLayers && _9o.layer(_9j).name === _9k) { _9p = _9o.layer(_9j); }
if (!_9p && _9k) { try { _9p = _9o.layer(_9k); } catch (e1) { _9p = null; } }
_9q = app.project.importFile(new ImportOptions(new File(_9l)));
_9q.parentFolder = pastaIA();
_9r = _9o.layers.add(_9q);
_9r.name = _9m;
try { if (!_9n && _9r.hasAudio) { _9r.audioEnabled = false; } } catch (eAu) {}
_9t = _9r.property('ADBE Transform Group');
_9t.property('ADBE Anchor Point').setValue([_9q.width / 2, _9q.height / 2]);
if (_9p && _9p.source && _9p.source.width) {
_9s = _9p.property('ADBE Transform Group');
if (_9s.property('ADBE Position').dimensionsSeparated) {
_9u = [_9s.property('ADBE Position_0').value, _9s.property('ADBE Position_1').value];
if (_9p.threeDLayer) { _9u.push(_9s.property('ADBE Position_2').value); }
} else { _9u = _9s.property('ADBE Position').value; }
_9v = _9s.property('ADBE Anchor Point').value;
_9w = _9s.property('ADBE Scale').value;
_9x = _9w[0] / 100; _9y = _9w[1] / 100;
_9z = _9u[0] + (_9p.source.width / 2 - _9v[0]) * _9x;
_a0 = _9u[1] + (_9p.source.height / 2 - _9v[1]) * _9y;
_a1 = Math.max(_9p.source.width * Math.abs(_9x) / _9q.width, _9p.source.height * Math.abs(_9y) / _9q.height) * 100;
try { if (_9p.parent) { _9r.parent = _9p.parent; } } catch (e2) {}
if (_9p.threeDLayer) { _9r.threeDLayer = true; _9t.property('ADBE Position').setValue([_9z, _a0, _9u.length > 2 ? _9u[2] : 0]); }
else { _9t.property('ADBE Position').setValue([_9z, _a0]); }
_9t.property('ADBE Scale').setValue(_9r.threeDLayer ? [_a1, _a1, 100] : [_a1, _a1]);
try { _9t.property('ADBE Rotate Z').setValue(_9s.property('ADBE Rotate Z').value); } catch (e3) {}
if (_9n) { _9r.startTime = 0; _9r.inPoint = _9p.inPoint; _9r.outPoint = _9p.outPoint; }
else { _9r.startTime = _9p.inPoint; }
_9r.moveBefore(_9p);
} else {
_a1 = (_9n ? Math.min(_9o.width / _9q.width, _9o.height / _9q.height) : Math.max(_9o.width / _9q.width, _9o.height / _9q.height)) * 100;
_9t.property('ADBE Position').setValue([_9o.width / 2, _9o.height / 2]);
_9t.property('ADBE Scale').setValue([_a1, _a1]);
if (_9n) { _9r.startTime = 0; _9r.inPoint = 0; _9r.outPoint = _9o.duration; }
else { _9r.startTime = _9o.time; }
if (_9p) { _9r.moveBefore(_9p); }
}
app.endUndoGroup();
return { camada: _9r.name, indice: _9r.index, comp: _9o.name, duracao: _9q.duration, largura: _9q.width, altura: _9q.height, fps: _9q.frameRate || null, original: _9p ? _9p.name : null, itemId: _9q.id };
} catch (e) {
try { app.endUndoGroup(); } catch (e4) {}
throw e;
}
}
function desfazivel(_a2, _a3) {
app.beginUndoGroup('Arcano Motion: ' + _a2);
try {
var _a4 = _a3();
app.endUndoGroup();
return _a4;
} catch (e) {
try { app.endUndoGroup(); } catch (e2) {}
throw e;
}
}
function selecao(_a5, _a6) {
var _a7 = _a5.selectedLayers, _a8 = [], _a9;
for (_a9 = 0; _a9 < _a7.length; _a9++) { _a8.push(_a7[_a9]); }
_a8.sort(function (_aa, _ab) { return _aa.index - _ab.index; });
if (_a6 && !_a8.length) { throw new Error('Selecione pelo menos uma camada na timeline.'); }
return _a8;
}
function T(_ac) { return _ac.property('ADBE Transform Group'); }
function efeitos(_ad) { return _ad.property('ADBE Effect Parade'); }
function ehVisual(_ae) {
if (_ae instanceof CameraLayer || _ae instanceof LightLayer) { return false; }
try { if (!_ae.hasVideo) { return false; } } catch (e) {}
try { if (_ae.guideLayer) { return false; } } catch (e2) {}
return true;
}
function nDimsEase(_af) {
var _ag = _af.propertyValueType;
if (_ag === PropertyValueType.TwoD_SPATIAL || _ag === PropertyValueType.ThreeD_SPATIAL) { return 1; }
if (_ag === PropertyValueType.TwoD) { return 2; }
if (_ag === PropertyValueType.ThreeD) { return 3; }
return 1;
}
function easeNaChave(_ah, _ai, _aj, _ak) {
var _al = nDimsEase(_ah), _am = [], _an = [], _ao;
_aj = Math.max(0.1, Math.min(100, _aj));
_ak = Math.max(0.1, Math.min(100, _ak));
for (_ao = 0; _ao < _al; _ao++) { _am.push(new KeyframeEase(0, _aj)); _an.push(new KeyframeEase(0, _ak)); }
_ah.setInterpolationTypeAtKey(_ai, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.BEZIER);
_ah.setTemporalEaseAtKey(_ai, _am, _an);
}
function ehEspacial(_ap) {
var _aq = _ap.propertyValueType;
return _aq === PropertyValueType.TwoD_SPATIAL || _aq === PropertyValueType.ThreeD_SPATIAL;
}
function chaves(_ar, _as, _at) {
var _au, _av, _aw, _ax = [], _ay = [];
for (_au = 0; _au < _as.length; _au++) { _ax.push(_as[_au][0]); _ay.push(_as[_au][1]); }
try { _ar.setValuesAtTimes(_ax, _ay); } catch (eV) { for (_au = 0; _au < _as.length; _au++) { _ar.setValueAtTime(_as[_au][0], _as[_au][1]); } }
for (_au = 0; _au < _as.length; _au++) {
_aw = _as[_au];
_av = _ar.nearestKeyIndex(_aw[0]);
if (_at === 'linear') {
_ar.setInterpolationTypeAtKey(_av, KeyframeInterpolationType.LINEAR, KeyframeInterpolationType.LINEAR);
} else if (_at === 'hold') {
_ar.setInterpolationTypeAtKey(_av, KeyframeInterpolationType.HOLD, KeyframeInterpolationType.HOLD);
} else {
easeNaChave(_ar, _av, _aw[2] === undefined ? 85 : _aw[2], _aw[3] === undefined ? 20 : _aw[3]);
}
if (ehEspacial(_ar)) {
try {
_ar.setSpatialAutoBezierAtKey(_av, false); _ar.setSpatialContinuousAtKey(_av, false);
var _az = _ar.propertyValueType === PropertyValueType.ThreeD_SPATIAL ? [0, 0, 0] : [0, 0];
_ar.setSpatialTangentsAtKey(_av, _az, _az);
} catch (e) {}
}
}
}
function mistura(_b0, _b1, _b2) {
if (_b0 !== null && typeof _b0 === 'object' && _b0.length !== undefined) {
var _b3 = [], _b4;
for (_b4 = 0; _b4 < _b0.length; _b4++) { _b3.push(_b0[_b4] + (_b1[_b4] - _b0[_b4]) * _b2); }
return _b3;
}
return _b0 + (_b1 - _b0) * _b2;
}
var CURVAS = {
linear: function (_b5) { return _b5; },
ease: function (_b6) { return _b6 < 0.5 ? 4 * _b6 * _b6 * _b6 : 1 - Math.pow(-2 * _b6 + 2, 3) / 2; },
expo: function (_b7) { return _b7 >= 1 ? 1 : 1 - Math.pow(2, -10 * _b7); },
back: function (_b8) { var _b9 = 1.70158, _ba = _b9 + 1; return 1 + _ba * Math.pow(_b8 - 1, 3) + _b9 * Math.pow(_b8 - 1, 2); },
elastic: function (_bb) {
if (_bb <= 0) { return 0; }
if (_bb >= 1) { return 1; }
return Math.pow(2, -10 * _bb) * Math.sin((_bb * 10 - 0.75) * (2 * Math.PI / 3)) + 1;
},
bounce: function (_bc) {
var _bd = 7.5625, _be = 2.75;
if (_bc < 1 / _be) { return _bd * _bc * _bc; }
if (_bc < 2 / _be) { _bc -= 1.5 / _be; return _bd * _bc * _bc + 0.75; }
if (_bc < 2.5 / _be) { _bc -= 2.25 / _be; return _bd * _bc * _bc + 0.9375; }
_bc -= 2.625 / _be; return _bd * _bc * _bc + 0.984375;
}
};
function animarProp(_bf, _bg, _bh, _bi, _bj, _bk, _bl, _bm) {
if (_bk === 'expo' || _bk === 'ease' || _bk === 'linear') {
var _bn = _bk === 'expo' ? 15 : (_bk === 'ease' ? 25 : 0.1);
var _bo = _bk === 'expo' ? 90 : (_bk === 'ease' ? 85 : 0.1);
if (_bl) { var _bp = _bn; _bn = _bo; _bo = _bp; }
if (_bk === 'linear') { chaves(_bf, [[_bg, _bi], [_bg + _bh, _bj]], 'linear'); }
else { chaves(_bf, [[_bg, _bi, 50, _bn], [_bg + _bh, _bj, _bo, 50]], 'ease'); }
return;
}
if (CURVA_EXPR[_bk] && _bf.canSetExpression !== false && ehExprNossa(exprTexto(_bf))) {
try {
chaves(_bf, [[_bg, _bi], [_bg + _bh, _bj]], 'linear');
exprPor(_bf, 'curva-' + Math.round(_bg * 1000), blocoCurva(_bk, _bl, _bg, _bg + _bh), true);
return;
} catch (eC) { try { _bf.removeKey(_bf.nearestKeyIndex(_bg + _bh)); _bf.removeKey(_bf.nearestKeyIndex(_bg)); } catch (eR) {} }
}
var _bq = CURVAS[_bk] || CURVAS.ease;
var _br = Math.max(2, Math.round(_bh * _bm)), _bs = [], _bt, _bu, _bv;
for (_bt = 0; _bt <= _br; _bt++) {
_bu = _bt / _br;
_bv = _bt === 0 ? 0 : (_bt === _br ? 1 : (_bl ? 1 - _bq(1 - _bu) : _bq(_bu)));
_bs.push([_bg + _bh * _bu, mistura(_bi, _bj, _bv)]);
}
chaves(_bf, _bs, 'linear');
}
var CURVA_EXPR = {
back: 'aR = 1 + 2.70158 * Math.pow(aU - 1, 3) + 1.70158 * Math.pow(aU - 1, 2);',
elastic: 'aR = aU <= 0 ? 0 : (aU >= 1 ? 1 : Math.pow(2, -10 * aU) * Math.sin((aU * 10 - 0.75) * (2 * Math.PI / 3)) + 1);',
bounce: 'var aN = 7.5625, aD = 2.75; if (aU < 1 / aD) { aR = aN * aU * aU; } else if (aU < 2 / aD) { aU -= 1.5 / aD; aR = aN * aU * aU + 0.75; } else if (aU < 2.5 / aD) { aU -= 2.25 / aD; aR = aN * aU * aU + 0.9375; } else { aU -= 2.625 / aD; aR = aN * aU * aU + 0.984375; }'
};
function blocoCurva(_bw, _bx, _by, _bz) {
return '// curva ' + _bw + (_bx ? ' (saida)' : '') + ' entre os 2 keyframes\n' +
'var aT = (typeof r != "undefined" && r !== null) ? r : time, aA = ' + nx(_by) + ', aB = ' + nx(_bz) + ';\n' +
'if (numKeys >= 2 && aT > aA && aT < aB) {\n' +
'  var aK1 = nearestKey(aA), aK2 = nearestKey(aB);\n' +
'  if (Math.abs(aK1.time - aA) < 0.002 && Math.abs(aK2.time - aB) < 0.002 && aK2.index == aK1.index + 1) {\n' +
'    var aU = (aT - aA) / (aB - aA), aR = aU;\n' +
(_bx ? '    aU = 1 - aU;\n    ' + CURVA_EXPR[_bw] + '\n    aR = 1 - aR;\n' : '    ' + CURVA_EXPR[_bw] + '\n') +
'    v = add(aK1.value, mul(sub(aK2.value, aK1.value), aR));\n' +
'  }\n' +
'}';
}
function trilhaPosicao(_c0, _c1, _c2, _c3, _c4, _c5, _c6, _c7) {
var _c8 = T(_c0).property('ADBE Position');
if (_c8.dimensionsSeparated) {
var _c9 = ['ADBE Position_0', 'ADBE Position_1', 'ADBE Position_2'], _ca;
for (_ca = 0; _ca < _c3.length && _ca < 3; _ca++) {
if (_ca === 2 && !_c0.threeDLayer) { break; }
if (_c3[_ca] !== _c4[_ca]) { animarProp(T(_c0).property(_c9[_ca]), _c1, _c2, _c3[_ca], _c4[_ca], _c5, _c6, _c7); }
}
return;
}
animarProp(_c8, _c1, _c2, _c3, _c4, _c5, _c6, _c7);
}
function valorPos(_cb, _cc) {
var _cd = T(_cb).property('ADBE Position');
if (_cd.dimensionsSeparated) {
var _ce = [T(_cb).property('ADBE Position_0').valueAtTime(_cc, false), T(_cb).property('ADBE Position_1').valueAtTime(_cc, false)];
if (_cb.threeDLayer) { _ce.push(T(_cb).property('ADBE Position_2').valueAtTime(_cc, false)); }
return _ce;
}
return _cd.valueAtTime(_cc, false);
}
function retanguloCamada(_cf, _cg) {
try { var _ch = _cf.sourceRectAtTime(_cg, false); if (_ch && _ch.width > 0) { return _ch; } } catch (e) {}
try { return { left: 0, top: 0, width: _cf.source.width, height: _cf.source.height }; } catch (e2) {}
return { left: 0, top: 0, width: 100, height: 100 };
}
function efeitoBlur(_ci) {
var _cj = efeitos(_ci), _ck;
for (_ck = 1; _ck <= _cj.numProperties; _ck++) { if (_cj.property(_ck).matchName === 'ADBE Gaussian Blur 2' && _cj.property(_ck).name.indexOf('Arcano') === 0) { return _cj.property(_ck); } }
var _cl = _cj.addProperty('ADBE Gaussian Blur 2');
_cl.name = 'Arcano Blur';
return _cl;
}
function mascaraCortina(_cm, _cn, _co) {
var _cp = retanguloCamada(_cm, _cn);
var _cq = _cm.property('ADBE Mask Parade').addProperty('ADBE Mask Atom');
_cq.name = 'Arcano Cortina';
function _cr(_cs) {
var _ct = new Shape(), _cu, _cv, _cw, _cx;
if (_co) {
var _cy = _cp.left + _cp.width / 2, _cz = _cp.width / 2 * _cs + 0.01;
_cu = _cy - _cz; _cv = _cy + _cz; _cw = _cp.top - 2; _cx = _cp.top + _cp.height + 2;
} else {
var _d0 = _cp.top + _cp.height / 2, _d1 = _cp.height / 2 * _cs + 0.01;
_cu = _cp.left - 2; _cv = _cp.left + _cp.width + 2; _cw = _d0 - _d1; _cx = _d0 + _d1;
}
_ct.vertices = [[_cu, _cw], [_cv, _cw], [_cv, _cx], [_cu, _cx]];
_ct.closed = true;
return _ct;
}
return { prop: _cq.property('ADBE Mask Shape'), fechada: _cr(0), aberta: _cr(1) };
}
var PRESETS = {
'fade':            { trilhas: [['opac', 0, 'ease']] },
'subida-suave':    { trilhas: [['pos', [0, 0.06], 'expo'], ['opac', 0, 'ease']] },
'slide-cima':      { trilhas: [['pos', [0, 0.35], 'expo'], ['opac', 0, 'ease']] },
'lateral':         { trilhas: [['pos', [-0.3, 0], 'expo'], ['opac', 0, 'ease']] },
'quique-lateral':  { trilhas: [['pos', [-0.6, 0], 'bounce']] },
'quique-vertical': { trilhas: [['pos', [0, -0.6], 'bounce']] },
'escala-elastica': { trilhas: [['escala', 0, 'elastic']] },
'overshoot':       { trilhas: [['escala', 0, 'back']] },
'snap':            { trilhas: [['escala', 60, 'expo'], ['opac', 0, 'expo']], dur: 0.35 },
'zoom-profundo':   { trilhas: [['escala', 400, 'expo'], ['opac', 0, 'ease'], ['blur', 40, 'expo']] },
'chegada':         { trilhas: [['escala', 160, 'expo'], ['opac', 0, 'ease']] },
'queda-giro':      { trilhas: [['pos', [0, -0.5], 'back'], ['rot', -180, 'expo']] },
'giro-baixo':      { trilhas: [['rot', -90, 'back'], ['opac', 0, 'ease']] },
'virar-x':         { trilhas: [['rotX', 90, 'expo'], ['opac', 0, 'ease']], tresD: true },
'virar-y':         { trilhas: [['rotY', 90, 'expo'], ['opac', 0, 'ease']], tresD: true },
'cartao':          { trilhas: [['rotY', -60, 'expo'], ['escala', 70, 'expo'], ['opac', 0, 'ease']], tresD: true },
'rolo':            { trilhas: [['pos', [-0.6, 0], 'expo'], ['rot', -360, 'expo']] },
'balanco':         { trilhas: [['rot', -25, 'elastic']], dur: 1.2 },
'cortina-h':       { trilhas: [['cortinaH', 0, 'expo']] },
'cortina-v':       { trilhas: [['cortinaV', 0, 'expo']] },
'desfoque':        { trilhas: [['blur', 60, 'expo'], ['opac', 0, 'ease']] }
};
am.PRESETS_ANIMAR = PRESETS;
var DIRECIONAIS = { 'subida-suave': 0.06, 'slide-cima': 0.35, 'lateral': 0.35, 'quique-lateral': 0.6, 'quique-vertical': 0.6, 'rolo': 0.6 };
var ZOOMS = { 'zoom-profundo': 1, 'chegada': 1 };
function vetorDirecao(_d2, _d3) { return ({ baixo: [0, _d3], cima: [0, -_d3], esquerda: [-_d3, 0], direita: [_d3, 0] })[_d2] || null; }
function aplicarPreset(_d4, _d5, _d6, _d7, _d8, _d9, _da, _db) {
var _dc = PRESETS[_d6], _dd = 1 / _d4.frameDuration, _de, _df, _dg, _dh, _di, _dj, _dk, _dl, _dm, _dn;
_db = _db || {};
if (!_dc) { throw new Error('Preset desconhecido: ' + _d6); }
_dn = _da === undefined ? 1 : _da / 100;
if (_dc.tresD && !_d5.threeDLayer) { _d5.threeDLayer = true; }
for (_de = 0; _de < _dc.trilhas.length; _de++) {
_df = _dc.trilhas[_de]; _dg = _df[0]; _dh = _df[1]; _di = _df[2];
if (_dg === 'pos' && _db.direcao && DIRECIONAIS[_d6] !== undefined) { _dh = vetorDirecao(_db.direcao, DIRECIONAIS[_d6]) || _dh; }
if (_dg === 'rot' && _d6 === 'rolo' && _db.direcao) { _dh = (_db.direcao === 'direita' || _db.direcao === 'baixo') ? 360 : -360; }
if (_dg === 'escala' && ZOOMS[_d6] && _db.zoom === 'in') { _dh = 10000 / _dh; }
var _do = _d7 ? _d8 : _d8 + _d9;
if (_dg === 'pos') {
_dj = valorPos(_d5, _do);
_dk = _dj.slice(0);
_dk[0] = _dj[0] + _dh[0] * _d4.width * _dn;
_dk[1] = _dj[1] + _dh[1] * _d4.height * _dn;
if (_d7) { trilhaPosicao(_d5, _d8, _d9, _dj, _dk, _di, true, _dd); } else { trilhaPosicao(_d5, _d8, _d9, _dk, _dj, _di, false, _dd); }
continue;
}
if (_dg === 'cortinaH' || _dg === 'cortinaV') {
var _dp = mascaraCortina(_d5, _do, _dg === 'cortinaH');
if (_d7) { animarProp(_dp.prop, _d8, _d9, _dp.aberta, _dp.fechada, _di === 'expo' ? 'ease' : _di, true, _dd); }
else { animarProp(_dp.prop, _d8, _d9, _dp.fechada, _dp.aberta, _di === 'expo' ? 'ease' : _di, false, _dd); }
continue;
}
if (_dg === 'escala') {
_dm = T(_d5).property('ADBE Scale'); _dj = _dm.valueAtTime(_do, false);
var _dq = 1 + (_dh / 100 - 1) * _dn;
_dk = [_dj[0] * _dq, _dj[1] * _dq, _dj.length > 2 ? _dj[2] : 100];
} else if (_dg === 'opac') {
_dm = T(_d5).property('ADBE Opacity'); _dj = _dm.valueAtTime(_do, false); _dk = Math.max(0, Math.min(100, _dj * (1 - Math.min(1, _dn))));
} else if (_dg === 'rot') {
_dm = T(_d5).property('ADBE Rotate Z'); _dj = _dm.valueAtTime(_do, false); _dk = _dj + _dh * _dn;
} else if (_dg === 'rotX') {
_dm = T(_d5).property('ADBE Rotate X'); _dj = _dm.valueAtTime(_do, false); _dk = _dj + _dh * _dn;
} else if (_dg === 'rotY') {
_dm = T(_d5).property('ADBE Rotate Y'); _dj = _dm.valueAtTime(_do, false); _dk = _dj + _dh * _dn;
} else if (_dg === 'blur') {
_dm = efeitoBlur(_d5).property(1); _dj = 0; _dk = _dh * _dn;
} else { continue; }
_dl = _dj;
if (_d7) { animarProp(_dm, _d8, _d9, _dl, _dk, _di, true, _dd); } else { animarProp(_dm, _d8, _d9, _dk, _dl, _di, false, _dd); }
}
}
am.animar = function (_dr, _ds) {
_ds = _ds || {};
return desfazivel('Animar ' + _dr, function () {
var _dt = am.findComp(), _du = selecao(_dt, true), _dv = _ds.modo || 'entrada';
if (!PRESETS[_dr]) { throw new Error('Preset desconhecido: ' + _dr); }
return comRegistro(_dt, 'animar:' + _dr + ':' + _dv, _ds, _du, function () { return animarJa(_dr, _ds); });
});
};
function animarJa(_dw, _dx) {
{
var _dy = am.findComp(), _dz = selecao(_dy, true), _e0, _e1, _e2, _e3, _e4 = _dx.modo || 'entrada';
var _e5 = PRESETS[_dw];
_e2 = Number(_dx.duracao) || _e5.dur || 0.6;
_e3 = (Number(_dx.escalonamento) || 0) * _dy.frameDuration;
var _e6 = [];
for (_e0 = 0; _e0 < _dz.length; _e0++) {
_e1 = _dz[_e0];
if (!ehVisual(_e1)) { _e6.push(_e1.name); continue; }
var _e7 = Math.max(_e1.inPoint, Math.min(_dy.time, _e1.outPoint - _dy.frameDuration - _e2)) + _e0 * _e3;
if (_e4 === 'entrada' || _e4 === 'ambos') { aplicarPreset(_dy, _e1, _dw, false, _e7, _e2, _dx.intensidade, _dx); }
if (_e4 === 'saida') { aplicarPreset(_dy, _e1, _dw, true, _e7, _e2, _dx.intensidade, _dx); }
if (_e4 === 'ambos') { aplicarPreset(_dy, _e1, _dw, true, Math.max(_e7 + _e2, _e1.outPoint - _dy.frameDuration - _e2 - (_dz.length - 1 - _e0) * _e3), _e2, _dx.intensidade, _dx); }
}
return { camadas: _dz.length - _e6.length, pulados: _e6 };
}
}
function percorrer(_e8, _e9) {
var _ea, _eb;
for (_ea = _e8.numProperties; _ea >= 1; _ea--) {
try { _eb = _e8.property(_ea); } catch (e) { _eb = null; }
if (!_eb) { continue; }
if (_eb.propertyType === PropertyType.PROPERTY) { _e9(_eb); }
else { percorrer(_eb, _e9); }
}
}
function solido(_ec, _ed, _ee) {
return _ec.layers.addSolid(_ed, _ee, _ec.width, _ec.height, _ec.pixelAspect, _ec.duration);
}
function efeitoObrigatorio(_ef, _eg, _eh) {
var _ei = efeitos(_ef);
if (!_ei.canAddProperty(_eg)) { throw new Error('O efeito ' + _eh + ' não está disponível neste After.'); }
return _ei.addProperty(_eg);
}
function semAleatorio(_ej) {
var _ek = _ej || 1;
return function () { _ek = (_ek * 16807) % 2147483647; return (_ek - 1) / 2147483646; };
}
function marcadorInicio(_el, _em, _en) { }
var FERR = {};
FERR['flash'] = function (_eo, _ep) {
var _eq = Math.max(1, Math.round(_ep.vezes || 6)), _er = Math.max(1, Math.round(_ep.intervalo || 1)), _es = _eo.time, _et = _eo.frameDuration;
var _eu = solido(_eo, [1, 1, 1], 'Flash'), _ev = T(_eu).property('ADBE Opacity'), _ew = [], _ex, _ey;
_eu.moveToBeginning();
for (_ex = 0; _ex < _eq; _ex++) {
_ey = _es + _ex * (1 + _er) * _et;
_ew.push([_ey, 100]);
_ew.push([_ey + _et, 0]);
}
chaves(_ev, _ew, 'hold');
_eu.inPoint = _es;
_eu.outPoint = Math.min(_eo.duration, _es + _eq * (1 + _er) * _et + _et);
return _eq + ' flashes a partir de ' + _es.toFixed(2) + 's (camada "Flash").';
};
var MARCA = '[arcano-motion]';
function lerRegistro(l) {
var c = '', i, fx = {};
try { c = String(l.comment || ''); } catch (e) {}
i = c.indexOf(MARCA);
if (i < 0) { return { texto: c, fx: {} }; }
try { fx = eval('(' + c.substring(i + MARCA.length) + ')') || {}; } catch (e2) { fx = {}; }
return { texto: c.substring(0, i).replace(/\s+$/, ''), fx: fx };
}
function gravarRegistro(_ez, _f0) {
var _f1 = true, _f2;
for (_f2 in _f0.fx) { if (_f0.fx.hasOwnProperty(_f2)) { _f1 = false; break; } }
try { _ez.comment = (_f0.texto ? _f0.texto + (_f1 ? '' : '\n') : '') + (_f1 ? '' : MARCA + ser(_f0.fx)); } catch (e) {}
}
function registrar(_f3, _f4, _f5, _f6) { var _f7 = lerRegistro(_f3); _f7.fx[_f4] = { o: _f5, x: _f6 || {} }; gravarRegistro(_f3, _f7); }
function desregistrar(_f8, _f9) { var _fa = lerRegistro(_f8); delete _fa.fx[_f9]; gravarRegistro(_f8, _fa); }
function efeitoNaPosicao(_fb, _fc) { return efeitos(_fb).property(_fc); }
function acharEfeitoPorNome(_fd, _fe) {
var _ff = efeitos(_fd), _fg;
for (_fg = _ff.numProperties; _fg >= 1; _fg--) { if (_ff.property(_fg).name === _fe) { return _ff.property(_fg); } }
return null;
}
function limitar(_fh, _fi, _fj, _fk) { _fh = Number(_fh); if (isNaN(_fh)) { _fh = _fk; } return Math.max(_fi, Math.min(_fj, _fh)); }
function apagarChaves(_fl) { var _fm; for (_fm = _fl.numKeys; _fm >= 1; _fm--) { _fl.removeKey(_fm); } }
function removerExpr(_fn, _fo, _fp, _fq) {
var _fr;
for (_fr = 0; _fr < _fq.length; _fr++) { try { if (_fq[_fr]) { exprTirar(_fq[_fr], _fo); } } catch (e) {} }
try { tirarControles(_fn, _fp); } catch (e2) {}
}
var REMOVER = {
'glow': function (_fs, _ft) {
var _fu = T(_fs).property('ADBE Opacity');
if (_ft && _ft.x && _ft.x.expr) { removerExpr(_fs, 'glow', 'Glow', [_fu]); return; }
apagarChaves(_fu);
if (_ft && _ft.x && _ft.x.op !== undefined) { try { _fu.setValue(_ft.x.op); } catch (e) {} }
},
'light-sweep': function (_fv) { var _fw = acharEfeitoPorNome(_fv, 'Arcano Light Sweep'); if (_fw) { _fw.remove(); } try { tirarControles(_fv, 'Light Sweep'); } catch (e2) {} },
'rotacao-infinita': function (_fx) { removerExpr(_fx, 'rotacao', 'Rotacao', [T(_fx).property('ADBE Rotate Z')]); },
'pendulo': function (_fy) { removerExpr(_fy, 'pendulo', 'Pendulo', [T(_fy).property('ADBE Rotate Z')]); },
'esteira': function (_fz) { var _g0 = acharEfeitoPorNome(_fz, 'Arcano Esteira'); if (_g0) { _g0.remove(); } try { tirarControles(_fz, 'Esteira'); } catch (e2) {} },
'turbulencia': function (_g1) { var _g2 = acharEfeitoPorNome(_g1, 'Arcano Turbulência'); if (_g2) { _g2.remove(); } },
'cascata': function (_g3, _g4) {
var _g5 = _g3.containingComp, _g6, _g7 = (_g4 && _g4.x && _g4.x.copias) || [], _g8;
for (_g8 = 0; _g8 < _g7.length; _g8++) { for (_g6 = _g5.numLayers; _g6 >= 1; _g6--) { if (_g5.layer(_g6).name === _g7[_g8]) { _g5.layer(_g6).remove(); break; } } }
},
'batida': function (_g9, _ga) {
var _gb = T(_g9).property(_ga && _ga.x && _ga.x.prop === 'opacidade' ? 'ADBE Opacity' : 'ADBE Scale');
apagarChaves(_gb);
if (_ga && _ga.x && _ga.x.base !== undefined) { try { _gb.setValue(_ga.x.base); } catch (e) {} }
},
'textura': function (_gc, _gd) {
var _ge = T(_gc).property('ADBE Scale');
try { _ge.expression = ''; } catch (eX) {}
apagarChaves(_ge);
if (_gd && _gd.x && _gd.x.esc) { try { _ge.setValue(_gd.x.esc); } catch (e) {} }
},
'flicker': function (_gf, _gg) {
var _gh = T(_gf).property('ADBE Opacity');
apagarChaves(_gh);
if (_gg && _gg.x && _gg.x.op !== undefined) { try { _gh.setValue(_gg.x.op); } catch (e) {} }
},
'glitch': function (_gi) {
var _gj = ['Arcano Glitch fatias', 'Arcano Glitch tremida', 'Arcano Glitch cor'], _gk, _gl;
for (_gk = 0; _gk < _gj.length; _gk++) { _gl = acharEfeitoPorNome(_gi, _gj[_gk]); if (_gl) { _gl.remove(); } }
try { tirarControles(_gi, 'Glitch'); } catch (e2) {}
},
'deriva': function (_gm, _gn) {
var _go = T(_gm).property('ADBE Position');
apagarChaves(_go);
if (_gn && _gn.x && _gn.x.pos) { try { _go.setValue(_gn.x.pos); } catch (e) {} }
},
'perde-foco': function (_gp, _gq) { tirarChavesPerdeFoco(_gp.containingComp, _gq); },
'pontos-foco': function (_gr, _gs) {
var _gt = _gr.containingComp, _gu = acharCamera(_gt), _gv = _gs && _gs.x ? _gs.x.t : 0, _gw = [T(_gr).property('ADBE Position')], _gx, _gy;
if (_gu.cam) { var _gz = _gu.cam.property('ADBE Camera Options Group'); _gw.push(_gz.property('ADBE Camera Aperture')); _gw.push(_gz.property('ADBE Camera Focus Distance')); }
for (_gy = 0; _gy < _gw.length; _gy++) { try { for (_gx = _gw[_gy].numKeys; _gx >= 1; _gx--) { if (_gw[_gy].keyTime(_gx) >= _gv - 0.0001) { _gw[_gy].removeKey(_gx); } } } catch (e) {} }
try { if (!_gw[0].numKeys && _gs.x.repouso) { _gw[0].setValue(_gs.x.repouso); } } catch (e2) {}
},
'contador': function (_h0) { var _h1 = acharEfeitoPorNome(_h0, 'Contador'); if (_h1) { _h1.remove(); } try { _h0.property('ADBE Text Properties').property('ADBE Text Document').expression = ''; } catch (x) {} }
};
function limparAnterior(_h2, _h3) {
var _h4 = lerRegistro(_h2);
if (_h4.fx[_h3] && REMOVER[_h3]) { REMOVER[_h3](_h2, _h4.fx[_h3]); }
return _h4.fx[_h3] || null;
}
function paramEfeito(_h5, _h6, _h7) {
var _h8, _h9;
for (_h8 = 0; _h8 < _h6.length; _h8++) { try { _h9 = _h5.property(_h6[_h8]); if (_h9) { return _h9; } } catch (x) {} }
try { return _h5.property(_h7); } catch (x2) { return null; }
}
FERR['light-sweep'] = function (_ha, _hb, _hc) {
var _hd = limitar(_hb.velocidade, 0.1, 20, 1), _he = limitar(_hb.intensidade, 0, 200, 60), _hf = limitar(_hb.largura, 1, 500, 50);
var _hg = !!_hb.repetir, _hh = limitar(_hb.intervalo, 0, 60, 1.5), _hi = _hb.direcao === 'dir-esq';
var _hj, _hk, _hl, _hm, _hn, _ho = 0, _hp;
for (_hj = 0; _hj < _hc.length; _hj++) {
_hk = _hc[_hj]; if (!ehVisual(_hk)) { continue; }
limparAnterior(_hk, 'light-sweep');
_hl = efeitoObrigatorio(_hk, 'CC Light Sweep', 'CC Light Sweep');
try { _hl.name = 'Arcano Light Sweep'; } catch (eN) {}
_hm = _hl.property(1);
if (_hm.propertyValueType !== PropertyValueType.TwoD_SPATIAL && _hm.propertyValueType !== PropertyValueType.TwoD) { continue; }
var _hq = paramEfeito(_hl, ['Width', 'Largura'], 4), _hr = paramEfeito(_hl, ['Sweep Intensity', 'Intensidade da varredura'], 5);
try { if (_hq && _hq.propertyValueType === PropertyValueType.OneD) { _hq.setValue(_hf); } } catch (e1) {}
try { if (_hr && _hr.propertyValueType === PropertyValueType.OneD) { _hr.setValue(_he); } } catch (e2) {}
_hp = Math.max(_hk.inPoint, _ha.time);
_hn = retanguloCamada(_hk, _hp);
var _hs = _hn.top + _hn.height / 2, _ht = _hn.left - _hn.width * 0.3, _hu = _hn.left + _hn.width * 1.3;
if (_hi) { var _hv = _ht; _ht = _hu; _hu = _hv; }
try { _hm.setValue([_ht, _hs]); } catch (e3) {}
controle(_hk, 'Light Sweep - Duracao da passada', _hd);
controle(_hk, 'Light Sweep - Intervalo', _hh);
_hm = acharEfeitoPorNome(_hk, 'Arcano Light Sweep').property(1);
exprPor(_hm, 'light-sweep',
'// Light Sweep: a luz passa de ' + Math.round(_ht) + ' a ' + Math.round(_hu) + ' px (Duracao da passada e Intervalo em segundos)\n' +
'var lD = Math.max(0.05, ' + ctl('Light Sweep - Duracao da passada') + '), lI = Math.max(0, ' + ctl('Light Sweep - Intervalo') + '), lT = time - ' + nx(_hp) + ', lX0 = ' + nx(_ht) + ', lX1 = ' + nx(_hu) + ';\n' +
(_hg ? 'if (lT > 0) { lT = lT % (lD + lI); }\n' : '') +
'v = [lT <= 0 ? lX0 : (lT < lD ? ease(lT, 0, lD, lX0, lX1) : lX1), v[1]];');
registrar(_hk, 'light-sweep', { velocidade: _hd, intensidade: _he, largura: _hf, repetir: _hg, intervalo: _hh, direcao: _hi ? 'dir-esq' : 'esq-dir' }, { expr: true });
_ho++;
}
if (!_ho) { throw new Error('Nenhuma camada visual selecionada.'); }
return 'Light Sweep em ' + _ho + ' camada(s)' + (_hg ? ', repetindo até o fim da camada' : '') + ' (por expressão).';
};
FERR['glow'] = function (_hw, _hx, _hy) {
var _hz = limitar(_hx.intensidade, 5, 100, 60), _i0 = limitar(_hx.velocidade, 0.05, 10, 1), _i1, _i2, _i3, _i4 = 0;
for (_i1 = 0; _i1 < _hy.length; _i1++) {
_i2 = _hy[_i1]; if (!ehVisual(_i2)) { continue; }
_i3 = T(_i2).property('ADBE Opacity');
limparAnterior(_i2, 'glow');
controle(_i2, 'Glow - Intensidade', _hz);
controle(_i2, 'Glow - Velocidade', _i0);
_i3 = T(_i2).property('ADBE Opacity');
exprPor(_i3, 'glow',
'// Glow: a luz respira (Intensidade = quanto apaga em %, Velocidade = pulsos por segundo)\n' +
'var gI = clamp(' + ctl('Glow - Intensidade') + ', 0, 100) / 100, gV = ' + ctl('Glow - Velocidade') + ';\n' +
'v = v * (1 - gI * (0.5 - 0.5 * Math.cos(2 * Math.PI * gV * (time - inPoint))));');
registrar(_i2, 'glow', { intensidade: _hz, velocidade: _i0 }, { expr: true });
_i4++;
}
if (!_i4) { throw new Error('Nenhuma camada visual selecionada.'); }
return 'Glow pulsando em ' + _i4 + ' camada(s): ' + _i0 + ' pulso(s) por segundo, varia ' + _hz + '% da opacidade (por expressão: ajuste em "Glow - ..." nos Controles de efeito).';
};
FERR['glitch'] = function (_i5, _i6, _i7) {
var _i8 = limitar(_i6.intensidade, 1, 100, 50), _i9 = limitar(_i6.velocidade, 0.1, 20, 1.5), _ia = Math.round(limitar(_i6.rajada, 1, 60, 6));
var _ib = _i6.estilo || 'completo';
var _ic = _i6.fatias !== undefined ? !!_i6.fatias : (_ib === 'completo' || _ib === 'fatias');
var _id = _i6.tremer !== undefined ? !!_i6.tremer : (_ib === 'completo' || _ib === 'tremida');
var _ie = _i6.cor !== undefined ? !!_i6.cor : (_ib === 'completo' || _ib === 'cor');
var _if = _i6.trecho === 'agulha' ? 'agulha' : 'camada', _ig = limitar(_i6.duracao, 0.1, 600, 2), _ih = Math.round(limitar(_i6.semente, 1, 9999, 3));
var _ii, _ij, _ik = 0;
for (_ii = 0; _ii < _i7.length; _ii++) {
_ij = _i7[_ii]; if (!ehVisual(_ij)) { continue; }
limparAnterior(_ij, 'glitch');
var _il = _if === 'agulha' ? Math.max(_ij.inPoint, _i5.time) : _ij.inPoint;
var _im = _if === 'agulha' ? Math.min(_ij.outPoint, _il + _ig) : _ij.outPoint;
var _in = retanguloCamada(_ij, _il), _io = _in.width || _i5.width, _ip = _in.height || _i5.height, _iq, _ir, _is;
if (_ic) {
_iq = efeitoObrigatorio(_ij, 'ADBE Turbulent Displace', 'Turbulent Displace'); try { _iq.name = 'Arcano Glitch fatias'; } catch (x1) {}
_iq = acharEfeitoPorNome(_ij, 'Arcano Glitch fatias');
try { _iq.property(1).setValue(8); } catch (x2) {}
try { _iq.property(3).setValue(Math.max(4, _ip / 12)); _iq.property(5).setValue(1); } catch (x3) {}
}
if (_id) { _ir = efeitoObrigatorio(_ij, 'ADBE Offset', 'Offset'); try { _ir.name = 'Arcano Glitch tremida'; } catch (x4) {} }
if (_ie) { _is = efeitoObrigatorio(_ij, 'ADBE Invert', 'Invert'); try { _is.name = 'Arcano Glitch cor'; } catch (x5) {} }
var _it = [_io / 2, _ip / 2];
if (_in.left !== undefined) { try { _it = [_in.left + _io / 2, _in.top + _ip / 2]; } catch (x6) {} }
controle(_ij, 'Glitch - Intensidade', _i8);
controle(_ij, 'Glitch - Rajadas por segundo', _i9);
controle(_ij, 'Glitch - Quadros por rajada', _ia);
controle(_ij, 'Glitch - Semente', _ih + _ii * 17);
var _iu = '// Glitch (Intensidade %, Rajadas por segundo, Quadros por rajada, Semente = outro sorteio)\n' +
'var gI = clamp(' + ctl('Glitch - Intensidade') + ', 0, 100) / 100, gV = Math.max(0.05, ' + ctl('Glitch - Rajadas por segundo') + '), gR = Math.max(1, Math.round(' + ctl('Glitch - Quadros por rajada') + ')), gS = Math.round(' + ctl('Glitch - Semente') + ');\n' +
'var gT0 = ' + nx(_il) + ', gT1 = ' + nx(_im) + ', gFd = thisComp.frameDuration, gJ = 1 / gV, gW = Math.floor((time - gT0) / gJ);\n' +
'seedRandom(gS * 977 + gW, true); var gIni = gT0 + gW * gJ + random() * gJ * 0.6, gF = Math.floor((time - gIni) / gFd + 0.001);\n' +
'var gOn = time >= gT0 && time < gT1 && gF >= 0 && gF < gR;\n' +
'seedRandom(gS * 131 + Math.round(time / gFd), true); var gA = random(), gB = random(), gC = random(), gD = random();\n';
if (_ic) {
_iq = acharEfeitoPorNome(_ij, 'Arcano Glitch fatias');
exprPor(_iq.property(2), 'glitch', _iu + 'v = gOn && gA < 0.7 ? 40 + 160 * gI * gB : 0;');
_iq = acharEfeitoPorNome(_ij, 'Arcano Glitch fatias');
try { exprPor(_iq.property(6), 'glitch', _iu + 'if (gOn) { v = gB * 360; }'); } catch (x7) {}
}
if (_id) {
_ir = acharEfeitoPorNome(_ij, 'Arcano Glitch tremida');
_ir.property(1).setValue(_it);
_ir = acharEfeitoPorNome(_ij, 'Arcano Glitch tremida');
exprPor(_ir.property(1), 'glitch', _iu + 'if (gOn) { v = [' + nx(_it[0]) + ' + (gB - 0.5) * ' + nx(_io) + ' * 0.12 * gI * (gA < 0.7 ? 1 : 0.3), ' + nx(_it[1]) + ' + (gC < 0.2 ? (gD - 0.5) * ' + nx(_ip) + ' * 0.05 * gI : 0)]; }');
}
if (_ie) {
_is = acharEfeitoPorNome(_ij, 'Arcano Glitch cor');
var _iv = paramEfeito(_is, ['Blend With Original', 'Misturar com o original'], 2);
if (_iv) { exprPor(_iv, 'glitch', _iu + 'v = gOn && gC < 0.25 * gI + 0.05 ? 100 - 100 * gI * (0.5 + gD * 0.5) : 100;'); }
}
registrar(_ij, 'glitch', { intensidade: _i8, velocidade: _i9, estilo: _ib, rajada: _ia, trecho: _if, duracao: _ig, semente: _ih }, { expr: true });
_ik++;
}
if (!_ik) { throw new Error('Nenhuma camada visual selecionada.'); }
return 'Glitch em ' + _ik + ' camada(s)' + (_if === 'agulha' ? ' por ' + _ig + 's a partir da agulha' : ' até o fim da camada') + ' (por expressão: ajuste em "Glitch - ..." nos Controles de efeito).';
};
function acharControle(_iw, _ix, _iy) {
var _iz, _j0, _j1;
if ((_iy || 0) > 4) { return null; }
for (_iz = 1; _iz <= _iw.numProperties; _iz++) {
try {
_j0 = _iw.property(_iz);
for (_j1 = 0; _j1 < _ix.length; _j1++) { if (String(_j0.name).toLowerCase() === _ix[_j1].toLowerCase()) { return _j0; } }
if (_j0.numProperties) { var _j2 = acharControle(_j0, _ix, (_iy || 0) + 1); if (_j2) { return _j2; } }
} catch (e) {}
}
return null;
}
FERR['escala-in'] = function (_j3, _j4, _j5) {
var _j6, _j7, _j8, _j9, _ja = Number(_j4.duracao) || 0.5, _jb = 0;
for (_j6 = 0; _j6 < _j5.length; _j6++) {
_j7 = _j5[_j6]; if (!ehVisual(_j7)) { continue; }
_j8 = T(_j7).property('ADBE Scale'); _j9 = _j8.valueAtTime(_j7.inPoint + _ja, false);
animarProp(_j8, _j7.inPoint, _ja, [0, 0, _j9[2]], _j9, _j4.curva || 'back', false, 1 / _j3.frameDuration); _jb++;
}
return 'Escala 0 → 100 na entrada de ' + _jb + ' camada(s).';
};
FERR['escala-out'] = function (_jc, _jd, _je) {
var _jf, _jg, _jh, _ji, _jj = Number(_jd.duracao) || 0.5, _jk = 0;
for (_jf = 0; _jf < _je.length; _jf++) {
_jg = _je[_jf]; if (!ehVisual(_jg)) { continue; }
_jh = T(_jg).property('ADBE Scale'); _ji = _jh.valueAtTime(_jg.outPoint - _jj, false);
animarProp(_jh, _jg.outPoint - _jj, _jj, _ji, [0, 0, _ji[2]], _jd.curva || 'back', true, 1 / _jc.frameDuration); _jk++;
}
return 'Escala 100 → 0 na saída de ' + _jk + ' camada(s).';
};
FERR['slide'] = function (_jl, _jm, _jn) {
var _jo = { esquerda: [-0.6, 0], direita: [0.6, 0], cima: [0, -0.6], baixo: [0, 0.6] };
var _jp = _jo[_jm.direcao] || _jo.baixo, _jq = _jm.curva || 'expo', _jr = Number(_jm.duracao) || 0.7, _js, _jt, _ju, _jv, _jw = 1 / _jl.frameDuration, _jx = 0;
for (_js = 0; _js < _jn.length; _js++) {
_jt = _jn[_js]; if (!ehVisual(_jt)) { continue; }
_ju = valorPos(_jt, _jt.inPoint + _jr); _jv = _ju.slice(0);
_jv[0] += _jp[0] * _jl.width; _jv[1] += _jp[1] * _jl.height;
trilhaPosicao(_jt, _jt.inPoint, _jr, _jv, _ju, _jq, false, _jw); _jx++;
}
return 'Slide (' + (_jm.direcao || 'baixo') + ', ' + _jq + ') em ' + _jx + ' camada(s).';
};
FERR['rotacao-infinita'] = function (_jy, _jz, _k0) {
var _k1 = (Number(_jz.velocidade) || 30) * (_jz.sentido === 'anti-horario' ? -1 : 1), _k2, _k3, _k4 = 0;
for (_k2 = 0; _k2 < _k0.length; _k2++) {
_k3 = _k0[_k2]; if (!ehVisual(_k3)) { continue; }
limparAnterior(_k3, 'rotacao-infinita');
controle(_k3, 'Rotacao - Graus por segundo', _k1);
exprPor(T(_k3).property('ADBE Rotate Z'), 'rotacao',
'// Rotação contínua (Graus por segundo; negativo = anti-horário)\n' +
'v = v + ' + ctl('Rotacao - Graus por segundo') + ' * (time - inPoint);');
registrar(_k3, 'rotacao-infinita', { velocidade: Math.abs(_k1), sentido: _k1 < 0 ? 'anti-horario' : 'horario' }, { expr: true });
_k4++;
}
return 'Rotação contínua de ' + Math.abs(_k1) + '°/s em ' + _k4 + ' camada(s) (por expressão, até o fim da camada).';
};
FERR['pendulo'] = function (_k5, _k6, _k7) {
var _k8 = limitar(_k6.amplitude !== undefined ? _k6.amplitude : _k6.angulo, 1, 90, 15);
var _k9 = _k6.velocidade !== undefined ? limitar(_k6.velocidade, 0.05, 20, 1.25) : 2 / limitar(_k6.periodo, 0.2, 20, 1.6);
var _ka = limitar(_k6.amortecimento, 0, 5, 0), _kb, _kc, _kd = 0;
for (_kb = 0; _kb < _k7.length; _kb++) {
_kc = _k7[_kb]; if (!ehVisual(_kc)) { continue; }
limparAnterior(_kc, 'pendulo');
controle(_kc, 'Pendulo - Angulo', _k8);
controle(_kc, 'Pendulo - Balancos por segundo', _k9);
controle(_kc, 'Pendulo - Amortecimento', _ka);
exprPor(T(_kc).property('ADBE Rotate Z'), 'pendulo',
'// Pêndulo (Angulo = abertura em graus, Balancos por segundo, Amortecimento = vai parando)\n' +
'var pA = ' + ctl('Pendulo - Angulo') + ', pV = Math.max(0.01, ' + ctl('Pendulo - Balancos por segundo') + '), pM = Math.max(0, ' + ctl('Pendulo - Amortecimento') + '), pT = time - inPoint;\n' +
'v = v - pA * Math.exp(-pM * pT) * Math.cos(Math.PI * pV * pT);');
registrar(_kc, 'pendulo', { amplitude: _k8, velocidade: _k9, amortecimento: _ka }, { expr: true });
_kd++;
}
return 'Pêndulo (±' + _k8 + '°, ' + _k9 + ' balanço(s)/s) em ' + _kd + ' camada(s), girando no ponto de âncora (por expressão).';
};
FERR['esteira'] = function (_ke, _kf, _kg) {
var _kh = Number(_kf.velocidade) || 150, _ki = { cima: [0, -1], baixo: [0, 1], esquerda: [-1, 0], direita: [1, 0] };
var _kj = _ki[_kf.direcao] || _ki.cima, _kk, _kl, _km, _kn, _ko, _kp = 0;
for (_kk = 0; _kk < _kg.length; _kk++) {
_kl = _kg[_kk]; if (!ehVisual(_kl)) { continue; }
limparAnterior(_kl, 'esteira');
_km = efeitoObrigatorio(_kl, 'ADBE Offset', 'Offset');
try { _km.name = 'Arcano Esteira'; } catch (eN) {}
try { _kn = _kl.source.width; _ko = _kl.source.height; } catch (x) { _kn = _ke.width; _ko = _ke.height; }
if (!_kn || !_ko) { _kn = _ke.width; _ko = _ke.height; }
_km.property(1).setValue([_kn / 2, _ko / 2]);
controle(_kl, 'Esteira - Pixels por segundo', _kh);
_km = acharEfeitoPorNome(_kl, 'Arcano Esteira');
exprPor(_km.property(1), 'esteira',
'// Esteira infinita (Pixels por segundo)\n' +
'var eS = ' + ctl('Esteira - Pixels por segundo') + ' * (time - inPoint);\n' +
'v = add(v, [' + _kj[0] + ' * eS, ' + _kj[1] + ' * eS]);');
registrar(_kl, 'esteira', { direcao: _kf.direcao || 'cima', velocidade: _kh }, { expr: true });
_kp++;
}
return 'Esteira infinita (' + _kh + ' px/s) em ' + _kp + ' camada(s) (por expressão).';
};
FERR['contador'] = function (_kq, _kr, _ks) {
var _kt = function (_lc) { return Math.max(-1000000, Math.min(1000000, _lc)); };
var _ku = _kt(Number(_kr.de) || 0), _kv = _kt((_kr.ate === undefined || _kr.ate === '') ? 100 : Number(_kr.ate));
var _kw = limitar(_kr.duracao, 0.1, 600, 3), _kx = Math.round(limitar(_kr.casas, 0, 4, 0)), _ky = _kr.curva || 'comeco-rapido';
var _kz = _kr.milhar === undefined ? true : !!_kr.milhar, _l0 = (_kr.inicio !== undefined && !isNaN(Number(_kr.inicio))) ? Number(_kr.inicio) : _kq.time, _l1 = null, _l2, _l3, _l4;
for (_l2 = 0; _ks && _l2 < _ks.length; _l2++) { if (_ks[_l2] instanceof TextLayer) { _l1 = _ks[_l2]; break; } }
var _l5 = !_l1;
if (_l5) {
_l1 = _kq.layers.addText(String(_ku));
_l1.name = 'Contador';
try {
var _l6 = _l1.property('ADBE Text Properties').property('ADBE Text Document'), _l7 = _l6.value;
_l7.fontSize = limitar(_kr.tamanho, 8, 1000, 150); _l7.applyFill = true; _l7.fillColor = [1, 1, 1];
try { _l7.justification = ParagraphJustification.CENTER_JUSTIFY; } catch (eJ) {}
_l6.setValue(_l7);
} catch (eT) {}
T(_l1).property('ADBE Position').setValue([_kq.width / 2, _kq.height / 2]);
}
var _l8 = acharEfeitoPorNome(_l1, 'Contador');
if (_l8) { _l8.remove(); }
_l3 = efeitos(_l1).addProperty('ADBE Slider Control'); _l3.name = 'Contador';
_l4 = _l3.property(1);
if (_ky === 'linear') { chaves(_l4, [[_l0, _ku], [_l0 + _kw, _kv]], 'linear'); }
else {
var _l9 = { suave: [75, 75], 'comeco-rapido': [10, 90], 'final-rapido': [90, 10] }[_ky] || [75, 75];
chaves(_l4, [[_l0, _ku, 50, _l9[0]], [_l0 + _kw, _kv, _l9[1], 50]], 'ease');
}
var _la = String(_kr.prefixo || '').replace(/["\\\r\n]/g, ''), _lb = String(_kr.sufixo || '').replace(/["\\\r\n]/g, '');
_l1.property('ADBE Text Properties').property('ADBE Text Document').expression =
'var v = effect("Contador")(1).value;\n' +
'var s = Math.abs(v).toFixed(' + _kx + ').split(".");\n' +
(_kz ? 'var inteiro = s[0].replace(/\\B(?=(\\d{3})+(?!\\d))/g, ".");\n' : 'var inteiro = s[0];\n') +
'(v < 0 ? "-" : "") + "' + _la + '" + inteiro + (s.length > 1 ? "," + s[1] : "") + "' + _lb + '";';
if (_kr.inicio === undefined) { marcadorInicio(_kq, _l0, 'Início: Contador'); }
registrar(_l1, 'contador', { de: _ku, ate: _kv, duracao: _kw, curva: _ky, casas: _kx, milhar: _kz, prefixo: _la, sufixo: _lb, inicio: _l0 });
return 'Contador de ' + _ku + ' até ' + _kv + ' em ' + _kw + 's ' + (_l5 ? '(camada nova "Contador")' : 'na camada "' + _l1.name + '"') + '. Ajuste no slider "Contador" (efeitos) ou pela aba Editar.';
};
FERR['cascata'] = function (_ld, _le, _lf) {
var _lg = Math.round(limitar(_le.quantidade !== undefined ? _le.quantidade : (_le.linhas ? _le.linhas - 1 : 4), 1, 40, 4));
var _lh = limitar(_le.espacamento, 1, 2000, 60), _li = limitar(_le.velocidade, 0.05, 20, 0.6), _lj = limitar(_le.pausa, 0, 30, 0.6);
var _lk = limitar(_le.escalonamento, 0, 30, 2) * _ld.frameDuration, _ll = _le.direcao || 'baixo', _lm = _le.loop === undefined ? true : !!_le.loop;
var _ln = _le.esmaecer === undefined ? true : !!_le.esmaecer;
var _lo = { baixo: [0, 1], cima: [0, -1], direita: [1, 0], esquerda: [-1, 0] }, _lp = _lo[_ll] || _lo.baixo;
var _lq, _lr, _ls, _lt = 0;
for (_lq = 0; _lq < _lf.length; _lq++) {
_ls = _lf[_lq];
if (!(_ls instanceof TextLayer)) { continue; }
limparAnterior(_ls, 'cascata');
var _lu = T(_ls).property('ADBE Position');
if (_lu.dimensionsSeparated) { throw new Error('A posição do texto "' + _ls.name + '" está com dimensões separadas. Junte as dimensões antes da Cascata.'); }
var _lv = [], _lw = _li * 2 + _lj * 2 + _lk * _lg;
for (_lr = 1; _lr <= _lg; _lr++) {
var _lx = _ls.duplicate();
_lx.name = _ls.name + ' · cascata ' + _lr;
try { _lx.moveAfter(_lr === 1 ? _ls : _lx.containingComp.layer(_lv[_lv.length - 1])); } catch (eM) {}
if (_ln) { try { T(_lx).property('ADBE Opacity').setValue(Math.max(8, 100 - _lr * (85 / _lg))); } catch (eO) {} }
exprPor(T(_lx).property('ADBE Position'), 'cascata',
'// Cascata: cópia ' + _lr + ' (abre ' + nx(_lh * _lr) + ' px, ' + nx(_li) + ' s, pausa ' + nx(_lj) + ' s)\n' +
'var cA = ' + nx(_li) + ', cP = ' + nx(_lj) + ', cC = ' + nx(_lw) + ', cT = time - inPoint - ' + nx(_lk * (_lr - 1)) + ', cK = 0;\n' +
'if (cT >= 0) { var cU = ' + (_lm ? 'cT % cC' : 'Math.min(cT, cC)') + '; cK = cU < cA ? ease(cU, 0, cA, 0, 1) : (cU < cA + cP ? 1 : (cU < 2 * cA + cP ? ease(cU, cA + cP, 2 * cA + cP, 1, 0) : 0)); }\n' +
somaXY(nx(_lp[0] * _lh * _lr) + ' * cK', nx(_lp[1] * _lh * _lr) + ' * cK'));
_lv.push(_lx.name);
}
registrar(_ls, 'cascata', { quantidade: _lg, espacamento: _lh, direcao: _ll, velocidade: _li, pausa: _lj, escalonamento: Math.round(_lk / _ld.frameDuration), loop: _lm, esmaecer: _ln }, { copias: _lv, expr: true });
_lt++;
}
if (!_lt) { throw new Error('Selecione uma camada de TEXTO.'); }
return 'Cascata com ' + _lg + ' cópia(s) em ' + _lt + ' texto(s)' + (_lm ? ', abrindo e fechando em loop' : '') + ' (por expressão).';
};
function deslocamento(_ly, _lz, _m0) {
var _m1, _m2, _m3;
if (_ly === _lz) { return 0; }
if (_m0 > 5) { return null; }
for (_m1 = 1; _m1 <= _ly.numLayers; _m1++) {
_m2 = _ly.layer(_m1);
try {
if (_m2.source instanceof CompItem) {
if (_m2.source === _lz) { return _m2.startTime; }
_m3 = deslocamento(_m2.source, _lz, _m0 + 1);
if (_m3 !== null) { return _m2.startTime + _m3; }
}
} catch (e) {}
}
return null;
}
am.listarAudios = function () {
var _m4 = null, _m5 = [], _m6, _m7, _m8, _m9;
try { _m4 = am.findComp(); } catch (e) {}
for (_m6 = 1; _m6 <= app.project.numItems; _m6++) {
_m8 = app.project.item(_m6);
if (!(_m8 instanceof CompItem)) { continue; }
var _ma = _m4 ? deslocamento(_m8, _m4, 0) : null, _mb = (_m4 && _ma === null && _m8 !== _m4) ? deslocamento(_m4, _m8, 0) : null;
for (_m7 = 1; _m7 <= _m8.numLayers; _m7++) {
_m9 = _m8.layer(_m7);
var _mc = false;
try { _mc = _m9.hasAudio && _m9.audioEnabled !== false && !(_m9.source instanceof CompItem); } catch (eA) {}
if (!_mc) { continue; }
_m5.push({ id: _m8.id + ':' + _m7, comp: _m8.name, camada: _m9.name, inicio: _m9.inPoint, fim: _m9.outPoint,
relacao: !_m4 ? 'outra' : (_m8 === _m4 ? 'esta' : (_ma !== null ? 'mae' : (_mb !== null ? 'filha' : 'outra'))), deslocamento: _ma !== null ? _ma : (_mb !== null ? -_mb : null), video: !!_m9.hasVideo,
trilha: _m8.name === NOMES_AUDIO.trilha });
}
}
_m5.sort(function (_md, _me) { var _mf = { esta: 0, filha: 1, mae: 2, outra: 3 }; return (_mf[_md.relacao] - _mf[_me.relacao]) || ((_me.trilha ? 1 : 0) - (_md.trilha ? 1 : 0)); });
return { comp: _m4 ? _m4.name : null, audios: _m5 };
};
var SEM_SELECAO = { 'perde-foco': 1, 'flash': 1, 'ativar-3d': 1, 'contador': 1, 'fade-final': 1, 'texto-psd': 1, 'limpar-cache': 1, 'inverter': 1, 'batida': 1 };
var NOMES_EFEITO = { 'textura': 'Animar textura', 'light-sweep': 'Light Sweep', 'glow': 'Glow', 'flicker': 'Flicker', 'glitch': 'Glitch', 'chroma': 'Chroma key', 'turbulencia': 'Turbulência',
'escala-in': 'Escala in', 'escala-out': 'Escala out', 'slide': 'Slide', 'sequencia': 'Sequência', 'ancora-centro': 'Âncora no centro', 'rotacao-y': 'Giro Y',
'z-entrada': 'Entrada Z', 'perde-foco': 'Desfoque', 'z-saida': 'Saída Z', 'rotacao-infinita': 'Rotação contínua', 'pendulo': 'Pêndulo', 'esteira': 'Esteira',
'video-infinito': 'Vídeo infinito', 'deriva': 'Movimento constante', 'contador': 'Contador', 'cascata': 'Cascata', 'expandir-fundo': 'Expandir fundo',
'nulo': 'Nulo', 'batida': 'Batida', 'fade-audio': 'Fade de áudio', 'pontos-foco': 'Pontos de foco',
'cam-dolly': 'Dolly zoom', 'cam-orbita': 'Órbita', 'cam-descida': 'Descida pelo flyer', 'cam-lateral': 'Revelação lateral', 'cam-zoom-batida': 'Zoom na batida', 'cam-impacto': 'Tremida de impacto', 'cam-rack': 'Rack focus', 'cam-fuga': 'Final de fuga', 'cam-entrada-fundo': 'Entrada pelo fundo', 'cam-wiggle': 'Câmera na mão' };
var NOMES_ANIMAR = { 'fade': 'Fade', 'slide-cima': 'Slide', 'subida-suave': 'Deslize suave', 'quique-lateral': 'Quique', 'escala-elastica': 'Escala elástica', 'overshoot': 'Overshoot',
'snap': 'Snap', 'zoom-profundo': 'Zoom profundo', 'chegada': 'Chegada', 'queda-giro': 'Queda com giro', 'giro-baixo': 'Giro para baixo', 'virar-x': 'Virar X', 'virar-y': 'Virar Y',
'cartao': 'Cartão', 'rolo': 'Rolo', 'balanco': 'Balanço', 'cortina-h': 'Cortina horizontal', 'cortina-v': 'Cortina vertical', 'desfoque': 'Desfoque' };
function nomeEfeito(_mg) {
var _mh = /^animar:([^:]+):(.+)$/.exec(_mg);
if (_mh) { return (NOMES_ANIMAR[_mh[1]] || _mh[1]) + ' ' + ({ entrada: '(entrada)', saida: '(saída)', ambos: '(entrada e saída)' }[_mh[2]] || ''); }
return NOMES_EFEITO[_mg] || _mg;
}
var CURTOS = { 'Light Sweep': 'Sweep', 'Chroma key': 'Chroma', 'Turbulência': 'Turbul.', 'Escala in': 'Esc in', 'Escala out': 'Esc out', 'Sequência': 'Seq.',
'Âncora no centro': 'Âncora', 'Entrada Z': 'Entr. Z', 'Rotação contínua': 'Rotação', 'Vídeo infinito': 'Loop vídeo', 'Movimento constante': 'Mov.',
'Expandir fundo': 'Exp. fundo', 'Fade de áudio': 'Fade áudio', 'Pontos de foco': 'Foco', 'Dolly zoom': 'Dolly', 'Descida pelo flyer': 'Descida',
'Revelação lateral': 'Lateral', 'Zoom na batida': 'Zoom batida', 'Tremida de impacto': 'Impacto', 'Rack focus': 'Rack', 'Final de fuga': 'Fuga', 'Entrada pelo fundo': 'Entr. fundo', 'Câmera na mão': 'Na mão',
'Deslize suave': 'Deslize', 'Escala elástica': 'Elástica', 'Zoom profundo': 'Zoom prof.', 'Queda com giro': 'Queda', 'Giro para baixo': 'Giro baixo',
'Cortina horizontal': 'Cortina H', 'Cortina vertical': 'Cortina V' };
function curtoEfeito(_mi) {
var _mj = String(_mi), _mk = /^(.*) \((entrada|saída|entrada e saída)\)$/.exec(_mj), _ml = '';
if (_mk) { _mj = _mk[1]; _ml = { 'entrada': ' in', 'saída': ' out', 'entrada e saída': ' in/out' }[_mk[2]]; }
_mj = CURTOS[_mj] || _mj.replace(/^Arcano\s+/, '');
if (_mj.length > 14) { _mj = _mj.substring(0, 13) + '.'; }
return _mj + _ml;
}
function rotIni(_mm) { return 'Ini ' + curtoEfeito(_mm); }
function rotFim(_mn) { return 'Fim ' + curtoEfeito(_mn); }
function ehIni(_mo, _mp) { return _mo === rotIni(_mp) || _mo === 'Início: ' + _mp; }
function ehFim(_mq, _mr) { return _mq === rotFim(_mr) || _mq === 'Fim: ' + _mr; }
var MARCA_TEMPO = '// arcano-tempo ';
function caminhoProp(_ms) { var _mt = []; try { while (_ms && _ms.propertyDepth > 0) { _mt.unshift(_ms.matchName + '#' + _ms.propertyIndex); _ms = _ms.parentProperty; } } catch (e) {} return _mt.join('/'); }
function propsAnimaveis(_mu) {
var _mv = [];
percorrer(_mu, function (_mw) {
try {
if (_mw.canVaryOverTime === false) { return; }
if (_mw.matchName === 'ADBE Marker' || _mw.matchName === 'ADBE Text Document') { return; }
_mv.push(_mw);
} catch (e) {}
});
return _mv;
}
function temposChaves(_mx) {
var _my = {}, _mz = propsAnimaveis(_mx), _n0, _n1, _n2;
for (_n0 = 0; _n0 < _mz.length; _n0++) { _n2 = []; try { for (_n1 = 1; _n1 <= _mz[_n0].numKeys; _n1++) { _n2.push(_mz[_n0].keyTime(_n1)); } } catch (e) {} _my[caminhoProp(_mz[_n0])] = _n2; }
return _my;
}
function lerSegmentos(p) {
var e = ''; try { e = String(p.expression || ''); } catch (x) {}
if (e.indexOf(MARCA_TEMPO) !== 0) { return null; }
try { return eval('(' + e.substring(MARCA_TEMPO.length).split(/[\r\n]/)[0] + ')'); } catch (x2) { return null; }
}
function expressaoTempo(_n3, _n4) {
var _n5 = function (_n9) { return String(_n9).replace(/\\/g, '\\\\').replace(/"/g, '\\"'); }, _n6 = [], _n7;
for (_n7 = 0; _n7 < _n3.length; _n7++) { _n6.push('["' + _n5(_n3[_n7][0]) + '",' + _n3[_n7][1] + ',' + _n3[_n7][2] + ',"' + _n5(rotIni(_n3[_n7][0])) + '","' + _n5(rotFim(_n3[_n7][0])) + '"]'); }
var _n8 = '[' + _n6.join(',') + ']';
return MARCA_TEMPO + _n8 + '\n' +
'// Arraste os marcadores "Ini" e "Fim" da camada para mudar quando o efeito começa e a velocidade.\n' +
'var S=' + _n8 + ', M=' + _n4 + '.marker, W=[], i, t=time, r=null;\n' +
'for(i=0;i<S.length;i++){var a=S[i][1],b=S[i][2],x=a,y=b;try{x=M.key(S[i][3]).time;}catch(e1){try{x=M.key("Início: "+S[i][0]).time;}catch(e3){}}try{y=M.key(S[i][4]).time;}catch(e2){try{y=M.key("Fim: "+S[i][0]).time;}catch(e4){}}W.push([a,b,x,y]);}\n' +
'W.sort(function(p,q){return p[2]-q[2];});\n' +
'for(i=0;i<W.length;i++){var w=W[i];if(t<w[2]){r=(i===0)?w[0]+(t-w[2]):Math.min(W[i-1][1]+(t-W[i-1][3]),w[0]);break;}if(t<=w[3]){r=w[0]+(t-w[2])*(w[1]-w[0])/Math.max(0.001,w[3]-w[2]);break;}}\n' +
'if(r===null){var z=W[W.length-1];r=z[1]+(t-z[3]);}\n' +
'valueAtTime(r);';
}
var MARCA_EXPR = '// Arcano Motion: efeitos por expressao (ajuste nos controles da camada)';
function exprTexto(_na) { try { return String(_na.expression || ''); } catch (e) { return ''; } }
function ehExprNossa(_nb) { return !_nb || _nb.indexOf(MARCA_TEMPO) === 0 || _nb.indexOf(MARCA_EXPR) === 0; }
function lerBlocos(_nc) {
var _nd = { ordem: [], cod: {} }, _ne = 0, _nf, _ng, _nh, _ni;
while ((_nf = _nc.indexOf('// [arcano:', _ne)) >= 0) {
_ng = _nc.indexOf(']\n', _nf); if (_ng < 0) { break; }
_nh = _nc.substring(_nf + 11, _ng);
_ni = _nc.indexOf('// [/arcano:' + _nh + ']\n', _ng + 2); if (_ni < 0) { break; }
_nd.ordem.push(_nh); _nd.cod[_nh] = _nc.substring(_ng + 2, _ni);
_ne = _ni + 14 + _nh.length;
}
return _nd;
}
function fonteTempo(_nj) { var _nk = /M=(thisComp\.layer\("[^"]*"\)|thisLayer)\.marker/.exec(_nj); return _nk ? _nk[1] : 'thisLayer'; }
function montarExpr(_nl, _nm, _nn) {
var _no, _np, _nq;
if (!_nn.ordem.length) { return _nl && _nl.length ? expressaoTempo(_nl, _nm) : ''; }
_np = _nl && _nl.length ? expressaoTempo(_nl, _nm).replace(/valueAtTime\(r\);$/, 'var v = valueAtTime(r);') + '\n' + MARCA_EXPR + '\n' : MARCA_EXPR + '\nvar v = value;\n';
for (_no = 0; _no < _nn.ordem.length; _no++) { _nq = _nn.ordem[_no]; _np += '// [arcano:' + _nq + ']\n' + _nn.cod[_nq] + '// [/arcano:' + _nq + ']\n'; }
return _np + 'v;';
}
function nomeCamadaDaProp(_nr) { try { return _nr.propertyGroup(_nr.propertyDepth).name; } catch (e) { return ''; } }
function exprPor(_ns, _nt, _nu, _nv) {
var _nw = exprTexto(_ns), _nx, _ny = '';
if (!ehExprNossa(_nw)) { throw new Error('"' + _ns.name + '" da camada "' + nomeCamadaDaProp(_ns) + '" já tem uma expressão que não é do Arcano. Apague essa expressão antes de aplicar o efeito.'); }
if (_ns.canSetExpression === false) { throw new Error('"' + _ns.name + '" não aceita expressão.'); }
_nx = lerBlocos(_nw);
if (_nx.cod[_nt] === undefined) { if (_nv) { _nx.ordem.unshift(_nt); } else { _nx.ordem.push(_nt); } }
_nx.cod[_nt] = String(_nu).replace(/\s+$/, '') + '\n';
_ns.expression = montarExpr(lerSegmentos(_ns) || [], fonteTempo(_nw), _nx);
try { _ns.expressionEnabled = true; } catch (x0) {}
try { _ny = String(_ns.expressionError || ''); } catch (x) {}
if (_ny) { exprTirar(_ns, _nt); throw new Error('A expressão do efeito deu erro no After: ' + _ny); }
}
function exprTirar(_nz, _o0) {
var _o1 = exprTexto(_nz), _o2, _o3, _o4 = [];
if (!_o1 || _o1.indexOf('// [arcano:' + _o0 + ']') < 0) { return; }
_o2 = lerBlocos(_o1);
for (_o3 = 0; _o3 < _o2.ordem.length; _o3++) { if (_o2.ordem[_o3] !== _o0) { _o4.push(_o2.ordem[_o3]); } }
_o2.ordem = _o4; delete _o2.cod[_o0];
try { _nz.expression = montarExpr(lerSegmentos(_nz) || [], fonteTempo(_o1), _o2); } catch (x) {}
}
function controle(_o5, _o6, _o7) {
var _o8 = efeitos(_o5), _o9, _oa;
for (_o9 = _o8.numProperties; _o9 >= 1; _o9--) { if (_o8.property(_o9).name === _o6) { _o8.property(_o9).remove(); } }
_oa = _o8.addProperty('ADBE Slider Control');
_oa.name = _o6;
_oa.property(1).setValue(Number(_o7) || 0);
return _oa;
}
function tirarControles(_ob, _oc) {
var _od = efeitos(_ob), _oe;
for (_oe = _od.numProperties; _oe >= 1; _oe--) { if (String(_od.property(_oe).name).indexOf(_oc + ' - ') === 0) { _od.property(_oe).remove(); } }
}
function ctl(_of) { return 'effect("' + _of + '")(1)'; }
function nx(_og) { return String(Math.round(Number(_og) * 10000) / 10000); }
function vetorTxt(_oh) { var _oi, _oj = []; for (_oi = 0; _oi < _oh.length; _oi++) { _oj.push(nx(_oh[_oi])); } return '[' + _oj.join(', ') + ']'; }
function somaXY(_ok, _ol) { return 'v = add(v, v.length > 2 ? [' + _ok + ', ' + _ol + ', 0] : [' + _ok + ', ' + _ol + ']);'; }
function tirarMarcadores(_om, _on) {
var _oo, _op, _oq;
try { _oo = _om.property('ADBE Marker'); } catch (e) { return; }
for (_op = _oo.numKeys; _op >= 1; _op--) {
try { _oq = _oo.keyValue(_op).comment; if (ehIni(_oq, _on) || ehFim(_oq, _on)) { _oo.removeKey(_op); } } catch (e2) {}
}
}
function lerMarcadores(_or, _os) {
var _ot, _ou, _ov, _ow = {};
try { _ot = _or.property('ADBE Marker'); for (_ou = 1; _ou <= _ot.numKeys; _ou++) { _ov = _ot.keyValue(_ou).comment; if (ehIni(_ov, _os)) { _ow.i = _ot.keyTime(_ou); } if (ehFim(_ov, _os)) { _ow.f = _ot.keyTime(_ou); } } } catch (e) {}
return _ow.i !== undefined && _ow.f !== undefined ? _ow : null;
}
function manterMarcadores(_ox, _oy, _oz) { if (!_oz) { return; } tirarMarcadores(_ox, _oy); marcar(_ox, _oz.i, rotIni(_oy)); marcar(_ox, _oz.f, rotFim(_oy)); }
function marcar(_p0, _p1, _p2) { try { _p0.property('ADBE Marker').setValueAtTime(_p1, new MarkerValue(_p2)); } catch (e) {} }
function nomeTempo(_p3, _p4) { return _p4 === 'perde-foco' ? String(_p3.name).replace(/^Arcano\s+/, '') : nomeEfeito(_p4); }
function propsDesfoqueCamera(_p5) { var _p6 = acharCamera(_p5), _p7 = []; try { if (_p6.cam) { _p7.push(propZoomCam(_p6.cam)); } if (_p6.ctrl) { _p7.push(T(_p6.ctrl).property('ADBE Rotate Z')); } } catch (e) {} return _p7; }
function propsFocoCamera(_p8) { var _p9 = acharCamera(_p8), _pa = []; try { if (_p9.cam) { var _pb = _p9.cam.property('ADBE Camera Options Group'); _pa.push(_pb.property('ADBE Camera Aperture')); _pa.push(_pb.property('ADBE Camera Focus Distance')); } } catch (e) {} return _pa; }
function propsCameraTodas(_pc) { var _pd = acharCamera(_pc), _pe = []; try { if (_pd.cam) { var _pf = _pd.cam.property('ADBE Camera Options Group'); _pe.push(_pf.property('ADBE Camera Zoom')); _pe.push(_pf.property('ADBE Camera Aperture')); _pe.push(_pf.property('ADBE Camera Focus Distance')); } } catch (e) {} return _pe; }
function REMOVER_CAM(_pg, _ph, _pi) {
var _pj = _pg.containingComp, _pk = (_ph && _ph.x) || {}, _pl, _pm, _pn = {};
var _po = [T(_pg).property('ADBE Position'), T(_pg).property('ADBE Rotate Y'), T(_pg).property('ADBE Rotate Z')].concat(propsCameraTodas(_pj)), _pp = [], _pq = propsFX(_pj);
for (_pl = 0; _pl < _po.length; _pl++) { _pp.push(caminhoProp(_po[_pl])); }
for (_pl = 0; _pl < _pq.length; _pl++) { _po.push(_pq[_pl]); _pp.push('fx:' + caminhoProp(_pq[_pl])); }
for (_pl = 0; _pl < (_pk.props || []).length; _pl++) { _pn[_pk.props[_pl]] = true; }
limparTempo(_pg, _pi, propsCameraTodas(_pj).concat(_pq));
for (_pl = 0; _pl < _po.length; _pl++) {
if (!_pn[_pp[_pl]]) { continue; }
var _pr = _pk.ini !== undefined ? Math.min(_pk.ini, _pk.t) : _pk.t, _ps = _pk.ate !== undefined ? Math.max(_pk.ate, _pk.fim) : _pk.fim;
try { for (_pm = _po[_pl].numKeys; _pm >= 1; _pm--) { var _pt = _po[_pl].keyTime(_pm); if (_pt >= _pr - 0.0001 && _pt <= _ps + 0.0001) { _po[_pl].removeKey(_pm); } } } catch (e) {}
}
}
function limparTempo(_pu, _pv, _pw) {
var _px = propsAnimaveis(_pu).concat(_pw || []), _py, _pz, _q0, _q1, _q2;
tirarMarcadores(_pu, _pv);
for (_py = 0; _py < _px.length; _py++) {
_q0 = lerSegmentos(_px[_py]);
if (!_q0) { continue; }
_q1 = []; for (_pz = 0; _pz < _q0.length; _pz++) { if (_q0[_pz][0] !== _pv) { _q1.push(_q0[_pz]); } }
if (_q1.length === _q0.length) { continue; }
_q2 = exprTexto(_px[_py]);
try { _px[_py].expression = montarExpr(_q1, fonteTempo(_q2), lerBlocos(_q2)); } catch (e) {}
}
}
function aplicarTempo(_q3, _q4, _q5, _q6, _q7) {
var _q8 = _q6 || propsAnimaveis(_q3), _q9, _qa, _qb = [], _qc = 1e9, _qd = -1e9, _qe, _qf, _qg, _qh;
for (_q9 = 0; _q9 < _q8.length; _q9++) {
if (!_q8[_q9].numKeys) { continue; }
_qg = caminhoProp(_q8[_q9]); _qe = (_q5 && _q5[_qg]) || [];
_qf = false;
for (_qa = 1; _qa <= _q8[_q9].numKeys; _qa++) {
var _qi = _q8[_q9].keyTime(_qa), _qj = false, _qk;
for (_qk = 0; _qk < _qe.length; _qk++) { if (Math.abs(_qe[_qk] - _qi) < 0.0005) { _qj = true; break; } }
if (!_qj) { _qf = true; _qc = Math.min(_qc, _qi); _qd = Math.max(_qd, _qi); }
}
if (_qf) { _qb.push({ p: _q8[_q9], antes: _qe }); }
}
if (!_qb.length || _qd <= _qc) { return null; }
tirarMarcadores(_q3, _q4);
marcar(_q3, _qc, rotIni(_q4));
marcar(_q3, _qd, rotFim(_q4));
for (_q9 = 0; _q9 < _qb.length; _q9++) {
var _ql = _qb[_q9].p, _qm = '';
try { _qm = String(_ql.expression || ''); } catch (x) {}
if (!_ql.canSetExpression) { continue; }
_qh = lerSegmentos(_ql);
if (_qm && !ehExprNossa(_qm)) { continue; }
_qh = _qh || [];
var _qn = true;
for (_qa = 0; _qa < _qb[_q9].antes.length; _qa++) {
var _qo = false, _qp;
for (_qp = 0; _qp < _qh.length; _qp++) { if (_qb[_q9].antes[_qa] >= _qh[_qp][1] - 0.0005 && _qb[_q9].antes[_qa] <= _qh[_qp][2] + 0.0005) { _qo = true; } }
if (!_qo) { _qn = false; break; }
}
if (!_qn) { continue; }
var _qq = []; for (_qa = 0; _qa < _qh.length; _qa++) { if (_qh[_qa][0] !== _q4) { _qq.push(_qh[_qa]); } }
_qq.push([_q4, _qc, _qd]);
try { _ql.expression = montarExpr(_qq, _q7 || 'thisLayer', lerBlocos(_qm)); } catch (x2) {}
}
return { inicio: _qc, fim: _qd };
}
function easeLista(_qr) { var _qs = [], _qt; for (_qt = 0; _qt < _qr.length; _qt++) { _qs.push([_qr[_qt].speed, _qr[_qt].influence]); } return _qs; }
function hashTexto(_qu) { var _qv = 5381, _qw; for (_qw = 0; _qw < _qu.length; _qw++) { _qv = ((_qv * 33) ^ _qu.charCodeAt(_qw)) % 2147483647; } return String(_qv) + ':' + _qu.length; }
function estadoProp(_qx) {
var _qy = { e: '', k: null, v: null }, _qz;
try { _qy.e = _qx.expression || ''; } catch (e) {}
try {
if (_qx.numKeys) {
_qy.k = [];
for (_qz = 1; _qz <= _qx.numKeys; _qz++) {
var _r0 = [], _r1 = [];
try { _r0 = easeLista(_qx.keyInTemporalEase(_qz)); _r1 = easeLista(_qx.keyOutTemporalEase(_qz)); } catch (eE) {}
_qy.k.push([_qx.keyTime(_qz), _qx.keyValue(_qz), _qx.keyInInterpolationType(_qz), _qx.keyOutInterpolationType(_qz), _r0, _r1]);
}
} else { _qy.v = _qx.value; }
} catch (e2) {}
return _qy;
}
function propsDaCamada(_r2) {
var _r3 = [];
var _r4 = false; try { _r4 = !!T(_r2).property('ADBE Position').dimensionsSeparated; } catch (eS) {}
try {
percorrer(T(_r2), function (_r7) {
try {
if (_r7.canVaryOverTime === false) { return; }
if (/^ADBE Position_\d$/.test(_r7.matchName) && !_r4) { return; }
if (_r7.matchName === 'ADBE Position' && _r4) { return; }
_r3.push(_r7);
} catch (e) {}
});
} catch (e1) {}
try { var _r5 = _r2.property('ADBE Audio Group'); if (_r5) { _r3.push(_r5.property('ADBE Audio Levels')); } } catch (e2) {}
try { var _r6 = _r2.property('ADBE Time Remapping'); if (_r6) { _r3.push(_r6); } } catch (e3) {}
return _r3;
}
function chaveProp(_r8) { var _r9 = _r8.matchName; try { if (_r8.parentProperty && _r8.parentProperty.matchName === 'ADBE Audio Group') { _r9 = 'audio:' + _r9; } } catch (e) {} return _r9; }
function fotoCamada(_ra) {
var _rb = { p: {}, fx: [], t3d: null, col: null, st: _ra.startTime, par: _ra.parent ? _ra.parent.name : null, tre: null }, _rc = propsDaCamada(_ra), _rd, _re;
for (_rd = 0; _rd < _rc.length; _rd++) { _rb.p[chaveProp(_rc[_rd])] = estadoProp(_rc[_rd]); }
try { _re = efeitos(_ra); for (_rd = 1; _rd <= _re.numProperties; _rd++) { _rb.fx.push(_re.property(_rd).name); } } catch (e) {}
try { _rb.t3d = !!_ra.threeDLayer; } catch (e1) {}
try { if (_ra.source instanceof CompItem) { _rb.col = !!_ra.collapseTransformation; } } catch (e2) {}
try { _rb.tre = !!_ra.timeRemapEnabled; } catch (e3) {}
return _rb;
}
function acharPropPorChave(_rf, _rg) {
var _rh = propsDaCamada(_rf), _ri;
for (_ri = 0; _ri < _rh.length; _ri++) { if (chaveProp(_rh[_ri]) === _rg) { return _rh[_ri]; } }
return null;
}
function restaurarProp(_rj, _rk) {
var _rl, _rm, _rn, _ro = function (_rp) { var _rq = [], _rr; for (_rr = 0; _rr < _rp.length; _rr++) { _rq.push(new KeyframeEase(_rp[_rr][0], Math.max(0.1, Math.min(100, _rp[_rr][1])))); } return _rq; };
try { if (_rj.expression) { _rj.expression = ''; } } catch (e) {}
try { while (_rj.numKeys) { _rj.removeKey(_rj.numKeys); } } catch (e1) {}
if (_rk.k && _rk.k.length) {
for (_rl = 0; _rl < _rk.k.length; _rl++) { try { _rj.setValueAtTime(_rk.k[_rl][0], _rk.k[_rl][1]); } catch (e2) {} }
for (_rl = 0; _rl < _rk.k.length; _rl++) {
_rn = _rk.k[_rl];
try { _rm = _rj.nearestKeyIndex(_rn[0]); _rj.setInterpolationTypeAtKey(_rm, _rn[2], _rn[3]); if (_rn[4].length && _rn[5].length) { _rj.setTemporalEaseAtKey(_rm, _ro(_rn[4]), _ro(_rn[5])); } } catch (e3) {}
}
} else if (_rk.v !== null && _rk.v !== undefined) { try { _rj.setValue(_rk.v); } catch (e4) {} }
if (_rk.e) { try { _rj.expression = _rk.e; } catch (e5) {} }
}
function diferenca(_rs, _rt) {
var _ru = { p: {}, h: {}, novosFx: [], mudou: false }, _rv, _rw, _rx;
for (_rv in _rt.p) {
if (!_rt.p.hasOwnProperty(_rv)) { continue; }
_rw = _rs.p[_rv] ? ser(_rs.p[_rv]) : ''; _rx = ser(_rt.p[_rv]);
if (_rw !== _rx) {
_ru.p[_rv] = _rs.p[_rv] || { e: '', k: null, v: null };
_ru.h[_rv] = hashTexto(_rx);
var _ry = {}, _rz, _s0 = [];
if (_rs.p[_rv] && _rs.p[_rv].k) { for (_rz = 0; _rz < _rs.p[_rv].k.length; _rz++) { _ry[_rs.p[_rv].k[_rz][0].toFixed(4)] = 1; } }
if (_rt.p[_rv].k) { for (_rz = 0; _rz < _rt.p[_rv].k.length; _rz++) { if (!_ry[_rt.p[_rv].k[_rz][0].toFixed(4)]) { _s0.push(_rt.p[_rv].k[_rz][0]); } } }
_ru.p[_rv].novas = _s0;
_ru.mudou = true;
}
}
if (_rt.fx.length > _rs.fx.length) { _ru.novosFx = _rt.fx.slice(_rs.fx.length); _ru.mudou = true; }
if (_rs.t3d !== _rt.t3d) { _ru.t3d = _rs.t3d; _ru.mudou = true; }
if (_rs.col !== _rt.col) { _ru.col = _rs.col; _ru.mudou = true; }
if (Math.abs(_rs.st - _rt.st) > 1e-6) { _ru.st = _rs.st; _ru.mudou = true; }
if (_rs.par !== _rt.par) { _ru.par = _rs.par; _ru.parMudou = true; _ru.mudou = true; }
if (_rs.tre !== _rt.tre) { _ru.tre = _rs.tre; _ru.mudou = true; }
return _ru;
}
function desfazerGenerico(_s1, _s2, _s3) {
var _s4 = _s2 && _s2.x && _s2.x.gen, _s5, _s6, _s7, _s8, _s9 = _s1.containingComp;
if (!_s4) { return; }
var _sa = _s3 ? nomeEfeito(_s3) : null;
for (_s5 in _s4.p) {
if (!_s4.p.hasOwnProperty(_s5)) { continue; }
_s6 = acharPropPorChave(_s1, _s5);
if (!_s6) { continue; }
if (_s4.h && _s4.h[_s5] && hashTexto(ser(estadoProp(_s6))) !== _s4.h[_s5] && _s4.p[_s5].novas) {
for (_s8 = _s4.p[_s5].novas.length - 1; _s8 >= 0; _s8--) {
try { var _sb = _s6.nearestKeyIndex(_s4.p[_s5].novas[_s8]); if (Math.abs(_s6.keyTime(_sb) - _s4.p[_s5].novas[_s8]) < 0.0005) { _s6.removeKey(_sb); } } catch (eK) {}
}
if (!_s6.numKeys && _s4.p[_s5].v !== null && _s4.p[_s5].v !== undefined) { try { _s6.setValue(_s4.p[_s5].v); } catch (eV) {} }
} else { restaurarProp(_s6, _s4.p[_s5]); }
}
if (_s4.novosFx && _s4.novosFx.length) {
var _sc = efeitos(_s1);
for (_s8 = _s4.novosFx.length - 1; _s8 >= 0; _s8--) {
for (_s7 = _sc.numProperties; _s7 >= 1; _s7--) { if (_sc.property(_s7).name === _s4.novosFx[_s8]) { _sc.property(_s7).remove(); break; } }
}
}
if (_s4.tre === false) { try { _s1.timeRemapEnabled = false; } catch (eT) {} }
if (_s4.t3d !== undefined && _s4.t3d !== null) { try { _s1.threeDLayer = !!_s4.t3d; } catch (e3) {} }
if (_s4.col !== undefined && _s4.col !== null) { try { _s1.collapseTransformation = !!_s4.col; } catch (e4) {} }
if (_s4.st !== undefined) { try { _s1.startTime = _s4.st; } catch (e5) {} }
if (_s4.parMudou) {
var _sd = null;
if (_s4.par) { for (_s7 = 1; _s7 <= _s9.numLayers; _s7++) { if (_s9.layer(_s7).name === _s4.par && _s9.layer(_s7) !== _s1) { _sd = _s9.layer(_s7); break; } } }
try { _s1.parent = _sd; } catch (e6) {}
}
if (_sa) { limparTempo(_s1, _sa); }
if (_s4.criadas && _s4.criadas.length) {
for (_s8 = 0; _s8 < _s4.criadas.length; _s8++) {
for (_s7 = _s9.numLayers; _s7 >= 1; _s7--) { if (_s9.layer(_s7).name === _s4.criadas[_s8] && _s9.layer(_s7) !== _s1) { try { _s9.layer(_s7).remove(); } catch (e7) {} break; } }
}
}
}
function copiaSimples(_se) {
var _sf = {}, _sg, _sh, _si, _sj;
if (!_se) { return _sf; }
for (_sg in _se) {
if (!_se.hasOwnProperty(_sg)) { continue; }
_sh = _se[_sg];
if (_sh instanceof Array) { _sj = []; for (_si = 0; _si < _sh.length; _si++) { _sj.push(_sh[_si]); } _sf[_sg] = _sj; }
else if (_sh === null || typeof _sh !== 'object') { _sf[_sg] = _sh; }
}
return _sf;
}
function mesmaCamada(_sk, _sl) {
try { if (_sk.id !== undefined && _sl.id !== undefined && _sk.id !== null) { return _sk.id === _sl.id; } } catch (e) {}
return _sk === _sl;
}
var SEM_EDITAR = { 'flash': 1, 'fade-final': 1, 'texto-psd': 1, 'limpar-cache': 1, 'apagar': 1, 'inverter': 1, 'ativar-3d': 1, 'loop': 1 };
function comRegistro(_sm, _sn, _so, _sp, _sq) {
var _sr, _ss, _st = [], _su = [], _sv = _sm.time, _sw = false;
var _sx = [];
for (_sr = 0; _sr < _sp.length; _sr++) {
_ss = lerRegistro(_sp[_sr]).fx[_sn];
_sx.push(_ss ? lerMarcadores(_sp[_sr], nomeEfeito(_sn)) : null);
if (_ss && _ss.x && _ss.x.gen) {
desfazerGenerico(_sp[_sr], _ss, _sn);
if (_ss.x.t !== undefined && !_sw) { try { _sm.time = _ss.x.t; _sw = true; } catch (eT) {} }
}
_st.push(fotoCamada(_sp[_sr]));
}
var _sy = _sm.time, _sz = [];
for (_sr = 1; _sr <= _sm.numLayers; _sr++) { _su.push(_sm.layer(_sr)); }
for (_sr = 0; _sr < _sp.length; _sr++) { tirarMarcadores(_sp[_sr], nomeEfeito(_sn)); _sz.push(temposChaves(_sp[_sr])); }
var _t0;
try { _t0 = _sq(); } finally { if (_sw) { try { _sm.time = _sv; } catch (eT2) {} } }
for (_sr = 0; _sr < _sp.length; _sr++) { if (aplicarTempo(_sp[_sr], nomeEfeito(_sn), _sz[_sr])) { manterMarcadores(_sp[_sr], nomeEfeito(_sn), _sx[_sr]); } }
var _t1 = [], _t2, _t3;
for (_sr = 1; _sr <= _sm.numLayers; _sr++) {
_t3 = true;
for (_t2 = 0; _t2 < _su.length; _t2++) { if (mesmaCamada(_su[_t2], _sm.layer(_sr))) { _t3 = false; break; } }
if (_t3) { _t1.push(_sm.layer(_sr).name); }
}
for (_sr = 0; _sr < _sp.length; _sr++) {
var _t4 = diferenca(_st[_sr], fotoCamada(_sp[_sr]));
if (!_t4.mudou && !_t1.length) { continue; }
_t4.criadas = _t1;
registrar(_sp[_sr], _sn, copiaSimples(_so), { gen: _t4, t: _sy });
}
return _t0;
}
am.ferramenta = function (_t5, _t6) {
if (!FERR[_t5]) { throw new Error('Ferramenta desconhecida: ' + _t5); }
_t6 = _t6 || {};
if (_t5 === 'limpar-cache') { return { mensagem: FERR[_t5]() }; }
return desfazivel(_t5, function () {
var _t7 = am.findComp(), _t8 = selecao(_t7, !SEM_SELECAO[_t5]);
if (SEM_EDITAR[_t5] || !_t8.length) { return { mensagem: FERR[_t5](_t7, _t6, _t8) }; }
if (REMOVER[_t5]) {
var _t9 = [], _ta, _tb;
var _tc = [];
for (_ta = 0; _ta < _t8.length; _ta++) { _tc.push(lerMarcadores(_t8[_ta], nomeEfeito(_t5))); if (lerRegistro(_t8[_ta]).fx[_t5]) { limparTempo(_t8[_ta], nomeEfeito(_t5)); } _t9.push(temposChaves(_t8[_ta])); }
_tb = FERR[_t5](_t7, _t6, _t8);
for (_ta = 0; _ta < _t8.length; _ta++) { if (lerRegistro(_t8[_ta]).fx[_t5] && aplicarTempo(_t8[_ta], nomeEfeito(_t5), _t9[_ta])) { manterMarcadores(_t8[_ta], nomeEfeito(_t5), _tc[_ta]); } }
return { mensagem: _tb };
}
return { mensagem: comRegistro(_t7, _t5, _t6, _t8, function () { return FERR[_t5](_t7, _t6, _t8); }) };
});
};
am.contarSelecao = function () {
var _td = am.compPassiva(), _te = 0, _tf = 0, _tg, _th, _ti;
if (!_td) { try { _td = am.findComp(); } catch (e) { return { comp: false, camadas: 0, keys: 0 }; } }
_te = _td.selectedLayers.length;
try { _ti = _td.selectedProperties; for (_tg = 0; _tg < _ti.length; _tg++) { if (_ti[_tg].selectedKeys) { _tf += _ti[_tg].selectedKeys.length; } } } catch (e2) {}
return { comp: true, nomeComp: _td.name, camadas: _te, keys: _tf };
};
function temParallax(_tj) {
for (var _tk = 1; _tk <= _tj.numLayers; _tk++) { try { if (String(_tj.layer(_tk).comment || '').indexOf(MARCA_PX) === 0) { return true; } } catch (e) {} }
return false;
}
am.temParallax = function () { var _tl = am.compPassiva(); return { comp: !!_tl, parallax: _tl ? temParallax(_tl) : false }; };
am.efeitosArcano = function () {
var _tm = am.compPassiva(), _tn, _to, _tp, _tq = [];
if (!_tm) { return { comp: false }; }
var _tr = temParallax(_tm);
if (!_tm.selectedLayers.length) { return { comp: true, camada: null, parallax: _tr }; }
_tn = _tm.selectedLayers[0];
_to = lerRegistro(_tn);
for (_tp in _to.fx) { if (_to.fx.hasOwnProperty(_tp)) { _tq.push({ id: _tp, o: _to.fx[_tp].o }); } }
return { comp: true, parallax: _tr, camada: { indice: _tn.index, nome: _tn.name, total: _tm.selectedLayers.length }, fx: _tq };
};
am.removerArcano = function (_ts) {
return desfazivel('Remover ' + _ts, function () {
var _tt = am.findComp(), _tu = selecao(_tt, true), _tv, _tw = 0, _tx;
for (_tv = 0; _tv < _tu.length; _tv++) {
_tx = lerRegistro(_tu[_tv]);
if (_tx.fx[_ts] && /^mov:/.test(_ts)) { mvRemover(_tu[_tv], { id: _ts.slice(4), nome: (_tx.fx[_ts].o && _tx.fx[_ts].o.nome) || _ts.slice(4) }, _tx.fx[_ts]); _tw++; continue; }
if (_tx.fx[_ts] && /^cam-/.test(_ts)) { REMOVER_CAM(_tu[_tv], _tx.fx[_ts], nomeEfeito(_ts)); desregistrar(_tu[_tv], _ts); _tw++; continue; }
if (_tx.fx[_ts]) { if (REMOVER[_ts]) { limparTempo(_tu[_tv], nomeTempo(_tu[_tv], _ts), _ts === 'perde-foco' ? propsDesfoqueCamera(_tu[_tv].containingComp) : (_ts === 'pontos-foco' ? propsFocoCamera(_tu[_tv].containingComp) : null)); REMOVER[_ts](_tu[_tv], _tx.fx[_ts]); } else { desfazerGenerico(_tu[_tv], _tx.fx[_ts], _ts); } desregistrar(_tu[_tv], _ts); if (_ts === 'perde-foco') { try { _tu[_tv].remove(); } catch (eR) {} } _tw++; }
}
return { mensagem: _tw ? 'Efeito removido de ' + _tw + ' camada(s).' : 'As camadas selecionadas não têm esse efeito.' };
});
};
am.psdsDaComp = function () {
var _ty = am.findComp(), _tz = {}, _u0 = [], _u1 = {};
function _u2(_u4, _u5) {
var _u6, _u7, _u8;
if (_u5 > 6 || _u1[_u4.id]) { return; }
_u1[_u4.id] = true;
for (_u6 = 1; _u6 <= _u4.numLayers; _u6++) {
_u7 = _u4.layer(_u6);
try {
if (_u7.source instanceof CompItem) { _u2(_u7.source, _u5 + 1); continue; }
_u8 = _u7.source && _u7.source.mainSource && _u7.source.mainSource.file;
if (_u8 && /\.(psd|psb)$/i.test(_u8.name) && !_tz[_u8.fsName]) { _tz[_u8.fsName] = true; _u0.push({ caminho: _u8.fsName, existe: _u8.exists }); }
} catch (e) {}
}
}
_u2(_ty, 0);
var _u3 = null;
try { if (app.project.file) { _u3 = app.project.file.fsName; } } catch (e2) {}
return { comp: _ty.name, psds: _u0, projeto: _u3 };
};
am.escolherOndeSalvar = function (_u9, _ua) {
var _ub = new File(_u9), _uc = $.os.indexOf('Windows') >= 0 ? 'LUT (*.cube):*.cube' : function (_ue) { return _ue instanceof Folder || /\.cube$/i.test(_ue.name); };
var _ud = _ub.saveDlg(_ua || 'Salvar', _uc);
return { caminho: _ud ? _ud.fsName : null };
};
am.listaFerramentas = function () { var _uf, _ug = []; for (_uf in FERR) { if (FERR.hasOwnProperty(_uf)) { _ug.push(_uf); } } return _ug; };
function zoomPadrao(_uh) { return _uh.width * 50 / 36; }
function acharCamera(_ui) {
var _uj, _uk, _ul = null, _um = null;
for (_uj = 1; _uj <= _ui.numLayers; _uj++) {
_uk = _ui.layer(_uj);
if (!_ul && _uk instanceof CameraLayer && _uk.enabled) { _ul = _uk; }
if (_ul === _uk) {
var _un = true;
try {
_un = _uk.autoOrient === AutoOrientType.NO_AUTO_ORIENT || !_uk.property('ADBE Transform Group').property('ADBE Anchor Point');
var _uo = _uk.property('ADBE Transform Group'), _up = ['ADBE Rotate X', 'ADBE Rotate Y', 'ADBE Rotate Z'], _uq;
for (_uq = 0; _uq < _up.length; _uq++) { var _ur = _uo.property(_up[_uq]); if (_ur && (_ur.numKeys || _ur.value !== 0)) { _un = false; } }
var _us = _uo.property('ADBE Orientation'); if (_us && (_us.numKeys || _us.value[0] !== 0 || _us.value[1] !== 0 || _us.value[2] !== 0)) { _un = false; }
} catch (eR) {}
if (!_un) { _ul = null; }
}
if (!_um && _uk.name === 'CAM CTRL' && _uk.nullLayer) { _um = _uk; }
}
var _ut = null;
if (_ul && _um && _ul.parent && _ul.parent !== _um && _ul.parent.name === 'CAM FX' && _ul.parent.parent === _um) { _ut = _ul.parent; }
if (_ul && _um && _ul.parent !== _um && !_ut) { _um = null; }
return { cam: _ul, ctrl: _um, fx: _ut };
}
function propsFX(_uu) {
var _uv = acharCamera(_uu), _uw = [];
if (_uv.fx) { var _ux = T(_uv.fx); _uw.push(_ux.property('ADBE Position'), _ux.property('ADBE Rotate Y'), _ux.property('ADBE Rotate Z')); }
return _uw;
}
function garantirCamera(_uy) {
var _uz = acharCamera(_uy);
if (_uz.cam && _uz.ctrl) { return _uz; }
var _v0 = zoomPadrao(_uy), _v1 = false, _v2;
if (!_uz.cam) {
_uz.cam = _uy.layers.addCamera('CAM', [_uy.width / 2, _uy.height / 2]);
_uz.cam.autoOrient = AutoOrientType.NO_AUTO_ORIENT;
_uz.cam.property('ADBE Camera Options Group').property('ADBE Camera Zoom').setValue(_v0);
_v1 = true;
}
var _v3 = T(_uz.cam).property('ADBE Position');
if (_v3.numKeys || _v3.expression || _uz.cam.parent) { throw new Error('A câmera "' + _uz.cam.name + '" já está animada ou tem parent. Use uma comp sem câmera ou apague a câmera antiga.'); }
var _v4 = _uz.cam.property('ADBE Camera Options Group').property('ADBE Camera Zoom').value;
_v2 = _v1 ? [_uy.width / 2, _uy.height / 2, 0] : [_v3.value[0], _v3.value[1], _v3.value[2] + _v4];
_uz.ctrl = _uy.layers.addNull(_uy.duration);
_uz.ctrl.name = 'CAM CTRL';
_uz.ctrl.threeDLayer = true;
T(_uz.ctrl).property('ADBE Anchor Point').setValue([0, 0, 0]);
T(_uz.ctrl).property('ADBE Position').setValue(_v2);
_uz.cam.parent = _uz.ctrl;
T(_uz.cam).property('ADBE Position').setValue([0, 0, -_v4]);
try { _uz.cam.autoOrient = AutoOrientType.NO_AUTO_ORIENT; } catch (e) {}
_uz.ctrl.moveToBeginning();
_uz.cam.moveToBeginning();
return _uz;
}
function vt(_v5, _v6) { try { return _v5.valueAtTime(_v6, false); } catch (e) { try { return _v5.value; } catch (e2) { return null; } } }
function paraComp(_v7, _v8, _v9) {
var _va = T(_v7), _vb = vt(_va.property('ADBE Anchor Point'), _v9) || [0, 0, 0], _vc = vt(_va.property('ADBE Scale'), _v9) || [100, 100, 100], _vd = valorPos(_v7, _v9), _ve = 0;
try { _ve = (vt(_va.property('ADBE Rotate Z'), _v9) || 0) * Math.PI / 180; } catch (e) {}
var _vf = (_v8[0] - _vb[0]) * _vc[0] / 100, _vg = (_v8[1] - _vb[1]) * _vc[1] / 100, _vh = Math.cos(_ve), _vi = Math.sin(_ve);
var _vj = [_vd[0] + _vf * _vh - _vg * _vi, _vd[1] + _vf * _vi + _vg * _vh];
if (_v7.parent) { _vj = paraComp(_v7.parent, _vj, _v9); }
return _vj;
}
function envelope(_vk) {
var _vl = 1e12, _vm = 1e12, _vn = -1e12, _vo = -1e12, _vp;
for (_vp = 0; _vp < _vk.length; _vp++) { _vl = Math.min(_vl, _vk[_vp][0]); _vm = Math.min(_vm, _vk[_vp][1]); _vn = Math.max(_vn, _vk[_vp][0]); _vo = Math.max(_vo, _vk[_vp][1]); }
return { x0: _vl, y0: _vm, x1: _vn, y1: _vo };
}
function uniao(_vq, _vr) { if (!_vq) { return _vr; } if (!_vr) { return _vq; } return { x0: Math.min(_vq.x0, _vr.x0), y0: Math.min(_vq.y0, _vr.y0), x1: Math.max(_vq.x1, _vr.x1), y1: Math.max(_vq.y1, _vr.y1) }; }
function cantos(_vs) { return [[_vs.x0, _vs.y0], [_vs.x1, _vs.y0], [_vs.x0, _vs.y1], [_vs.x1, _vs.y1]]; }
function visivelEm(_vt, _vu) {
try { if (!_vt.enabled || _vt.guideLayer || _vt.adjustmentLayer || _vt.nullLayer) { return false; } } catch (e) {}
if (_vt instanceof CameraLayer || _vt instanceof LightLayer) { return false; }
try { if (!_vt.hasVideo) { return false; } } catch (e2) {}
if (_vu < _vt.inPoint - 0.0001 || _vu >= _vt.outPoint) { return false; }
try { if ((vt(T(_vt).property('ADBE Opacity'), _vu) || 0) <= 0) { return false; } } catch (e3) {}
return true;
}
function caixaLocal(_vv, _vw, _vx) {
var _vy = null, _vz;
var _w0 = null; try { _w0 = _vv.property('ADBE Mask Parade'); } catch (e) {}
if (_w0) { for (var _w1 = 1; _w1 <= _w0.numProperties; _w1++) { try { if (/^foco$/i.test(_w0.property(_w1).name)) { return caixaMascara(_w0.property(_w1), _vw); } } catch (eF) {} } }
if (ehPrecomp(_vv) && _vx < 6) {
var _w2 = _vw - _vv.startTime;
try { if (_vv.timeRemapEnabled) { _w2 = vt(_vv.property('ADBE Time Remapping'), _vw); } } catch (eR) {}
_vy = caixaDaComp(_vv.source, _w2, _vx + 1);
if (!_vy) { _vy = { x0: 0, y0: 0, x1: _vv.source.width, y1: _vv.source.height }; }
} else {
try { _vz = _vv.sourceRectAtTime(_vw, true); if (_vz && _vz.width > 0 && _vz.height > 0) { _vy = { x0: _vz.left, y0: _vz.top, x1: _vz.left + _vz.width, y1: _vz.top + _vz.height }; } } catch (e2) {}
if (!_vy) { try { _vy = { x0: 0, y0: 0, x1: _vv.source.width, y1: _vv.source.height }; } catch (e3) { _vy = { x0: 0, y0: 0, x1: 100, y1: 100 }; } }
}
if (_w0 && _w0.numProperties) {
var _w3 = null;
for (var _w4 = 1; _w4 <= _w0.numProperties; _w4++) {
try { var _w5 = _w0.property(_w4); if (_w5.maskMode === MaskMode.NONE || _w5.maskMode === MaskMode.SUBTRACT) { continue; } _w3 = uniao(_w3, caixaMascara(_w5, _vw)); } catch (eM) {}
}
if (_w3) { _vy = { x0: Math.max(_vy.x0, _w3.x0), y0: Math.max(_vy.y0, _w3.y0), x1: Math.min(_vy.x1, _w3.x1), y1: Math.min(_vy.y1, _w3.y1) }; if (_vy.x1 <= _vy.x0 || _vy.y1 <= _vy.y0) { return null; } }
}
return _vy;
}
function caixaMascara(_w6, _w7) {
var _w8 = vt(_w6.property('ADBE Mask Shape'), _w7), _w9 = _w8 && _w8.vertices ? _w8.vertices : [];
return _w9.length ? envelope(_w9) : null;
}
function caixaCamada(_wa, _wb, _wc) {
var _wd = caixaLocal(_wa, _wb, _wc || 0), _we = [], _wf, _wg;
if (!_wd) { return null; }
_wg = cantos(_wd);
for (_wf = 0; _wf < 4; _wf++) { _we.push(paraComp(_wa, _wg[_wf], _wb)); }
return envelope(_we);
}
function caixaDaComp(_wh, _wi, _wj) {
var _wk, _wl, _wm, _wn = null, _wo = null, _wp = _wh.width, _wq = _wh.height;
for (_wk = 1; _wk <= _wh.numLayers; _wk++) {
_wl = _wh.layer(_wk);
if (!visivelEm(_wl, _wi)) { continue; }
_wm = caixaCamada(_wl, _wi, _wj);
if (!_wm) { continue; }
_wm = { x0: Math.max(_wm.x0, 0), y0: Math.max(_wm.y0, 0), x1: Math.min(_wm.x1, _wp), y1: Math.min(_wm.y1, _wq) };
if (_wm.x1 <= _wm.x0 || _wm.y1 <= _wm.y0) { continue; }
if ((_wm.x1 - _wm.x0) >= _wp * 0.95 && (_wm.y1 - _wm.y0) >= _wq * 0.95) { _wn = uniao(_wn, _wm); } else { _wo = uniao(_wo, _wm); }
}
return _wo || _wn;
}
function ehSobreposicao(_wr, _ws) {
try { if (_ws.adjustmentLayer) { return true; } } catch (e) {}
var _wt = null; try { _wt = caixaCamada(_ws, _wr.time, 0); } catch (e2) {}
if (!_wt || (_wt.x1 - _wt.x0) < _wr.width * 0.95 || (_wt.y1 - _wt.y0) < _wr.height * 0.95) { return false; }
var _wu = null; try { _wu = _ws.blendingMode; } catch (e3) {}
var _wv = true; try { _wv = _wu === undefined || _wu === null || _wu === BlendingMode.NORMAL; } catch (e4) {}
return !_wv || /(effect|efeito|fx|textura|texture|vinheta|vignette|overlay|grain|granulado|flare|luz|light|lut|poeira|dust|ruido|noise)/i.test(_ws.name);
}
function posMundo(_ww, _wx) {
var _wy = valorPos(_ww, _wx);
if (_wy.length < 3) { _wy.push(0); }
return _wy;
}
am.mapaCamadas = function () {
var _wz = am.findComp(), _x0 = _wz.time, _x1 = [], _x2, _x3, _x4, _x5, _x6, _x7, _x8, _x9, _xa, _xb, _xc, _xd, _xe, _xf;
for (_x2 = 1; _x2 <= _wz.numLayers; _x2++) {
_x3 = _wz.layer(_x2);
if (!ehVisual(_x3) || _x3.nullLayer || _x3.adjustmentLayer) { continue; }
try {
_x4 = retanguloCamada(_x3, _x0); _x5 = T(_x3).property('ADBE Position').valueAtTime(_x0, false); _x6 = T(_x3).property('ADBE Anchor Point').valueAtTime(_x0, false);
_x7 = T(_x3).property('ADBE Scale').valueAtTime(_x0, false); _x8 = (T(_x3).property('ADBE Rotate Z').valueAtTime(_x0, false) || 0) * Math.PI / 180;
_x9 = Math.cos(_x8); _xa = Math.sin(_x8); _xb = []; _xc = [];
var _xg = [[_x4.left, _x4.top], [_x4.left + _x4.width, _x4.top], [_x4.left, _x4.top + _x4.height], [_x4.left + _x4.width, _x4.top + _x4.height]];
for (_xd = 0; _xd < 4; _xd++) {
_xe = (_xg[_xd][0] - _x6[0]) * _x7[0] / 100; _xf = (_xg[_xd][1] - _x6[1]) * _x7[1] / 100;
_xb.push(_x5[0] + _xe * _x9 - _xf * _xa); _xc.push(_x5[1] + _xe * _xa + _xf * _x9);
}
var _xh = Math.min.apply(null, _xb), _xi = Math.min.apply(null, _xc);
_x1.push({ indice: _x2, nome: _x3.name, x: _xh, y: _xi, w: Math.max.apply(null, _xb) - _xh, h: Math.max.apply(null, _xc) - _xi,
ativa: _x3.enabled && _x0 >= _x3.inPoint && _x0 < _x3.outPoint, parent: !!_x3.parent, texto: _x3 instanceof TextLayer });
} catch (eM) {}
}
return { comp: _wz.name, largura: _wz.width, altura: _wz.height, tempo: _x0, camadas: _x1 };
};
function propZoomCam(_xj) { return _xj.property('ADBE Camera Options Group').property('ADBE Camera Zoom'); }
function tirarChavesPerdeFoco(_xk, _xl) {
var _xm = (_xl && _xl.x) || {}, _xn = acharCamera(_xk), _xo = [], _xp, _xq, _xr;
if (_xn.cam) { _xo.push(propZoomCam(_xn.cam)); }
if (_xn.ctrl) { _xo.push(T(_xn.ctrl).property('ADBE Rotate Z')); }
for (_xp = 0; _xp < _xo.length; _xp++) {
_xr = _xo[_xp];
for (_xq = (_xm.tempos || []).length - 1; _xq >= 0; _xq--) {
if (!_xr.numKeys) { break; }
var _xs = _xr.nearestKeyIndex(_xm.tempos[_xq]);
if (Math.abs(_xr.keyTime(_xs) - _xm.tempos[_xq]) < 0.0005) { _xr.removeKey(_xs); }
}
}
}
var MARCA_PX = 'arcano-parallax:';
function lerGuardaPx(l) {
var txt = '', fim, g = null;
try { txt = String(l.comment || ''); } catch (e) { return null; }
if (txt.indexOf(MARCA_PX) !== 0) { return null; }
fim = txt.indexOf('\n'); if (fim < 0) { fim = txt.length; }
try { g = eval('(' + txt.substring(MARCA_PX.length, fim) + ')'); } catch (e2) { g = null; }
if (g) { g.__resto = g.cm !== undefined ? String(g.cm) : txt.substring(fim + 1); }
return g;
}
function gravarGuardaPx(_xt, _xu) {
var _xv = String(_xt.comment || '');
try { _xt.comment = MARCA_PX + ser(_xu) + (_xv ? '\n' + _xv : ''); } catch (e) {}
}
function temFilhos(_xw, _xx) { for (var _xy = 1; _xy <= _xw.numLayers; _xy++) { if (_xw.layer(_xy).parent === _xx) { return true; } } return false; }
function ehPrecomp(_xz) { try { return _xz.source instanceof CompItem; } catch (e) { return false; } }
function ehCamOuLuz(_y0) { return _y0 instanceof CameraLayer || _y0 instanceof LightLayer; }
function renderiza(_y1) {
if (ehCamOuLuz(_y1)) { return false; }
try { if (_y1.guideLayer) { return false; } } catch (e) {}
try { if (!_y1.hasVideo && !_y1.nullLayer) { return false; } } catch (e2) {}
return true;
}
function ligar3dHierarquia(_y2, _y3, _y4) {
var _y5, _y6, _y7;
if (_y3[_y2.id]) { return; }
_y3[_y2.id] = true;
for (_y5 = 1; _y5 <= _y2.numLayers; _y5++) {
_y6 = _y2.layer(_y5);
if (_y6 === _y4.cam || _y6 === _y4.ctrl || !renderiza(_y6)) { continue; }
if (ehSobreposicao(_y2, _y6)) { continue; }
_y7 = lerGuardaPx(_y6);
if (!_y7) {
_y7 = { t3d: !!_y6.threeDLayer, col: null };
gravarGuardaPx(_y6, _y7);
}
try { if (!_y6.threeDLayer) { _y6.threeDLayer = true; } } catch (e) {}
if (ehPrecomp(_y6) && _y6.collapseTransformation) {
_y4.precomps[_y6.source.id] = _y6.source;
ligar3dHierarquia(_y6.source, _y3, _y4);
}
}
}
function moverCamadaPx(_y8, _y9, _ya, _yb) {
var _yc = T(_y8).property('ADBE Position'), _yd = T(_y8).property('ADBE Scale'), _ye, _yf, _yg = lerGuardaPx(_y8) || {};
if (_yc.expression || _yd.expression || _yc.dimensionsSeparated) { _yb.pulados.push(_y8.name); return false; }
_yg.pk = []; _yg.sk = []; _yg.p = null; _yg.s = null; _yg.sp = true;
if (_yc.numKeys) { for (_ye = 1; _ye <= _yc.numKeys; _ye++) { _yf = _yc.keyValue(_ye); _yg.pk.push(_yf); _yc.setValueAtKey(_ye, _y9(_yf)); } }
else { _yf = _yc.value; _yg.p = _yf; _yc.setValue(_y9(_yf)); }
if (_yd.numKeys) { for (_ye = 1; _ye <= _yd.numKeys; _ye++) { _yf = _yd.keyValue(_ye); _yg.sk.push(_yf); _yd.setValueAtKey(_ye, [_yf[0] * _ya, _yf[1] * _ya, _yf[2]]); } }
else { _yf = _yd.value; _yg.s = _yf; _yd.setValue([_yf[0] * _ya, _yf[1] * _ya, _yf[2]]); }
var _yh = _yg.__resto; delete _yg.__resto;
try { _y8.comment = MARCA_PX + ser(_yg) + (_yh ? '\n' + _yh : ''); } catch (e) {}
return true;
}
function elegiveisPx(_yi, _yj) {
var _yk, _yl, _ym = [];
for (_yk = 1; _yk <= _yi.numLayers; _yk++) {
_yl = _yi.layer(_yk);
if (_yl === _yj.cam || _yl === _yj.ctrl || _yl.parent || !renderiza(_yl)) { continue; }
if (_yl.nullLayer && !temFilhos(_yi, _yl)) { continue; }
if (ehSobreposicao(_yi, _yl)) { continue; }
_ym.push(_yl);
}
return _ym;
}
function aplicarParallax(_yn, _yo, _yp) {
removerParallax(_yn);
var _yq = garantirCamera(_yn), _yr = _yn.width / 2, _ys = _yn.height / 2;
var _yt = _yq.cam.property('ADBE Camera Options Group').property('ADBE Camera Zoom').valueAtTime(0, false);
var _yu = T(_yq.ctrl).property('ADBE Position').valueAtTime(0, false), _yv = T(_yq.cam).property('ADBE Position').valueAtTime(0, false);
var _yw = { cam: _yq.cam, ctrl: _yq.ctrl, zoom: _yt, base: Math.max(0.1, _yo), camX: _yu[0] + _yv[0], camY: _yu[1] + _yv[1], camZ: _yu[2] + _yv[2], pulados: [], precomps: {}, feitas: {}, n: 0, interno: 0 };
var _yx = {}, _yy, _yz, _z0 = elegiveisPx(_yn, _yw);
for (_yy = 0; _yy < _z0.length; _yy++) { _yx[_yy] = !!_z0[_yy].threeDLayer; }
ligar3dHierarquia(_yn, {}, _yw);
var _z1 = null;
for (_yy = 0; _yy < _z0.length; _yy++) {
_yz = _z0[_yy];
var _z2 = T(_yz).property('ADBE Position').value, _z3 = _z2.length > 2 ? _z2[2] : 0, _z4 = _yy * _yw.base, _z5 = _z3 + _z4;
if (_z5 - _yw.camZ <= 1 || (_yx[_yy] && _z3 - _yw.camZ <= 1)) { _yw.pulados.push(_yz.name); continue; }
var _z6;
if (!_yx[_yy]) {
var _z7 = (_z5 - _yw.camZ) / _yt;
_z6 = moverCamadaPx(_yz, function (_ze) { return [_yw.camX + (_ze[0] - _yr) * _z7, _yw.camY + (_ze[1] - _ys) * _z7, (_ze.length > 2 ? _ze[2] : 0) + _z4]; }, _z7, _yw);
if (_z6 && _z1 === null) { _z1 = _z5; }
if (_z6) { _yw.n++; }
} else {
var _z8 = (_z5 - _yw.camZ) / (_z3 - _yw.camZ);
_z6 = moverCamadaPx(_yz, function (_zf) { return [_yw.camX + (_zf[0] - _yw.camX) * _z8, _yw.camY + (_zf[1] - _yw.camY) * _z8, (_zf.length > 2 ? _zf[2] : 0) + _z4]; }, _z8, _yw);
if (_z6 && _z1 === null) { _z1 = _z5; }
if (_z6) { _yw.n++; }
}
}
if (_yp && _yp !== 'nenhum') {
var _z9 = T(_yq.ctrl).property('ADBE Position');
if (!_z9.numKeys) {
var _za = _z9.value, _zb = _za.slice(0);
if (_yp === 'lateral') { _zb[0] += _yn.width * 0.06; } else { _zb[2] += _yt * 0.12; }
chaves(_z9, [[0, _za, 30, 30], [_yn.duration, _zb, 30, 30]], 'ease');
}
}
var _zc = 0, _zd; for (_zd in _yw.precomps) { if (_yw.precomps.hasOwnProperty(_zd)) { _zc++; } }
return { camadas: _yw.n, internas: _yw.interno, precomps: _zc, pulados: _yw.pulados, zFoco: _z1, cam: _yq.cam, ctrl: _yq.ctrl, zoom: _yt };
}
function removerParallax(_zg) {
var _zh = 0, _zi = {};
function _zj(_zk) {
var _zl, _zm, _zn, _zo, _zp, _zq;
if (_zi[_zk.id]) { return; }
_zi[_zk.id] = true;
for (_zl = 1; _zl <= _zk.numLayers; _zl++) {
_zm = _zk.layer(_zl);
_zn = lerGuardaPx(_zm);
if (_zn) {
_zo = T(_zm).property('ADBE Position'); _zp = T(_zm).property('ADBE Scale');
try {
if (_zn.pk && _zn.pk.length) { for (_zq = 0; _zq < _zn.pk.length && _zq < _zo.numKeys; _zq++) { _zo.setValueAtKey(_zq + 1, _zn.pk[_zq]); } } else if (_zn.p) { _zo.setValue(_zn.p.length > 2 ? _zn.p : [_zn.p[0], _zn.p[1], 0]); }
if (_zn.sk && _zn.sk.length) { for (_zq = 0; _zq < _zn.sk.length && _zq < _zp.numKeys; _zq++) { _zp.setValueAtKey(_zq + 1, _zn.sk[_zq]); } } else if (_zn.s) { _zp.setValue(_zn.s); }
} catch (eV) {}
try { if (_zn.col !== null && _zn.col !== undefined) { _zm.collapseTransformation = !!_zn.col; } } catch (eC) {}
try { _zm.threeDLayer = !!_zn.t3d; } catch (e3) {}
try { _zm.comment = _zn.__resto || ''; } catch (eM) {}
if (_zn.sp) { _zh++; }
}
if (ehPrecomp(_zm)) { _zj(_zm.source); }
}
}
_zj(_zg);
return _zh;
}
var MARCA_DOF = '[arcano-dof]';
function aplicarDesfoqueCamera(_zr, _zs, _zt, _zu) {
var _zv = _zs.cam.property('ADBE Camera Options Group'), _zw = _zv.property('ADBE Camera Focus Distance');
var _zx = _zv.property('ADBE Camera Zoom').value, _zy = T(_zs.cam).property('ADBE Position').value[2], _zz = T(_zs.ctrl).property('ADBE Position'), _100, _101 = [];
_zv.property('ADBE Camera Depth of Field').setValue(1);
_zv.property('ADBE Camera Aperture').setValue(Math.max(1, _zx / _zt));
apagarChaves(_zw);
if (_zz.numKeys) {
for (_100 = 1; _100 <= _zz.numKeys; _100++) { _101.push([_zz.keyTime(_100), Math.max(1, _zu - (_zz.keyValue(_100)[2] + _zy)), 30, 30]); }
chaves(_zw, _101, 'ease');
} else { _zw.setValue(Math.max(1, _zu - (_zz.value[2] + _zy))); }
try { if (String(_zs.cam.comment || '').indexOf(MARCA_DOF) < 0) { _zs.cam.comment = (_zs.cam.comment ? _zs.cam.comment + ' ' : '') + MARCA_DOF; } } catch (e) {}
}
function tirarDesfoqueCamera(_102) {
var _103 = acharCamera(_102), _104, _105;
if (!_103.cam) { return false; }
_105 = String(_103.cam.comment || '');
if (_105.indexOf(MARCA_DOF) < 0) { return false; }
_104 = _103.cam.property('ADBE Camera Options Group');
_104.property('ADBE Camera Depth of Field').setValue(0);
apagarChaves(_104.property('ADBE Camera Focus Distance'));
apagarChaves(_104.property('ADBE Camera Aperture'));
_103.cam.comment = _105.replace(MARCA_DOF, '').replace(/\s+$/, '');
return true;
}
am.parallax = function (_106, _107) {
_107 = _107 || {};
return desfazivel('Parallax ' + _106, function () {
var _108 = am.findComp(), _109, _10a, _10b = 0;
if (_106 === 'aplicar') {
var _10c = aplicarParallax(_108, Math.max(0.1, Math.min(999.9, Number(_107.intensidade) || 100)), _107.movimento || 'aproximar');
var _10d = Number(_107.abertura) || 0, _10e = '';
if (_10d > 0 && _10c.zFoco !== null) { _10d = Math.max(0.5, Math.min(64, _10d)); aplicarDesfoqueCamera(_108, _10c, _10d, _10c.zFoco); _10e = ' Desfoque f/' + _10d + ' com foco na primeira camada.'; }
else if (!_10d) { tirarDesfoqueCamera(_108); }
return { mensagem: 'Parallax em ' + _10c.camadas + ' camada(s)' + (_10c.internas ? ' (' + _10c.internas + ' dentro de precomps)' : '') + '; 3D ligado' + (_10c.precomps ? ' (e dentro de ' + _10c.precomps + ' precomp(s) que já tinham Collapse)' : '') + '. O Collapse das precomps não foi mexido' + (_10c.pulados.length ? '. Puladas (expressão, posição separada ou atrás da câmera): ' + _10c.pulados.join(', ') : '') + '. A imagem parada continua igual.' + _10e };
}
if (_106 === 'remover') {
_10b = removerParallax(_108);
tirarDesfoqueCamera(_108);
return { mensagem: _10b ? 'Parallax removido de ' + _10b + ' camada(s). A câmera ficou (apague se não quiser).' : 'Nenhuma camada com parallax do Arcano nesta comp.' };
}
throw new Error('Ação de parallax desconhecida: ' + _106);
});
};
am.aplicarCurva = function (_10f, _10g, _10h) {
return desfazivel('Curva', function () {
var _10i = am.findComp(), _10j = _10i.selectedProperties, _10k, _10l, _10m, _10n = 0;
for (_10k = 0; _10k < _10j.length; _10k++) {
_10m = _10j[_10k];
if (_10m.propertyType !== PropertyType.PROPERTY || !_10m.numKeys || _10m.matchName === 'ADBE Marker') { continue; }
try { if (!_10m.isInterpolationTypeValid(KeyframeInterpolationType.BEZIER)) { continue; } } catch (eI) {}
var _10o = _10m.selectedKeys;
for (_10l = 0; _10l < _10o.length; _10l++) {
if (_10h) { _10m.setInterpolationTypeAtKey(_10o[_10l], KeyframeInterpolationType.LINEAR, KeyframeInterpolationType.LINEAR); }
else { easeNaChave(_10m, _10o[_10l], _10f, _10g); }
_10n++;
}
}
if (!_10n) { throw new Error('Selecione keyframes na timeline (clique ou arraste sobre eles).'); }
return { mensagem: 'Curva aplicada em ' + _10n + ' keyframe(s).' };
});
};
am.lerCurva = function () {
var _10p = am.findComp(), _10q = _10p.selectedProperties, _10r, _10s, _10t;
for (_10r = 0; _10r < _10q.length; _10r++) {
_10s = _10q[_10r];
if (_10s.propertyType !== PropertyType.PROPERTY || !_10s.numKeys || !_10s.selectedKeys.length || _10s.matchName === 'ADBE Marker') { continue; }
try { if (!_10s.isInterpolationTypeValid(KeyframeInterpolationType.BEZIER)) { continue; } } catch (eI) {}
_10t = _10s.selectedKeys[0];
return { entrada: _10s.keyInTemporalEase(_10t)[0].influence, saida: _10s.keyOutTemporalEase(_10t)[0].influence };
}
throw new Error('Selecione um keyframe para ler a curva dele.');
};
function pastaProjeto(_10u) {
var _10v = app.project, _10w, _10x;
for (_10w = 1; _10w <= _10v.numItems; _10w++) { _10x = _10v.item(_10w); if (_10x instanceof FolderItem && _10x.name === _10u) { return _10x; } }
return _10v.items.addFolder(_10u);
}
function itemJaImportado(_10y) {
var _10z = app.project, _110, _111, _112 = new File(_10y);
for (_110 = 1; _110 <= _10z.numItems; _110++) {
_111 = _10z.item(_110);
try { if (_111 instanceof FootageItem && _111.file && _111.file.fsName === _112.fsName) { return _111; } } catch (e) {}
}
return null;
}
am.fontes = function (_113) {
var _114, _115, _116, _117, _118, _119 = {}, _11a = [], _11b = _113 ? String(_113).toLowerCase() : '';
try { _114 = app.fonts.allFonts; } catch (e) { _114 = null; }
if (!_114) { return { semApi: true }; }
for (_115 = 0; _115 < _114.length; _115++) {
_118 = (_114[_115] && _114[_115].familyName === undefined && _114[_115].length !== undefined) ? _114[_115] : [_114[_115]];
for (_116 = 0; _116 < _118.length; _116++) {
_117 = _118[_116];
var _11c = '', _11d = '', _11e = '';
try { _11c = String(_117.familyName || ''); _11d = String(_117.styleName || ''); _11e = String(_117.postScriptName || ''); } catch (e2) {}
if (!_11c) { continue; }
if (!_119[_11c]) { _119[_11c] = []; _11a.push(_11c); }
if (_11b && _11c.toLowerCase().indexOf(_11b) >= 0) { _119[_11c].push(_11d + ' = ' + _11e); }
}
}
_11a.sort();
if (!_11b) { return { total: _11a.length, familias: _11a }; }
var _11f = [];
for (_115 = 0; _115 < _11a.length; _115++) { if (_11a[_115].toLowerCase().indexOf(_11b) >= 0) { _11f.push({ familia: _11a[_115], estilos: _119[_11a[_115]] }); } }
return { busca: _113, familias: _11f };
};
am.usarBiblioteca = function (_11g, _11h, _11i) {
_11i = _11i || {};
return desfazivel('Biblioteca', function () {
var _11j = am.findComp(_11i.comp || undefined), _11k = new File(_11g), _11l, _11m, _11n = selecao(_11j, false), _11o = decodeURI(_11k.name).replace(/\.[^.]+$/, '');
if (!_11k.exists) { throw new Error('Arquivo não encontrado: ' + _11g); }
if (/\.aep$/i.test(_11k.name)) {
var _11p = app.project.importFile(new ImportOptions(_11k)), _11q, _11r = null, _11s = [];
_11p.parentFolder = pastaProjeto('Arcano Biblioteca');
var _11t = function (_11z) { var _120; for (_120 = 1; _120 <= _11z.numItems; _120++) { var _121 = _11z.item(_120); if (_121 instanceof CompItem) { _11s.push(_121); } else if (_121 instanceof FolderItem) { _11t(_121); } } };
_11t(_11p);
for (_11q = 0; _11q < _11s.length; _11q++) { if (_11s[_11q].name.toLowerCase() === _11o.toLowerCase()) { _11r = _11s[_11q]; } }
if (!_11r && _11s.length) {
for (_11q = 0; _11q < _11s.length && !_11r; _11q++) { if (!_11s[_11q].usedIn.length) { _11r = _11s[_11q]; } }
}
if (!_11r) { throw new Error('O .aep não tem composição.'); }
_11l = _11r;
} else {
_11l = itemJaImportado(_11g);
if (!_11l) { _11l = app.project.importFile(new ImportOptions(_11k)); _11l.parentFolder = pastaProjeto('Arcano Biblioteca'); }
}
if (_11l === _11j) { throw new Error('Não dá para colocar a comp dentro dela mesma.'); }
var _11u = (_11i.inicio !== null && _11i.inicio !== undefined && !isNaN(_11i.inicio)) ? Number(_11i.inicio) : _11j.time;
if (_11h === 'sons') {
organizarAudioSolto(_11j);
var _11v = compDeAudio(_11j, 'sfx', _11u + (_11l.duration || 0));
_11m = _11v.layers.add(_11l);
_11m.startTime = _11u;
return { mensagem: '"' + _11m.name + '" colocado em ' + _11m.startTime.toFixed(2) + 's (comp "' + _11v.name + '").', camada: _11m.name, indice: _11m.index, comp: _11v.name, comp_principal: _11j.name, inicio: _11m.startTime, fim: _11m.outPoint };
}
_11m = _11j.layers.add(_11l);
_11m.startTime = _11u;
if (_11n.length) { _11m.moveBefore(_11n[0]); }
try { if (_11m.hasAudio) { _11m.audioEnabled = false; } } catch (eAu) {}
if (_11i.mesclagem) {
try {
var _11w = { 'normal': BlendingMode.NORMAL, 'tela': BlendingMode.SCREEN, 'screen': BlendingMode.SCREEN, 'adicionar': BlendingMode.ADD, 'add': BlendingMode.ADD, 'sobrepor': BlendingMode.OVERLAY, 'overlay': BlendingMode.OVERLAY, 'luz-suave': BlendingMode.SOFT_LIGHT };
var _11x = _11w[String(_11i.mesclagem).toLowerCase()];
if (_11x !== undefined) { _11m.blendingMode = _11x; }
} catch (eM) {}
}
if (_11i.opacidade !== null && _11i.opacidade !== undefined && !isNaN(_11i.opacidade)) { T(_11m).property('ADBE Opacity').setValue(Math.max(0, Math.min(100, Number(_11i.opacidade)))); }
if (_11l.width && _11l.height && (_11h === 'assets' || _11h === 'transicoes') && (_11l.width !== _11j.width || _11l.height !== _11j.height)) {
var _11y = Math.max(_11j.width / _11l.width, _11j.height / _11l.height) * 100;
T(_11m).property('ADBE Scale').setValue([_11y, _11y]);
T(_11m).property('ADBE Position').setValue([_11j.width / 2, _11j.height / 2]);
}
return { mensagem: '"' + _11m.name + '" colocado em ' + _11m.startTime.toFixed(2) + 's.', camada: _11m.name, indice: _11m.index, comp: _11j.name, inicio: _11m.startTime, fim: _11m.outPoint, largura: _11l.width || null, altura: _11l.height || null };
});
};
am.projetoAtual = function () {
var _122 = null, _123 = 0, _124 = [], _125, _126;
try { if (app.project && app.project.file) { _122 = app.project.file.fsName; } } catch (e) {}
try {
_123 = app.project.numItems;
for (_125 = 1; _125 <= _123 && _124.length < 300; _125++) { _126 = app.project.item(_125); _124.push(_126.typeName + ':' + _126.name); }
} catch (e2) {}
return { projeto: _122, itens: _123, nomes: _124 };
};
function mvChaves(_127, _128) {
var _129, _12a, _12b, _12c = [], _12d = [];
_128.sort(function (_12f, _12g) { return _12f[0] - _12g[0]; });
for (_129 = 0; _129 < _128.length; _129++) { _12c.push(_128[_129][0]); _12d.push(mvDim(_127, _128[_129][1])); }
try { _127.setValuesAtTimes(_12c, _12d); } catch (eV) { for (_129 = 0; _129 < _128.length; _129++) { _127.setValueAtTime(_12c[_129], _12d[_129]); } }
for (_129 = 0; _129 < _128.length; _129++) {
_12a = _128[_129];
_12b = _127.nearestKeyIndex(_12a[0]);
try { easeNaChave(_127, _12b, _12a[2] === undefined ? 70 : _12a[2], _12a[3] === undefined ? 70 : _12a[3]); } catch (e1) {}
if (_12a[4]) { try { _127.setInterpolationTypeAtKey(_12b, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.HOLD); } catch (e2) {} }
if (ehEspacial(_127)) {
try {
_127.setSpatialAutoBezierAtKey(_12b, false); _127.setSpatialContinuousAtKey(_12b, false);
var _12e = _127.propertyValueType === PropertyValueType.ThreeD_SPATIAL ? [0, 0, 0] : [0, 0];
_127.setSpatialTangentsAtKey(_12b, _12e, _12e);
} catch (e3) {}
}
}
}
function mvDim(_12h, _12i) {
if (!(_12i instanceof Array)) { return _12i; }
var _12j = null;
try { _12j = _12h.value; } catch (e) {}
if (_12j instanceof Array && _12j.length < _12i.length) { return _12i.slice(0, _12j.length); }
if (_12j instanceof Array && _12j.length > _12i.length) { var _12k = _12i.slice(0); while (_12k.length < _12j.length) { _12k.push(_12j[_12k.length]); } return _12k; }
return _12i;
}
function mvSet(_12l, _12m) { try { _12l.setValue(mvDim(_12l, _12m)); } catch (e) {} }
function mvChavesU(_12n, _12o, _12p, _12q, _12r, _12s) {
var _12t = [], _12u, _12v, _12w, _12x, _12y, _12z;
for (_12u = 0; _12u < _12o.length; _12u++) {
_12v = _12o[_12u]; _12w = _12r ? 1 - _12v[0] : _12v[0]; _12x = _12v[2]; _12y = _12v[3];
if (_12r) { _12z = _12x; _12x = _12y; _12y = _12z; }
_12t.push([_12p + _12q * _12w, _12s(_12v[1]), _12x, _12y]);
}
mvChaves(_12n, _12t);
}
function mvCor(_130, _131) {
var _132 = /^#?([0-9a-f]{6})$/i.exec(String(_130 || ''));
if (!_132) { return _131; }
var _133 = _132[1];
return [parseInt(_133.substr(0, 2), 16) / 255, parseInt(_133.substr(2, 2), 16) / 255, parseInt(_133.substr(4, 2), 16) / 255];
}
function mvCor4(_134) { return [_134[0], _134[1], _134[2], 1]; }
function mvLinhas(_135) {
var _136 = String(_135 || '').split(/\r\n|\r|\n/), _137 = [], _138, _139;
for (_138 = 0; _138 < _136.length; _138++) { _139 = _136[_138].replace(/^\s+|\s+$/g, ''); if (_139) { _137.push(_139); } }
return _137;
}
function mvConvPos(_13a, _13b, _13c) { return function (_13d) { var _13e = _13a.slice(0); _13e[0] = _13a[0] + _13d[0] * _13b * _13c; _13e[1] = _13a[1] + _13d[1] * _13b * _13c; return _13e; }; }
function mvConvNum(_13f, _13g) { return function (_13h) { return _13f + _13h * _13g; }; }
function mvConvEscala(_13i, _13j) {
return function (_13k) {
var _13l = (_13k instanceof Array) ? _13k[0] : _13k, _13m = (_13k instanceof Array) ? _13k[1] : _13k;
return [_13i[0] * (1 + (_13l / 100 - 1) * _13j), _13i[1] * (1 + (_13m / 100 - 1) * _13j), _13i.length > 2 ? _13i[2] : 100];
};
}
function mvConvOpac(_13n, _13o) { return function (_13p) { return Math.max(0, Math.min(100, _13n * (1 - (1 - _13p / 100) * Math.min(1, _13o)))); }; }
function mvEfeitoNomeado(_13q, _13r, _13s) {
var _13t = efeitos(_13q), _13u;
for (_13u = 1; _13u <= _13t.numProperties; _13u++) { if (_13t.property(_13u).matchName === _13r && _13t.property(_13u).name === _13s) { return _13t.property(_13u).propertyIndex; } }
var _13v = efeitoObrigatorio(_13q, _13r, _13s);
try { _13v.name = _13s; } catch (x) {}
return _13v.propertyIndex;
}
function mvParamTipo(_13w, _13x, _13y) {
var _13z, _140, _141 = 0, _142;
for (_13z = 1; _13z <= _13w.numProperties; _13z++) {
try { _140 = _13w.property(_13z); } catch (x) { continue; }
for (_142 = 0; _142 < _13x.length; _142++) { if (_140.propertyValueType === _13x[_142]) { _141++; if (_141 === _13y) { return _140; } break; } }
}
return null;
}
var MV_PONTO = [PropertyValueType.TwoD_SPATIAL, PropertyValueType.TwoD], MV_COR = [PropertyValueType.COLOR];
function mvTexto(_143, _144, _145, _146, _147, _148, _149) {
var _14a = _143.layers.addText(_144), _14b = _14a.property('ADBE Text Properties').property('ADBE Text Document'), _14c = _14b.value;
try { _14a.name = _149; } catch (e0) {}
try { _14c.resetCharStyle(); } catch (e1) {}
try { _14c.resetParagraphStyle(); } catch (e2) {}
_14c.fontSize = _145; _14c.applyFill = true; _14c.fillColor = _146; _14c.applyStroke = false; _14c.justification = _147;
try { _14c.tracking = 0; } catch (e3) {}
if (_148) { try { _14c.font = _148; } catch (e4) {} }
try { _14b.setValue(_14c); } catch (e5) {
_14c = _14b.value; _14c.fontSize = _145; _14c.applyFill = true; _14c.fillColor = _146; _14c.justification = _147; _14b.setValue(_14c);
}
return _14a;
}
function mvAncora(_14d, _14e, _14f) {
var _14g = retanguloCamada(_14d, _14e), _14h = _14f === 'l' ? _14g.left : (_14f === 'r' ? _14g.left + _14g.width : _14g.left + _14g.width / 2);
mvSet(T(_14d).property('ADBE Anchor Point'), [_14h, _14g.top + _14g.height / 2, 0]);
return _14g;
}
function mvPos(_14i, _14j, _14k) { mvSet(T(_14i).property('ADBE Position'), [_14j, _14k, 0]); }
function mvTempo(_14l, _14m, _14n) { try { _14l.inPoint = _14m; _14l.outPoint = _14n; } catch (e) {} }
function mvConteudo(_14o) { return _14o.property('ADBE Root Vectors Group'); }
function mvGrupoForma(_14p, _14q) {
var _14r = mvConteudo(_14p).addProperty('ADBE Vector Group').propertyIndex;
var _14s = function () { return mvConteudo(_14p).property(_14r).property('ADBE Vectors Group'); };
_14s().addProperty(_14q.forma === 'elipse' ? 'ADBE Vector Shape - Ellipse' : (_14q.forma === 'caminho' ? 'ADBE Vector Shape - Group' : 'ADBE Vector Shape - Rect'));
if (_14q.aparar) { _14s().addProperty('ADBE Vector Filter - Trim'); }
_14s().addProperty(_14q.traco ? 'ADBE Vector Graphic - Stroke' : 'ADBE Vector Graphic - Fill');
var _14t = _14s().property(1);
if (_14q.forma === 'elipse') {
_14t.property('ADBE Vector Ellipse Size').setValue(_14q.tam); _14t.property('ADBE Vector Ellipse Position').setValue(_14q.pos || [0, 0]);
} else if (_14q.forma === 'caminho') {
var _14u = new Shape(); _14u.vertices = _14q.pontos; _14u.closed = !!_14q.fechado; _14t.property('ADBE Vector Shape').setValue(_14u);
} else {
_14t.property('ADBE Vector Rect Size').setValue(_14q.tam); _14t.property('ADBE Vector Rect Position').setValue(_14q.pos || [0, 0]);
try { _14t.property('ADBE Vector Rect Roundness').setValue(_14q.raio || 0); } catch (eR) {}
}
var _14v = _14s().property(_14q.aparar ? 3 : 2);
if (_14q.traco) {
_14v.property('ADBE Vector Stroke Color').setValue(mvCor4(_14q.cor)); _14v.property('ADBE Vector Stroke Width').setValue(_14q.traco);
try { _14v.property('ADBE Vector Stroke Line Cap').setValue(2); } catch (eC) {}
try { _14v.property('ADBE Vector Stroke Line Join').setValue(2); } catch (eJ) {}
} else { _14v.property('ADBE Vector Fill Color').setValue(mvCor4(_14q.cor)); }
return _14r;
}
function mvTrim(_14w, _14x, _14y) { return mvConteudo(_14w).property(_14x).property('ADBE Vectors Group').property(2).property(_14y === 'ini' ? 'ADBE Vector Trim Start' : 'ADBE Vector Trim End'); }
function mvSolido(_14z, _150, _151, _152, _153) {
var _154 = _14z.layers.addSolid(_150, _151, _14z.width, _14z.height, _14z.pixelAspect, Math.max(_14z.frameDuration, _153 - _152));
try { _154.startTime = _152; } catch (e) {}
mvTempo(_154, _152, _153);
return _154;
}
function mvCirculo(_155, _156, _157) {
var _158 = 0.5523 * _157, _159 = new Shape();
_159.vertices = [[_155, _156 - _157], [_155 + _157, _156], [_155, _156 + _157], [_155 - _157, _156]];
_159.inTangents = [[-_158, 0], [0, -_158], [_158, 0], [0, _158]];
_159.outTangents = [[_158, 0], [0, _158], [-_158, 0], [0, -_158]];
_159.closed = true; return _159;
}
function mvLosango(_15a, _15b, _15c) { var _15d = new Shape(); _15d.vertices = [[_15a, _15b - _15c], [_15a + _15c, _15b], [_15a, _15b + _15c], [_15a - _15c, _15b]]; _15d.closed = true; return _15d; }
function mvQuad(_15e) { var _15f = new Shape(); _15f.vertices = _15e; _15f.closed = true; return _15f; }
function mvMascara(_15g, _15h, _15i) {
var _15j = _15g.property('ADBE Mask Parade').addProperty('ADBE Mask Atom'), _15k = _15j.propertyIndex;
try { _15g.property('ADBE Mask Parade').property(_15k).maskMode = _15i ? MaskMode.SUBTRACT : MaskMode.ADD; } catch (e) {}
_15g.property('ADBE Mask Parade').property(_15k).property('ADBE Mask Shape').setValue(_15h);
return _15g.property('ADBE Mask Parade').property(_15k).property('ADBE Mask Shape');
}
function mvCobrirAbrir(_15l, _15m, _15n, _15o, _15p, _15q, _15r, _15s, _15t) {
var _15u = _15q - _15p, _15v = _15r - _15q, _15w, _15x, _15y = 0;
if (_15s) {
_15w = mvSolido(_15l, _15m[0], 'Arcano Transição cor 1', _15p, _15q); mvChaves(mvMascara(_15w, _15n(0.5), false), [[_15p, _15n(0.5), 50, 30], [_15p + _15u * 0.75, _15n(_15o), 80, 50]]);
_15x = mvSolido(_15l, _15m[1], 'Arcano Transição cor 2', _15p, _15q); mvChaves(mvMascara(_15x, _15n(0.5), false), [[_15p + _15u * 0.25, _15n(0.5), 50, 30], [_15q, _15n(_15o), 80, 50]]);
_15y += 2;
}
if (_15t) {
_15w = mvSolido(_15l, _15m[0], 'Arcano Transição cor 1', _15q, _15r); mvChaves(mvMascara(_15w, _15n(0.5), true), [[_15q + _15v * 0.25, _15n(0.5), 50, 30], [_15r, _15n(_15o), 80, 50]]);
_15x = mvSolido(_15l, _15m[1], 'Arcano Transição cor 2', _15q, _15r); mvChaves(mvMascara(_15x, _15n(0.5), true), [[_15q, _15n(0.5), 50, 30], [_15q + _15v * 0.75, _15n(_15o), 80, 50]]);
_15y += 2;
}
return _15y;
}
function mvFormaCirculo(_15z, _160) { return function (_161) { return mvCirculo(_15z, _160, _161); }; }
function mvFormaLosango(_162, _163) { return function (_164) { return mvLosango(_162, _163, _164); }; }
function mvPalavra(_165, _166, _167, _168, _169, _16a) {
var _16b = mvTexto(_165, _166.palavra || 'ARCANO', _167, _168, ParagraphJustification.CENTER_JUSTIFY, 'Arial-BoldMT', 'Arcano Transição palavra');
mvAncora(_16b, _169, 'c'); mvPos(_16b, _165.width / 2, _165.height / 2); mvTempo(_16b, _169, _16a); _16b.moveToBeginning();
return _16b;
}
function mvStr(_16c) { return '"' + String(_16c).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"'; }
function mvNum(_16d) { _16d = Number(_16d); if (isNaN(_16d) || !isFinite(_16d)) { _16d = 0; } return String(Math.round(_16d * 10000) / 10000); }
function mvCab(_16e, _16f, _16g) {
return 'var M=thisLayer.marker,A=' + mvNum(_16f) + ',B=' + mvNum(_16g) + ';try{A=M.key(' + mvStr('Ini ' + _16e) + ').time;}catch(e1){}try{B=M.key(' + mvStr('Fim ' + _16e) + ').time;}catch(e2){}\n';
}
function mvMarcar(_16h, _16i, _16j) { try { _16h.property('ADBE Marker').setValueAtTime(_16i, new MarkerValue(_16j)); } catch (e) {} }
function mvLerMk(_16k, _16l) {
var _16m, _16n; try { _16m = _16k.property('ADBE Marker'); for (_16n = 1; _16n <= _16m.numKeys; _16n++) { if (_16m.keyValue(_16n).comment === _16l) { return _16m.keyTime(_16n); } } } catch (e) {}
return null;
}
function mvTirarMk(_16o, _16p) {
var _16q, _16r, _16s, _16t; try { _16q = _16o.property('ADBE Marker'); } catch (e) { return; }
for (_16r = _16q.numKeys; _16r >= 1; _16r--) { try { _16s = _16q.keyValue(_16r).comment; for (_16t = 0; _16t < _16p.length; _16t++) { if (_16s === _16p[_16t]) { _16q.removeKey(_16r); break; } } } catch (e2) {} }
}
var MV_EXPR = '// arcano-mov';
function mvBlocos(_16u) {
var _16v = [], _16w = /\/\*\[([^\]\/]+)\]\*\/[\s\S]*?\/\*\[\/\1\]\*\//g, _16x;
while ((_16x = _16w.exec(_16u))) { _16v.push({ id: _16x[1], txt: _16x[0] }); }
return _16v;
}
function mvMontarExpr(_16y) {
if (!_16y.length) { return ''; }
var _16z = MV_EXPR + ' (Arcano Motion: edite pela aba Editar do painel)\nvar v=value;\n', _170;
for (_170 = 0; _170 < _16y.length; _170++) { _16z += _16y[_170].txt + '\n'; }
return _16z + 'v;';
}
function mvPorBloco(_171, _172, _173) {
if (!_171) { return false; }
try { if (!_171.canSetExpression) { return false; } } catch (x0) {}
var _174 = ''; try { _174 = String(_171.expression || ''); } catch (x) {}
if (_174 && _174.indexOf(MV_EXPR) !== 0) { return false; }
var _175 = mvBlocos(_174), _176 = [], _177;
for (_177 = 0; _177 < _175.length; _177++) { if (_175[_177].id !== _172) { _176.push(_175[_177]); } }
_176.push({ id: _172, txt: '/*[' + _172 + ']*/v=(function(v){\n' + _173 + '\n})(v);/*[/' + _172 + ']*/' });
try { _171.expression = mvMontarExpr(_176); } catch (x2) { return false; }
return true;
}
function mvTirarBloco(_178, _179) {
if (!_178) { return; }
var _17a = ''; try { _17a = String(_178.expression || ''); } catch (x) { return; }
if (_17a.indexOf(MV_EXPR) !== 0) { return; }
var _17b = mvBlocos(_17a), _17c = [], _17d;
for (_17d = 0; _17d < _17b.length; _17d++) { if (_17b[_17d].id !== _179) { _17c.push(_17b[_17d]); } }
try { _178.expression = mvMontarExpr(_17c); } catch (x2) {}
}
function mvPropsTransform(_17e) {
var _17f = T(_17e), _17g = [], _17h = ['ADBE Position', 'ADBE Position_0', 'ADBE Position_1', 'ADBE Anchor Point', 'ADBE Scale', 'ADBE Rotate Z', 'ADBE Rotate X', 'ADBE Rotate Y', 'ADBE Opacity'], _17i;
for (_17i = 0; _17i < _17h.length; _17i++) { try { var _17j = _17f.property(_17h[_17i]); if (_17j) { _17g.push(_17j); } } catch (e) {} }
return _17g;
}
function mvBlocoPos(_17k, _17l, _17m) {
var _17n = T(_17k).property('ADBE Position');
if (_17n.dimensionsSeparated) {
var _17o = mvPorBloco(T(_17k).property('ADBE Position_0'), _17l, _17m + '\nreturn v+d[0];');
var _17p = mvPorBloco(T(_17k).property('ADBE Position_1'), _17l, _17m + '\nreturn v+d[1];');
return _17o && _17p;
}
return mvPorBloco(_17n, _17l, _17m + '\nvar r=v.slice(0);r[0]+=d[0];r[1]+=d[1];return r;');
}
var MV_ENV = 'if(time<A||time>B)return v;var R=Math.min(.4,(B-A)/3),en=Math.max(0,Math.min(1,(time-A)/R,(B-time)/R));en=en*en*(3-2*en);var t=time-A;\n';
var MV_ESC = '\nvar r=[v[0]*q,v[1]*q];if(v.length>2)r.push(v[2]);return r;';
var PI2 = '6.283185307';
function mvLoopObj(_17q, _17r, _17s, _17t, _17u, _17v, _17w) {
var _17x = _17s.id, _17y = mvCab(_17w, _17u, _17v), _17z = _17q.height, _180 = limitar(_17t.intensidade, 10, 300, 100) / 100, _181 = limitar(_17t.velocidade, 20, 400, 100) / 100, _182 = true;
var _183 = _17s.loop;
if (_183 === 'balanco') {
var _184 = limitar(_17t.amplitude, 1, 5000, 30), _185 = limitar(_17t.velocidade, 0.1, 20, 2);
_182 = mvBlocoPos(_17r, _17x, _17y + MV_ENV + 'var d=[noise(t*' + mvNum(_185) + ')*' + mvNum(_184 * 1.4) + '*en,0];');
} else if (_183 === 'onda') {
var _186 = 0.5 * _181;
_182 = mvBlocoPos(_17r, _17x, _17y + MV_ENV + 'var d=[0,' + mvNum(_17z * 0.02 * _180) + '*Math.sin(' + PI2 + '*' + mvNum(_186) + '*t)*en];');
mvPorBloco(T(_17r).property('ADBE Rotate Z'), _17x, _17y + MV_ENV + 'return v+' + mvNum(5 * _180) + '*Math.sin(' + PI2 + '*' + mvNum(_186) + '*t+1.5708)*en;');
mvPorBloco(T(_17r).property('ADBE Scale'), _17x, _17y + MV_ENV + 'var q=1+' + mvNum(0.05 * _180) + '*Math.sin(' + PI2 + '*' + mvNum(_186 * 2) + '*t)*en;' + MV_ESC);
} else if (_183 === 'quique' || _183 === 'quiqueBalanco') {
var _187 = limitar(_17t.altura, 1, 5000, 80), _188 = limitar(_17t.velocidade, 0.1, 10, 1.5), _189 = limitar(_17t.largura, 0, 5000, 60);
_182 = mvBlocoPos(_17r, _17x, _17y + MV_ENV + 'var ph=(t*' + mvNum(_188) + ')%1;var d=[' + (_183 === 'quiqueBalanco' ? mvNum(_189) + '*Math.sin(3.14159265*t*' + mvNum(_188) + ')*en' : '0') + ',-' + mvNum(_187) + '*4*ph*(1-ph)*en];');
if (_183 === 'quique' && _17t.amassar !== false) {
mvPorBloco(T(_17r).property('ADBE Scale'), _17x, _17y + MV_ENV + 'var ph=(t*' + mvNum(_188) + ')%1,g=Math.max(0,1-Math.min(ph,1-ph)/.1),q2=.14*g*g*en;var r=[v[0]*(1+q2),v[1]*(1-q2)];if(v.length>2)r.push(v[2]);return r;');
}
} else if (_183 === 'flutuacao') {
var _18a = 0.4 * _181, _18b = _17z * 0.02 * _180;
_182 = mvBlocoPos(_17r, _17x, _17y + MV_ENV + 'var d=[' + mvNum(_18b * 0.5) + '*Math.sin(' + PI2 + '*' + mvNum(_18a * 0.67) + '*t+1)*en,' + mvNum(_18b) + '*Math.sin(' + PI2 + '*' + mvNum(_18a) + '*t)*en];');
mvPorBloco(T(_17r).property('ADBE Rotate Z'), _17x, _17y + MV_ENV + 'return v+' + mvNum(3 * _180) + '*Math.sin(' + PI2 + '*' + mvNum(_18a * 0.8) + '*t+2)*en;');
} else if (_183 === 'pulsacao') {
var _18c = limitar(_17t.intensidade, 1, 100, 8) / 100, _18d = limitar(_17t.velocidade, 0.1, 10, 1.2);
_182 = mvPorBloco(T(_17r).property('ADBE Scale'), _17x, _17y + MV_ENV + 'var b=.5-.5*Math.cos(' + PI2 + '*' + mvNum(_18d) + '*t),q=1+' + mvNum(_18c) + '*b*en;' + MV_ESC);
} else if (_183 === 'pendulo') {
var _18e = limitar(_17t.angulo, 1, 90, 15), _18f = limitar(_17t.velocidade, 0.05, 10, 0.8), _18g = limitar(_17t.amortecimento, 0, 3, 0);
var _18h = _17t.movimento === 'frente';
if (_18h && !_17r.threeDLayer) { _17r.threeDLayer = true; }
var _18i = retanguloCamada(_17r, _17q.time), _18j = T(_17r).property('ADBE Anchor Point').valueAtTime(_17q.time, false), _18k;
var _18l = _18i.left + _18i.width / 2, _18m = _18i.top + _18i.height / 2;
_18k = ({ topo: [_18l, _18i.top], base: [_18l, _18i.top + _18i.height], esquerda: [_18i.left, _18m], direita: [_18i.left + _18i.width, _18m], centro: [_18l, _18m] })[_17t.ancora || 'topo'] || [_18l, _18i.top];
var _18n = _18k[0] - _18j[0], _18o = _18k[1] - _18j[1];
if (Math.abs(_18n) > 0.01 || Math.abs(_18o) > 0.01) {
mvPorBloco(T(_17r).property('ADBE Anchor Point'), _17x, 'var r=v.slice(0);r[0]+=' + mvNum(_18n) + ';r[1]+=' + mvNum(_18o) + ';return r;');
mvBlocoPos(_17r, _17x, 'var s=transform.scale;var d=[' + mvNum(_18n) + '*s[0]/100,' + mvNum(_18o) + '*s[1]/100];');
}
_182 = mvPorBloco(T(_17r).property(_18h ? 'ADBE Rotate X' : 'ADBE Rotate Z'), _17x, _17y + MV_ENV + 'return v+' + mvNum(_18e) + '*Math.exp(-' + mvNum(_18g) + '*t)*Math.sin(' + PI2 + '*' + mvNum(_18f) + '*t)*en;');
}
return _182;
}
var MV_TXTP = { o: 'ADBE Text Opacity', p: 'ADBE Text Position 3D', s: 'ADBE Text Scale 3D', r: 'ADBE Text Rotation', t: 'ADBE Text Tracking Amount', b: 'ADBE Text Blur', sk: 'ADBE Text Skew', co: 'ADBE Text Character Offset' };
function mvAnimadores(_18p) { return _18p.property('ADBE Text Properties').property('ADBE Text Animators'); }
function mvTamFonte(_18q) { try { return _18q.property('ADBE Text Properties').property('ADBE Text Document').value.fontSize || 80; } catch (e) { return 80; } }
function mvValTxt(_18r, _18s, _18t, _18u, _18v, _18w) {
var _18x;
if (_18r === 'o') { return Math.max(0, Math.min(100, 100 + (_18s - 100) * Math.min(1, _18t))); }
if (_18r === 's') { _18x = Math.max(0, 100 + (_18s - 100) * _18t); return [_18x, _18x, 100]; }
if (_18r === 'p') { return [_18s[0] * _18u / 100 * _18t, _18s[1] * _18u / 100 * _18t, 0]; }
if (_18r === 'pc') { return [_18s[0] * _18v * _18t, _18s[1] * _18w * _18t, 0]; }
if (_18r === 'b') { return [_18s * _18t, _18s * _18t]; }
return _18s * _18t;
}
function mvAnimTxt(_18y, _18z, _190, _191, _192) {
var _193 = mvAnimadores(_18y).addProperty('ADBE Text Animator').propertyIndex, _194, _195, _196;
var _197 = function () { return mvAnimadores(_18y).property(_193); };
try { _197().name = _18z; } catch (e) {}
for (_194 in _190) { if (_190.hasOwnProperty(_194)) { _195 = MV_TXTP[_194 === 'pc' ? 'p' : _194]; try { _197().property('ADBE Text Animator Properties').addProperty(_195); } catch (e2) {} } }
for (_194 in _190) {
if (!_190.hasOwnProperty(_194)) { continue; }
_196 = null; try { _196 = _197().property('ADBE Text Animator Properties').property(MV_TXTP[_194 === 'pc' ? 'p' : _194]); } catch (e3) {}
if (!_196) { continue; }
if (typeof _190[_194] === 'string') { try { _196.expression = _190[_194]; } catch (e4) {} } else { mvSet(_196, _190[_194]); }
}
var _198 = _197().property('ADBE Text Selectors').addProperty('ADBE Text Expressible Selector').propertyIndex;
var _199 = function () { return _197().property('ADBE Text Selectors').property(_198); };
var _19a = paramEfeito(_199(), ['ADBE Text Range Type2'], 1); if (_19a) { mvSet(_19a, _192 || 2); }
var _19b = paramEfeito(_199(), ['ADBE Text Expressible Amount'], 2);
if (!_19b) { throw new Error('Este After não aceitou o seletor de expressão do texto.'); }
_19b.expression = _191;
return _193;
}
var MV_CURVAS = 'function io(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;}' +
'function bk(x){var c=1.70158*F,e=c+1;return 1+e*Math.pow(x-1,3)+c*Math.pow(x-1,2);}' +
'function bo(x){var n=7.5625,e=2.75;if(x<1/e)return n*x*x;if(x<2/e){x-=1.5/e;return n*x*x+.75;}if(x<2.5/e){x-=2.25/e;return n*x*x+.9375;}x-=2.625/e;return n*x*x+.984375;}\n';
function mvU(_19c, _19d, _19e) {
var _19f = _19d === 'dir' ? 'k=n-1-i;' : (_19d === 'centro' ? 'k=Math.abs(i-(n-1)/2)*2;' : (_19d === 'rand' ? 'seedRandom(' + _19e + '+i*31,true);k=random()*(n-1);' : ''));
return 'var n=textTotal,i=textIndex-1,d=Math.max(n-1,1),k=i;' + _19f +
'var p=(time-A)/Math.max(B-A,.001),S=' + mvNum(Math.min(0.95, _19c)) + ',u=(p-(k/d)*S)/(1-S);u=Math.min(Math.max(u,0),1);\n';
}
function mvCurvaE(_19g, _19h) {
if (_19h) { return 'var E=io(u);'; }
if (_19g === 'salto') { return 'var E=1-bk(u);'; }
if (_19g === 'quique') { return 'var E=1-bo(u);'; }
return 'var E=1-io(u);';
}
function mvTxt(_19i, _19j, _19k, _19l, _19m, _19n, _19o, _19p) {
var _19q = mvTamFonte(_19j), _19r = limitar(_19l.intensidade, 10, 300, 100) / 100, _19s = _19k.S > 0 ? (_19k.base || 2) : 2, _19t, _19u, _19v, _19w;
var _19x = _19l.ordem || _19k.ordem || 'esq', _19y = 7, _19z = _19m ? 'saída' : 'entrada';
var _1a0 = mvCab(_19p, _19n, _19o) + 'var F=' + mvNum(_19k.F || 1) + ';' + MV_CURVAS + mvU(_19k.S || 0, _19x, _19y);
var _1a1 = mvCurvaE(_19k.curva, _19m);
for (_19t = 0; _19t < _19k.an.length; _19t++) {
_19u = _19k.an[_19t];
var _1a2 = 'Arcano · ' + _19k.nome + ' · ' + _19z + (_19k.an.length > 1 ? ' ' + (_19t + 1) : '');
if (_19u.k === 'decode') {
var _1a3 = _1a0 + (_19m ? 'p=1-p;' : '') + 'var ap=(k/d)*.35,rs=.3+(k/d)*.65;\n';
mvAnimTxt(_19j, _1a2 + ' · some', { o: 0 }, _1a3 + 'var Q=p<ap?100:0;[Q,Q,Q];', _19s);
mvAnimTxt(_19j, _1a2 + ' · troca', { co: 'seedRandom(Math.floor(time*16),true);Math.round(random(5,40));' }, _1a3 + 'var Q=(p>=ap&&p<rs)?100:0;[Q,Q,Q];', _19s);
if (_19u.pisca) { mvAnimTxt(_19j, _1a2 + ' · pisca', { o: 25 }, _1a3 + 'var Q=0;if(p>=ap&&p<rs){seedRandom(i*7+Math.floor(time*20),true);Q=random()<.4?100:0;}[Q,Q,Q];', _19s); }
mvAnimTxt(_19j, _1a2 + ' · pop', { s: [100 + 25 * _19r, 100 + 25 * _19r, 100] }, _1a3 + 'var x=(p-rs)/.12,Q=(x>0&&x<1)?Math.sin(3.14159265*x)*100:0;[Q,Q,Q];', _19s);
continue;
}
_19w = {};
for (_19v in _19u.pr) { if (_19u.pr.hasOwnProperty(_19v)) { _19w[_19v] = mvValTxt(_19v, _19u.pr[_19v], _19r, _19q, _19i.width, _19i.height); } }
var _1a4;
if (_19u.k === 'base') { _1a4 = _1a0 + _1a1 + 'var Q=E*100;[Q,Q,Q];'; }
else if (_19u.k === 'piscar') { _1a4 = _1a0 + _1a1 + 'var Q=0;if(E>.02&&E<.98){seedRandom(i*7+Math.floor(time*24),true);Q=random()<.5?100:0;}[Q,Q,Q];'; }
else {
var _1a5 = _19u.hz ? 'var rx=Math.max(-1,Math.min(1,noise(time*' + mvNum(_19u.hz) + '+i*13.7)*1.6)),ry=Math.max(-1,Math.min(1,noise(time*' + mvNum(_19u.hz) + '+i*13.7+71)*1.6));'
: 'seedRandom(' + (_19y + 11 + _19t * 3) + '+i*17,true);var rx=random(-1,1),ry=random(-1,1);';
var _1a6 = _19u.pr.p || _19u.pr.pc;
_1a4 = _1a0 + _1a1 + _1a5 + 'var Q=E*100;' + (_1a6 ? '[rx*Q,ry*Q,0];' : '[rx*Q,rx*Q,rx*Q];');
}
mvAnimTxt(_19j, _1a2, _19w, _1a4, _19s);
}
}
function mvTxtLoop(_1a7, _1a8, _1a9, _1aa, _1ab, _1ac, _1ad) {
var _1ae = mvTamFonte(_1a8), _1af = limitar(_1aa.intensidade, 10, 300, 100) / 100, _1ag = limitar(_1aa.velocidade, 20, 400, 100) / 100, _1ah = 'Arcano · ' + _1a9.nome;
var _1ai = mvCab(_1ad, _1ab, _1ac) + 'var on=time>=A&&time<=B,n=textTotal,i=textIndex-1;\n';
if (_1a9.loop === 'turb') {
var _1aj = mvEfeitoNomeado(_1a8, 'ADBE Turbulent Displace', _1ah), _1ak = function () { return efeitos(_1a8).property(_1aj); };
try { _1ak().property(2).expression = _1ai + 'on?' + mvNum(18 * _1af) + ':0;'; } catch (x1) {}
try { _1ak().property(3).setValue(Math.max(4, _1ae * 0.25)); } catch (x2) {}
try { _1ak().property(6).expression = 'posterizeTime(' + mvNum(8 * _1ag) + ');random(360);'; } catch (x3) {}
return;
}
if (_1a9.loop === 'decode' || _1a9.loop === 'fade') {
var _1al = (_1a9.loop === 'fade' ? 0.18 : 0.12) / _1ag, _1am = Math.min(0.9, (_1a9.chance || 0.08) * _1af);
var _1an = _1ai + 'seedRandom(' + (_1a9.loop === 'fade' ? 41 : 23) + '+i*13+Math.floor(time/' + mvNum(_1al) + '),true);var ligado=on&&random()<' + mvNum(_1am) + ';\n';
if (_1a9.loop === 'fade') { mvAnimTxt(_1a8, _1ah + ' · pisca', { o: 15 }, _1an + 'var Q=ligado?100:0;[Q,Q,Q];', 2); return; }
mvAnimTxt(_1a8, _1ah + ' · troca', { co: 'seedRandom(Math.floor(time*' + mvNum(14 * _1ag) + '),true);Math.round(random(5,40));' }, _1an + 'var Q=ligado?100:0;[Q,Q,Q];', 2);
if (_1a9.pisca) {
mvAnimTxt(_1a8, _1ah + ' · pisca', { o: 30, s: [115, 115, 100] }, _1an + 'var Q=0;if(ligado){seedRandom(i*5+Math.floor(time*24),true);Q=random()<.5?100:0;}[Q,Q,Q];', 2);
}
return;
}
if (_1a9.loop === 'skew') { mvAnimTxt(_1a8, _1ah, { sk: 15 * _1af }, _1ai + 'var Q=on?noise(time*' + mvNum(2.5 * _1ag) + ')*110:0;[Q,Q,Q];', 2); return; }
if (_1a9.loop === 'inquietas') {
mvAnimTxt(_1a8, _1ah + ' · posição', { p: [12 * _1ae / 100 * _1af, 12 * _1ae / 100 * _1af, 0] }, _1ai + 'var Q=on?100:0;[noise(time*' + mvNum(2 * _1ag) + '+i*7.3)*Q*1.4,noise(time*' + mvNum(2 * _1ag) + '+i*7.3+50)*Q*1.4,0];', 2);
mvAnimTxt(_1a8, _1ah + ' · giro', { r: 12 * _1af }, _1ai + 'var Q=on?noise(time*' + mvNum(2 * _1ag) + '+i*9.1+20)*140:0;[Q,Q,Q];', 2);
return;
}
if (_1a9.loop === 'onda') { mvAnimTxt(_1a8, _1ah, { p: [0, -40 * _1ae / 100 * _1af, 0] }, _1ai + 'var Q=on?Math.sin(' + PI2 + '*time*' + mvNum(0.8 * _1ag) + '-i*.55)*100:0;[Q,Q,Q];', 2); }
}
function mvRemover(_1ao, _1ap, _1aq) {
var _1ar = _1ap.nome, _1as = 'Arcano · ' + _1ar, _1at, _1au, _1av;
try {
_1au = mvAnimadores(_1ao);
for (_1at = _1au.numProperties; _1at >= 1; _1at--) { var _1aw = _1au.property(_1at).name; if (_1aw === _1as || _1aw.indexOf(_1as + ' · ') === 0) { _1au.property(_1at).remove(); } }
} catch (e) {}
try { var _1ax = efeitos(_1ao); for (_1at = _1ax.numProperties; _1at >= 1; _1at--) { if (_1ax.property(_1at).name === _1as) { _1ax.property(_1at).remove(); } } } catch (e2) {}
var _1ay = mvPropsTransform(_1ao);
for (_1av = 0; _1av < _1ay.length; _1av++) { mvTirarBloco(_1ay[_1av], _1ap.id); }
mvTirarMk(_1ao, ['Ini ' + _1ar, 'Fim ' + _1ar, 'Ini ' + _1ar + ' in', 'Fim ' + _1ar + ' in', 'Ini ' + _1ar + ' out', 'Fim ' + _1ar + ' out']);
if (_1aq && _1aq.x && _1aq.x.t3d === false) { try { _1ao.threeDLayer = false; } catch (e3) {} }
desregistrar(_1ao, 'mov:' + _1ap.id);
}
am.movimentosNaSelecao = function () {
var _1az = am.findComp(), _1b0 = selecao(_1az, false), _1b1, _1b2, _1b3, _1b4 = [];
for (_1b1 = 0; _1b1 < _1b0.length; _1b1++) {
_1b3 = lerRegistro(_1b0[_1b1]); var _1b5 = [];
for (_1b2 in _1b3.fx) { if (_1b3.fx.hasOwnProperty(_1b2) && /^mov:/.test(_1b2)) { _1b5.push({ id: _1b2, o: _1b3.fx[_1b2].o }); } }
_1b4.push({ camada: _1b0[_1b1].name, fx: _1b5 });
}
return { camadas: _1b4 };
};
am.removerMovimento = function (_1b6) {
return desfazivel('Remover ' + _1b6.nome, function () {
var _1b7 = am.findComp(), _1b8 = selecao(_1b7, true), _1b9, _1ba = 0;
for (_1b9 = 0; _1b9 < _1b8.length; _1b9++) { var _1bb = lerRegistro(_1b8[_1b9]).fx['mov:' + _1b6.id]; if (_1bb) { mvRemover(_1b8[_1b9], _1b6, _1bb); _1ba++; } }
return { mensagem: _1ba ? _1b6.nome + ' removido de ' + _1ba + ' camada(s).' : 'As camadas selecionadas não têm esse efeito.' };
});
};
function mvPalavraAnim(_1bc, _1bd, _1be, _1bf, _1bg, _1bh, _1bi) {
mvChaves(T(_1bc).property('ADBE Opacity'), [[_1bd, 0, 50, 30], [_1bd + _1be, 100, 75, 50], [_1bg, 100, 50, 60], [_1bg + _1bh, 0, 40, 50]]);
mvChaves(T(_1bc).property('ADBE Scale'), [[_1bd, [_1bf, _1bf, 100], 50, 20], [_1bd + _1be, [100, 100, 100], 85, 50], [_1bg, [100, 100, 100], 50, 70], [_1bg + _1bh, [_1bi, _1bi, 100], 30, 50]]);
}
function mvTransicao(_1bj, _1bk, _1bl, _1bm) {
var _1bn = _1bj.frameDuration, _1bo = _1bj.time, _1bp = limitar(_1bl.duracao, 0.2, 10, 1);
var _1bq = Math.min(_1bj.duration, _1bo + _1bp);
if (_1bq - _1bo < 4 * _1bn) { throw new Error('A agulha está no fim da composição: volte um pouco a agulha para caber a transição.'); }
var _1br = _1bq - _1bo, _1bs = _1bo + _1br / 2, _1bt = _1bk.fam === 'luz' || _1bk.fam === 'forma', _1bu = _1bj, _1bv = _1bo, _1bw = _1bs, _1bx = _1bq;
var _1by = _1bj.width, _1bz = _1bj.height, _1c0 = _1by / 2, _1c1 = _1bz / 2, _1c2 = limitar(_1bl.intensidade, 10, 300, 100) / 100;
if (_1bt) {
_1bu = app.project.items.addComp('Arcano Transição · ' + _1bm, _1by, _1bz, _1bj.pixelAspect, _1br, 1 / _1bn);
try { _1bu.bgColor = [0, 0, 0]; } catch (eBg) {}
_1bv = 0; _1bw = _1br / 2; _1bx = _1br;
try { _1bu.markerProperty.setValueAtTime(_1bw, new MarkerValue('Corte')); } catch (eM) {}
}
var _1c3 = _1bw - _1bv, _1c4 = _1bx - _1bw;
var _1c5 = mvCor(_1bl.cor1, [0.49, 0.36, 0.94]), _1c6 = mvCor(_1bl.cor2, [1, 0.42, 0.1]), _1c7 = 0, _1c8, _1c9, _1ca, _1cb;
var _1cc = Math.sqrt(_1by * _1by + _1bz * _1bz);
var _1cd = function (_1e9, _1ea) {
var _1eb = _1e9;
if (_1bt) { _1eb = _1bj.layers.add(_1bu); try { _1eb.startTime = _1bo; } catch (eS) {} mvTempo(_1eb, _1bo, _1bq); if (_1bk.fam === 'luz') { try { _1eb.blendingMode = _1bk.v === 2 ? BlendingMode.SCREEN : BlendingMode.ADD; } catch (eB2) {} } }
mvMarcar(_1eb, _1bs, 'Corte');
return { mensagem: _1bm + ' na agulha (' + _1bo.toFixed(2) + 's a ' + _1bq.toFixed(2) + 's). O corte entre as cenas é no marcador "Corte" (' + _1bs.toFixed(2) + 's)' + (_1ea || '') + '.' };
};
if (_1bk.fam === 'cam') {
if (_1bk.mov === 'preto') {
_1c8 = mvSolido(_1bu, [0, 0, 0], 'Arcano Fade preto', _1bv, _1bx);
mvChaves(T(_1c8).property('ADBE Opacity'), [[_1bv, 0, 50, 40], [_1bw, 100, 60, 60], [_1bx, 0, 40, 50]]);
return _1cd(_1c8);
}
_1c8 = mvSolido(_1bu, [1, 1, 1], 'Arcano Transição', _1bv, _1bx); _1c8.adjustmentLayer = true;
var _1ce = mvEfeitoNomeado(_1c8, 'ADBE Tile', 'Arcano Repetir bordas');
var _1cf = efeitos(_1c8).property(_1ce);
_1ca = paramEfeito(_1cf, ['Output Width', 'Largura de saída'], 4); if (_1ca) { mvSet(_1ca, 500); }
_1ca = paramEfeito(efeitos(_1c8).property(_1ce), ['Output Height', 'Altura de saída'], 5); if (_1ca) { mvSet(_1ca, 500); }
_1ca = paramEfeito(efeitos(_1c8).property(_1ce), ['Mirror Edges', 'Espelhar bordas'], 6); if (_1ca) { mvSet(_1ca, 1); }
var _1cg = 0;
if (_1bk.twirl) { _1cg = mvEfeitoNomeado(_1c8, 'ADBE Twirl', 'Arcano Redemoinho'); }
var _1ch = mvEfeitoNomeado(_1c8, 'ADBE Geometry2', 'Arcano Câmera');
var _1ci = 0;
if (_1bk.dist || _1bk.mov === 'tremida') { _1ci = mvEfeitoNomeado(_1c8, 'ADBE Optics Compensation', 'Arcano Lente'); }
var _1cj = function () { return efeitos(_1c8).property(_1ch); };
_1ca = paramEfeito(_1cj(), ['ADBE Geometry2-0009'], 10); if (_1ca) { mvSet(_1ca, 0); }
_1ca = paramEfeito(_1cj(), ['ADBE Geometry2-0010'], 11); if (_1ca) { mvSet(_1ca, 360); }
var _1ck = paramEfeito(_1cj(), ['ADBE Geometry2-0003'], 4);
var _1cl = paramEfeito(_1cj(), ['ADBE Geometry2-0002'], 2);
var _1cm = paramEfeito(_1cj(), ['ADBE Geometry2-0007'], 8);
if (!_1ck || !_1cl) { throw new Error('Não achei o efeito Transformar (Transform) neste After.'); }
var _1cn = 1 + 3 * _1c2, _1co = 1 + 2.3 * _1c2;
if (_1bk.mov === 'zin') {
mvChaves(_1ck, [[_1bv, 100, 50, 65], [_1bw - _1bn, 100 * _1cn, 3, 50, true], [_1bw, 100 / _1cn, 50, 3], [_1bx, 100, 65, 50]]);
} else if (_1bk.mov === 'zout') {
mvChaves(_1ck, [[_1bv, 100, 50, 65], [_1bw - _1bn, 100 / _1co, 3, 50, true], [_1bw, 100 * _1co, 50, 3], [_1bx, 100, 65, 50]]);
if (_1bk.giro && _1cm) { mvChaves(_1cm, [[_1bv, 0, 50, 70], [_1bx, -180 * Math.min(2, _1c2), 70, 50]]); }
} else if (_1bk.mov === 'chicote') {
var _1cp = ({ esquerda: [-2 * _1by, 0], direita: [2 * _1by, 0], cima: [0, -2 * _1bz], baixo: [0, 2 * _1bz] })[_1bl.direcao] || [-2 * _1by, 0];
mvChaves(_1cl, [[_1bv, [_1c0, _1c1], 50, 85], [_1bx, [_1c0 + _1cp[0], _1c1 + _1cp[1]], 85, 50]]);
} else if (_1bk.mov === 'giro') {
mvChaves(_1cm, [[_1bv, 0, 50, 85], [_1bx, _1bl.sentido === 'anti' ? -360 : 360, 85, 50]]);
mvChaves(_1ck, [[_1bv, 100, 50, 60], [_1bw, 125, 60, 60], [_1bx, 100, 60, 50]]);
} else if (_1bk.mov === 'tremida') {
var _1cq = semAleatorio(9), _1cr = [], _1cs = [], _1ct, _1cu;
for (_1ct = _1bv; _1ct <= _1bx + 0.0001; _1ct += 2 * _1bn) {
_1cu = Math.max(0, 1 - Math.abs(_1ct - _1bw) / Math.max(_1c3, _1c4));
_1cr.push([_1ct, [_1c0 + (_1cq() - 0.5) * _1bz * 0.08 * _1c2 * _1cu, _1c1 + (_1cq() - 0.5) * _1bz * 0.08 * _1c2 * _1cu], 30, 30]);
_1cs.push([_1ct, (_1cq() - 0.5) * 8 * _1c2 * _1cu, 30, 30]);
}
_1cr[0][1] = [_1c0, _1c1]; _1cr[_1cr.length - 1][1] = [_1c0, _1c1]; _1cs[0][1] = 0; _1cs[_1cs.length - 1][1] = 0;
mvChaves(_1cl, _1cr); if (_1cm) { mvChaves(_1cm, _1cs); }
mvChaves(_1ck, [[_1bv, 100, 50, 60], [_1bw, 115, 60, 60], [_1bx, 100, 60, 50]]);
}
if (_1ci) {
var _1cv = paramEfeito(efeitos(_1c8).property(_1ci), ['Field Of View (FOV)', 'Campo de visão (FOV)'], 1);
if (_1cv) { mvChaves(_1cv, [[_1bv, 0, 50, 60], [_1bw, Math.min(150, (_1bk.mov === 'tremida' ? 60 : 90) * _1c2), 60, 60], [_1bx, 0, 60, 50]]); }
}
if (_1cg) {
var _1cw = paramEfeito(efeitos(_1c8).property(_1cg), ['Angle', 'Ângulo'], 1); if (_1cw) { mvChaves(_1cw, [[_1bv, 0, 50, 70], [_1bw, 360 * _1c2, 60, 60], [_1bx, 0, 70, 50]]); }
var _1cx = paramEfeito(efeitos(_1c8).property(_1cg), ['Twirl Radius', 'Raio do redemoinho'], 2); if (_1cx) { mvSet(_1cx, 75); }
}
return _1cd(_1c8, '; os keyframes ficam na camada de ajuste "Arcano Transição"');
}
if (_1bk.fam === 'glitch') {
_1c8 = mvSolido(_1bu, [1, 1, 1], 'Arcano Transição glitch', _1bv, _1bx); _1c8.adjustmentLayer = true;
FERR['glitch'](_1bu, { intensidade: Math.min(100, 70 * _1c2), velocidade: 7, rajada: 4, estilo: 'completo', trecho: 'agulha', duracao: _1bx - _1bv, semente: 5 }, [_1c8]);
return _1cd(_1c8);
}
if (_1bk.fam === 'luz') {
var _1cy = _1bk.v, _1cz = {
1: [[1, 0.45, 0.08], [1, 0.75, 0.3], [0.85, 0.15, 0.05], [0, 0, 0]],
2: [[1, 0.96, 0.86], [1, 0.88, 0.7], [1, 1, 0.95], [0.9, 0.7, 0.5]],
3: [[1, 0.35, 0.7], [0.65, 0.45, 1], [0, 0, 0], [0, 0, 0]],
4: [[1, 0.4, 0.65], [1, 0.55, 0.2], [0, 0, 0], [0.6, 0.2, 0.5]]
}[_1cy] || [[1, 0.5, 0.1], [1, 0.8, 0.4], [0, 0, 0], [0, 0, 0]];
var _1d0 = {
1: [[[-0.2, 0.3], [0.6, 0.4]], [[0.1, 0.9], [0.9, 0.7]], [[0.5, -0.1], [1.2, 0.2]], [[1.2, 1.2], [1.2, 1.2]]],
2: [[[0.3, 0.3], [0.5, 0.45]], [[0.7, 0.7], [0.55, 0.6]], [[0.2, 0.9], [0.4, 0.6]], [[0.9, 0.1], [0.7, 0.3]]],
3: [[[1.3, 0.3], [0.5, 0.4]], [[1.2, 0.9], [0.4, 0.7]], [[-0.3, -0.2], [-0.3, -0.2]], [[-0.3, 1.2], [-0.3, 1.2]]],
4: [[[0.1, 0.2], [0.6, 0.5]], [[0.9, 0.8], [0.3, 0.5]], [[1.2, -0.2], [1.2, -0.2]], [[-0.2, 1.2], [0.5, 1.1]]]
}[_1cy] || [];
_1c8 = mvSolido(_1bu, [0, 0, 0], 'Arcano Luz ' + _1cy, _1bv, _1bx);
var _1d1 = mvEfeitoNomeado(_1c8, 'ADBE 4ColorGradient', 'Arcano Luz');
for (_1cb = 0; _1cb < 4; _1cb++) {
var _1d2 = mvParamTipo(efeitos(_1c8).property(_1d1), MV_COR, _1cb + 1); if (_1d2) { mvSet(_1d2, mvCor4(_1cz[_1cb])); }
var _1d3 = mvParamTipo(efeitos(_1c8).property(_1d1), MV_PONTO, _1cb + 1);
if (_1d3 && _1d0[_1cb]) { mvChaves(_1d3, [[_1bv, [_1d0[_1cb][0][0] * _1by, _1d0[_1cb][0][1] * _1bz], 50, 50], [_1bx, [_1d0[_1cb][1][0] * _1by, _1d0[_1cb][1][1] * _1bz], 50, 50]]); }
}
if (_1cy === 4) {
var _1d4 = mvEfeitoNomeado(_1c8, 'ADBE Wave Warp', 'Arcano Ondas');
var _1d5 = paramEfeito(efeitos(_1c8).property(_1d4), ['Wave Height', 'Altura da onda'], 2); if (_1d5) { mvSet(_1d5, _1bz * 0.06); }
var _1d6 = paramEfeito(efeitos(_1c8).property(_1d4), ['Wave Width', 'Largura da onda'], 3); if (_1d6) { mvSet(_1d6, _1by * 0.35); }
}
mvChaves(T(_1c8).property('ADBE Opacity'), [[_1bv, 0, 50, 40], [_1bw, 100, 60, 60], [_1bx, 0, 40, 50]]);
var _1d7 = _1cz[_1cy === 2 ? 2 : 1], _1d8 = mvSolido(_1bu, [Math.min(1, _1d7[0] * 0.6 + 0.4), Math.min(1, _1d7[1] * 0.6 + 0.4), Math.min(1, _1d7[2] * 0.6 + 0.4)], 'Arcano Clarão', _1bv, _1bx);
mvChaves(T(_1d8).property('ADBE Opacity'), [[_1bw - _1c3 * 0.45, 0, 50, 30], [_1bw, Math.min(100, 85 * _1c2), 70, 70], [_1bw + _1c4 * 0.45, 0, 30, 50]]);
var _1d9 = mvEfeitoNomeado(_1c8, 'ADBE Gaussian Blur 2', 'Arcano Suave'); try { efeitos(_1c8).property(_1d9).property(1).setValue(_1bz * 0.08); } catch (eLb) {}
return _1cd(null, '; a luz entra em modo Adicionar');
}
if (_1bk.fam === 'forma') {
var _1da = [_1c5, _1c6];
if (_1bk.mov === 'circulo') {
var _1db = _1bk.canto ? 0 : _1c0, _1dc = _1bk.canto ? 0 : _1c1, _1dd = _1bk.canto ? _1cc * 1.02 : _1cc / 2 * 1.05;
_1c7 = mvCobrirAbrir(_1bu, _1da, mvFormaCirculo(_1db, _1dc), _1dd, _1bv, _1bw, _1bx, true, true);
} else if (_1bk.mov === 'faixa') {
var _1de = _1bk.inclina ? _1bz * 0.35 : 0;
var _1df = _1bl.direcao === 'direita';
var _1dg = function (_1ec, _1ed) { var _1ee = [[_1ec + _1de, -2], [_1ed + _1de, -2], [_1ed - _1de, _1bz + 2], [_1ec - _1de, _1bz + 2]], _1ef; if (_1df) { for (_1ef = 0; _1ef < 4; _1ef++) { _1ee[_1ef][0] = _1by - _1ee[_1ef][0]; } } return mvQuad(_1ee); };
var _1dh = _1dg(-_1de - 4, -_1de - 4), _1di = _1dg(-_1de - 4, _1by + _1de + 4), _1dj = _1dg(_1by + _1de + 4, _1by + _1de + 4);
var _1dk = mvSolido(_1bu, _1c5, 'Arcano Transição cor 1', _1bv, _1bx);
mvChaves(mvMascara(_1dk, _1dh, false), [[_1bv, _1dh, 50, 25], [_1bv + _1c3 * 0.8, _1di, 80, 50], [_1bw + _1c4 * 0.2, _1di, 50, 25], [_1bx, _1dj, 80, 50]]);
var _1dl = mvSolido(_1bu, _1c6, 'Arcano Transição cor 2', _1bv, _1bx);
mvChaves(mvMascara(_1dl, _1dh, false), [[_1bv + _1c3 * 0.2, _1dh, 50, 25], [_1bw, _1di, 80, 50], [_1bw + _1c4 * 0.8, _1dj, 80, 50]]);
_1c7 = 2;
} else if (_1bk.mov === 'liquido') {
_1c8 = mvSolido(_1bu, _1c5, 'Arcano Transição líquido', _1bv, _1bx);
var _1dm = mvEfeitoNomeado(_1c8, 'ADBE Ramp', 'Arcano Degradê');
_1ca = mvParamTipo(efeitos(_1c8).property(_1dm), MV_PONTO, 1); if (_1ca) { mvSet(_1ca, [_1c0, 0]); }
_1ca = mvParamTipo(efeitos(_1c8).property(_1dm), MV_COR, 1); if (_1ca) { mvSet(_1ca, mvCor4(_1c5)); }
_1ca = mvParamTipo(efeitos(_1c8).property(_1dm), MV_PONTO, 2); if (_1ca) { mvSet(_1ca, [_1c0, _1bz]); }
_1ca = mvParamTipo(efeitos(_1c8).property(_1dm), MV_COR, 2); if (_1ca) { mvSet(_1ca, mvCor4(_1c6)); }
var _1dn = function (_1eg, _1eh) { return mvQuad([[-_1by * 0.1, _1eg], [_1by * 1.1, _1eg], [_1by * 1.1, _1eh], [-_1by * 0.1, _1eh]]); };
var _1do = _1dn(_1bz * 1.2, _1bz * 1.2), _1dp = _1dn(-_1bz * 0.2, _1bz * 1.2), _1dq = _1dn(-_1bz * 0.2, -_1bz * 0.2);
mvChaves(mvMascara(_1c8, _1do, false), [[_1bv, _1do, 50, 30], [_1bv + _1c3 * 0.85, _1dp, 75, 50], [_1bw + _1c4 * 0.15, _1dp, 50, 25], [_1bx, _1dq, 75, 50]]);
var _1dr = mvEfeitoNomeado(_1c8, 'ADBE Turbulent Displace', 'Arcano Líquido');
try { efeitos(_1c8).property(_1dr).property(2).setValue(90); } catch (x1) {}
try { efeitos(_1c8).property(_1dr).property(3).setValue(_1by * 0.12); } catch (x2) {}
try { chaves(efeitos(_1c8).property(_1dr).property(6), [[_1bv, 0], [_1bx, 180]], 'linear'); } catch (x3) {}
_1c7 = 2;
} else if (_1bk.mov === 'palavra1') {
var _1ds = mvSolido(_1bu, _1c5, 'Arcano Transição fundo', _1bv + _1c3 * 0.75, _1bw);
mvChaves(T(_1ds).property('ADBE Opacity'), [[_1bv + _1c3 * 0.75, 0, 50, 50], [_1bw - _1bn, 100, 50, 50]]);
var _1dt = mvPalavra(_1bu, _1bl, _1bz * 0.28, _1c5, _1bv, _1bw);
mvChaves(T(_1dt).property('ADBE Scale'), [[_1bv, [100, 100, 100], 50, 70], [_1bv + _1c3 * 0.6, [300, 300, 100], 40, 40], [_1bw, [3000, 3000, 100], 5, 50]]);
mvChaves(T(_1dt).property('ADBE Opacity'), [[_1bv, 0, 50, 50], [_1bv + _1c3 * 0.2, 100, 50, 50]]);
_1c7 = 2 + mvCobrirAbrir(_1bu, [_1c6, _1c5], mvFormaCirculo(_1c0, _1c1), _1cc / 2 * 1.05, _1bv, _1bw, _1bx, false, true);
} else if (_1bk.mov === 'palavra2') {
var _1du = mvSolido(_1bu, [0.04, 0.04, 0.05], 'Arcano Transição bloco', _1bv, _1bx);
var _1dv = function (_1ei, _1ej) { return mvQuad([[-2, _1ei], [_1by + 2, _1ei], [_1by + 2, _1ej], [-2, _1ej]]); };
var _1dw = _1dv(_1bz + 2, _1bz + 2), _1dx = _1dv(-2, _1bz + 2), _1dy = _1dv(-2, -2);
mvChaves(mvMascara(_1du, _1dw, false), [[_1bv, _1dw, 50, 20], [_1bv + _1c3 * 0.8, _1dx, 85, 50], [_1bw + _1c4 * 0.2, _1dx, 50, 20], [_1bx, _1dy, 85, 50]]);
var _1dz = _1bz * 0.16, _1e0 = mvPalavra(_1bu, _1bl, _1dz, [1, 1, 1], _1bv + _1c3 * 0.5, _1bw + _1c4 * 0.6);
mvPalavraAnim(_1e0, _1bv + _1c3 * 0.5, _1c3 * 0.45, 85, _1bw + _1c4 * 0.2, _1c4 * 0.35, 100);
var _1e1 = _1bu.layers.addShape(); _1e1.name = 'Arcano Transição linhas';
var _1e2 = _1by * 0.5, _1e3 = mvGrupoForma(_1e1, { forma: 'caminho', pontos: [[-_1e2 / 2, -_1dz * 0.85], [_1e2 / 2, -_1dz * 0.85]], cor: [1, 1, 1], traco: Math.max(1, _1bz * 0.002), aparar: true });
var _1e4 = mvGrupoForma(_1e1, { forma: 'caminho', pontos: [[_1e2 / 2, _1dz * 0.85], [-_1e2 / 2, _1dz * 0.85]], cor: [1, 1, 1], traco: Math.max(1, _1bz * 0.002), aparar: true });
mvPos(_1e1, _1c0, _1c1); mvTempo(_1e1, _1bv + _1c3 * 0.5, _1bw + _1c4 * 0.6);
mvChaves(mvTrim(_1e1, _1e3, 'fim'), [[_1bv + _1c3 * 0.5, 0, 50, 20], [_1bw, 100, 85, 50]]);
mvChaves(mvTrim(_1e1, _1e4, 'fim'), [[_1bv + _1c3 * 0.6, 0, 50, 20], [_1bw, 100, 85, 50]]);
mvChaves(mvTrim(_1e1, _1e3, 'ini'), [[_1bw + _1c4 * 0.1, 0, 50, 50], [_1bw + _1c4 * 0.5, 100, 50, 50]]);
mvChaves(mvTrim(_1e1, _1e4, 'ini'), [[_1bw + _1c4 * 0.1, 0, 50, 50], [_1bw + _1c4 * 0.5, 100, 50, 50]]);
_1c7 = 3;
} else if (_1bk.mov === 'tunel') {
var _1e5 = 5, _1e6 = (_1by + _1bz) / 2 * 1.08;
for (_1cb = 0; _1cb < _1e5; _1cb++) {
var _1e7 = _1bv + _1cb * _1c3 * 0.12, _1e8 = mvSolido(_1bu, _1cb % 2 ? _1c6 : _1c5, 'Arcano Túnel ' + (_1cb + 1), _1e7, _1bw);
mvChaves(mvMascara(_1e8, mvLosango(_1c0, _1c1, 0.5), false), [[_1e7, mvLosango(_1c0, _1c1, 0.5), 50, 30], [Math.min(_1bw, _1e7 + _1c3 * 0.5), mvLosango(_1c0, _1c1, _1e6), 80, 50]]);
}
_1c7 = _1e5 + mvCobrirAbrir(_1bu, [_1cb % 2 ? _1c6 : _1c5, (_1e5 - 1) % 2 ? _1c6 : _1c5], mvFormaLosango(_1c0, _1c1), _1e6, _1bv, _1bw, _1bx, false, true);
}
return _1cd(null);
}
throw new Error('Transição desconhecida.');
}
am.movimento = function (_1ek, _1el) {
_1el = _1el || {};
var _1em = String(_1ek.nome || _1el.nome || 'Animação');
return desfazivel(_1em, function () {
var _1en = am.findComp(), _1eo = _1en.frameDuration;
if (_1ek.tipo === 'tr') { return mvTransicao(_1en, _1ek, _1el, _1em); }
var _1ep = selecao(_1en, true), _1eq, _1er, _1es = 0, _1et = [], _1eu = [], _1ev = _1en.time;
var _1ew = _1el.modo || 'entrada', _1ex = limitar(_1el.velocidade, 20, 400, 100) / 100, _1ey = limitar(_1el.escalonamento, 0, 240, 0) * _1eo;
var _1ez = Math.max(4 * _1eo, (Number(_1ek.dur) || 1) / _1ex);
var _1f0 = _1ek.tipo === 'txt' || _1ek.tipo === 'txtloop';
for (_1eq = 0; _1eq < _1ep.length; _1eq++) {
_1er = _1ep[_1eq];
if (_1f0 ? !(_1er instanceof TextLayer) : !ehVisual(_1er)) { _1et.push(_1er.name); continue; }
if (_1el.substituir && _1el.substituir.length) {
var _1f1, _1f2;
for (_1f1 = 0; _1f1 < _1el.substituir.length; _1f1++) { _1f2 = lerRegistro(_1er).fx['mov:' + _1el.substituir[_1f1]]; if (_1f2) { mvRemover(_1er, { id: _1el.substituir[_1f1], nome: (_1f2.o && _1f2.o.nome) || _1el.substituir[_1f1] }, _1f2); } }
}
var _1f3 = lerRegistro(_1er).fx['mov:' + _1ek.id], _1f4 = !!_1er.threeDLayer;
var _1f5 = { ii: mvLerMk(_1er, 'Ini ' + _1em + ' in'), fi: mvLerMk(_1er, 'Fim ' + _1em + ' in'), io: mvLerMk(_1er, 'Ini ' + _1em + ' out'), fo: mvLerMk(_1er, 'Fim ' + _1em + ' out'), il: mvLerMk(_1er, 'Ini ' + _1em), fl: mvLerMk(_1er, 'Fim ' + _1em) };
if (_1f3) { if (_1f3.x && _1f3.x.t3d === false) { _1f4 = false; } mvRemover(_1er, _1ek, _1f3); }
var _1f6 = Math.max(_1er.inPoint, Math.min(_1ev, _1er.outPoint - _1eo)) + _1es * _1ey;
if (_1ek.tipo === 'loop' || _1ek.tipo === 'txtloop') {
var _1f7 = _1f5.il !== null ? _1f5.il : _1f6, _1f8 = _1f5.fl !== null ? _1f5.fl : _1er.outPoint;
var _1f9 = _1ek.tipo === 'loop' ? mvLoopObj(_1en, _1er, _1ek, _1el, _1f7, _1f8, _1em) : (mvTxtLoop(_1en, _1er, _1ek, _1el, _1f7, _1f8, _1em), true);
if (!_1f9) { _1eu.push(_1er.name); }
mvMarcar(_1er, _1f7, 'Ini ' + _1em); mvMarcar(_1er, _1f8, 'Fim ' + _1em);
} else {
var _1fa = Math.min(_1ez, Math.max(2 * _1eo, _1er.outPoint - _1f6));
if (_1ew !== 'saida') {
var _1fb = _1f5.ii !== null ? _1f5.ii : _1f6, _1fc = _1f5.fi !== null ? _1f5.fi : _1f6 + _1fa;
mvTxt(_1en, _1er, _1ek, _1el, false, _1fb, _1fc, _1em + ' in');
mvMarcar(_1er, _1fb, 'Ini ' + _1em + ' in'); mvMarcar(_1er, _1fc, 'Fim ' + _1em + ' in');
}
if (_1ew !== 'entrada') {
var _1fd = _1ew === 'saida' ? _1f6 : Math.max(_1f6 + _1fa, _1er.outPoint - _1eo - _1fa - (_1ep.length - 1 - _1eq) * _1ey);
var _1fe = _1f5.io !== null ? _1f5.io : _1fd, _1ff = _1f5.fo !== null ? _1f5.fo : Math.min(_1er.outPoint, _1fd + _1fa);
mvTxt(_1en, _1er, _1ek, _1el, true, _1fe, _1ff, _1em + ' out');
mvMarcar(_1er, _1fe, 'Ini ' + _1em + ' out'); mvMarcar(_1er, _1ff, 'Fim ' + _1em + ' out');
}
}
registrar(_1er, 'mov:' + _1ek.id, copiaSimples(_1el), { t3d: _1f4 });
_1es++;
}
if (!_1es) { throw new Error(_1f0 ? 'Selecione uma camada de TEXTO na timeline.' : 'Nenhuma camada visual selecionada.'); }
var _1fg = _1em + ' em ' + _1es + ' camada(s), a partir da agulha. Arraste os marcadores "Ini" e "Fim" na camada para mudar o tempo.' +
(_1eu.length ? ' Não mexi em ' + _1eu.join(', ') + ': a propriedade já tinha uma expressão sua.' : '') +
(_1et.length ? ' Puladas: ' + _1et.join(', ') + '.' : '');
return { camadas: _1es, pulados: _1et, mensagem: _1fg };
});
};
function refComp(_1fh) { if (_1fh === undefined || _1fh === null || _1fh === '') { return null; } return /^(id:)?\d+$/.test(String(_1fh)) ? 'id:' + String(_1fh).replace('id:', '') : String(_1fh); }
am.irPara = function (_1fi, _1fj) {
var _1fk = am.findComp(refComp(_1fi));
try { _1fk.openInViewer(); } catch (e1) {}
_1fk.time = Math.max(0, Math.min(_1fk.duration, Number(_1fj) || 0));
return { comp: _1fk.name, tempo: _1fk.time };
};
am.abrirProjetoAep = function (_1fl, _1fm, _1fn) {
var _1fo = new File(_1fl);
if (!_1fo.exists) { throw new Error('Não achei o projeto: ' + _1fl); }
if (app.project && !app.project.close(CloseOptions.PROMPT_TO_SAVE_CHANGES)) { return { cancelado: true }; }
app.open(_1fo);
var _1fp = { ok: true, nome: _1fo.displayName, religados: 0, faltam: 0, nomesFaltam: [] };
try { religarAusentes(_1fm ? new Folder(_1fm) : _1fo.parent, _1fn || {}, _1fp); } catch (eR) { _1fp.erroReligar = String(eR); }
return _1fp;
};
function nomeDoArquivo(_1fq) {
_1fq = String(_1fq || '').replace(/\\/g, '/');
_1fq = _1fq.substring(_1fq.lastIndexOf('/') + 1);
try { _1fq = decodeURI(_1fq); } catch (e) {}
return _1fq.toLowerCase();
}
function religarAusentes(_1fr, _1fs, _1ft) {
if (!_1fr || !_1fr.exists) { return; }
var _1fu = {}, _1fv = 0;
(function varrer(_1g2, _1g3) {
var _1g4 = _1g2.getFiles();
for (var _1g5 = 0; _1g5 < _1g4.length && _1fv < 20000; _1g5++) {
var _1g6 = _1g4[_1g5];
if (_1g6 instanceof Folder) { if (_1g3 < 10) { varrer(_1g6, _1g3 + 1); } continue; }
_1fv++;
var _1g7 = nomeDoArquivo(_1g6.name);
if (!_1fu[_1g7]) { _1fu[_1g7] = _1g6; }
}
})(_1fr, 0);
for (var _1fw = 1; _1fw <= app.project.numItems; _1fw++) {
var _1fx = app.project.item(_1fw);
if (!(_1fx instanceof FootageItem) || !_1fx.footageMissing) { continue; }
var _1fy = _1fx.mainSource, _1fz = '';
try { if (_1fy.missingFootagePath) { _1fz = _1fy.missingFootagePath; } } catch (e1) {}
try { if (!_1fz && _1fx.file) { _1fz = _1fx.file.fsName; } } catch (e2) {}
if (!_1fz) { _1fz = _1fx.name; }
var _1g0 = nomeDoArquivo(_1fz), _1g1 = _1fu[_1g0] || (_1fs[_1g0] ? new File(_1fs[_1g0]) : null);
if (!_1g1 || !_1g1.exists) { _1ft.faltam++; if (_1ft.nomesFaltam.length < 20) { _1ft.nomesFaltam.push(_1g0); } continue; }
try {
_1fx.replace(_1g1);
_1ft.religados++;
} catch (e3) { _1ft.faltam++; if (_1ft.nomesFaltam.length < 20) { _1ft.nomesFaltam.push(_1g0 + ' (' + e3 + ')'); } }
}
}
am.call = function (_1g8, _1g9) {
try {
return ser({ ok: true, resultado: am[_1g8].apply(null, _1g9 || []) });
} catch (e) {
return ser({ ok: false, erro: String(e), linha: (e && e.line) ? e.line : null });
}
};
am.colocarSom = function (_1ga, _1gb) {
return desfazivel('colocar som', function () {
var _1gc = am.findComp(refComp(_1ga)), _1gd = new File(_1gb.arquivo), _1ge, _1gf, _1gg = null, _1gh;
if (!_1gd.exists) { throw new Error('Arquivo do som nao existe: ' + _1gb.arquivo); }
organizarAudioSolto(_1gc);
var _1gi = compDeAudio(_1gc, 'sfx', Math.max(0, Number(_1gb.inicio) || 0) + 6);
for (_1gf = 1; _1gf <= app.project.numItems && !_1gg; _1gf++) { _1ge = app.project.item(_1gf); try { if (_1ge instanceof FootageItem && _1ge.file && _1ge.file.fsName === _1gd.fsName) { _1gg = _1ge; } } catch (e) {} }
if (!_1gg) { _1gg = app.project.importFile(new ImportOptions(_1gd)); try { _1gg.parentFolder = pastaProjeto('Arcano Sons'); } catch (eP) {} }
_1gh = _1gi.layers.add(_1gg);
_1gh.name = 'Som · ' + String(_1gb.nome || _1gg.name);
try { var _1gj = Number(_1gb.estica) || 100; if (Math.abs(_1gj - 100) > 0.05) { _1gh.stretch = _1gj; } } catch (eE) {}
_1gh.startTime = Number(_1gb.inicio) || 0;
try { if (_1gh.inPoint < 0) { _1gh.inPoint = 0; } } catch (eI) {}
try { var _1gk = Number(_1gb.ganho) || 0; _1gh.property('ADBE Audio Group').property('ADBE Audio Levels').setValue([_1gk, _1gk]); } catch (eG) {}
_1gh.moveToBeginning();
return { comp: _1gc.name, compSons: _1gi.name, camada: _1gh.name, entra: Math.round(Math.max(0, _1gh.startTime) * 1000) / 1000, sai: Math.round(_1gh.outPoint * 1000) / 1000 };
});
};
am.autoEditInfo = function () {
var _1gl = am.findComp(), _1gm, _1gn = null;
if (!_1gl) { throw new Error('Abra a comp do vídeo.'); }
if (!_1gl.selectedLayers.length) { throw new Error('Selecione a camada do vídeo falado na timeline.'); }
_1gm = _1gl.selectedLayers[0];
try { if (_1gm.source && _1gm.source.mainSource && _1gm.source.mainSource.file && !_1gm.source.mainSource.isStill) { _1gn = _1gm.source.mainSource.file.fsName; } } catch (e) {}
if (!_1gn) { throw new Error('A camada selecionada não é um arquivo de vídeo (ou áudio). Selecione o vídeo falado, não uma precomp.'); }
var _1go = false; try { _1go = _1gm.timeRemapEnabled; } catch (eR) {}
return { compId: _1gl.id, comp: _1gl.name, largura: _1gl.width, altura: _1gl.height, fps: _1gl.frameRate, duracaoComp: _1gl.duration,
indice: _1gm.index, nome: _1gm.name, arquivo: _1gn, inicio: _1gm.startTime, entra: _1gm.inPoint, sai: _1gm.outPoint,
estica: _1gm.stretch, remap: _1go, temAudio: !!(_1gm.hasAudio) };
};
am.autoEditCortar = function (_1gp, _1gq, _1gr) {
return desfazivel('auto edit (cortar silêncio)', function () {
var _1gs = am.findComp(refComp(_1gp)), _1gt = _1gs.layer(Number(_1gq)), _1gu, _1gv, _1gw, _1gx, _1gy, _1gz = [], _1h0 = _1gt.name;
if (Math.abs((_1gt.stretch || 100) - 100) > 0.01) { throw new Error('A camada está com o tempo esticado (' + _1gt.stretch + '%). Volte para 100% antes do Auto Edit.'); }
try { if (_1gt.timeRemapEnabled) { throw new Error('A camada está com Remapear tempo ligado. Desligue antes do Auto Edit.'); } } catch (eR) { if (String(eR).indexOf('Remapear') >= 0) { throw eR; } }
if (!_1gr || !_1gr.length) { throw new Error('Nenhum trecho com fala para manter.'); }
_1gv = _1gt.inPoint;
var _1h1 = _1gv, _1h2 = 1 / _1gs.frameRate;
for (_1gu = 0; _1gu < _1gr.length; _1gu++) {
_1gw = Number(_1gr[_1gu][0]); _1gx = Number(_1gr[_1gu][1]); _1gy = _1gx - _1gw;
if (!(_1gy > _1h2 / 2)) { continue; }
var _1h3 = _1gt.duplicate();
_1h3.enabled = true;
try { _1h3.audioEnabled = true; } catch (eA) {}
_1h3.startTime = _1gv - _1gw;
_1h3.inPoint = _1gv; _1h3.outPoint = _1gv + _1gy;
_1h3.name = _1h0 + ' · ' + (_1gu < 9 ? '0' : '') + (_1gu + 1);
_1gz.push(_1h3.index);
_1gv += _1gy;
}
if (!_1gz.length) { throw new Error('Os trechos ficaram curtos demais.'); }
_1gt.name = 'BACKUP · ' + _1h0; _1gt.enabled = false;
try { _1gt.audioEnabled = false; } catch (eB) {}
_1gz.sort(function (_1h7, _1h8) { return _1h7 - _1h8; });
var _1h4 = 'Auto Edit · ' + _1h0, _1h5 = _1gs.layers.precompose(_1gz, _1h4, true);
var _1h6 = null;
for (_1gu = 1; _1gu <= _1gs.numLayers; _1gu++) { if (_1gs.layer(_1gu).source === _1h5) { _1h6 = _1gs.layer(_1gu); break; } }
_1gt.moveToEnd();
try { _1gs.workAreaStart = Math.max(0, _1h1); _1gs.workAreaDuration = Math.min(_1gs.duration - Math.max(0, _1h1), _1gv - _1h1); } catch (eW) {}
return { comp: _1gs.name, precomp: _1h4, indice: _1h6 ? _1h6.index : null, inicio: _1h1, duracao: _1gv - _1h1, pedacos: _1gz.length };
});
};
am.autoEditLegenda = function (_1h9, _1ha, _1hb, _1hc) {
return desfazivel('auto edit (legenda)', function () {
var _1hd = am.findComp(refComp(_1h9)), _1he, _1hf = _1hb || {};
var _1hg = 'Legendas · ' + String(_1hc || _1hd.name).slice(0, 40);
var _1hh = app.project.items.addComp(_1hg, _1hd.width, _1hd.height, _1hd.pixelAspect, _1hd.duration, _1hd.frameRate);
try { _1hh.parentFolder = pastaProjeto('Arcano Legendas'); } catch (eP) {}
var _1hi = Math.max(8, Math.round(_1hd.height * (Number(_1hf.tamanho) || 5.5) / 100)), _1hj = _1hd.height * (Number(_1hf.y) || 72) / 100;
var _1hk = _1hf.cor && _1hf.cor.length === 3 ? _1hf.cor : [1, 1, 1], _1hl = 1 / _1hd.frameRate, _1hm = 0, _1hn = false;
for (_1he = _1ha.length - 1; _1he >= 0; _1he--) {
var _1ho = _1ha[_1he], _1hp = String(_1ho.texto || '');
if (!_1hp) { continue; }
if (_1hf.caixaAlta) { _1hp = _1hp.toUpperCase(); }
var _1hq = _1hh.layers.addText(_1hp), _1hr = _1hq.property('ADBE Text Properties').property('ADBE Text Document'), _1hs = _1hr.value;
_1hs.fontSize = _1hi; _1hs.fillColor = _1hk; _1hs.applyFill = true; _1hs.applyStroke = false;
_1hs.justification = ParagraphJustification.CENTER_JUSTIFY;
if (_1hf.fonte) { try { _1hs.font = String(_1hf.fonte); } catch (eF) { _1hn = true; } }
_1hr.setValue(_1hs);
var _1ht = Math.max(0, Number(_1ho.t0) || 0), _1hu = Math.max(_1ht + _1hl, Number(_1ho.t1) || _1ht + 0.5);
_1hq.inPoint = _1ht; _1hq.outPoint = Math.min(_1hd.duration, _1hu);
var _1hv = _1hq.sourceRectAtTime(_1ht, false);
_1hq.property('ADBE Transform Group').property('ADBE Anchor Point').setValue([_1hv.left + _1hv.width / 2, _1hv.top + _1hv.height / 2]);
_1hq.property('ADBE Transform Group').property('ADBE Position').setValue([_1hd.width / 2, _1hj]);
if (_1hv.width > _1hd.width * 0.9) { var _1hw = _1hd.width * 0.9 / _1hv.width * 100; _1hq.property('ADBE Transform Group').property('ADBE Scale').setValue([_1hw, _1hw]); }
if (_1hf.pop !== false) {
var _1hx = _1hq.property('ADBE Transform Group').property('ADBE Scale'), _1hy = _1hx.value[0], _1hz = _1hq.property('ADBE Transform Group').property('ADBE Opacity');
_1hx.setValueAtTime(_1ht, [_1hy * 0.82, _1hy * 0.82]); _1hx.setValueAtTime(_1ht + 0.12, [_1hy, _1hy]);
_1hz.setValueAtTime(_1ht, 0); _1hz.setValueAtTime(_1ht + 0.06, 100);
try {
var _1i0 = new KeyframeEase(0, 75);
_1hx.setTemporalEaseAtKey(1, [_1i0, _1i0, _1i0], [_1i0, _1i0, _1i0]); _1hx.setTemporalEaseAtKey(2, [_1i0, _1i0, _1i0], [_1i0, _1i0, _1i0]);
} catch (eE) {}
}
_1hq.name = 'Legenda ' + (_1he < 99 ? (_1he < 9 ? '00' : '0') : '') + (_1he + 1);
_1hm++;
}
var _1i1 = _1hd.layers.add(_1hh);
_1i1.startTime = 0; _1i1.moveToBeginning();
return { comp: _1hd.name, precomp: _1hg, blocos: _1hm, semFonte: _1hn };
});
};
am._base = function () {
return { FERR: FERR, exprPor: exprPor, exprTirar: exprTirar, controle: controle, tirarControles: tirarControles, ctl: ctl, nx: nx, somaXY: somaXY, removerExpr: removerExpr, ehExprNossa: ehExprNossa, exprTexto: exprTexto, MARCA_DOF: MARCA_DOF, NOMES_AUDIO: NOMES_AUDIO, REMOVER: REMOVER, REMOVER_CAM: REMOVER_CAM, T: T, acharCamera: acharCamera, acharControle: acharControle, am: am, animarProp: animarProp, aplicarTempo: aplicarTempo, caixaCamada: caixaCamada, caminhoProp: caminhoProp, chaves: chaves, compDeAudio: compDeAudio, copiaSimples: copiaSimples, desfazivel: desfazivel, deslocamento: deslocamento, desregistrar: desregistrar, efeitoObrigatorio: efeitoObrigatorio, efeitos: efeitos, ehEspacial: ehEspacial, ehPrecomp: ehPrecomp, ehSobreposicao: ehSobreposicao, ehVisual: ehVisual, elegiveisPx: elegiveisPx, esc: esc, garantirCamera: garantirCamera, lerMarcadores: lerMarcadores, lerRegistro: lerRegistro, lerSegmentos: lerSegmentos, limitar: limitar, limparAnterior: limparAnterior, limparTempo: limparTempo, manterMarcadores: manterMarcadores, marcadorInicio: marcadorInicio, moverCamadaPx: moverCamadaPx, nomeTempo: nomeTempo, organizarAudioSolto: organizarAudioSolto, paraComp: paraComp, paramEfeito: paramEfeito, pastaProjeto: pastaProjeto, percorrer: percorrer, propZoomCam: propZoomCam, propsDesfoqueCamera: propsDesfoqueCamera, propsFocoCamera: propsFocoCamera, refComp: refComp, registrar: registrar, retanguloCamada: retanguloCamada, selecao: selecao, semAleatorio: semAleatorio, solido: solido, tirarChavesPerdeFoco: tirarChavesPerdeFoco, tirarDesfoqueCamera: tirarDesfoqueCamera, trilhaPosicao: trilhaPosicao, valorPos: valorPos, visivelEm: visivelEm, zoomPadrao: zoomPadrao };
};
$.global.__am = am;
})();
