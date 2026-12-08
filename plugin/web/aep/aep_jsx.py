"""Projeto do After Effects (.aep/.aet) -> script do editor (modelo do After).

Roda no painel do Arcano Motion (Pyodide, no navegador e no programa de PC). Lê o projeto com o
py-aep (MIT) e escreve um script no modelo do After (app.project, comps, layers, properties) que o
editor executa: monta, dentro de uma pasta com o nome do arquivo, as pastas, os arquivos, as
composições e as camadas do jeito que estavam no After (tempos, transformações com keyframes e
easing, efeitos, máscaras, formas, textos, expressões, pais e mates).

O que o editor não tiver (efeito de terceiros, propriedade desconhecida) não para a importação:
vira um aviso na lista que o script devolve.
"""

from __future__ import annotations

import json
import math
import sys
import types

# No navegador (Pyodide) alguns módulos da biblioteca padrão vêm à parte (lzma). O py-aep só usa
# para medir mídia: um substituto vazio basta (falha só se alguém chamar).
for _m in ("lzma",):
    try:
        __import__(_m)
    except ImportError:
        _f = types.ModuleType(_m)

        def _falta(*a, _n=_m, **k):
            raise ImportError(_n + " indisponível no navegador")

        _f.__getattr__ = lambda nome, _falta=_falta: _falta
        sys.modules[_m] = _f

import py_aep
from py_aep.enums import AutoOrientType, BlendingMode, MaskMode, ParagraphJustification, TrackMatteType

# Grupos da camada que não entram (dados internos do After, sem efeito na imagem ou não suportados).
_IGNORAR = {
    "ADBE MTrackers", "ADBE Layer Overrides", "ADBE Layer Sets", "ADBE Source Options Group",
    "ADBE Data Group", "ADBE Plane Options Group", "ADBE Extrsn Options Group", "ADBE Marker",
    "ADBE Effect Built In Params", "ADBE Layer Source Alternate", "ADBE Envir Appear in Reflect",
}
# Os grupos do 3D só importam em camada 3D.
_SO_3D = {"ADBE Material Options Group"}

# Estilo de camada do After -> estilo do editor (layer.style.add).
_ESTILOS = {
    "dropShadow/enabled": "dropShadow", "innerShadow/enabled": "innerShadow", "outerGlow/enabled": "outerGlow",
    "innerGlow/enabled": "innerGlow", "bevelEmboss/enabled": "bevelEmboss", "chromeFX/enabled": "satin",
    "solidFill/enabled": "colorOverlay", "gradientFill/enabled": "gradientOverlay", "frameFX/enabled": "stroke",
}

# Nome interno diferente no editor (propriedade).
_NOMES = {
    "ADBE Vector Repeater Anchor": "ADBE Vector Anchor", "ADBE Vector Repeater Position": "ADBE Vector Position",
    "ADBE Vector Repeater Scale": "ADBE Vector Scale", "ADBE Vector Repeater Rotation": "ADBE Vector Rotation",
    "ADBE Vector Repeater Opacity 1": "startOpacity", "ADBE Vector Repeater Opacity 2": "endOpacity",
}
# Efeito antigo do After -> efeito do editor + parâmetros (sufixo antigo -> novo).
_EFEITOS = {
    "ADBE Easy Levels": ("ADBE Easy Levels2", {"0001": "0001", "0003": "0002", "0004": "0003", "0005": "0004",
                                               "0006": "0005", "0007": "0006", "0008": "0007", "0009": "0008"}),
}

_INTERP = {6612: "KeyframeInterpolationType.LINEAR", 6613: "KeyframeInterpolationType.BEZIER", 6614: "KeyframeInterpolationType.HOLD"}


def _enum(cls, v):
    """Nome do enum do After (o editor numera alguns enums em outra ordem: usar sempre o NOME)."""
    try:
        return cls(int(v)).name
    except Exception:
        return None


def _js(v) -> str:
    """Valor Python -> literal JavaScript."""
    if isinstance(v, bool):
        return "true" if v else "false"
    if v is None:
        return "null"
    if isinstance(v, (int, float)):
        if isinstance(v, float) and (math.isnan(v) or math.isinf(v)):
            return "0"
        r = round(float(v), 6)
        return str(int(r)) if r == int(r) and abs(r) < 1e15 else repr(r)
    if isinstance(v, str):
        return json.dumps(v, ensure_ascii=False)
    if isinstance(v, (list, tuple)):
        return "[" + ",".join(_js(x) for x in v) + "]"
    return json.dumps(str(v), ensure_ascii=False)


def _nome_tipo(o) -> str:
    return type(o).__name__


def _tem_valor(p) -> bool:
    """Parâmetro com valor (não marcador de grupo nem desenho do efeito)."""
    try:
        t = p.property_value_type
        return t is None or getattr(t, "name", "") != "NO_VALUE"
    except Exception:
        return True


def _eh_grupo(p) -> bool:
    return hasattr(p, "properties") and not hasattr(p, "keyframes")


class Conversor:
    def __init__(self, proj, nome_arquivo: str):
        self.proj = proj
        self.nome = nome_arquivo
        self.L: list[str] = []
        self.n = 0
        self.avisos: list[str] = []
        self.fontes: list[str] = []
        self.trechos: list = []

    def v(self) -> str:
        self.n += 1
        return f"v{self.n}"

    def w(self, s: str) -> None:
        self.L.append(s)

    # ------------------------------------------------------------------ itens
    def itens(self) -> None:
        raiz = self.proj.root_folder
        pastas, arquivos, comps = [], [], []

        def andar(pasta):
            for it in pasta.items:
                t = _nome_tipo(it)
                if t == "FolderItem":
                    pastas.append(it)
                    andar(it)
                elif t == "CompItem":
                    comps.append(it)
                elif t == "FootageItem":
                    arquivos.append(it)

        andar(raiz)
        self.raiz_id = getattr(raiz, "id", None)

        def pai(it):
            p = it.parent_folder
            return "RAIZ" if p is None or p is raiz else f"IT[{_js(p.id)}]"

        for f in pastas:
            self.w(f"IT[{_js(f.id)}]=P.items.addFolder({_js(f.name)});IT[{_js(f.id)}].label={_js(int(f.label))};")
        for f in pastas:
            self.w(f"IT[{_js(f.id)}].parentFolder={pai(f)};")
        for a in arquivos:
            src = a.main_source
            ts = _nome_tipo(src)
            dur = float(getattr(a, "duration", 0) or 0)
            fps = float(getattr(a, "frame_rate", 0) or 0)
            w, h = int(getattr(a, "width", 0) or 0), int(getattr(a, "height", 0) or 0)
            if ts == "SolidSource":
                cor = list(src.color)[:3]
                self.w(f"SOL[{_js(a.id)}]={{nome:{_js(a.name)},cor:{_js(cor)},w:{w},h:{h},par:{_js(a.pixel_aspect)},pai:{pai(a)}}};")
                continue
            caminho = getattr(src, "file", None) or ""
            camada = getattr(src, "layer_name", None) if ts == "FileSource" else None
            self.w(f"ARQ({_js(a.id)},{_js(a.name)},{_js(caminho)},{_js(camada)},{w},{h},{_js(fps)},{_js(dur)},{pai(a)});")
        for c in comps:
            bg = list(c.bg_color)[:3] if getattr(c, "bg_color", None) is not None else [0, 0, 0]
            self.w(
                f"IT[{_js(c.id)}]=P.items.addComp({_js(c.name)},{int(c.width)},{int(c.height)},{_js(c.pixel_aspect)},{_js(c.duration)},{_js(c.frame_rate)});"
                f"T(function(){{IT[{_js(c.id)}].name={_js(c.name)};}});"
                f"COMP({_js(c.id)},{pai(c)},{_js(bg)},{_js(c.display_start_time)},{_js(c.work_area_start)},{_js(c.work_area_duration)},{_js(int(c.label))},{_js(self._mb(c))});"
            )
        self.comps = comps

    @staticmethod
    def _mb(c):
        try:
            return [bool(c.motion_blur), float(c.shutter_angle), float(c.shutter_phase), bool(getattr(c, "frame_blending", False))]
        except Exception:
            return None

    # ----------------------------------------------------------------- camadas
    def camadas(self) -> None:
        for c in self.comps:
            ls = list(c.layers)
            self.w(f"C=IT[{_js(c.id)}];")
            # O add põe no topo: de baixo para cima mantém a ordem do After.
            for l in reversed(ls):
                self.camada(c, l)
        # Pais e mates depois de todas as camadas existirem.
        for c in self.comps:
            for l in c.layers:
                ref = f"LY[{_js(f'{c.id}_{l.id}')}]"
                par = getattr(l, "parent", None)
                if par is not None:
                    # sem compensar: os valores de posição/escala/rotação já são os do After, relativos ao pai
                    # (`.parent =` recalcula para a camada não pular e entorta tudo que tem pai)
                    self.w(f"T(function(){{var _p=LY[{_js(f'{c.id}_{par.id}')}];if({ref}.setParentWithJump){{{ref}.setParentWithJump(_p);}}else{{{ref}.parent=_p;}}}},'pai de '+{_js(l.name)});")
                tm = getattr(l, "track_matte_layer", None)
                tt = getattr(l, "track_matte_type", None)
                nt = _enum(TrackMatteType, tt) if tt is not None else None
                if tm is not None and nt and nt != "NO_TRACK_MATTE":
                    self.w(f"T(function(){{{ref}.setTrackMatte(LY[{_js(f'{c.id}_{tm.id}')}],TrackMatteType[{_js(nt)}]);}},'mate de '+{_js(l.name)});")
                    # o editor desliga a camada do fosco ao ligar o fosco; no After novo ela pode ficar ligada
                    if getattr(tm, "enabled", False):
                        self.w(f"T(function(){{LY[{_js(f'{c.id}_{tm.id}')}].enabled=true;}},'fosco ligado');")
        # travar por último (camada travada não aceita mudança)
        for c in self.comps:
            for l in c.layers:
                if getattr(l, "locked", False):
                    self.w(f"T(function(){{LY[{_js(f'{c.id}_{l.id}')}].locked=true;}},'travar');")

    def camada(self, c, l) -> None:
        try:
            self.fps = float(c.frame_rate) or 30.0
        except Exception:
            self.fps = 30.0
        t = _nome_tipo(l)
        ref = f"LY[{_js(f'{c.id}_{l.id}')}]"
        src = getattr(l, "source", None)
        nome = l.name
        if t == "TextLayer":
            self.w(f"L=C.layers.addText('');")
        elif t == "ShapeLayer":
            self.w("L=C.layers.addShape();")
        elif t == "CameraLayer":
            self.w(f"L=C.layers.addCamera({_js(nome)},[{c.width / 2},{c.height / 2}]);")
        elif t == "LightLayer":
            self.w(f"L=C.layers.addLight({_js(nome)},[{c.width / 2},{c.height / 2}]);")
        elif getattr(l, "null_layer", False):
            self.w("L=C.layers.addNull();")
        elif src is not None and _nome_tipo(src) == "FootageItem" and _nome_tipo(src.main_source) == "SolidSource":
            self.w(f"L=SOLIDA(C,{_js(src.id)});")
        elif src is not None:
            self.w(f"L=FONTE(C,{_js(src.id)},{_js(nome)});")
        else:
            self.avisos.append(f"camada sem origem: {nome}")
            self.w("L=C.layers.addNull();")
        self.w(f"{ref}=L;")
        props = []
        for k, js in (("name", "name"), ("enabled", "enabled"), ("shy", "shy"), ("solo", "solo"),
                      ("three_d_layer", "threeDLayer"), ("adjustment_layer", "adjustmentLayer"),
                      ("motion_blur", "motionBlur"), ("collapse_transformation", "collapseTransformation"),
                      ("guide_layer", "guideLayer"), ("audio_enabled", "audioEnabled"),
                      ("preserve_transparency", "preserveTransparency")):
            try:
                val = getattr(l, k)
            except Exception:
                continue
            if val is None:
                continue
            if k == "name" or val:
                props.append(f"L.{js}={_js(val)}")
            elif k in ("enabled", "audio_enabled"):
                props.append(f"L.{js}=false")
        try:
            props.append(f"L.label={_js(int(l.label))}")
        except Exception:
            pass
        try:
            ao = _enum(AutoOrientType, l.auto_orient)
            if ao and ao != "NO_AUTO_ORIENT":
                props.append(f"L.autoOrient=EN(AutoOrientType,{_js(ao)})")
        except Exception:
            pass
        nb = _enum(BlendingMode, getattr(l, "blending_mode", 5212))
        if nb and nb != "NORMAL":
            props.append(f"L.blendingMode=EN(BlendingMode,{_js(nb)})")
        for p in props:
            self.w(f"T(function(){{{p};}},{_js(nome)});")
        # Tempo: início, velocidade e corte (nessa ordem, como no After).
        try:
            st, stretch, i, o = float(l.start_time), float(getattr(l, "stretch", 100) or 100), float(l.in_point), float(l.out_point)
            if i > o:
                i, o = o, i  # camada ao contrário (velocidade negativa): o py-aep dá a ponta de depois como "in"
            self.w(f"TEMPO(L,{_js(st)},{_js(stretch)},{_js(i)},{_js(o)});")
        except Exception as e:
            self.avisos.append(f"tempo de {nome}: {e}")
        try:
            if getattr(l, "time_remap_enabled", False):
                self.w("T(function(){L.timeRemapEnabled=true;},'remapear tempo');")
        except Exception:
            pass
        self.e3d = bool(getattr(l, "three_d_layer", False))
        for g in l.properties:
            self.grupo_raiz(g)
        if t == "TextLayer":
            pass

    # ------------------------------------------------------------- propriedades
    def grupo_raiz(self, g) -> None:
        mn = g.match_name
        if mn in _IGNORAR or (mn in _SO_3D and not self.e3d):
            return
        if not _eh_grupo(g):
            self.prop("L", g)
            return
        if mn == "ADBE Layer Styles":
            self.estilos(g)
            return
        var = self.v()
        corpo_ini = len(self.L)
        self.w(f"var {var}=G(L,{_js(mn)});if({var}){{")
        self.filhos(var, g)
        if len(self.L) == corpo_ini + 1:
            self.L.pop()
            return
        self.w("}")

    def estilos(self, g) -> None:
        """Estilos de camada (Sombra projetada, Sobreposição de cor...): o editor tem os mesmos, com
        os mesmos nomes de propriedade do After; cada propriedade vai pelo nome."""
        for s in g.properties:
            try:
                if not _eh_grupo(s) or s.match_name == "ADBE Blend Options Group" or not getattr(s, "enabled", False):
                    continue
            except Exception:
                continue
            ident = _ESTILOS.get(s.match_name)
            if not ident:
                self.avisos.append(f"estilo de camada {s.name}")
                continue
            v2 = self.v()
            self.w(f"var {v2}=ESTILO(L,{_js(ident)},{_js(s.name)});if({v2}){{")
            for p in s.properties:
                if not _eh_grupo(p):
                    self._conv = _conv_estilo_ed
                    try:
                        self.prop(v2, p, por_nome=True)
                    finally:
                        self._conv = None
            self.w("}")
            ligou = True
        # Ângulo/altitude da luz global (Opções de mesclagem): sombra/chanfro com "usar luz global" seguem ela;
        # sem isso o editor ficava com 120° e a sombra ia para outro lado
        if locals().get("ligou"):
            try:
                bo = g.property("ADBE Blend Options Group")
                for mn_ae, mn_ed in (("ADBE Global Angle2", "globalLightAngle"), ("ADBE Global Altitude2", "globalLightAltitude")):
                    q = bo.property(mn_ae)
                    if q is not None and not list(q.keyframes or []):
                        self.w(f"T(function(){{var b=G(G(L,'ADBE Layer Styles'),'blendingOptions');if(b)P_(b,{_js(mn_ed)}).setValue({_js(float(q.value))});}},'luz global');")
                # Mesclagem avançada: "Opacidade do preenchimento" 0 = só o estilo aparece (texto vazado com brilho)
                av = bo.property("ADBE Adv Blend Group")
                for mn_ae, mn_ed, padrao in _MESCLA_AVANCADA:
                    q = av.property(mn_ae) if av is not None else None
                    if q is None or list(q.keyframes or []) or _igual(q.value, padrao):
                        continue
                    self.w(f"T(function(){{var b=G(G(G(L,'ADBE Layer Styles'),'blendingOptions'),'advancedBlending');if(b)P_(b,{_js(mn_ed)}).setValue({_js(float(q.value))});}},'mesclagem avançada');")
            except Exception:
                pass

    def filhos(self, var: str, g) -> None:
        # Posição X/Y/Z separadas só valem com "Separar dimensões" ligado (senão o After nem lê).
        separadas = set()
        for p in g.properties:
            try:
                if not _eh_grupo(p) and getattr(p, "dimensions_separated", False):
                    separadas.add(p.match_name)
            except Exception:
                pass
        indexado = False
        try:
            indexado = int(g.property_type) == 6214
        except Exception:
            pass
        # Efeito: o editor agrupa os parâmetros e alguns efeitos de terceiros têm outro nome interno.
        # Cada parâmetro com valor leva a posição dele (o editor acha pela posição se não achar pelo nome).
        efeito = {}
        try:
            pai = g.parent_property
            if pai is not None and pai.match_name == "ADBE Effect Parade":
                for p in g.properties:
                    if not _eh_grupo(p) and _tem_valor(p):
                        efeito[p.match_name] = len(efeito)
        except Exception:
            efeito = {}
        self.efeito_atual = (efeito, len(efeito)) if efeito else None
        for p in g.properties:
            mn = p.match_name
            if mn in _IGNORAR or (mn in _SO_3D and not self.e3d):
                continue
            if "_" in mn and mn.rsplit("_", 1)[1] in ("0", "1", "2") and mn.rsplit("_", 1)[0] not in separadas:
                continue
            if _eh_grupo(p):
                v2 = self.v()
                ini = len(self.L)
                if indexado:
                    self.w(f"var {v2}=ADD({var},{_js(_EFEITOS[mn][0] if mn in _EFEITOS else mn)});if({v2}){{")
                    try:
                        if p.name and getattr(p, "is_name_set", False):
                            self.w(f"T(function(){{{v2}.name={_js(p.name)};}});")
                    except Exception:
                        pass
                    try:
                        if not p.enabled:
                            self.w(f"T(function(){{{v2}.enabled=false;}});")
                    except Exception:
                        pass
                    if mn == "ADBE Mask Atom":
                        mm = _enum(MaskMode, getattr(p, "mask_mode", 6813))
                        if mm and mm != "ADD":
                            self.w(f"T(function(){{{v2}.maskMode=EN(MaskMode,{_js(mm)});}},'máscara');")
                        if getattr(p, "inverted", False):
                            self.w(f"T(function(){{{v2}.inverted=true;}},'máscara');")
                else:
                    self.w(f"var {v2}=G({var},{_js(mn)});if({v2}){{")
                self.filhos(v2, p)
                if not indexado and len(self.L) == ini + 1:
                    self.L.pop()
                    continue
                self.w("}")
            else:
                if not _tem_valor(p):
                    continue
                if g.match_name in _EFEITOS:
                    novo, mapa = _EFEITOS[g.match_name]
                    suf = mn.rsplit("-", 1)[-1]
                    if suf in mapa:
                        self.prop(var, p, nome=f"{novo}-{mapa[suf]}")
                    continue
                self.prop(var, p, efeito=(efeito[mn], len(efeito)) if mn in efeito else None)

    def curvas(self, var, p) -> None:
        """Curvas: o After guarda as 5 curvas (RGB, vermelho, verde, azul, alfa) num dado próprio; o editor tem
        uma propriedade de texto por curva ("x,y x,y", 0..1). Antes as curvas não entravam (correção de cor
        sumia)."""
        try:
            cv = p.value
            canais = cv.channels
        except Exception:
            return
        for i, nome in enumerate(("rgb", "red", "green", "blue", "alpha")):
            ch = canais.get(nome)
            if ch is None or ch.is_identity:
                continue
            try:
                if cv.uses_points:
                    pts = list(ch.points)
                else:
                    m = list(ch.map)
                    pts = [(x, m[x]) for x in range(0, 256, 17)] + [(255, m[255])]
            except Exception:
                continue
            txt = " ".join(f"{round(x / 255, 4)},{round(y / 255, 4)}" for x, y in pts)
            self.w(f"T(function(){{var q=FUNDO({var},{_js('ADBE CurvesCustom-%04d' % (i + 2))},0);if(q)__call('prop.set',q.__ref({{value:{_js(txt)}}}));}},'curvas');")

    def valor(self, p, v):
        """Valor de propriedade -> JavaScript (Shape, TextDocument, cor, número...)."""
        if getattr(self, "_conv", None):
            v = self._conv(p, v)
        if getattr(p, "match_name", None) in _ESCALA_AE and isinstance(v, (int, float)) and not isinstance(v, bool):
            v = round(float(v) / _ESCALA_AE[p.match_name], 4)
        tn = _nome_tipo(v)
        if tn == "Shape":
            return f"SH({_js(v.vertices)},{_js(v.in_tangents)},{_js(v.out_tangents)},{_js(bool(v.closed))})"
        if tn == "TextDocument":
            return self.texto(v)
        if tn == "Gradient":
            return self.gradiente(v)
        if tn in ("MarkerValue", "Curves"):
            return None
        # lista do After a partir de 0 (Projeta/Aceita sombras, Caminho do texto): no editor, a partir de 1
        if (isinstance(v, (int, float)) and not isinstance(v, bool)
                and str(getattr(p, "match_name", "") or "") in _DE_ZERO):
            return _js(v + 1)
        if isinstance(v, (int, float, list, tuple)):
            return _js(list(v) if isinstance(v, tuple) else v)
        return None

    def gradiente(self, g):
        """Gradiente (Sobreposição de gradiente, preenchimento de forma): paradas de cor e de opacidade."""
        try:
            cores = [[float(c.offset), float(c.midpoint), [float(x) for x in list(c.color)[:3]]] for c in g.color_stops]
            alfas = [[float(a.offset), float(a.midpoint), float(a.alpha)] for a in g.alpha_stops]
        except Exception:
            return None
        return f"GR({_js(cores)},{_js(alfas)})"

    def texto(self, d) -> str:
        o = {}
        for k, js in (("text", "text"), ("font", "font"), ("font_size", "fontSize"), ("fill_color", "fillColor"),
                      ("stroke_color", "strokeColor"), ("apply_fill", "applyFill"), ("apply_stroke", "applyStroke"),
                      ("stroke_width", "strokeWidth"), ("stroke_over_fill", "strokeOverFill"), ("tracking", "tracking"),
                      ("leading", "leading"), ("auto_leading", "autoLeading"), ("faux_bold", "fauxBold"),
                      ("faux_italic", "fauxItalic"), ("horizontal_scale", "horizontalScale"),
                      ("vertical_scale", "verticalScale"), ("baseline_shift", "baselineShift"),
                      ("box_text", "boxText"), ("box_text_size", "boxTextSize"), ("box_text_pos", "boxTextPos")):
            try:
                val = getattr(d, k)
            except Exception:
                continue
            if val is None:
                continue
            if isinstance(val, tuple):
                val = list(val)
            if hasattr(val, "__iter__") and not isinstance(val, (str, list)):
                try:
                    val = list(val)
                except Exception:
                    continue
            o[js] = val
        if isinstance(o.get("font"), str) and o["font"] not in self.fontes:
            self.fontes.append(o["font"])
        try:
            j = _enum(ParagraphJustification, d.justification)
            if j:
                o["justification"] = j
        except Exception:
            pass
        try:
            caps = d.all_caps
            if caps:
                o["allCaps"] = True
        except Exception:
            pass
        self.trechos = self._trechos(d)
        return "TD(" + _js_obj(o) + ")"

    def _trechos(self, d) -> list:
        """Trechos do texto com estilo próprio (fonte, tamanho, cor... diferentes na mesma camada)."""
        try:
            from py_aep.cos.cos import run_spans

            spans = run_spans(d._doc, "6", "6")
            fontes = d._fonts
        except Exception:
            return []
        if len({(st.get("0"), st.get("1"), str(st.get("53")), st.get("8"), st.get("2"), st.get("3")) for _, _, st in spans}) < 2:
            return []
        n = len(d.text)
        out = []
        for a, b, st in spans:
            a, b = min(a, n), min(b, n)
            if b <= a:
                continue
            o = {"range": [a, b]}
            i = st.get("0")
            if isinstance(i, int) and 0 <= i < len(fontes):
                try:
                    o["font"] = fontes[i].post_script_name
                    if o["font"] not in self.fontes:
                        self.fontes.append(o["font"])
                except Exception:
                    pass
            if isinstance(st.get("1"), (int, float)):
                o["size"] = float(st["1"])
            if isinstance(st.get("8"), (int, float)):
                o["tracking"] = float(st["8"])
            for k, js in (("2", "fauxBold"), ("3", "fauxItalic")):
                if isinstance(st.get(k), bool):
                    o[js] = st[k]
            for k, js in (("53", "fill"), ("54", "stroke")):
                try:
                    argb = st.get(k)["0"]["1"]
                    o[js] = [float(argb[1]), float(argb[2]), float(argb[3]), 1]
                except Exception:
                    pass
            out.append(o)
        return out

    def prop(self, var: str, p, por_nome: bool = False, efeito=None, nome=None) -> None:
        mn = p.match_name
        if mn == "ADBE CurvesCustom-0001":
            self.curvas(var, p)
            return
        if mn in _IGNORAR:
            return
        try:
            kfs = list(p.keyframes or [])
        except Exception:
            kfs = []
        try:
            ex = p.expression or ""
        except Exception:
            ex = ""
        try:
            mod = bool(p.is_modified)
        except Exception:
            mod = True
        if not kfs and not ex and not mod:
            # o py-aep não marca gradiente como mudado: confere pelo tipo
            try:
                mod = _nome_tipo(p.value) == "Gradient"
            except Exception:
                mod = False
        if not kfs and not ex and not mod:
            return
        try:
            sep = bool(getattr(p, "dimensions_separated", False))
        except Exception:
            sep = False
        ed = p.name if por_nome else (nome or _NOMES.get(mn, mn))
        alvo = f"P_({var},{_js(ed)})" if efeito is None else f"PE({var},{_js(_param_ed(mn))},{efeito[0]},{efeito[1]})"
        linhas = []
        if sep:
            linhas.append(f"p.dimensionsSeparated=true;")
        elif kfs:
            tempos, vals = [], []
            ok = True
            for k in kfs:
                try:
                    vv = self.valor(p, k.value)
                except Exception:
                    vv = None
                if vv is None:
                    ok = False
                    break
                tempos.append(_js(k.time))
                vals.append(vv)
            if ok:
                # duas chaves no MESMO quadro (o After guarda "corte" como 10.349 e 10.35): o editor guarda por
                # quadro e juntava as duas, e a opacidade passava a cair devagar por 9 s em vez de cortar. A de
                # antes vai para o quadro anterior (o corte fica com 1 quadro)
                # Se o quadro de antes já tem chave (várias chaves por quadro, ex. "glitch" com chaves congeladas a
                # cada 0,003 s), a de antes sai: num quadro só a última aparece, e empurrar todas para trás atrasava
                # a animação inteira
                fps = getattr(self, "fps", 30.0) or 30.0
                fr = [round(float(k.time) * fps) for k in kfs]
                sai = set()
                for i in range(len(fr) - 2, -1, -1):
                    if fr[i] >= fr[i + 1]:
                        livre = fr[i + 1] - 1
                        if i == 0 or livre > fr[i - 1]:
                            fr[i] = livre
                            tempos[i] = _js(round(livre / fps, 6))
                        else:
                            sai.add(i)
                            fr[i] = fr[i + 1]
                if sai:
                    kfs = [k for j, k in enumerate(kfs) if j not in sai]
                    tempos = [t for j, t in enumerate(tempos) if j not in sai]
                    vals = [v for j, v in enumerate(vals) if j not in sai]
                ei, eo, ii, io, si, so, fl = [], [], [], [], [], [], []
                for k in kfs:
                    ii.append(int(k.in_interpolation_type))
                    io.append(int(k.out_interpolation_type))
                    try:
                        ei.append([[e.speed, e.influence] for e in k.in_temporal_ease])
                        eo.append([[e.speed, e.influence] for e in k.out_temporal_ease])
                    except Exception:
                        ei.append(None)
                        eo.append(None)
                    try:
                        a, b = k.in_spatial_tangent, k.out_spatial_tangent
                        si.append(list(a) if a is not None else None)
                        so.append(list(b) if b is not None else None)
                    except Exception:
                        si.append(None)
                        so.append(None)
                    f = 0
                    for bit, nome in ((1, "roving"), (2, "temporal_continuous"), (4, "temporal_auto_bezier"),
                                      (8, "spatial_continuous"), (16, "spatial_auto_bezier")):
                        try:
                            if getattr(k, nome):
                                f |= bit
                        except Exception:
                            pass
                    fl.append(f)
                linhas.append(
                    f"K(p,[{','.join(tempos)}],[{','.join(vals)}],{_js(ii)},{_js(io)},{_js(ei)},{_js(eo)},{_js(si)},{_js(so)},{_js(fl)});"
                )
                if mn == "ADBE Time Remapping":
                    # ligar o remapear cria 2 chaves (rampa 1:1); com 1 chave só no After (quadro congelado) a 2ª
                    # ficava e a precomp voltava a tocar
                    linhas.insert(len(linhas) - 1, "T(function(){while(p.numKeys>0)p.removeKey(1);},'chaves do remapear');")
            else:
                self.avisos.append(f"keyframes de {p.name} ({mn})")
        elif mod:
            self.trechos = []
            try:
                vv = self.valor(p, p.value)
            except Exception:
                vv = None
            if vv is not None:
                linhas.append(f"SV(p,{vv});")
                if self.trechos:
                    linhas.append(f"TRECHOS(L,{_js_lista_obj(self.trechos)});")
                self.trechos = []
        if ex:
            linhas.append(f"p.expression={_js(ex)};")
            try:
                if not p.expression_enabled:
                    linhas.append("p.expressionEnabled=false;")
            except Exception:
                pass
        if linhas:
            self.w(f"T(function(){{var p={alvo};if(!p)return;{''.join(linhas)}}},{_js(mn)});")

    # ---------------------------------------------------------------- tudo
    def gerar(self) -> str:
        self.itens()
        self.camadas()
        corpo = "\n".join(self.L)
        rev = {}
        for (pai, ed), ae in _NOMES_EDITOR.items():
            rev.setdefault(ae, ed)
        return PRELUDIO.replace("__NOME__", _js(self.nome)).replace("__REV__", json.dumps(rev, ensure_ascii=False)) + corpo + "\n" + FIM


def _js_lista_obj(l: list) -> str:
    return "[" + ",".join(_js_obj(o) for o in l) + "]"


def _js_obj(o: dict) -> str:
    return "{" + ",".join(f"{json.dumps(k)}:{_js(v)}" for k, v in o.items()) + "}"


PRELUDIO = r"""(function(){
var P=app.project,AV=[],FALTA=[],IT={},SOL={},LY={},C=null,L=null;
app.beginUndoGroup("Importar projeto do After");
var RAIZ=P.items.addFolder(__NOME__);
function T(f,o){try{f();}catch(e){AV.push((o?o+': ':'')+(e&&e.message?e.message:e));}}
// sem o grupo de áudio = camada sem som (ou arquivo que faltou): não é aviso
// nomes que o editor guarda diferente do After (avançado do seletor de texto, mais opções, afunilamento) e as
// propriedades do animador de texto, que no After e no editor só existem depois de "Adicionar" (opacidade,
// posição, escala, desfoque...): sem isso o animador entrava vazio e o texto aparecia inteiro
var REV=__REV__;
var NDX={'ADBE Text Position ND':'ADBE Text Position 3D','ADBE Text Scale ND':'ADBE Text Scale 3D','ADBE Text Anchor Point ND':'ADBE Text Anchor Point 3D','ADBE Text Rotation ND':'ADBE Text Rotation'};
function ALT(g,m){var r=null;if(REV[m]){try{r=g.property(REV[m]);}catch(e){}}
 if(!r){var gm='';try{gm=g.matchName;}catch(e){}if(gm==='ADBE Text Animator Properties'){var m2=NDX[m]||m;try{r=g.property(m2);}catch(e){}if(!r){try{r=g.addProperty(m2);}catch(e){}}}}
 return r;}
function G(g,m){var r=null;try{r=g.property(m);}catch(e){}if(!r)r=ALT(g,m);if(!r&&m!=='ADBE Audio Group')AV.push('sem '+m);return r;}
function ADD(g,m){var r=null;try{r=g.addProperty(m);}catch(e){AV.push('sem '+m+' ('+(e&&e.message?e.message:e)+')');return null;}if(!r)AV.push('sem '+m);return r;}
// propriedade pelo nome interno; o editor agrupa alguns parâmetros de efeito (o After deixa soltos):
// procura também dentro dos grupos. Marcador de grupo do After (sem valor) não é aviso.
function FUNDO(g,m,n){if(n>3)return null;var t=0;try{t=g.numProperties;}catch(e){return null;}
 for(var i=1;i<=t;i++){var c=null;try{c=g.property(i);}catch(e){continue;}if(!c)continue;
  try{if(c.matchName===m)return c;}catch(e){}try{if(c.propertyType!==PropertyType.PROPERTY){var r=FUNDO(c,m,n+1);if(r)return r;}}catch(e){}}return null;}
// parâmetro de efeito: pelo nome interno; se não achar, pela posição entre os parâmetros com valor
// (mesma quantidade no After e no editor)
function VALS(g,o){var t=0;try{t=g.numProperties;}catch(e){return o;}for(var i=1;i<=t;i++){var c=null;try{c=g.property(i);}catch(e){continue;}if(!c)continue;
 var k=0;try{k=c.propertyType;}catch(e){}if(k===PropertyType.PROPERTY)o.push(c);else VALS(c,o);}return o;}
function PE(g,m,i,n){var r=null;try{r=g.property(m);}catch(e){}if(!r)r=FUNDO(g,m,0);
 if(r){try{if(r.propertyType===PropertyType.PROPERTY)return r;}catch(e){return r;}}
 if(!g.__vals)g.__vals=VALS(g,[]);if(g.__vals.length===n)return g.__vals[i];AV.push('sem '+m);return null;}
function P_(g,m){var r=null;try{r=g.property(m);}catch(e){}if(!r)r=ALT(g,m);if(!r)r=FUNDO(g,m,0);if(!r){AV.push('sem '+m);return null;}
 try{if(r.propertyType!==PropertyType.PROPERTY)return null;}catch(e){}return r;}
function SH(v,i,o,c){var s=new Shape();s.vertices=v;s.inTangents=i;s.outTangents=o;s.closed=c;return s;}
function ESTILO(l,id,nome){try{__call("layer.style.add",l.__p({style:id}));}catch(e){AV.push('estilo '+nome+': '+(e&&e.message?e.message:e));return null;}
 var s=G(l,'ADBE Layer Styles');if(!s)return null;var g=null;try{g=s.property(nome);}catch(e){}if(!g)AV.push('estilo '+nome);return g;}
function TRECHOS(l,t){for(var i=0;i<t.length;i++){var o=t[i];T(function(){__call("layer.setText",l.__p1(o));},'estilo do texto');}}
function SV(p,v){if(v&&v.t==="Gradient"){__call("prop.set",p.__ref({value:v}));return;}
 if(typeof v==='number'){var a;try{a=p.value;}catch(e){}if(typeof a==='string')return;}p.setValue(v);
 // texto: o editor liga o contorno sozinho quando a largura vem junto; o After guarda largura com contorno desligado
 if(v instanceof TextDocument&&v.__semContorno){T(function(){var d=p.value;if(d.applyStroke){d.applyStroke=false;p.setValue(d);}},'contorno do texto');}}
function GR(c,a){
 // paradas do After [posição, meio, cor/alfa] -> gradiente do editor; o "meio" fora de 50% vira uma parada a mais
 function mist(x,y,t){if(typeof x==='number')return x+(y-x)*t;var r=[];for(var i=0;i<x.length;i++)r.push(x[i]+(y[i]-x[i])*t);return r;}
 function paradas(l){var o=[];for(var i=0;i<l.length;i++){o.push([l[i][0],l[i][2]]);
  if(i+1<l.length&&Math.abs(l[i][1]-0.5)>0.01){var p=l[i][0]+(l[i+1][0]-l[i][0])*l[i][1];o.push([p,mist(l[i][2],l[i+1][2],0.5)]);}}return o;}
 var cs=paradas(c).map(function(x){return [x[0],[x[1][0],x[1][1],x[1][2],1]];});
 return {t:"Gradient",v:{colors:cs,opacities:paradas(a)}};}
function EN(e,n){if(e[n]===undefined)throw new Error('sem '+n);return e[n];}
function TD(o){if(o.applyStroke===false){o.strokeWidth=undefined;delete o.strokeWidth;}var d=new TextDocument(o.text||'');if(o.boxText&&o.boxTextSize)T(function(){d.boxText=true;d.boxTextSize=o.boxTextSize;},'caixa de texto');
 for(var k in o){if(k==='text'||k==='boxTextSize'||k==='boxTextPos'||k==='boxText')continue;try{d[k]=k==='justification'?EN(ParagraphJustification,o[k]):o[k];}catch(e){AV.push('texto '+k+': '+(e&&e.message?e.message:e));}}if(o.applyStroke===false)d.__semContorno=true;return d;}
function ARQ(id,nome,cam,camada,w,h,fps,dur,pai){var it=null;
 try{var a={paths:[cam]};if(camada!==null&&camada!==undefined)a.layer=camada;var r=__call("file.import",a);
  if(r&&r.items&&r.items.length&&!(r.errors&&r.errors.length))it=__item(r.items[0]);}catch(e){}
 if(!it){try{it=P.importPlaceholder(nome,w||1920,h||1080,fps||30,dur||10800);}catch(e){}FALTA.push(cam);
  // o editor avisa na janela de arquivos ausentes (com o caminho de onde estava)
  if(it)T(function(){it.comment="Arquivo ausente: "+cam;});}
 if(it){T(function(){it.name=nome;});T(function(){it.parentFolder=pai;});IT[id]=it;}}
function COMP(id,pai,bg,ds,was,wad,lab,mb){var c=IT[id];if(mb){T(function(){c.motionBlur=!!mb[0];});T(function(){c.shutterAngle=mb[1];});T(function(){c.shutterPhase=mb[2];});if(mb.length>3)T(function(){c.frameBlending=!!mb[3];});}T(function(){c.parentFolder=pai;});T(function(){c.bgColor=bg;});
 if(ds)T(function(){c.displayStartTime=ds;});T(function(){c.workAreaStart=was;c.workAreaDuration=wad;});T(function(){c.label=lab;});}
function SOLIDA(c,id){var s=SOL[id];if(IT[id])return c.layers.add(IT[id]);
 var l=c.layers.addSolid(s.cor,s.nome,s.w||c.width,s.h||c.height,s.par||1);IT[id]=l.source;T(function(){IT[id].parentFolder=s.pai;});return l;}
function FONTE(c,id,nome){if(IT[id])return c.layers.add(IT[id]);AV.push('origem não encontrada: '+nome);return c.layers.addNull();}
function TEMPO(l,st,str,i,o){T(function(){l.startTime=st;});if(str!==100)T(function(){l.stretch=str;});T(function(){l.inPoint=i;});T(function(){l.outPoint=o;});}
function K(p,t,v,ii,io,ei,eo,si,so,fl){
 p.setValuesAtTimes(t,v);
 for(var k=0;k<t.length;k++){var n=k+1;
  if(ei[k]&&eo[k]){try{
   var a=[],b=[];for(var j=0;j<ei[k].length;j++){a.push(new KeyframeEase(ei[k][j][0],Math.max(0.1,Math.min(100,ei[k][j][1]))));}
   for(var j2=0;j2<eo[k].length;j2++){b.push(new KeyframeEase(eo[k][j2][0],Math.max(0.1,Math.min(100,eo[k][j2][1]))));}
   p.setTemporalEaseAtKey(n,a,b);}catch(e){}}
  // tipo DEPOIS da suavização: no editor a suavização vira Bezier (chave HOLD/LINEAR do After voltava Bezier)
  try{p.setInterpolationTypeAtKey(n,ii[k],io[k]);}catch(e){}
  if(si[k]&&so[k]){try{p.setSpatialTangentsAtKey(n,si[k],so[k]);}catch(e){}}
  try{if(fl[k]&2)p.setTemporalContinuousAtKey(n,true);if(fl[k]&4)p.setTemporalAutoBezierAtKey(n,true);
   if(fl[k]&8)p.setSpatialContinuousAtKey(n,true);if(fl[k]&16)p.setSpatialAutoBezierAtKey(n,true);if(fl[k]&1)p.setRovingAtKey(n,true);}catch(e){}
 }}
"""

FIM = r"""app.endUndoGroup();
var comps=[];for(var k in IT){try{if(IT[k] instanceof CompItem)comps.push(IT[k].name);}catch(e){}}
return JSON.stringify({pasta:RAIZ.name,comps:comps.length,faltando:FALTA,avisos:AV});
})();
"""



# Parâmetros de efeito que o editor numera/nomeia diferente do After (conferido 13/11/2026 lado a lado: os
# parâmetros como o After grava nos 10 projetos do dono x os que o editor cria pelo script). Chave = número do
# parâmetro no After (sufixo do matchName), valor = nome interno do parâmetro no editor. Sem esta tabela o
# "Transformar" entrava com a ESCALA na caixa "Escala uniforme" e a OPACIDADE em 0 (o 0009 do After é "usar o
# obturador da comp"), o Ruído fractal com a escala na Evolução etc. Vale nos dois sentidos (abrir e salvar .aep).
# Efeitos CC que o editor guarda pelo nome interno dele (ec.*) -> matchName do After (tirado da tabela de nomes
# do editor, crates/ui-egui/src/i18n/effects.rs). Antes: CC Light Sweep renomeado ("ARCANO Varredura") sumia do .aep.
_EC_AE = {
    "ec.keying.keylight": "Keylight 906",
    "ec.blur.cccross": "CC Cross Blur",
    "ec.blur.ccradial": "CC Radial Blur",
    "ec.blur.ccradialfast": "CC Radial Fast Blur",
    "ec.blur.ccvector": "CC Vector Blur",
    "ec.channel.cccomposite": "CC Composite",
    "ec.color.cccolorneutralizer": "CC Color Neutralizer",
    "ec.color.cccoloroffset": "CC Color Offset",
    "ec.color.cckernel": "CC Kernel",
    "ec.color.cctoner": "CC Toner",
    "ec.distort.ccbender": "CC Bender",
    "ec.distort.ccbendit": "CC Bend It",
    "ec.distort.ccblobbylize": "CC Blobbylize",
    "ec.distort.ccflomotion": "CC Flo Motion",
    "ec.distort.ccgriddler": "CC Griddler",
    "ec.distort.cclens": "CC Lens",
    "ec.distort.ccpageturn": "CC Page Turn",
    "ec.distort.ccpowerpin": "CC Power Pin",
    "ec.distort.ccripplepulse": "CC Ripple Pulse",
    "ec.distort.ccslant": "CC Slant",
    "ec.distort.ccsmear": "CC Smear",
    "ec.distort.ccsplit": "CC Split",
    "ec.distort.ccsplit2": "CC Split 2",
    "ec.distort.cctiler": "CC Tiler",
    "ec.generate.ccgluegun": "CC Glue Gun",
    "ec.generate.cclightburst": "CC Light Burst 2.5",
    "ec.generate.cclightrays": "CC Light Rays",
    "ec.generate.cclightsweep": "CC Light Sweep",
    "ec.generate.ccthreads": "CC Threads",
    "ec.key.ccsimplewireremoval": "CC Simple Wire Removal",
    "ec.perspective.cccylinder": "CC Cylinder",
    "ec.perspective.ccenvironment": "CC Environment",
    "ec.perspective.ccsphere": "CC Sphere",
    "ec.perspective.ccspotlight": "CC Spotlight",
    "ec.sim.ccballaction": "CC Ball Action",
    "ec.sim.ccbubbles": "CC Bubbles",
    "ec.sim.ccdrizzle": "CC Drizzle",
    "ec.sim.cchair": "CC Hair",
    "ec.sim.ccmrmercury": "CC Mr. Mercury",
    "ec.sim.ccparticlesystems2": "CC Particle Systems II",
    "ec.sim.ccparticleworld": "CC Particle World",
    "ec.sim.ccpixelpolly": "CC Pixel Polly",
    "ec.sim.ccrainfall": "CC Rainfall",
    "ec.sim.ccscatterize": "CC Scatterize",
    "ec.sim.ccsnowfall": "CC Snowfall",
    "ec.sim.ccstarburst": "CC Star Burst",
    "ec.stylize.ccblockload": "CC Block Load",
    "ec.stylize.ccburnfilm": "CC Burn Film",
    "ec.stylize.ccglass": "CC Glass",
    "ec.stylize.cchextile": "CC HexTile",
    "ec.stylize.cckaleida": "CC Kaleida",
    "ec.stylize.ccmrsmoothie": "CC Mr. Smoothie",
    "ec.stylize.ccplastic": "CC Plastic",
    "ec.stylize.ccrepetile": "CC RepeTile",
    "ec.stylize.ccthreshold": "CC Threshold",
    "ec.stylize.ccthresholdrgb": "CC Threshold RGB",
    "ec.stylize.ccvignette": "CC Vignette",
    "ec.time.ccforcemotionblur": "CC Force Motion Blur",
    "ec.time.ccwidetime": "CC Wide Time",
    "ec.transition.ccglasswipe": "CC Glass Wipe",
    "ec.transition.ccgridwipe": "CC Grid Wipe",
    "ec.transition.ccimagewipe": "CC Image Wipe",
    "ec.transition.ccjaws": "CC Jaws",
    "ec.transition.cclightwipe": "CC Light Wipe",
    "ec.transition.cclinesweep": "CC Line Sweep",
    "ec.transition.ccradialscalewipe": "CC Radial ScaleWipe",
    "ec.transition.ccscalewipe": "CC Scale Wipe",
    "ec.transition.cctwister": "CC Twister",
    "ec.transition.ccwarpomatic": "CC WarpoMatic",
    "ec.utility.ccoverbrights": "CC Overbrights"
}

_AE_EC = {v: k for k, v in _EC_AE.items()}

# parâmetro que o After guarda em outra escala que o editor: Opacidade da Sombra projetada é 0..255 no After
# (170 = 67%) e 0..100 no editor (entrava 100%, sombra bem mais forte)
_ESCALA_AE = {"ADBE Drop Shadow-0002": 2.55, "ADBE Glo2-0002": 2.55}  # Limite do Brilho também é 0..255 no After

_PARAMS_ED = {
    "ADBE Geometry2": {"0011": "-0003", "0003": "-0004", "0004": "-0005", "0005": "-0006", "0006": "-0007",
                       "0007": "-0008", "0008": "-0009", "0009": "-0010", "0010": "-0011"},
    "ADBE Lens Flare": {"0004": "-0003", "0003": "-0004"},
    "ADBE Roughen Edges": {"0010": "-0002", "0002": "-0003", "0003": "-0004", "0004": "-0005", "0005": "-0006",
                           "0006": "-0007", "0007": "-0008", "0008": "-0009", "0009": "-0010",
                           "0012": "cycleEvolution", "0013": "cycle", "0014": "randomSeed"},
    "ADBE Exposure2": {"0003": "exposure", "0004": "offset", "0005": "gamma",
                       "0008": "redExposure", "0009": "redOffset", "0010": "redGamma",
                       "0013": "greenExposure", "0014": "greenOffset", "0015": "greenGamma",
                       "0018": "blueExposure", "0019": "blueOffset", "0020": "blueGamma", "0022": "-0006"},
    "ADBE Fractal Noise": {"0008": "rotation", "0009": "uniformScaling", "0010": "scale", "0011": "scaleWidth",
                           "0012": "scaleHeight", "0013": "offset", "0031": "perspectiveOffset", "0015": "-0008",
                           "0017": "subInfluence", "0018": "subScaling", "0019": "subRotation", "0020": "subOffset",
                           "0021": "centerSubscale", "0023": "-0010", "0025": "cycleEvolution", "0026": "cycle",
                           "0027": "seed", "0029": "-0012", "0030": "-0013"},
    # 13/11/2026, mais 16 projetos (MOVIES AFTER)
    "ADBE CurvesCustom": {"0002": "-0001"},  # canal; as curvas (0001 no After) vão à parte, Conversor.curvas / _curvas_arbp
    "ADBE Grid": {"0008": "featherWidth", "0009": "featherHeight", "0011": "-0008", "0012": "-0009", "0013": "-0010",
                  "0014": "-0011"},
    "ADBE Turbulent Displace": {"0008": "cycleEvolution", "0009": "cycle", "0010": "randomSeed", "0012": "-0008",
                                "0013": "-0009"},
    "ADBE Extract": {"0002": "-0001", "0003": "-0002", "0004": "-0003", "0005": "-0004", "0006": "-0005", "0007": "-0006"},
    "ADBE Easy Levels2": {"0003": "-0002", "0004": "-0003", "0005": "-0004", "0006": "-0005", "0007": "-0006",
                          "0008": "-0007", "0009": "-0008"},
    "CC Toner": {"0005": "-0001", "0001": "-0002", "0006": "-0003", "0002": "-0004", "0007": "-0005", "0003": "-0006",
                 "0004": "-0007"},
    "Keylight 906": {"0002": "-0001", "0003": "-0002", "0004": "-0003", "0005": "-0004", "0006": "-0005", "0007": "-0006",
                     "0008": "-0007", "0009": "-0008", "0010": "-0009", "0012": "clipBlack", "0013": "clipWhite",
                     "0014": "clipRollback", "0015": "screenShrinkGrow", "0016": "screenSoftness",
                     "0017": "screenDespotBlack", "0018": "screenDespotWhite", "0019": "replaceMethod",
                     "0020": "replaceColour", "0023": "insideMask", "0024": "insideMaskSoftness",
                     "0025": "invertInsideMask", "0026": "insideReplaceMethod", "0027": "insideReplaceColour",
                     "0028": "sourceAlpha", "0031": "outsideMask", "0032": "outsideMaskSoftness",
                     "0033": "invertOutsideMask", "0036": "enableColourCorrection", "0037": "saturation",
                     "0038": "contrast", "0039": "brightness", "0041": "colourSuppression", "0042": "suppressionBalance",
                     "0043": "suppressionAmount", "0046": "colourBalanceHue", "0047": "colourBalanceSaturation",
                     "0052": "enableEdgeColourCorrection", "0053": "edgeHardness", "0054": "edgeSoftness",
                     "0055": "edgeGrow", "0056": "edgeSaturation", "0057": "edgeContrast", "0058": "edgeBrightness",
                     "0060": "edgeColourSuppression", "0061": "edgeSuppressionBalance",
                     "0062": "edgeSuppressionAmount", "0065": "edgeColourBalanceHue",
                     "0066": "edgeColourBalanceSaturation", "0071": "xMethod", "0072": "yMethod",
                     "0073": "edgeColour", "0074": "edgeColourAlpha", "0075": "cropLeft", "0076": "cropRight",
                     "0077": "cropTop", "0078": "cropBottom"},
    "ADBE Camera Lens Blur": {"0003": "irisShape", "0004": "irisRoundness", "0005": "irisAspectRatio",
                              "0006": "irisRotation", "0007": "diffractionFringe", "0010": "blurMapLayer",
                              "0011": "channel", "0012": "placement", "0013": "blurFocalDistance",
                              "0014": "invertBlurMap", "0017": "specularBrightness", "0018": "specularThreshold",
                              "0019": "highlightSaturation", "0021": "-0005", "0022": "-0006"},
}


def _param_ed(mn):
    """matchName do parâmetro no After -> no editor (o mesmo se não estiver na tabela)."""
    base, _, suf = str(mn).rpartition("-")
    alvo = (_PARAMS_ED.get(base) or {}).get(suf)
    if alvo is None:
        return mn
    # efeito que o editor guarda com nome interno próprio (CC Toner = ec.color.cctoner): número no nome dele
    return _AE_EC.get(base, base) + alvo if alvo.startswith("-") else alvo


def _param_ae(efeito, mn_ed):
    """O inverso: parâmetro do editor -> matchName do After (None se o efeito não está na tabela)."""
    t = _PARAMS_ED.get(efeito)
    if not t:
        return None
    for suf, ed in t.items():
        if (efeito + ed if ed.startswith("-") else ed) == mn_ed:
            return f"{efeito}-{suf}"
    if str(mn_ed).startswith(efeito + "-"):
        return mn_ed  # mesmo número nos dois (ex.: 0001 Ponto de ancoragem)
    return None


def converter(caminho: str, nome: str) -> str:
    """Lê o .aep/.aet e devolve JSON {jsx, avisos} (avisos do lado do leitor)."""
    proj = py_aep.parse(caminho).project
    c = Conversor(proj, nome)
    jsx = c.gerar()
    return json.dumps({"jsx": jsx, "avisos": c.avisos, "fontes": c.fontes}, ensure_ascii=False)


if __name__ == "__main__":
    import sys

    r = json.loads(converter(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else sys.argv[1]))
    sys.stdout.write(r["jsx"])
    sys.stderr.write("\n".join(r["avisos"]) + "\n")


# =====================================================================================================
# Editor -> projeto do After (.aep): "Arquivo > Salvar como projeto do After". O painel lê o projeto
# do editor com um script no modelo do After (app.project, camadas, propriedades com matchName,
# keyframes com easing) e manda o JSON para cá; o py-aep grava o .aep. O que o py-aep não sabe criar
# do zero (efeitos fora o Transformar, que o After só tem na própria instalação) sai do .aep e vira aviso.
# =====================================================================================================

from py_aep.enums import KeyframeInterpolationType


def _cor3(c):
    c = list(c or [0, 0, 0])[:3]
    while len(c) < 3:
        c.append(0)
    # 5 casas, como o After grava (".04706"). O editor manda float de 32 bits (0.06700000166893005) e o número
    # comprido no texto do .aep (".06700000167", 11 dígitos) o After lia errado: o preto do texto virava ciano
    # (APP RESTAURANTE 09/11/2026)
    return [round(max(0.0, min(1.0, float(x))), 5) for x in c]


_PULAR = object()

# propriedades do After com lista numerada a partir de 0 (o py-aep e os .aep salvos pelo After: Projeta sombras
# Desligado = 0, Aceita sombras Ligado = 1, Caminho Nenhum = 0); o editor manda 1 a mais
_DE_ZERO = {"ADBE Casts Shadows", "ADBE Accepts Shadows", "ADBE Text Path"}


# nomes que o editor dá (o script dele não tem o nome do After para estes) -> nome do After, pelo grupo pai.
# Sem isso o Avançado do seletor de texto (Forma "Rampa acima"...), o Afunilamento e a Onda do traçado e as
# Mais opções do texto ficavam de fora (APP RESTAURANTE 09/11/2026)
_NOMES_EDITOR = {
    ("ADBE Text Selector", "advanced"): "ADBE Text Range Advanced",
    ("ADBE Text Range Advanced", "units"): "ADBE Text Range Units",
    ("ADBE Text Range Advanced", "basedOn"): "ADBE Text Range Type2",
    ("ADBE Text Range Advanced", "mode"): "ADBE Text Selector Mode",
    ("ADBE Text Range Advanced", "amount"): "ADBE Text Selector Max Amount",
    ("ADBE Text Range Advanced", "shape"): "ADBE Text Range Shape",
    ("ADBE Text Range Advanced", "smoothness"): "ADBE Text Selector Smoothness",
    ("ADBE Text Range Advanced", "easeHigh"): "ADBE Text Levels Max Ease",
    ("ADBE Text Range Advanced", "easeLow"): "ADBE Text Levels Min Ease",
    ("ADBE Text Range Advanced", "randomize"): "ADBE Text Randomize Order",
    ("ADBE Text Range Advanced", "randomSeed"): "ADBE Text Random Seed",
    ("ADBE Text Expressible Selector", "basedOn"): "ADBE Text Range Type2",
    ("ADBE Text Expressible Selector", "amount"): "ADBE Text Expressible Amount",
    ("ADBE Text Wiggly Selector", "mode"): "ADBE Text Selector Mode",
    ("ADBE Text Wiggly Selector", "maxAmount"): "ADBE Text Wiggly Max Amount",
    ("ADBE Text Wiggly Selector", "minAmount"): "ADBE Text Wiggly Min Amount",
    ("ADBE Text Wiggly Selector", "basedOn"): "ADBE Text Range Type2",
    ("ADBE Text Wiggly Selector", "wigglesPerSecond"): "ADBE Text Temporal Freq",
    ("ADBE Text Wiggly Selector", "correlation"): "ADBE Text Character Correlation",
    ("ADBE Text Wiggly Selector", "temporalPhase"): "ADBE Text Temporal Phase",
    ("ADBE Text Wiggly Selector", "spatialPhase"): "ADBE Text Spatial Phase",
    ("ADBE Text Wiggly Selector", "lockDimensions"): "ADBE Text Wiggly Lock Dim",
    ("ADBE Text Wiggly Selector", "randomSeed"): "ADBE Text Wiggly Random Seed",
    ("ADBE Text More Options", "anchorGrouping"): "ADBE Text Anchor Point Option",
    ("ADBE Text More Options", "groupingAlignment"): "ADBE Text Anchor Point Align",
    ("ADBE Text More Options", "fillStroke"): "ADBE Text Render Order",
    ("ADBE Text More Options", "interCharBlend"): "ADBE Text Character Blend Mode",
    ("ADBE Vector Stroke Taper", "units"): "ADBE Vector Taper Length Units",
    ("ADBE Vector Stroke Taper", "startLength"): "ADBE Vector Taper Start Length",
    ("ADBE Vector Stroke Taper", "endLength"): "ADBE Vector Taper End Length",
    ("ADBE Vector Stroke Taper", "startWidth"): "ADBE Vector Taper Start Width",
    ("ADBE Vector Stroke Taper", "endWidth"): "ADBE Vector Taper End Width",
    ("ADBE Vector Stroke Taper", "startEase"): "ADBE Vector Taper Start Ease",
    ("ADBE Vector Stroke Taper", "endEase"): "ADBE Vector Taper End Ease",
    ("ADBE Vector Stroke Wave", "amount"): "ADBE Vector Taper Wave Amount",
    ("ADBE Vector Stroke Wave", "units"): "ADBE Vector Taper Wave Units",
    ("ADBE Vector Stroke Wave", "wavelength"): "ADBE Vector Taper Wavelength",
    ("ADBE Vector Stroke Wave", "cycles"): "ADBE Vector Taper Wave Cycles",
    ("ADBE Vector Stroke Wave", "phase"): "ADBE Vector Taper Wave Phase",
}


def _nome_after(pai, mn):
    return _NOMES_EDITOR.get((pai, mn), mn)


_PADROES = None


def _padrao(mn):
    """Valor padrão do After (tabela do py-aep, capturada do After) da propriedade `mn`, ou None."""
    global _PADROES
    if _PADROES is None:
        _PADROES = {}
        try:
            import py_aep.synthesis.property as _sp
            for nome in dir(_sp):
                v = getattr(_sp, nome)
                listas = [v] if isinstance(v, list) else [x for x in v.values() if isinstance(x, list)] if isinstance(v, dict) else []
                for lst in listas:
                    for spec in lst:
                        if hasattr(spec, "match_name") and hasattr(spec, "value"):
                            _PADROES[spec.match_name] = spec.value
        except Exception:
            pass
    return _PADROES.get(mn)


def _tudo_padrao(lista, pai=""):
    """O grupo do editor está todo no padrão do After (nada animado, nada mudado)? Aí ele não entra: o After não
    grava grupo que ninguém mexeu, e abrir o grupo no py-aep cria propriedades no arquivo."""
    for q in lista or []:
        mn = _nome_after(pai, str(q.get("mn") or ""))
        if q.get("k") or q.get("e"):
            return False
        if isinstance(q.get("g"), list):
            if not _tudo_padrao(q["g"], mn):
                return False
            continue
        if not (mn.startswith("ADBE ")):
            continue  # nome só do editor: não entra mesmo
        pd = _padrao(mn)
        v = q.get("v")
        if pd is None or isinstance(v, dict):
            return False
        if mn in _DE_ZERO and isinstance(v, (int, float)) and v >= 1:
            v = v - 1
        if not _igual(v, pd):
            return False
    return True


def _tem_do_after(lista, pai=""):
    """Algum item (ou neto) com nome de propriedade do After ("ADBE ...", estilo "x/y", parâmetro de efeito)?"""
    for q in lista or []:
        mn = _nome_after(pai, str(q.get("mn") or ""))
        if mn.startswith("ADBE ") or "/" in mn or (len(mn) > 5 and mn[-5] == "-" and mn[-4:].isdigit()):
            return True
        if isinstance(q.get("g"), list) and _tem_do_after(q["g"], mn):
            return True
    return False


def _igual(a, b):
    """Valor do editor igual ao que a propriedade já tem no After (o padrão)? Número com folga de arredondamento,
    lista item a item. Texto, forma e o que não der para comparar: diferente (grava)."""
    try:
        if isinstance(a, bool) or isinstance(b, bool):
            return bool(a) == bool(b)
        if isinstance(a, (int, float)) and isinstance(b, (int, float)):
            return abs(float(a) - float(b)) <= 1e-6 * max(1.0, abs(float(a)), abs(float(b)))
        if isinstance(a, (list, tuple)) and isinstance(b, (list, tuple)):
            return len(a) == len(b) and all(_igual(x, y) for x, y in zip(a, b))
        if hasattr(b, "value") and not isinstance(b, (list, tuple)):  # enums
            return _igual(a, b.value)
    except Exception:
        pass
    return False


def _limite(x, lo, hi):
    return max(lo, min(hi, x))


# Estilos de camada: id do editor -> prefixo do After/Photoshop; parâmetro do editor -> do After
_ESTILO = {"dropShadow": "dropShadow", "innerShadow": "innerShadow", "outerGlow": "outerGlow", "innerGlow": "innerGlow",
           "bevelEmboss": "bevelEmboss", "satin": "chromeFX", "colorOverlay": "solidFill", "gradientOverlay": "gradientFill",
           "stroke": "frameFX"}
_PARAM_ESTILO = {
    "blendMode": "mode2", "color": "color", "opacity": "opacity", "useGlobalLight": "useGlobalAngle", "angle": "localLightingAngle",
    "distance": "distance", "spread": "chokeMatte", "choke": "chokeMatte", "size": "blur", "noise": "noise",
    "knocksOut": "layerConceals", "colorType": "AEColorChoice", "gradientSmoothness": "gradientSmoothness",
    "technique": "glowTechnique", "range": "inputRange", "jitter": "shadingNoise", "source": "innerGlowSource",
    "style": "bevelStyle", "depth": "strengthRatio", "direction": "bevelDirection", "soften": "softness",
    "altitude": "localLightingAltitude", "highlightMode": "highlightMode", "highlightColor": "highlightColor",
    "highlightOpacity": "highlightOpacity", "shadowMode": "shadowMode", "shadowColor": "shadowColor",
    "shadowOpacity": "shadowOpacity", "invert": "invert", "reverse": "reverse", "alignWithLayer": "align", "scale": "scale",
    "offset": "offset",
    ("bevelEmboss", "technique"): "bevelTechnique", ("gradientFill", "angle"): "angle", ("gradientFill", "style"): "type",
    ("frameFX", "size"): "size", ("frameFX", "position"): "style",
}
# modo de mesclagem dos estilos: posição na lista do editor (1 = Normal) -> número do After (py_aep psd_styles)
_MODOS_ESTILO = [None, 1, 2, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 16, 17, 18, 19, 20, 21, 22, 24, 25, 32, 33, 27, 28, 29, 30]

_EFEITOS_CARREGADOS = False


# Opções de mesclagem > Mesclagem avançada: matchName do After, nome no editor, padrão
_MESCLA_AVANCADA = (("ADBE Layer Fill Opacity2", "fillOpacity", 100.0), ("ADBE R Channel Blend", "red", 1.0),
                    ("ADBE G Channel Blend", "green", 1.0), ("ADBE B Channel Blend", "blue", 1.0),
                    ("ADBE Blend Interior", "blendInteriorAsGroup", 0.0), ("ADBE Blend Ranges", "useBlendRanges", 1.0))


def _pontos_curva(txt):
    pts = []
    for par in str(txt or "").split():
        try:
            x, y = par.split(",")
            pts.append((max(0, min(255, round(float(x) * 255))), max(0, min(255, round(float(y) * 255)))))
        except Exception:
            continue
    return pts or [(0, 0), (255, 255)]


def _curva_identidade(txt):
    return _pontos_curva(txt) == [(0, 0), (255, 255)]


def _curvas_arbp(canais):
    """aRbp das Curvas (layout do py-aep CurvesArbpChunk): u16 versão 1, u16 modo 1 (pontos), 5 mapas u8 de 256
    (RGB, R, G, B, alfa) e 5 registros de 72 bytes (16 pontos i16 x/y, u32 quantos, i32 selecionado)."""
    import struct
    from py_aep.models.properties.curves import _NaturalSpline
    mapas, regs = b"", b""
    for i in range(5):
        pts = _pontos_curva(canais.get(i))[:16]
        sp = _NaturalSpline(pts)
        mapas += bytes(max(0, min(255, int(math.floor(sp(x) + 0.5)))) for x in range(256))
        slots = [v for xy in pts for v in xy] + [0] * (32 - 2 * len(pts))
        regs += struct.pack(">32h", *slots) + struct.pack(">Ii", len(pts), -1)
    return struct.pack(">HH", 1, 1) + mapas + regs


def _conv_estilo_ed(p, v):
    """Abrir .aep: modo de mesclagem do estilo (número do After -> posição na lista do editor) e origem do brilho
    interno (After Borda=1/Centro=2, editor Centro=1/Borda=2). Antes entrava o número cru (Sobrepor virava outro)."""
    mn = str(getattr(p, "match_name", "") or "")
    if not isinstance(v, (int, float)) or isinstance(v, bool):
        return v
    if mn.endswith(("/mode2", "/highlightMode", "/shadowMode")):
        i = int(round(v))
        return float(_MODOS_ESTILO.index(i)) if i in _MODOS_ESTILO else 1.0
    if mn.endswith("/innerGlowSource"):
        return 2.0 if int(round(v)) == 1 else 1.0
    return v


def _carregar_efeitos():
    """Põe as definições de efeito do After (tiradas de projetos salvos pelo After, ver
    gerar-efeitos-after.py) na tabela do py-aep: sem isso ele só cria o Transformar."""
    global _EFEITOS_CARREGADOS
    if _EFEITOS_CARREGADOS:
        return
    _EFEITOS_CARREGADOS = True
    try:
        import base64
        import struct
        import zlib

        from py_aep.data.builtin_effects import BUILTIN_EFFECTS

        b = zlib.decompress(base64.b64decode(globals().get("_EFEITOS_AFTER") or ""))
        p = 0
        while p < len(b):
            i = b.index(b"\0", p)
            j = b.index(b"\0", i + 1)
            n = struct.unpack(">I", b[j + 1:j + 5])[0]
            mn, nome, ss = b[p:i].decode("latin1"), b[i + 1:j].decode("utf-8"), b[j + 5:j + 5 + n]
            BUILTIN_EFFECTS.setdefault(mn, (nome, ss.hex()))
            p = j + 5 + n
    except Exception as e:  # sem a biblioteca, segue só com o que o py-aep já tem
        print("efeitos do After não carregaram:", e, file=sys.stderr)


class Gravador:
    def __init__(self, dados: dict, windows: bool):
        _carregar_efeitos()
        self.d = dados
        self.windows = windows
        self.avisos: list[str] = []
        self.app = py_aep.new(platform="windows" if windows else "macos")
        self.pr = self.app.project
        self.itens: dict = {}  # id do editor -> item do py-aep
        self.efeitos_fora: dict = {}

    def aviso(self, t: str):
        if t not in self.avisos and len(self.avisos) < 400:
            self.avisos.append(t)

    # ---------------------------------------------------------------- itens
    def pasta(self, pid):
        if not pid:
            return self.pr.root_folder
        if pid in self.itens:
            return self.itens[pid]
        d = self.por_id.get(pid)
        if not d or d.get("tipo") != "pasta":
            return self.pr.root_folder
        f = self.pasta(d.get("pai")).add_folder(d.get("nome") or "Pasta")
        self.itens[pid] = f
        return f

    def arquivo(self, d):
        # Os campos que o After guarda no sspc/opti, iguais aos que ele mesmo grava (conferido com um
        # .aep salvo pelo After 26.5: mp4/mov/jpg/png). Ele NÃO relê o arquivo ao abrir o projeto:
        # opti vazio num vídeo/PNG ou PSD sem o cabeçalho do Photoshop travam o After.
        from py_aep.binary.footage_chunks import build_generic_opti_data
        from py_aep.data.file_formats import get_file_format, platform_source_format
        from py_aep.models.items.footage import FootageItem
        from py_aep.models.sources.file import FileSource

        caminho = d.get("arquivo") or ""
        w, h = int(d.get("w") or 1920), int(d.get("h") or 1080)
        dur = float(d.get("dur") or 0)
        fps = float(d.get("fps") or 0)
        ext = caminho.rsplit(".", 1)[-1].lower() if "." in caminho else ""
        parado = bool(d.get("still")) or dur <= 0
        try:
            fmt = get_file_format("." + ext)
            if fmt.opti not in ("generic", "empty"):
                # PSD, TIFF, AI/PDF, EXR...: o After precisa de dados de dentro do arquivo (canais,
                # camadas, bits) que o editor não entrega; o painel já troca por PNG quando consegue.
                raise ValueError(f"o After precisa de dados de dentro do .{ext} que o editor não tem")
            fmt = fmt._replace(source_format=platform_source_format(fmt, windows=self.windows))
            video = d.get("video", True) is not False
            if video:
                w, h = _limite(w, 1, 30000), _limite(h, 1, 30000)
            else:  # só áudio: o After grava 0×0
                w = h = 0
            alfa = bool(d.get("alfa")) if "alfa" in d else ext in ("png", "webp", "tga")
            bits = int(d.get("bits") or 8)
            depth = ((4 if alfa else 3) * bits) if video else 0
            icc = None
            if d.get("cabeca"):  # imagem parada: o começo do arquivo, lido como o After lê (alfa, bits, perfil)
                try:
                    from pathlib import PurePosixPath
                    from py_aep.resolvers.media_probe import probe_media

                    info = probe_media(PurePosixPath("x." + ext), bytes.fromhex(d["cabeca"]))
                    alfa, icc = bool(info.has_alpha), info.icc_profile
                    depth = int(info.depth) or depth
                    if info.width and info.height:
                        w, h = _limite(int(info.width), 1, 30000), _limite(int(info.height), 1, 30000)
                except Exception as e:
                    self.aviso(f"arquivo {caminho}: não deu para ler o cabeçalho ({e}); alfa e bits pelo tipo do arquivo")
            fonte = FileSource._new(
                caminho,
                source_format=fmt.source_format,
                width=w,
                height=h,
                duration=0.0 if parado and video else dur,
                frame_rate=0.0 if (parado or not video) else (fps or 30.0),
                has_alpha=alfa and video,
                depth=depth,
                icc_profile=icc,
                media_flag=fmt.media_flag,
                alpha_premultiplied=fmt.alpha_premultiplied,
                audio_sample_rate=float(d.get("hz") or 48000.0) if d.get("audio") else 0.0,
                opti_data=build_generic_opti_data(fmt.source_format) if fmt.opti == "generic" else b"",
                data_size=max(0, int(d.get("tam") or 0)),
                windows=self.windows,
            )
            item = FootageItem._new(fonte, project=self.pr, parent_folder=self.pr.root_folder)
            cont = self.pr.root_folder._children_container
            cont.append(item._item_list)
            cont.extend(item._view_data)
            self.pr.items[item.id] = item
            self.pr.root_folder.items.append(item)
        except Exception as e:  # formato que o After não abriria daqui: espaço reservado com o mesmo tamanho
            self.aviso(f"arquivo {caminho or d.get('nome')}: entrou como espaço reservado ({e})")
            item = self.pr.import_placeholder(d.get("nome") or "Arquivo", _limite(w or 1920, 4, 30000), _limite(h or 1080, 4, 30000),
                                              _limite(fps or 30.0, 1.0, 99.0), _limite(dur or (10800.0 if parado else 10.0), 0.04, 10800.0))
        try:
            item.name = d.get("nome") or item.name
        except Exception:
            pass
        return item

    def mover(self, item, pid):
        if not pid:
            return
        try:
            item.parent_folder = self.pasta(pid)
        except Exception as e:
            self.aviso(f"{getattr(item, 'name', '?')}: não deu para pôr na pasta ({e})")

    # ---------------------------------------------------------------- valores
    def valor(self, prop, v):
        if isinstance(v, dict):
            if "forma" in v:
                f = v["forma"]
                return py_aep.Shape(f.get("v") or [], f.get("i"), f.get("o"), closed=bool(f.get("c", True)))
            if "texto" in v:
                t = v["texto"]
                doc = prop.value
                try:
                    doc.text = t.get("t", "")
                    if t.get("fonte"):
                        doc.font = t["fonte"]
                    if t.get("tam"):
                        doc.font_size = round(float(t["tam"]), 3)
                    if t.get("cor") is not None:
                        doc.fill_color = _cor3(t["cor"])
                    if "preenche" in t:
                        doc.apply_fill = bool(t["preenche"])
                    if t.get("contorno") is not None:
                        doc.stroke_color = _cor3(t["contorno"])
                    if "contornar" in t:
                        # contorno ligado com largura 0 não aparece: vai desligado (como o After guarda)
                        doc.apply_stroke = bool(t["contornar"]) and not (t.get("largura") is not None and float(t.get("largura") or 0) <= 0)
                    if t.get("largura"):
                        doc.stroke_width = round(float(t["largura"]), 3)
                    if t.get("espaco") is not None:
                        doc.tracking = round(float(t["espaco"]), 3)
                    if t.get("entrelinha"):
                        doc.leading = round(float(t["entrelinha"]), 3)
                    if t.get("just") and hasattr(ParagraphJustification, t["just"]):
                        doc.justification = getattr(ParagraphJustification, t["just"])
                    # caixa alta, escala horizontal/vertical, deslocamento da linha de base, negrito/itálico falso...
                    # caixa alta / versalete: no py-aep é a opção de maiúsculas do documento (all_caps só lê)
                    if t.get("caixa_alta") or t.get("versalete"):
                        try:
                            from py_aep.enums.text_document import FontCapsOption
                            doc.font_caps_option = FontCapsOption.FONT_ALL_CAPS if t.get("caixa_alta") else FontCapsOption.FONT_SMALL_CAPS
                        except Exception as e:
                            self.aviso(f"texto caixa alta: {e}")
                    for k, a, f in (("eh", "horizontal_scale", float), ("ev", "vertical_scale", float),
                                    ("base", "baseline_shift", float), ("negrito", "faux_bold", bool),
                                    ("italico", "faux_italic", bool), ("contorno_em_cima", "stroke_over_fill", bool),
                                    ("tsume", "tsume", float)):
                        if k in t and t[k] is not None:
                            try:
                                cur = getattr(doc, a, None)
                                v = f(t[k])
                                if f is float:
                                    v = round(v, 3)
                                padrao = 1.0 if a in ("horizontal_scale", "vertical_scale") else (0.0 if f is float else False)
                                if (cur if cur is not None else padrao) != v:
                                    setattr(doc, a, v)
                            except Exception as e:
                                self.aviso(f"texto {a}: {e}")
                except Exception as e:
                    self.aviso(f"texto: {e}")
                return doc
        # lista que o After numera a partir de 0 (o editor manda como menu do script, a partir de 1): Projeta
        # sombras / Aceita sombras / Caminho do texto. Sem isso "Aceita sombras: Ligado" (2) virava "Somente" no
        # After e a camada 3D ficava transparente (só a sombra), "Projeta: Desligado" virava Ligado e o texto ia
        # para a 1ª máscara (APP RESTAURANTE 09/11/2026)
        mn_z = str(getattr(prop, "match_name", "") or "")
        if mn_z in _DE_ZERO and isinstance(v, (int, float)) and not isinstance(v, bool) and v >= 1:
            return v - 1
        if mn_z in _ESCALA_AE and isinstance(v, (int, float)) and not isinstance(v, bool):
            return round(float(v) * _ESCALA_AE[mn_z], 4)
        # porcentagem: o editor guarda 0..100 e o After guarda 0..1 em alguns parâmetros (Opacidade do Preencher
        # vinha 100 e o After entendia 10000%). Parâmetro com máximo ≤ 1 e valor do editor entre 1 e 100: ÷ 100.
        # (só parâmetro de EFEITO, "ADBE Fill-0005": remapear tempo e afins também têm máximo baixo e não são %)
        if isinstance(v, (int, float)) and not isinstance(v, bool) and 1 < v <= 100:
            try:
                mn_p = str(getattr(prop, "match_name", "") or "")
                if (len(mn_p) > 5 and mn_p[-5] == "-" and mn_p[-4:].isdigit() and prop.has_max
                        and prop.max_value is not None and float(prop.max_value) <= 1):
                    return v / 100.0
            except Exception:
                pass
        return v

    def chaves(self, prop, chaves, rotulo):
        for k in chaves:
            try:
                prop.set_value_at_time(float(k["t"]), self.valor(prop, k.get("v")))
            except Exception as e:
                self.aviso(f"{rotulo}: keyframe em {k.get('t')} s não entrou ({e})")
                continue
            try:
                kf = prop.nearest_key(float(k["t"]))
                ii, oi = k.get("ii"), k.get("oi")
                # quantas suavizações o After quer depende da propriedade (posição espacial: 1; separada/cor: 1 por
                # dimensão); o editor pode mandar outra conta: tenta como veio, depois só a 1ª, depois a 1ª repetida
                for campo, lista in (("in_temporal_ease", k.get("ie")), ("out_temporal_ease", k.get("oe"))):
                    if not lista:
                        continue
                    eases = [py_aep.KeyframeEase(float(e[0]), _limite(float(e[1]), 0.1, 100.0)) for e in lista]
                    for tentativa in (eases, eases[:1], eases[:1] * 2, eases[:1] * 3):
                        try:
                            setattr(kf, campo, tentativa)
                            break
                        except Exception:
                            continue
                    else:
                        raise ValueError(f"{campo}: o After não aceitou {len(eases)} suavização(ões)")
                # o tipo DEPOIS da suavização: mexer na suavização volta a chave para Bezier (como no After) e a
                # chave "congelada" (HOLD) do editor virava animação
                # propriedade só de "liga/desliga" (Escala uniforme do Transformar, caixas de seleção) só aceita
                # chave congelada no After: o editor manda Bezier e virava aviso
                for campo, tipo in (("in_interpolation_type", ii), ("out_interpolation_type", oi)):
                    if tipo and hasattr(KeyframeInterpolationType, tipo):
                        try:
                            setattr(kf, campo, getattr(KeyframeInterpolationType, tipo))
                        except Exception:
                            setattr(kf, campo, KeyframeInterpolationType.HOLD)
            except Exception as e:
                self.aviso(f"{rotulo}: suavização do keyframe em {k.get('t')} s ({e})")

    def props(self, grupo, lista, rotulo, indexado=False, pai=""):
        # onda do afunilamento (traçado) com quantidade 0 não aparece: o resto da onda não entra (o editor guarda
        # padrões dela diferentes dos do After, e o After nunca grava essas propriedades com a onda desligada)
        onda_zero = any(_nome_after(pai, q.get("mn")) == "ADBE Vector Taper Wave Amount" and not q.get("k") and not q.get("e")
                        and _igual(q.get("v"), 0) for q in (lista or []))
        for p in lista or []:
            mn = p.get("mn")
            if not mn:
                continue
            mn = _nome_after(pai, mn)
            if onda_zero and (mn.startswith("ADBE Vector Taper Wave") or mn == "ADBE Vector Taper Wavelength") and not p.get("k") and not p.get("e"):
                continue
            nome = f"{rotulo} > {p.get('nome') or mn}"
            if mn == "ADBE Layer Styles" and "estilos" in p:
                self.estilos(grupo, p, nome)
                continue
            if "g" in p:  # grupo
                if mn == "ADBE Effect Parade":
                    self.efeitos(grupo, p, rotulo)
                    continue
                # grupo só com nomes do editor (o Afunilamento do traçado vem como "units", "startLength"...): o
                # After não tem nada disso, e só abrir o grupo já cria no arquivo propriedades que o After não grava
                if not _tem_do_after(p["g"], mn):
                    continue
                if not indexado and mn != "ADBE Transform Group" and _tudo_padrao(p["g"], mn):
                    continue
                # afunilamento com comprimento 0 no começo e no fim não afunila nada: não entra (a largura do editor
                # e a do After não contam igual, e o After não grava afunilamento que ninguém usou)
                if mn == "ADBE Vector Stroke Taper" and all(
                        not q.get("k") and not q.get("e") and _igual(q.get("v"), 0)
                        for q in p["g"] if _nome_after(mn, q.get("mn")) in (
                            "ADBE Vector Taper Start Length", "ADBE Vector Taper End Length")):
                    continue
                # tracejado do editor sempre vem (Traço 0, Espaço 0 = sem tracejado); no After, ter o tracejado no
                # arquivo liga o traço tracejado: com 0 e 0 o traço some
                if mn == "ADBE Vector Stroke Dashes" and not any(
                        q.get("k") or q.get("e") or (isinstance(q.get("v"), (int, float)) and q.get("v") > 0
                                                     and q.get("mn") != "ADBE Vector Stroke Offset")
                        for q in p["g"]):
                    continue
                try:
                    filho = grupo.add_property(mn) if indexado else grupo.property(mn)
                except Exception as e:
                    self.aviso(f"{nome}: não entrou ({e})")
                    continue
                if filho is None:
                    self.aviso(f"{nome}: não existe no After")
                    continue
                if indexado and p.get("nome"):
                    try:
                        filho.name = p["nome"]
                    except Exception:
                        pass
                for chave in ("modo", "inverter"):
                    if chave in p:
                        try:
                            if chave == "modo" and hasattr(MaskMode, p["modo"]):
                                filho.mask_mode = getattr(MaskMode, p["modo"])
                            if chave == "inverter":
                                filho.inverted = bool(p["inverter"])
                        except Exception:
                            pass
                if p.get("separado"):
                    try:
                        filho.dimensions_separated = True
                    except Exception:
                        pass
                self.props(filho, p["g"], nome, bool(p.get("i")), mn)
                continue
            try:
                prop = grupo.property(mn)
            except Exception:
                prop = None
            # valor parado (o painel manda todos desde a 1.2.43) de propriedade que só o editor tem ou que o
            # After recusa: quase sempre o padrão; não vira aviso. Com chave ou expressão, avisa.
            parado = not p.get("k") and not p.get("e")
            if prop is None:
                if not parado:
                    self.aviso(f"{nome}: não existe no After")
                continue
            if p.get("separado"):
                try:
                    prop.dimensions_separated = True
                except Exception:
                    pass
            if p.get("k"):
                self.chaves(prop, p["k"], nome)
            elif "v" in p:
                try:
                    v = p["v"]
                    # escala Z 0 numa camada 2D (o editor guarda 0): no After vira 100, senão a camada some ao ligar o 3D
                    if mn == "ADBE Scale" and isinstance(v, list) and len(v) == 3 and v[2] == 0:
                        v = [v[0], v[1], 100]
                    v = self.valor(prop, v)
                    # valor igual ao padrão do After NÃO entra: o After só grava o que mudou, e gravar o padrão
                    # cria a propriedade no arquivo (cada uma com os pedaços que o After exige; faltando um, o After
                    # recusa o projeto inteiro: "dados ausentes no arquivo", APP_RESTAURANTE 09/11/2026)
                    if not isinstance(v, (dict,)) and not hasattr(v, "text") and not hasattr(v, "vertices"):
                        try:
                            if _igual(v, prop.value):
                                v = _PULAR
                        except Exception:
                            pass
                    if v is not _PULAR:
                        prop.value = v
                except Exception as e:
                    if not parado:
                        self.aviso(f"{nome}: valor não entrou ({e})")
            if p.get("e"):
                try:
                    prop.expression = p["e"]
                    if p.get("eoff"):
                        prop.expression_enabled = False
                except Exception as e:
                    self.aviso(f"{nome}: expressão não entrou ({e})")

    def estilos(self, camada, p, rotulo):
        """Estilos de camada do editor (ids do editor) -> `ADBE Layer Styles` do After (prefixos do Photoshop),
        ligando o grupo como o After liga numa importação de PSD (py_aep `_serialize_import_layer_styles`)."""
        ligados = {}
        for e in p.get("estilos") or []:
            pre = _ESTILO.get(e.get("mn"))
            if pre and e.get("ligado"):
                ligados[pre] = e
        if not ligados:
            return
        try:
            cont = camada.property("ADBE Layer Styles")
            cont._ensure_materialized()
            cont._tdsb._enable_flags = 1
            cont.__dict__["enabled"] = True
            for filho in cont.properties:
                if not hasattr(filho, "properties"):
                    continue
                filho._ensure_materialized()
                if filho.match_name == "ADBE Blend Options Group":
                    filho._tdsb._enable_flags = 1
                    filho.__dict__["enabled"] = True
                    for sub in filho.properties:
                        if hasattr(sub, "properties"):
                            sub._ensure_materialized()
                            sub._tdsb._enable_flags = 1
                else:
                    filho._tdsb._enable_flags = 1 if filho.match_name.split("/")[0] in ligados else 2
                    filho.__dict__.pop("enabled", None)
        except Exception as e:
            self.aviso(f"{rotulo}: estilos de camada ({e})")
            return
        for e in p.get("estilos") or []:
            if e.get("mn") != "blendingOptions":
                continue
            for q in e.get("g") or []:
                alvo = {"globalLightAngle": "ADBE Global Angle2", "globalLightAltitude": "ADBE Global Altitude2"}.get(q.get("mn"))
                sub = None
                if not alvo:
                    alvo = {"advancedBlending/" + ed: ae for ae, ed, _p in _MESCLA_AVANCADA}.get(q.get("mn"))
                    sub = "ADBE Adv Blend Group"
                if not alvo or "v" not in q or q.get("k"):
                    continue
                try:
                    pr = cont.property("ADBE Blend Options Group")
                    if sub:
                        pr = pr.property(sub)
                    pr = pr.property(alvo)
                    if pr is not None and not _igual(pr.value, q["v"]):
                        pr.value = float(q["v"])
                except Exception as ex:
                    self.aviso(f"{rotulo}: luz global ({ex})")
        for pre, e in ligados.items():
            try:
                grupo = cont.property(pre + "/enabled")
            except Exception:
                grupo = None
            if grupo is None:
                self.aviso(f"{rotulo}: estilo {e.get('mn')} não existe no After")
                continue
            for q in e.get("g") or []:
                nome_ed = q.get("mn")
                alvo = _PARAM_ESTILO.get((pre, nome_ed)) or _PARAM_ESTILO.get(nome_ed)
                if not alvo:
                    continue
                try:
                    prop = grupo.property(f"{pre}/{alvo}")
                except Exception:
                    prop = None
                if prop is None:
                    continue

                def conv(v, alvo=alvo):
                    if alvo in ("mode2", "highlightMode", "shadowMode") and isinstance(v, (int, float)):
                        i = int(round(v))
                        return float(_MODOS_ESTILO[i]) if 0 < i < len(_MODOS_ESTILO) else 1.0
                    if alvo == "innerGlowSource" and isinstance(v, (int, float)):
                        return 2.0 if int(round(v)) == 1 else 1.0  # editor Centro=1/Borda=2; After Borda=1/Centro=2
                    return v

                try:
                    if q.get("k"):
                        self.chaves(prop, [dict(k, v=conv(k.get("v"))) for k in q["k"]], f"{rotulo} > {alvo}")
                    elif "v" in q and not isinstance(q["v"], dict):
                        prop.value = self.valor(prop, conv(q["v"]))
                except Exception as ex:
                    self.aviso(f"{rotulo} > {e.get('mn')} > {alvo}: valor não entrou ({ex})")

    def efeitos(self, camada, p, rotulo):
        try:
            grupo = camada.property("ADBE Effect Parade")
        except Exception:
            grupo = None
        for fx in p.get("g") or []:
            mn = fx.get("mn")
            if str(mn or "").startswith("ec.") and (_EC_AE.get(mn) or fx.get("nome")):
                # efeito do After que o editor guarda pelo nome interno dele (CC Radial Fast Blur = ec.blur.ccradialfast,
                # CC Light Sweep...): volta ao matchName do After (o nome do efeito) e os parâmetros pelo número
                mn_ed = mn
                mn = _EC_AE.get(mn_ed) or str(fx["nome"])
                fx = dict(fx)
                fx["g"] = [dict(q, mn=mn + str(q.get("mn"))[len(mn_ed):]) if str(q.get("mn") or "").startswith(mn_ed + "-") else q
                           for q in fx.get("g") or []]
            try:
                novo = grupo.add_property(mn) if grupo is not None else None
            except Exception:
                novo = None
            if novo is None:
                self.efeitos_fora[fx.get("nome") or mn] = self.efeitos_fora.get(fx.get("nome") or mn, 0) + 1
                continue
            try:
                if fx.get("nome"):
                    novo.name = fx["nome"]
                if fx.get("desligado"):
                    novo.enabled = False
            except Exception:
                pass
            lista = fx.get("g") or []
            if mn == "ADBE CurvesCustom":
                lista = self.curvas_para_after(novo, lista, f"{rotulo} > {fx.get('nome') or mn}")
            self.props(novo, self.params_do_after(mn, novo, lista), f"{rotulo} > {fx.get('nome') or mn}")

    def curvas_para_after(self, novo, lista, rotulo):
        """Curvas do editor ("x,y x,y" em 0..1, uma por canal) -> o dado das curvas do After (aRbp de 1644 bytes:
        versão, modo, 5 mapas de 256 níveis e os pontos de cada canal). Devolve o resto (só o canal)."""
        def folhas(l):
            for q in l:
                if "g" in q:
                    yield from folhas(q.get("g") or [])
                else:
                    yield q

        canais, resto = {}, []
        for q in folhas(lista):
            m = str(q.get("mn") or "")
            suf = m.rsplit("-", 1)[-1]
            if suf in ("0002", "0003", "0004", "0005", "0006") and isinstance(q.get("v"), str):
                canais[int(suf) - 2] = q["v"]
            else:
                resto.append(q)
        if any(not _curva_identidade(v) for v in canais.values()):
            try:
                prop = novo.property("ADBE CurvesCustom-0001")
                prop._arbs.chunks[0].data = _curvas_arbp(canais)
                prop._curves = None
            except Exception as e:
                self.aviso(f"{rotulo}: curvas ({e})")
        return resto

    def params_do_after(self, mn, novo, lista):
        """O número que o editor dá aos parâmetros (`ADBE Glo2-0009`) nem sempre é o do After: o editor conta
        parâmetros que o After não tem (o Brilho do editor tem um a mais no meio, e a Cor A ia para a Cor B do
        After; APP RESTAURANTE 09/11/2026). Casa pelo NOME em inglês (o editor manda o nome em inglês; os nomes
        do After em `_NOMES_EN`); sem o nome, pela ordem entre os parâmetros com valor, se a conta bater."""
        try:
            do_after = [q.match_name for q in novo.properties
                        if not q.match_name.startswith("ADBE Effect Built In") and hasattr(q, "value")]
        except Exception:
            do_after = []
        if mn in _PARAMS_ED:
            # tabela conferida: cada folha (inclusive as de dentro dos grupos do editor, como Vermelho/Verde/Azul
            # da Exposição) vai para o número certo do After; o que o After não tem fica de fora
            saida, usados = [], set()

            def folhas(l):
                for q in l:
                    if "g" in q:
                        yield from folhas(q.get("g") or [])
                    else:
                        yield q

            for q in folhas(lista):
                alvo = _param_ae(mn, q.get("mn"))
                if alvo and alvo not in usados:
                    usados.add(alvo)
                    novo_q = dict(q)
                    novo_q["mn"] = alvo
                    saida.append(novo_q)
            return saida
        nomes = _NOMES_EN.get(mn) or {}
        params = [q for q in lista if "g" not in q]
        por_ordem = len(params) == len(do_after)
        saida, usados = [], set()
        for i, q in enumerate(lista):
            if "g" in q:
                saida.append(q)
                continue
            alvo = nomes.get(str(q.get("nome") or "").strip().lower())
            if not alvo and not nomes and por_ordem:
                alvo = do_after[params.index(q)]
            if not alvo:
                alvo = q.get("mn")
            if alvo in usados:
                continue
            usados.add(alvo)
            novo_q = dict(q)
            novo_q["mn"] = alvo
            saida.append(novo_q)
        return saida

    def marcas(self, prop, lista, rotulo):
        if prop is None or not lista:
            return
        for m in lista:
            try:
                mv = py_aep.MarkerValue(str(m.get("c") or ""), str(m.get("cap") or ""))
                if m.get("d"):
                    mv.duration = float(m["d"])
                prop.set_value_at_time(float(m.get("t") or 0), mv)
            except Exception as e:
                self.aviso(f"{rotulo}: marcador em {m.get('t')} s ({e})")

    # ---------------------------------------------------------------- camadas
    def camada(self, comp, c, rotulo):
        mn = c.get("mn")
        if mn == "ADBE Text Layer":
            caixa = c.get("caixa")
            return comp.add_box_text(caixa, c.get("texto", "")) if caixa else comp.add_text(c.get("texto", ""))
        if mn == "ADBE Vector Layer":
            return comp.add_shape()
        if mn == "ADBE Camera Layer":
            return comp.add_camera(c.get("nome"), [comp.width / 2, comp.height / 2])
        if mn == "ADBE Light Layer":
            return comp.add_light(c.get("nome"), [comp.width / 2, comp.height / 2])
        if c.get("nulo"):
            return comp.add_null()
        f = self.por_id.get(c.get("fonte"))
        if f and f.get("tipo") == "solido":
            return comp.add_solid(_cor3(f.get("cor")), f.get("nome"), _limite(int(f.get("w") or comp.width), 1, 30000),
                                  _limite(int(f.get("h") or comp.height), 1, 30000), float(f.get("pa") or 1.0))
        item = self.itens.get(c.get("fonte"))
        if item is None:
            self.aviso(f"{rotulo}: sem a fonte, entrou como nulo")
            return comp.add_null()
        return comp.add(item)

    def remapear(self, L, c, rotulo):
        """Remapear tempo: liga e troca as 2 chaves que o After cria (rampa 1:1) pelas do editor; sem chave no
        editor (valor parado = quadro congelado), uma chave só com o valor."""
        tr = None
        for p in c.get("props") or []:
            if p.get("mn") == "ADBE Time Remapping":
                tr = p
        try:
            L.time_remap_enabled = True
            if tr is None:
                return
            prop = L.property("ADBE Time Remapping")
            while prop.keyframes:
                prop.remove_key(0)
            if not tr.get("k") and "v" in tr:
                prop.set_value_at_time(float(c.get("ini") or 0), float(tr["v"]))
        except Exception as e:
            self.aviso(f"{rotulo}: remapear tempo ({e})")
        # com remapear a camada pode passar do fim da fonte: entrada/saída de novo
        for a, k in (("in_point", "inP"), ("out_point", "outP")):
            try:
                setattr(L, a, float(c.get(k) or 0))
            except Exception:
                pass

    def atributos(self, L, c, rotulo):
        def por(attr, v):
            try:
                setattr(L, attr, v)
            except Exception as e:
                self.aviso(f"{rotulo}: {attr} ({e})")

        if c.get("nome"):
            por("name", c["nome"])
        for a, k in (("three_d_layer", "td"), ("adjustment_layer", "adj"),
                     ("motion_blur", "mb"), ("guide_layer", "guia"), ("audio_enabled", "audio")):
            if c.get(k) is not None and c.get(k) is not False:
                por(a, bool(c[k]))
        if c.get("colapso"):
            # o After deixa "rasterizar continuamente" em texto, forma e imagem vetorial; o py-aep só libera em
            # precomp e sólido: grava o bit direto na camada
            try:
                L.collapse_transformation = True
            except Exception:
                try:
                    L._ldta.collapse_transformation = True
                except Exception as e:
                    self.aviso(f"{rotulo}: rasterizar continuamente ({e})")
        if c.get("estica") not in (None, 100, 100.0):
            por("stretch", float(c["estica"]))
        por("start_time", float(c.get("ini") or 0))
        ent, sai = float(c.get("inP") or 0), float(c.get("outP") or 0)
        if float(c.get("estica") or 100) < 0 and ent < sai:
            ent, sai = sai, ent  # camada ao contrário: no py-aep o "in" é a ponta de depois
        por("in_point", ent)
        por("out_point", sai)
        if c.get("modo") and c["modo"] != "NORMAL" and hasattr(BlendingMode, c["modo"]):
            por("blending_mode", getattr(BlendingMode, c["modo"]))
        if c.get("audio") is False:
            por("audio_enabled", False)
        if c.get("pt"):
            por("preserve_transparency", True)
        if isinstance(c.get("cor"), int) and 0 <= c["cor"] <= 16:
            por("label", int(c["cor"]))
        if c.get("orienta") and c["orienta"] != "NO_AUTO_ORIENT" and hasattr(AutoOrientType, c["orienta"]):
            por("auto_orient", getattr(AutoOrientType, c["orienta"]))
        for a, k in (("shy", "shy"), ("solo", "solo")):
            if c.get(k):
                por(a, True)
        if c.get("ativa") is False:
            por("enabled", False)

    def comp(self, d, comp):
        self.marcas(getattr(comp, "marker_property", None), d.get("marcas"), d.get("nome") or "Comp")
        camadas = d.get("camadas") or []
        criadas = {}
        # o py-aep põe cada camada nova no topo: cria de baixo para cima
        for c in sorted(camadas, key=lambda x: -int(x.get("idx") or 0)):
            rotulo = f"{d.get('nome')} > {c.get('nome')}"
            try:
                L = self.camada(comp, c, rotulo)
            except Exception as e:
                self.aviso(f"{rotulo}: não entrou ({e})")
                continue
            criadas[int(c.get("idx") or 0)] = L
            self.atributos(L, c, rotulo)
            if c.get("remap"):
                self.remapear(L, c, rotulo)
            self.props(L, c.get("props"), rotulo)
            self.marcas(getattr(L, "marker", None), c.get("marcas"), rotulo)
        # pais e mates depois que todas existem
        for c in camadas:
            L = criadas.get(int(c.get("idx") or 0))
            if L is None:
                continue
            rotulo = f"{d.get('nome')} > {c.get('nome')}"
            if c.get("pai") and criadas.get(int(c["pai"])) is not None:
                try:
                    # sem compensar (os valores do editor já são relativos ao pai); `L.parent =` recalcula a
                    # posição/escala para "não pular" e a camada saía do lugar
                    L.set_parent_with_jump(criadas[int(c["pai"])])
                except Exception as e:
                    self.aviso(f"{rotulo}: pai ({e})")
            m = c.get("mate")
            if m and criadas.get(int(m.get("idx") or 0)) is not None and hasattr(TrackMatteType, m.get("tipo", "")):
                try:
                    L.set_track_matte(criadas[int(m["idx"])], getattr(TrackMatteType, m["tipo"]))
                except Exception as e:
                    self.aviso(f"{rotulo}: fosco ({e})")
        # o After desliga o vídeo da camada usada como fosco ao ligar o fosco; no editor ela continua do jeito
        # que estava (fosco novo, que pode ser usado por várias camadas): volta ao que o editor diz
        for c in camadas:
            L = criadas.get(int(c.get("idx") or 0))
            if L is not None and c.get("ativa") is not False:
                try:
                    if not L.enabled:
                        L.enabled = True
                except Exception:
                    pass
        for c in camadas:  # trava depois (camada travada não aceita mudança)
            L = criadas.get(int(c.get("idx") or 0))
            if L is not None and c.get("trava"):
                try:
                    L.locked = True
                except Exception:
                    pass

    def gravar(self, caminho: str):
        lista = self.d.get("itens") or []
        self.por_id = {i.get("id"): i for i in lista}
        for i in lista:
            if i.get("tipo") == "pasta":
                self.pasta(i.get("id"))
        for i in lista:
            t = i.get("tipo")
            try:
                if t == "arquivo":
                    self.itens[i["id"]] = self.arquivo(i)
                elif t == "reservado":
                    self.itens[i["id"]] = self.pr.import_placeholder(i.get("nome"), _limite(int(i.get("w") or 1920), 4, 30000), _limite(int(i.get("h") or 1080), 4, 30000),
                                                                     _limite(float(i.get("fps") or 30), 1.0, 99.0), _limite(float(i.get("dur") or 10800), 0.04, 10800.0))
                elif t == "comp":
                    self.itens[i["id"]] = self.pr.root_folder.add_comp(
                        i.get("nome") or "Comp", _limite(int(i.get("w") or 1920), 4, 30000), _limite(int(i.get("h") or 1080), 4, 30000),
                        float(i.get("pa") or 1.0), _limite(float(i.get("dur") or 10), 0.04, 10800.0), _limite(float(i.get("fps") or 30), 1.0, 99.0))
                    if i.get("fundo"):
                        try:
                            self.itens[i["id"]].bg_color = _cor3(i["fundo"])
                        except Exception:
                            pass
                    # desfoque de movimento da comp (sem ele, camada com desfoque ligado não borra no After)
                    mb = i.get("mb")
                    if isinstance(mb, list) and len(mb) >= 3:
                        cp = self.itens[i["id"]]
                        for a, v in (("motion_blur", bool(mb[0])), ("shutter_angle", int(round(float(mb[1])))), ("shutter_phase", int(round(float(mb[2]))))):
                            try:
                                setattr(cp, a, v)
                            except Exception as e:
                                self.aviso(f"{i.get('nome')}: {a} ({e})")
                    cp = self.itens[i["id"]]
                    if i.get("fb"):
                        try:
                            cp.frame_blending = True
                        except Exception as e:
                            self.aviso(f"{i.get('nome')}: mesclagem de quadros ({e})")
                    # área de trabalho (o render do After usa ela) e início da contagem
                    wa = i.get("wa")
                    if isinstance(wa, list) and len(wa) >= 2:
                        try:
                            cp.work_area_start = float(wa[0])
                            cp.work_area_duration = float(wa[1])
                        except Exception as e:
                            self.aviso(f"{i.get('nome')}: área de trabalho ({e})")
                    if i.get("ini"):
                        try:
                            cp.display_start_time = float(i["ini"])
                        except Exception as e:
                            self.aviso(f"{i.get('nome')}: início da comp ({e})")
            except Exception as e:
                self.aviso(f"{i.get('nome')}: não entrou ({e})")
                continue
            if t in ("arquivo", "reservado", "comp") and i["id"] in self.itens:
                self.mover(self.itens[i["id"]], i.get("pai"))
        for i in lista:
            if i.get("tipo") == "comp" and i["id"] in self.itens:
                self.comp(i, self.itens[i["id"]])
        for nome, n in sorted(self.efeitos_fora.items()):
            self.aviso(f"efeito {nome} ({n}x): o .aep sai sem ele (o After só tem esse efeito na própria instalação)")
        import os

        if os.path.exists(caminho):  # o py-aep não grava por cima
            os.remove(caminho)
        self.pr.save(caminho)


def gravar(dados_json: str, windows: bool, caminho: str = "/tmp/saida.aep") -> str:
    """JSON do projeto do editor -> .aep em `caminho`. Devolve {caminho, avisos} em JSON."""
    import os.path as _op

    # O py-aep faz `abspath` no caminho do arquivo; aqui (navegador/Pyodide, que é "Linux") um caminho do
    # Windows (C:\..., \\servidor\...) viraria relativo à pasta atual. Caminho do Windows passa direto.
    original = _op.abspath

    def _abs(p):
        t = str(p)
        if (len(t) > 2 and t[1] == ":" and t[2] in "\\/") or t.startswith("\\\\"):
            return t
        return original(t)

    _op.abspath = _abs
    try:
        g = Gravador(json.loads(dados_json), bool(windows))
        g.gravar(caminho)
    finally:
        _op.abspath = original
    return json.dumps({"caminho": caminho, "avisos": g.avisos}, ensure_ascii=False)


# >>> efeitos-after (gerado por gerar-efeitos-after.py; não edite)
_EFEITOS_AFTER = (
    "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"
    "4zQGi6kzTsVjoLv72H6OogxEBw7RSjViMXfGaafPzQmY5SfSdLSvMUxqsJxQ0DhYTJ1xamkmoeq2Ht7LMkZYrMligZr9kLQFmRpjMXVSqXUx3xMKkJhrAKKf"
    "EyKypJh8vcgqqCybV92T8LnE1Xo5suq+1MDnEleb4gx3kvGJW7J2jZJWIVNCUq2ZnstqLXJbEpDWNqfvqPhZjw61PqfMZj5erd9T4SFI1fzWOduch0AV4I3S"
    "NzuCUGYzLxscUTJKamb9KhMUUpuQ2FhFm0FfPXZlklfKcTzJNndqbvtcQkI/F2iBTJPgbSQfWALzpGckeCcdiZpsDOanEG/DIJajiilGYWwzjHr9iN9LrcBi"
    "vP+4MCYD69kMTTbZdGdgjeTth91/lJlXFbiN95BbLaMsxNk7OtKghrIiFRfb3uWHRusWVZXFWlBYVFxSOqpsdHnFmLGV48afNGHipMlTpk47efqnZnza9pmZ"
    "p5x62umfrZp1xpmz58w9C1LM1tbVN8ybv+DscxY2LnI4m5pbFi9Zumz5is+du7J11eq289o7OtesXbd+w8ZNm7dsPX8b29Xt4np6+/jtO9wer8+/U4BzJft3"
    "7b5gz4Xhiz5/8d4vfPFLX77kK1+99Gtf/8Zl/3P5N6/41re/893/vfJ737/q6h9c8/9++KN91/74up9c/3833HjTzT/92f6f/+KWW3952+2/uuPXd/7mrrvv"
    "uffAwUP33T/wwIMPPXz4t488+tjjv/v9kSee/MNTf3z6T888+9zzL/z5xZeO/uXlV/76t1f//to/Xn/jzX8e+9fxt/79n7ffefe9/77/wYcfffzJiTz+PP48"
    "/hzGLzkXknEvWCPjZP49uu/JPlfLqEsTcbUYW3+54Wop0l/PoLCuUEZ3GOaNE62tGEkRN0sx/L8ZSVkGJ0nS1Zaom6VwsPTFu8EOC8TaYhartQDUcVExKOTS"
    "UaCSQSdXjAGtDGoZ9DJRzEQzi6pZ0s1xlDPqZkk1i5pZVMxELxO1TLQyKGWik4lKBo0MCpnoY1DHRBsTZQy6mKhioomJIhb1sKiGJS0sK2F9HRxRwqiFJTUs"
    "6mFREYuaWFTF+bEojz+PP2+LVcOZFofgANjEbI7CvC2Welss0x17AWlsnbC2fU2LJTGn32JIT2zr6INT43YxHdJWKjjjbDsXlI48Kr8RQw32aSURUT6A4/vl"
    "cXMqRnHUW3YbMX5ABZYak6EGNJukTjBpijMwwGI3saS92s92SzviDTZ8HU5VxUTRi0X73RIPSy09loLFvMBJW+INsHwV/w1xvdSZCjWQz3li4mMZw6QEzNh9"
    "+MduDJywxMdSbwJLR4jtx6wL8bHMSA2WkKyYPtAJm1BgaaDHUgh6UzwdNy07JM2tAchRs2Niy5SF+RDvScBrQTFW5UgU5lFdrwXFuEF7xPjgOJJRmx34NIQy"
    "UGh12lCGQS2fUVJLNgBkq/FYWJ9EWxscTzJKaouSbWvOXA5hWMIGLoDzASABZ4ARE3GKB07PeUSCN+f+qElMJUIqke9D5/YRxeRldKwoBxmM+MmLAgvF5CU7"
    "ghgUuCkmOl+0TGBIMxu9HFStrxd6j4HR9mRhuoMYGDcztvIG2YwQD1jcq3HoYoq+iye/Wvp2Uwb78oJi8Jh45K1m6HNXzHJDqX/rfVGtp+LI/jP/dWD/i8qH"
    "HpruZJZOd8YePGuhOGxSgaXOBJZmAfYpxgfTFT1MJIoFj4Q3jaXeBJZlpEWnAQu5nPsGqYjFSrPxKxZLQyJtLMAO7AckbIa1sXkJtTEEk2FtbL6JSa8JFZfu"
    "QxHkLACfaudI2DRsExZP2fYrWk485AtGNvIZsci7FO0sC7MyXpbA9J/C2ktu+r9thEz/rcv1N2EaW1Moo7uMJrKD1pV24MK2JAIXmBQELjBRgQuD9lfj3r1f"
    "cPS/+57j6407h8b+ypaFK1vluStXrGMYC5O/8lf+yl/5K3/lr/yVv/JX/spf+St/5a/8lb/yV/7KX/krf+Wv/JW/8lf+yl/5K3/lr+y5zId526PjvPHE+zmv"
    "UsR5v00b520f6cnqlFhqci/O206XpC8f5x1PfrWpj/N2DNTWOsl7bB+uem6IYnDtOoHeScd5//Wxxw4lgSWRGFy7TqB3quK8abEwKYjztusEeqcqznvI29i8"
    "9MV5D3kbm089/pXEj6lmYs+eJv+lb8yYj2NGdVOQ74dNg+HFXIBV/SkVtJvkY+BstXZbl787riwWJCqLrni1PEJkkY8F17cIcyMW/LRHaGLB9Syu4Y8FP/HO"
    "Y4+nKxZ80dSrrnac3tMzdDZaPhY8f+Wv/JW/8lf+yl/5K3/lr/yVv/JX/spf+St/5a/8lb/yV/7KX/krf+Wv/JW/8lf+yl/MiI8F93T5AgFmiTfIuvs4Erx7"
    "VIp4GP2MVhS4fJ90T+Eziijw4tjoCvHdeqkfR1gUeARLjUksUUfiGFxz8B+T5iNxBrHYTWKxtnNurt/HGGOxMCkBU/Aa/lGG77TqYqk1icXS4iNBvIEgZ1wM"
    "V2oq5uITUQc5ueLUS53ZemnlAt1uCJSEyCObT+B7edh4EL+hJXm5FFR5hFRWRDoW/9Io0lGqMrNaL7lIxy03jpCst4/qRzoaayBJRlbDo3oljRQjqYg+Nyep"
    "4kTS3EY9g7X6jBtiL919LqKP6pgjo49FIpSl26plJIxObmu3JPErGObTTqtVnYnX8UqteKk/19vgfsY5XXn/QPD9p8/9OPL5vgfuevKy16FmrmSsGqOo4+/P"
    "vvbyhrNejXx+cM2aNevOCEkStxT2g57pdfu6WHdHN+vmbI22YB8faIGYx7lu9gJOqJq5TPzVJv48c9Zc0LLeQI9P8MwNkG/OKSNvEP9cynYHIVi6Mfp9m6q3"
    "2M6y1VRXS/exHl/IG+xw8y5O0GAlKnGf280JwIgTlQ750g1vJQf7QPg47/PaOoIC5+0N9s2cVTVTbID4PnxaHNZnziIM3SFO4m47I5b1GdElPkf3AJlT4463"
    "tfFbu0UwOnZncMzSPnYncd1AWpvZFh85dqf9ENUziGKHJOYz0lqZ2Ib0j/rhmZw+6mc3lCgkcHZG/IuXDdTPHJYAfuZQlPk/AUGNjr5Xuu+kyxRTgCmxApXZ"
    "6I+HI2cKEI2lxgwWcSMoH4i7E9QZtVUqnRtBZ2JdTpPKZPNwAehPgTDvdfFwolcIvtNHbTeDuqJVfPXQ1aDxxCcaS60ZLGWxvUTzsiVSvvthKtAM/w6Bbebc"
    "G18q+ljqTGGB/UpuXzdLDqz0pRLLIWzGB8kwY3B8hz6WelNY4BxgnF3benX2G9sUwx7V1fjYY4832QYp/ZbMaCwNNFjkoWlMZveXeTRY5HZTIW8xj8Nq5vBh"
    "mW8GS3TfJ6N5vwa0Yez7C0xhie77OmCGr+/XVJvCouj7WnCGr+/XUFkI8rR6DEV/Gb6+X2M32/ddBk614ev7NbVJ9n0VtOHr+zV1yfZ9JZhh7Pv1Kej7MXCG"
    "se83mO37Rv1lGPu+uXGf5JJhMrbvJzXusxrQhrHvJzfua4AZvr5vT3rcV8IZvr5vNzfuU/SX4ev7dlPz/UImAy70cpyBXg7iUoRxIYBd2B3aY3PzXo4VE3S4"
    "uEA/78u+ZauKlxNJ0GHsqcuNBB0Fb+kvWxn7wlBGzxktW0lz/RRIqnTUkEvKnEcNk8YwOhLR9C1rL+clJhdLUn3JWqWznFeGS3rRy3nl+st5lqOiKtdabjuq"
    "89kyqcfc/WdeIi7/Wa66ah/V/efWmnq/9UNz9xecJN7v+I+UpM74/mpz8inqMSefoksZU+Up2ife75xC9355oelQpWKhqTIxL2Eua5J58STygo5E5CC1UtmX"
    "klUy0fEn5bZMkhqDi6R5d3ZJpCEvESr/hRysoyORcpRIIZmfZZU87DV5eeRSmAeEC3UHGZHyAvHQfR4nif2a8d14n3RPyV5FcMcoRbMSXx4v1HEEBXdEsNTQ"
    "YbFaipkeIhOKbNdD7cKJYLGbqxcpYzljnLl7CDKWz8Y2eerKkIf3DvzY282zlJnLB/HXmowJb/MR/6iYdZehiYGrDJf9453kpHBCQXXrsi4hLFLWXOMypBzL"
    "iXhY6k1i6QixEJzEik474+oZ2nppSAaLYfUMLZZ55rAUriDe1SAnMFRY0uryjXI/ZptDt+jGhBy6hqNzcg7d3SPEoWtpjuPQNRz1UUYvJphxOTFpDfd0wXDM"
    "wXh1I6duefQYpB2xnngrYpKQi9O7l1IuOtHjvqMJjQkot1IduU1HuZ2kNUZklPymMGmQX85My5bybjcDJ3Bw3u4+Xo7DHV2HO29nR83MJiGiiti7cX7WH3d+"
    "RrjE3Yc2guZnMpYa01jKWweuha07AoumY4zMmdhTmIZmfiZjmWcaS+FQ10sce2satszxnT4XG7DB/zwo6IAmWrtptEUQ6EHZeqR/Q1ZzDWmpuaGylCOLArL1"
    "romxlhqjTW55i/mekBhq0Qd7kPf4SK4AJhVBRnpXwd/xD/vgWq8mlroksBAR8d1a26mHB0u96bZnXe1nu0VrgmrXfgouSxSV/mXh7vCCrgRmZRRjcm7Mygpu"
    "0Z2VUYwYaEdXGixXFJARJEpOheIJOFbTdrPFkmRfQTltk+1ePZpaP3Du2NNk3gU7zlf5+ADHtIfgeDCfrUf6krB7QMJZdY+GZT0m9nbpzk+5FZb1Z2JbaDQ/"
    "7e48cixrJZYa6tWCTt4fLeb4I8KEtK4WvIu1eawZjFC+2xeumhPuDAldIbcY8RyA+TQX/UUX3hb1lXdgf5B3iU8uJgsOHvJ7mwBOHS4Q4PshgDTybadPwLBw"
    "/IolT8FEYzfv8YVbYbrex4aXBPy8wLrD7b7uPl/AF14V6nKT4+I6OQhf9vrCHaEujuQUYMOwxZ0PiN3Lz+0McV42EO6APwZuJmseUp9jiZQ5slF3ibcbRnIp"
    "kjsQvybt5moS+AhiX4hvqEB/SOdJe1VYk7ZmCFj3hVeK4bpIsB47/CSINz72WnrLnB77MFvmSox11BbgYN4IA4wuqYrbLqp9ZXISeuizqLEtV+A7LUZap54a"
    "S7PAk41y8bDYoptrMlieOS5hOXFNVK4jQywN1P1uCTiNQ4KPocBSKP6Xvra3FNveohY374c+FvJDvg0Oe9wSb7/PDU3SxgYF0JzhNliH5YO8YAONBAEhoNZE"
    "NbV8cXt8ycyjTh7QKSeNYYXM2EikwjKfOgNcuy/IGmSAsw0vlgWp9GM441jNqWyxEet0MfHnBSA3DO5vCnl50nLijxA11DabdYk4TMctkk2RDS2pubOoPScA"
    "4/WU2rOG2mazDspKsEHGuN6QwGYYFntCWFh3UAPKcGOhtkKKcYOeYAuKFqlk+2nqiL2Dc3V7lL8o3TqitoZeR1BjSbtFdSrqiJOVGyD9sCvMD9NjOLfZoA7r"
    "qBN4UOAe3jGrpt6Exejxu7ndxm7D4hT5CycgLcN3GvYtaiurAmZa3T5vD0+UneTHyDBboobaLrICFt7b48bJoa3qtFk6DJemxpMr6rypqO+W0tTLfDNYXLFD"
    "t04p5qcASRnqbxnLfBos1HZRAWCZI0TsvDhYhquN2antnWJSL9E5ojIPi4mxKAOw4Fg0A8eiiS0cmY27+T2iRwO9QAaI7fSjkDFi6/DWHrVVVLAEpp0hquTZ"
    "w4WF2gdTEe1D57RxDe8oZK9Pxyww3b0qEjM12FZs4M7v5rvdPgO8DfS5wsnbbFWcBxweyAZqcpZ2Ake4rvhSUv4z8o71SGfI74yPhdqCsJBUqgLfFcLMJpDU"
    "lg0O3CZEW6oxdZckFuD4lX2KbO4GWOZT6zoKLM3D26cWpHKVPnWzWWUOd5fGKr1qBkhtQZS0+lziLMsj5qXv5Tz6Hi8rMzE94xHqh6dRPzy+ivP2hTzhVcSn"
    "6CbrNU0uvlt0HoRbwYfJw6ICzN1geQZWZDp8XQIXWeUMr4S8IZIjVPxr4DbIOCwu+ZA1nNgsQd0+gfhOYalG/T08AK4k2IjXzQnhFvC+kJUNCDSBm70DN8CK"
    "0e5utxh0Iq4msUF+T7iDDUqTFrEUsBEG3im2keyLpyj7KJF4CuOV2NyIp2BY/XgK43UjlNEnyeYfNyet4lRFI29NMhr5Ahof+Tw9qR01Sm0SvZYx4ncHUKyD"
    "UO6ZGDW4LpJRrUk4lAKPjm4fe0pHKqnUQ5nVQjQ8dSiLV3VkEYktVnvusk46GjP7nG0pdt1e87qOLGSfyiTt2XX2SUhX2x7TkZCc8H+q/lxp5O9Yy6FIR45r"
    "4721TFvI7+eIxMZNkqCNGxMV3BgxmaXbcBtpadzj+uRXxwlPTiKokRnioEYJi03CD6KHI9E4qqmr/hMablRrWqeuU7AWx67ketnuC2DC2g+hhZxLB2tTCJY2"
    "iU0FYTvwRcD49ATIHdYnPUEO1mnnegAycRqrfHl15spPMqc27RukTfuo1R1iWe21iVYzlFxRHj2XpP4TQ741Snsr+mA9tTe1SSqBsn9lxCQ9+xwOox9IyOFg"
    "qCV1HA6W7MqTytjiOBwMW7oko1H9OjUQyTcF7cqvoyFCQRIFrF7KZ3r8vn7ZycN7+aAkWZ87sAe/LYQ73HLJsbbu0nEPqdpCknVmUR/ol2Cdld5yd/DfIYue"
    "7EXdHkf2JY8k0fqltzcFfR69ozP/rXj7OI28lX22Gv23a2Pv8Xvkui3u8UdqtAq+D+i34/2j3xAPkLUp++gIrPW2ziVxar3NF4gd+pWpRM5Iptalt2vVOx4I"
    "fY3B24vI4zVxy04IT+wR9XavR4xyoapqywrL4QVy9uDGH4RfevZP994jr26lP3uwZYpO9mArvrqP8jDQIxhPWyIXyfHWK7t+8L23bzC0xI7EUoYio380H2qL"
    "77VYanKSG9sCxHNANcfUDxLrr8nkj07anbjBnHP60AaFc3oDhcRkG9445+cIkFhCFmkapuRm74eZkzw2WdqW9Av4t7VtSWScmtG2xEUwzig7cuBflKdLpBsZ"
    "vfPEpaPdIyEYLZLDJMh7e22r/aRBBpjhcpxIz7Mh2LvHemEzWUiw2RmIAu7xwRY7ODhE+oHE35SeLuErnRHlQYm4oNWP4FjnVXhTimJLHstZa7owYraIamCp"
    "oTyfcdXA/n7OjadtiHLULoNzgflyL319m0ibl0NtH9YfsYyw2CmDGqTtBrJzMC4eC+w7S+d2Vzu2zlnLI5k2bFwkVUV48FuSKFNKX2EkhVrK0C8bfWGHagPQ"
    "5HYOXHawG83P7+bcUDusrcsnuNgs9FkUrE/AfqfQRblxtkvhw7o+CwodhzZ9sdGipVrnZZQ9mmzqthU5vQCzzO2zM7gFGRbVFkmwpjZoLb5It0l3jF2pMBcq"
    "YwsIr82WXG0yFvO52kokidm62AAHe4ptWnGDziFafIk5KN0Ny6U9kKhBOjNdCufjApqozec5s67kYTM1pnrk4x0Ce1WqqjCKXqUR+SljqTWPpZ3lxfhrAyTS"
    "Pq8UXJGYYhe+06LTGuvMY1nhDZLNSVIezniQLCmul8LB3FmaWMznACuRpmawQAimIaxsxkvYYgXj1ToU+2CWeCBM38OGm6SkAlKArjZi8xn3SlZDEC4bib+N"
    "2x4LYFdYGnOaWNZKiC2tsTHI2gHIEKcREJMtmAhFjhtWrI4khrRYMdHEJuOYB+OUSe59MeImEBQ3JLrJaxXfyPcEoALAFGIjt0S+aBMGbprjiYggwstNiggR"
    "5NJeRyKuwcNY4aXaLWVeIn1DkOwNbCRxWkq6J3Z12DdmS2XCzsoHwtLnJpjlNUOF+lkbK3TxpN8IiiMsZTnMNy8HaRoVXdVay2tDkgWoDeWwbDEs5otDYwDS"
    "JrG2pkXNYcVXzYuawp0CDydE9IZgkw7cEfsFfFzUrN1WFiQwVvt8/oCRdFI1JpB3XBy1LzrOmFBj3nIsWApmFpksd1PmWWXSHVYgYzFvOVqlTOOegZtcYH+I"
    "3UTvDXtTUGrrNxnm452DVHynpg1Vk1jeW1sTpSWuZY2nrV5qE8PSTGn6nBjKNmbeHoxxABpYuJnuAMwKZ1jhlYk4w4xn2rmxY6hwhr4zzHj+h84wq44zbDC7"
    "Zsx8MKP2eTQk6QjbEMf3UWcouTKDiPaJ2rPPTJKg4+Gyxr3JSLAyO12JAVE+RaR7FBQWFZeUjiobXV4xZmzluPEnTZg4afKUqdNOnv6pGZ+2fWbmKaeedvpn"
    "q2adcebsOXPPAmOhtq6+Yd78BWefs7BxkcPZ1NyyeMnSZctXfO7cla2rVred197RuWbtuvUbNm7avGXr+dvYrm4X19Pbx2/f4fZ4ff6dQiAY6t+1+4I9F4Yv"
    "+vzFe7/wxS99+ZKvfPXSr339G5f9z+XfvOJb3/7Od//3yu99/6qrf3DN//vhj/Zd++PrfnL9/91w4003//Rn+3/+i1tu/eVtt//qjl/f+Zu77r7n3gMHD913"
    "/8ADDz708OHfPvLoY4//7vdHnnjyD0/98ek/PfPsc8+/8OcXXzr6l5df+evfXv37a/94/Y03/3nsX8ff+vd/3n7n3ff++/4HH3708Scn8vjz+PP4cxc/7ZKK"
    "wLuYZYKU+WDyjZJ2n7xPY0WlSLpLumOMwYoKvDVrVlQQi/l5cfHAF+HsKMH4OM+YXILpzCsoYzE/Ly6R8nDaWBvcQJb7NVJlOIdo/tWFLXKj5HcAA6N/4CYy"
    "0eLC4h55n1tc/SU5ntBZhck2Iz8Hon4PRN1g4zCXpabUzM/Ai2HRii7p1UL8p/w7XS0ggRWZldoZSxnt7CJJgoH2M3Yf6pbD+E6LDpYETmVp0s5Yqr6mpAHL"
    "lDhYzK+1WJvFcBuKq4hJSSMrORK16lcUB4v51YAK+eSfOOyHNk+XjGV+GvtLii4x3zuD2TyZOPWyII39ZYixmPC8R/JWUWCxDkcbS8DzbiYgkEnzxsuI10k+"
    "P8HWSwxGTaRpPY9uqPzyiKU2LWeC2SIaFrBsu++Cny2wpDHbmIwlAb88RbaxwXFwclrtwjexBb6iWOlXrZOPwPxjyqiBLFxRGFVqtCGVNFOz88zk1hO23Dgy"
    "1hOs7+qvJxjP+WgzAqnngBpSK0xGakmtKZQmYd/VG0rnA6MNkE04c9RaIzAnkZStsjjNrbIMrgngGgEfR2INSUusqBk3CmSQxJh0rEsZz4dQYi/oSCxyNpU8"
    "P0qBthrerEEU9rvOJkrKfjdiJZLWkzdNySP1J2+2XLy3/Kia5k/eTGg7xPI1S2wdTZ1r2ps6V6xexYhG41mBQaORdJLZ6K8/VWN75Tj1E2iJHVN490fHIIjl"
    "q2l/jRjvvhqLnT5yNeJrhjMiNaO6myO9piStM59FWKMNkLwjKHAk7sjDQcRCINwEeU85N/wBX4HPO9xCNtHC13tCENfaCvM1iFMKGEik1kAiVoB2OmklJGpC"
    "6GfdPlkkvHaQ5pNpPJGdbe8iSVduV6itc+AfGZvHwr85ikfk786Ff7ziN/m7r8K/6xW/yd8NwL+/KH6Tv4PWZ/mUOtyOfBcpE23LrDOoB1mqBWK/JjNyaAs6"
    "YhrazOxqLPWUWKxRk2A9RM2p2tMinzQZc+KkMZYGWizRE3gdMCmrlwSxzEvhKRTNQ3xyK2hkN8ReCkYY59PGaOP7bB7SnzLh7Eg1lgUGWGyDZ4pJWGLtAw0s"
    "U5nUn3AwlQZLTbVZLO5oh1ia6oWqH2XH9vYXE4jopbAFk/PAvTtSUvKFdT1wFBYVyugBnZldJMmLloUVIzdiZxaTFFLvJp4gbcMP/5vgTC86qd8hsMQCCmus"
    "bMRaY7kzq5SW7xh5FQ9+qVkqQatZFDWJVB2XjkrkVcXUsTCmmNLNcV32I2bqOIilxvSmRzbuJuBYh0tlWqeOP8R6vLJ9WXNk3ijNFsksUVwsW76yA5ekYjeu"
    "Rq1PwV0bVpwn/T64a7RF8MFn2AxIjsuE5t4jbnqDpThykolL/fvOEOsSxLeKa3SwcKcjcbvZJddWcXlSIB3OcBc2Ebhz3N9XPpeqJVesyewzGUpf1lF2ERdT"
    "kwCjlA+2ZvDB7j5xs6NZfZAbG4Isdl3zgaLVY97XLxuYDxO0ekGM3JjkNrUk0mEskfJb1+tk7BwtbnpmmOqo9AzljG7GTmslY/0ZUwBP0OZ/ZKy3SPe3fu0+"
    "qnq33m7y/XdK9y+6/619VPffY/L9h6T7lz8W3EZ1/wMm3//Wy+buf0e6f7E1QHf/+ybf/7Gp+6X2X9By1lmwdZ8opDlBDgwv26ZNMyXNNHN2/dx5sxvm1s63"
    "18ImgHnV82vhmj1zhZe3yXfMXMp75A9btpTBu5oE8Twumy8ALgJ4r0vME0AemgmRxOT+meIWb9YDgx1ZNGdtnpAL+h+Mc14Im4EkOz0cDyHM0B85CAIh4cew"
    "jxSOjxUH2Lll/XBvR2MSpZxta20M9vGBlewFnDAXCrmDE2bb1jVugl/42bZgYxC21c62CY3ekNt9Thmck1XFN1afwy/smOvmvL3BvnP4M8+cdSEpB9vYsYnf"
    "sqlmy+wu6S/7ltm7G9nZFzR2nRMULrhwd2Pr3B3cBVXib7VbZs0lrz7nom4WSlLF1cy6MPomKPLAfgjAOds280zxgWrlA7WzLrzoIvLIBdHvrVPeZpfeK99E"
    "0Ou/s468c91cfyjQV7WJnd01e/fsC7bMOueisnVzAz4hWNUT8naTxJlV/tk7Z10ocGCIeG1+ADpnJ/zfORfNipbQOpWEdjWuA7bn8D1VwYW74AF4RSPc3NhY"
    "PcuxC0pzZlVwjvj92WBM9c0Fy6cKHphTQ4RKfsMPILvZ5PZZ50AcErvjnIvEFzbuIj/AG2PedEbVLnh4jnj7WdJb2d1V1XPBJp1NHpDukl90URm8SoACkdqW"
    "yrwHyiwjAebnCI17sDR7CD+QDcw2Q1xTsBMEWSXMOsfc0nfWbCg81UbGxR7LIPJRzHePi5+L0KjHz5X4+zz5c4n0uQo/F6D9dor8fP7KX/krf+Wv/JW/8lf+"
    "yl/5K3/lr/yVv/JX/spf+St/5a/8lb/yl+IqwlTgTfJ6AgYxFOLnUvzdYo1dr7Dg78X4+xfk9Ql8fqry+QK8H5+/D39X8rcWxq6PKPkX4PPjdPjLQRif0eHP"
    "FMtZ0LX5G+G3KNZrzOIvkeVnSQx/ET7PJojfivgrEsQ/0uvfUixnM8rN+peDbWry64f5K3/lr/yVv/LXsF+U2yvESDwb7h1nYj+BMVAshUMVfRK11ULOrFah"
    "eFYKmg0qNlwUxAQ4xTyiHWc9YjZcqLDUUGMRH80kLNmxY9CZwI5BihaZGyH/zHTdkH+Klo4y+rdRjiWp5WetpOgDTF06bTWyt1I6pZEP8t5e22o/iQMOMMO1"
    "J09qBXAEiW0pSRXIwP8H+sRE1eT8Nbjh9K0SrNPXagwUY2JvxyFlimKgKI5tchFmurtxRs5AEYOlxlTCbrI1TTw0p4fIME4penqkf9ikq5j0bPmPxWI3gaUM"
    "D/Q1xEK96yLqarlykDYf1t/8EwdLnZkdk5283xfd/pl4G4rSm35+Pvay6o0+2EYFZaqvnlNbXW3zeOAwTYiSJ1/V1sd8rKkmn+PIojZdexmZVKdyyNq9jLbX"
    "EzFmjLVmjhgzO/SNGWNtrCMjuQamoIzGKrVzlMyskDigQN672PiD8EvP/uneexwvJ5Q6MpHUB9WON++99qy+c59z/POMm+H6aaq1vCSjTwWNZKTU+inY3xlJ"
    "jGhJqodN/77O/s7vMVICsej9nd9ndPd3Tm8T1SDYFM6Nf3w3up07nr2KXFerP0/B+y8/eojq/mrp/g2nPrOP6v7l0v3nP97jpLp/m3T/ljOn0ZVnt3T/1put"
    "dPdfge9/y0NX/htRPmeW0r3/kHT/5pfaj1Ld/4x0//q/dzFU9x/H8r8NkqK431Iq3b9t4lgb1f02fP+E71PhtcxH+fx0Ld39bXj/L+6iK08fyvOHvVTtx7IX"
    "77+Dpbv/+yj/P4ap5G+5Rbp/0xkz6fAexvb5QYiuPEfxfudv6OTzX8S7xUbVnskWcPH+za9Rvd9ahe1h0kNUeK1OlM/0O6jwWtej/L9E1z6tfrz/ow+o2r/1"
    "UizPmPlU/dG6D/XVkw4q/Qn716X6Wn8THd4j+P6nP6Yrz2tY/l/8jur+AtT/56+uoqqvAtT/m67ZSNV+ClD/r//CeCq8BbL+v+R3VPVbgPp/48BPqOq3APX/"
    "hjfOp3s/6v8NfzlGJx/U/+vt1VTtoQD1/8anyujqC/X/xsNHqfRPAer/baffTIW3EPX/1qPbqfAWyvr/0+9R1W8h6v/Nezi68qD+X1//FN39qP83PfY1qvZZ"
    "iPp/w4w7qdpPIer/Te9fQ4cX9f/GwJt05UH9v+Gl6+jej/p/83lT6N4v6/+7Q1T3F6H+3/DjC6nKU4T6f/NffkglzyLU/1suvYCq/Reh/t9c/r905Zf1/xVf"
    "ouovRaj/1x1aRfd+1P+bC5bR3Y/6f9PAyVT9qwj1/7rDK+jk+ZpsD79K9f5i1P/rf3iASj7FqP/XX3KQqjzFqP837jhM1X+LUf9vuvQgXXlk+/+HxXT3o/7f"
    "NoHO/ilG/X9+T5Cq/Rej/t/QIFDp/2LU/+seuoHuftT/53/KTtVfimX9f/YcKvmXoP4/f3Yb3f2o/7e2t1G1hxJZ/987nkr+Jaj/zz9wBd37Uf+ve2MmXflR"
    "/28MHaeSZwnq/y0z76UrP+r/9Ss/pmo/Jaj/tyz+HFV7KEH9v/GTOXTvR/2/ccs8KvmUov7fVnwX1ftLZf3/bh2VfEpR/2+wnEb3ftT/W+54gO79qP+3HJ9F"
    "h1fW/y9Op9Kfpaj/N/ztCir9U4r6f/0T51O1t1LU/xuvCtCVH/X/eseZVO8fhfp/w4m5VP1rFOr/zVMuopLPKNT/m/v+SXc/6v/NW/9BV37U/9uY5XT3o/5f"
    "f+kZdPdfIfvH/k5Xftn+31VI1T5Hof7fYJ1P1d9Hof7fMOoiuvpC/b/x2jOp3l+G+n/9PW6q9laG+n/jjxiq9l+G+n/9TzbT3Y/6f9Pmk+nuR/2/8cIH6e5H"
    "/b/1b29Q6Z8y2f5/6Go6eaL+37zkM1Ttpwz1//nfmEt3P+r/Ldc6qNpzmaz/j+6gKv9o1P9bF1xI1Z5Ho/7f9MQ2uvtl/f/v9+juR/2/9crPUrX/0aj/N3x0"
    "HpV8Rl8qj+8n070f9f+mr3yVqv2Mlu3/h3mq9jla9v90zKZ7v6z/f3Gcqn7LUf9vnvwhFd5y2f+z42K698v+/1/fSdWey1H/b/3OVrr3y/b/ke105Zf9P1+q"
    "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"
    "MSad"
)
_NOMES_EN = {'ADBE Angle Control': {'angle': 'ADBE Angle Control-0001'}, 'ADBE Black&White': {'vermelhos': 'ADBE Black&White-0001', 'amarelos': 'ADBE Black&White-0002', 'verdes': 'ADBE Black&White-0003', 'cianos': 'ADBE Black&White-0004', 'azuis': 'ADBE Black&White-0005', 'magentas': 'ADBE Black&White-0006', 'tonalidade:': 'ADBE Black&White-0007', 'cor da tonalidade': 'ADBE Black&White-0008'}, 'ADBE Brightness & Contrast 2': {'brilho': 'ADBE Brightness & Contrast 2-0001', 'contraste': 'ADBE Brightness & Contrast 2-0002'}, 'ADBE Checkbox Control': {'checkbox': 'ADBE Checkbox Control-0001'}, 'ADBE Color Control': {'cor': 'ADBE Color Control-0001'}, 'ADBE CurvesCustom': {'canal:': 'ADBE CurvesCustom-0002', 'curvas': 'ADBE CurvesCustom-0001'}, 'ADBE Drop Shadow': {'shadow color': 'ADBE Drop Shadow-0001', 'opacity': 'ADBE Drop Shadow-0002', 'direction': 'ADBE Drop Shadow-0003', 'distance': 'ADBE Drop Shadow-0004', 'softness': 'ADBE Drop Shadow-0005', 'shadow only': 'ADBE Drop Shadow-0006'}, 'ADBE Exposure2': {'channels:': 'ADBE Exposure2-0001', 'master': 'ADBE Exposure2-0006', 'exposure': 'ADBE Exposure2-0003', 'offset': 'ADBE Exposure2-0004', 'gamma correction': 'ADBE Exposure2-0005', 'red': 'ADBE Exposure2-0011', 'red exposure': 'ADBE Exposure2-0008', 'red offset': 'ADBE Exposure2-0009', 'red gamma correction': 'ADBE Exposure2-0010', 'green': 'ADBE Exposure2-0016', 'green exposure': 'ADBE Exposure2-0013', 'green offset': 'ADBE Exposure2-0014', 'green gamma correction': 'ADBE Exposure2-0015', 'blue': 'ADBE Exposure2-0021', 'blue exposure': 'ADBE Exposure2-0018', 'blue offset': 'ADBE Exposure2-0019', 'blue gamma correction': 'ADBE Exposure2-0020'}, 'ADBE Extract': {'histograma': 'ADBE Extract-0001', 'canal': 'ADBE Extract-0002', 'ponto preto': 'ADBE Extract-0003', 'ponto branco': 'ADBE Extract-0004', 'suavidade de preto': 'ADBE Extract-0005', 'suavidade de branco': 'ADBE Extract-0006', 'inverter': 'ADBE Extract-0007'}, 'ADBE Fill': {'fill mask': 'ADBE Fill-0001', 'color': 'ADBE Fill-0002', 'horizontal feather': 'ADBE Fill-0003', 'vertical feather': 'ADBE Fill-0004', 'opacity': 'ADBE Fill-0005'}, 'ADBE Fractal Noise': {'fractal type': 'ADBE Fractal Noise-0001', 'noise type': 'ADBE Fractal Noise-0002', 'contrast': 'ADBE Fractal Noise-0004', 'brightness': 'ADBE Fractal Noise-0005', 'overflow': 'ADBE Fractal Noise-0006', 'transform': 'ADBE Fractal Noise-0007', 'rotation': 'ADBE Fractal Noise-0008', 'scale': 'ADBE Fractal Noise-0010', 'scale width': 'ADBE Fractal Noise-0011', 'scale height': 'ADBE Fractal Noise-0012', 'offset turbulence': 'ADBE Fractal Noise-0013', 'complexity': 'ADBE Fractal Noise-0015', 'sub settings': 'ADBE Fractal Noise-0016', 'sub influence (%)': 'ADBE Fractal Noise-0017', 'sub scaling': 'ADBE Fractal Noise-0018', 'sub rotation': 'ADBE Fractal Noise-0019', 'sub offset': 'ADBE Fractal Noise-0020', 'evolution': 'ADBE Fractal Noise-0023', 'evolution options': 'ADBE Fractal Noise-0024', 'cycle (in revolutions)': 'ADBE Fractal Noise-0026', 'random seed': 'ADBE Fractal Noise-0028', 'opacity': 'ADBE Fractal Noise-0029', 'blending mode': 'ADBE Fractal Noise-0030'}, 'ADBE FreePin3': {'puppet engine': 'ADBE FreePin3 Puppet Engine', 'mesh rotation refinement': 'ADBE FreePin3 Auto Rotate Pins', 'on transparent': 'ADBE FreePin3 On Transparent'}, 'ADBE Gaussian Blur 2': {'blurriness': 'ADBE Gaussian Blur 2-0001', 'blur dimensions': 'ADBE Gaussian Blur 2-0002', ' ': 'ADBE Gaussian Blur 2-0003'}, 'ADBE Glo2': {'glow based on': 'ADBE Glo2-0001', 'glow threshold': 'ADBE Glo2-0002', 'glow radius': 'ADBE Glo2-0003', 'glow intensity': 'ADBE Glo2-0004', 'composite original': 'ADBE Glo2-0005', 'glow operation': 'ADBE Glo2-0006', 'glow colors': 'ADBE Glo2-0007', 'color looping': 'ADBE Glo2-0008', 'color loops': 'ADBE Glo2-0009', 'color phase': 'ADBE Glo2-0010', 'a & b midpoint': 'ADBE Glo2-0011', 'color a': 'ADBE Glo2-0012', 'color b': 'ADBE Glo2-0013', 'glow dimensions': 'ADBE Glo2-0014'}, 'ADBE HUE SATURATION': {'channel control': 'ADBE HUE SATURATION-0002', 'channel range': 'ADBE HUE SATURATION-0003', 'master hue': 'ADBE HUE SATURATION-0004', 'master saturation': 'ADBE HUE SATURATION-0005', 'master lightness': 'ADBE HUE SATURATION-0006', 'colorize hue': 'ADBE HUE SATURATION-0008', 'colorize saturation': 'ADBE HUE SATURATION-0009', 'colorize lightness': 'ADBE HUE SATURATION-0010'}, 'ADBE Invert': {'canal': 'ADBE Invert-0001', 'mesclar com original': 'ADBE Invert-0002'}, 'ADBE Layer Control': {'layer': 'ADBE Layer Control-0001'}, 'ADBE Lens Flare': {'centro do flash': 'ADBE Lens Flare-0001', 'brilho do flash': 'ADBE Lens Flare-0002', 'tipo de lente': 'ADBE Lens Flare-0004', 'mesclar com original': 'ADBE Lens Flare-0003'}, 'ADBE Offset': {'deslocar centro para': 'ADBE Offset-0001', 'mesclar com original': 'ADBE Offset-0002'}, 'ADBE Paint': {'pintura em transparente': 'ADBE Paint On Transparent'}, 'ADBE Photo Filter': {'filtro': 'ADBE Photo Filter-0001', 'cor': 'ADBE Photo Filter-0002', 'densidade': 'ADBE Photo Filter-0003', ' ': 'ADBE Photo Filter-0004'}, 'ADBE PhotoFilterPS': {'filtro': 'ADBE PhotoFilterPS-0001', 'cor': 'ADBE PhotoFilterPS-0002', 'densidade': 'ADBE PhotoFilterPS-0003', ' ': 'ADBE PhotoFilterPS-0004'}, 'ADBE Point Control': {'ponto': 'ADBE Point Control-0001'}, 'ADBE Point3D Control': {'3d point': 'ADBE Point3D Control-0001'}, 'ADBE Posterize Time': {'taxa de quadros': 'ADBE Posterize Time-0001'}, 'ADBE Ramp': {'start of ramp': 'ADBE Ramp-0001', 'start color': 'ADBE Ramp-0002', 'end of ramp': 'ADBE Ramp-0003', 'end color': 'ADBE Ramp-0004', 'ramp shape': 'ADBE Ramp-0005', 'ramp scatter': 'ADBE Ramp-0006', 'blend with original': 'ADBE Ramp-0007'}, 'ADBE Set Matte3': {'obter fosco a partir da camada': 'ADBE Set Matte3-0001', 'usar para fosco': 'ADBE Set Matte3-0002', 'tamanhos camadas diferentes': 'ADBE Set Matte3-0004'}, 'ADBE Shift Channels': {'obter alfa de': 'ADBE Shift Channels-0001', 'obter vermelho de': 'ADBE Shift Channels-0002', 'obter verde de': 'ADBE Shift Channels-0003', 'obter azul de': 'ADBE Shift Channels-0004'}, 'ADBE Simple Choker': {'exibir': 'ADBE Simple Choker-0001', 'reduzir fosco': 'ADBE Simple Choker-0002'}, 'ADBE Slider Control': {'controle deslizante': 'ADBE Slider Control-0001'}, 'ADBE Solid Composite': {'opacidade de origem': 'ADBE Solid Composite-0001', 'cor': 'ADBE Solid Composite-0002', 'opacidade': 'ADBE Solid Composite-0003', 'modo de mesclagem': 'ADBE Solid Composite-0004'}, 'ADBE Tint': {'mapear preto para': 'ADBE Tint-0001', 'mapear branco para': 'ADBE Tint-0002', 'intensidade para tonalidade': 'ADBE Tint-0003'}, 'ADBE Tritone': {'realces': 'ADBE Tritone-0001', 'meios-tons': 'ADBE Tritone-0002', 'sombras': 'ADBE Tritone-0003', 'mesclar com original': 'ADBE Tritone-0004'}, 'CC Composite': {'opacity': 'CC Composite-0001', 'composite original': 'CC Composite-0002'}, 'CC Light Sweep': {'center': 'CC Light Sweep-0001', 'direction': 'CC Light Sweep-0002', 'shape': 'CC Light Sweep-0003', 'width': 'CC Light Sweep-0004', 'sweep intensity': 'CC Light Sweep-0005', 'edge intensity': 'CC Light Sweep-0006', 'edge thickness': 'CC Light Sweep-0007', 'light color': 'CC Light Sweep-0008', 'light reception': 'CC Light Sweep-0009'}, 'CC Particle World': {'grid & guides': 'CC Particle World-0050', 'motion path frames': 'CC Particle World-0054', 'grid position': 'CC Particle World-0056', 'grid axis': 'CC Particle World-0057', 'grid subdivisions': 'CC Particle World-0058', 'grid size': 'CC Particle World-0059', 'birth rate': 'CC Particle World-0004', 'longevity (sec)': 'CC Particle World-0005', 'producer': 'CC Particle World-0006', 'position x': 'CC Particle World-0007', 'position y': 'CC Particle World-0008', 'position z': 'CC Particle World-0009', 'radius x': 'CC Particle World-0010', 'radius y': 'CC Particle World-0011', 'radius z': 'CC Particle World-0012', 'physics': 'CC Particle World-0014', 'animation': 'CC Particle World-0015', 'velocity': 'CC Particle World-0016', 'inherit velocity %': 'CC Particle World-0017', 'gravity': 'CC Particle World-0018', 'resistance': 'CC Particle World-0041', 'extra': 'CC Particle World-0019', 'extra angle': 'CC Particle World-0020', 'floor': 'CC Particle World-0063', 'floor position': 'CC Particle World-0003', 'particle visibility': 'CC Particle World-0064', 'render animation': 'CC Particle World-0065', 'floor action': 'CC Particle World-0066', 'bounciness': 'CC Particle World-0067', 'random bounciness': 'CC Particle World-0068', 'bounce spread': 'CC Particle World-0069', 'direction axis': 'CC Particle World-0094', 'axis x': 'CC Particle World-0095', 'axis y': 'CC Particle World-0096', 'axis z': 'CC Particle World-0097', 'gravity vector': 'CC Particle World-0099', 'gravity x': 'CC Particle World-0100', 'gravity y': 'CC Particle World-0101', 'gravity z': 'CC Particle World-0102', 'particle': 'CC Particle World-0022', 'particle type': 'CC Particle World-0023', 'texture': 'CC Particle World-0044', 'texture layer': 'CC Particle World-0045', 'scatter': 'CC Particle World-0046', 'texture time': 'CC Particle World-0047', 'rotation speed': 'CC Particle World-0043', 'initial rotation': 'CC Particle World-0042', 'rotation axis': 'CC Particle World-0071', 'birth size': 'CC Particle World-0024', 'death size': 'CC Particle World-0025', 'size variation': 'CC Particle World-0026', 'max opacity': 'CC Particle World-0027', 'opacity map': 'CC Particle World-0072', 'disabled': 'CC Particle World-0105', 'color map': 'CC Particle World-0028', 'birth color': 'CC Particle World-0029', 'death color': 'CC Particle World-0030', 'custom color map': 'CC Particle World-0073', 'color at birth': 'CC Particle World-0074', 'color at 25%': 'CC Particle World-0075', 'color at 50%': 'CC Particle World-0076', 'color at 75%': 'CC Particle World-0077', 'color at death': 'CC Particle World-0078', 'volume shade (approx.)': 'CC Particle World-0040', 'transfer mode': 'CC Particle World-0039', 'extras': 'CC Particle World-0080', 'effect camera': 'CC Particle World-0032', 'distance': 'CC Particle World-0083', 'rotation x': 'CC Particle World-0034', 'rotation y': 'CC Particle World-0035', 'rotation z': 'CC Particle World-0036', 'fov': 'CC Particle World-0037', 'depth cue': 'CC Particle World-0081', 'type': 'CC Particle World-0082', 'fog color': 'CC Particle World-0084', 'light direction': 'CC Particle World-0086', 'light x': 'CC Particle World-0087', 'light y': 'CC Particle World-0088', 'light z': 'CC Particle World-0089', 'hold particle release': 'CC Particle World-0091', 'random seed': 'CC Particle World-0104'}, 'CC Radial Fast Blur': {'center': 'CC Radial Fast Blur-0001', 'amount': 'CC Radial Fast Blur-0002', 'zoom': 'CC Radial Fast Blur-0003'}, 'CC Sphere': {'rotation': 'CC Sphere-0001', 'rotation x': 'CC Sphere-0002', 'rotation y': 'CC Sphere-0003', 'rotation z': 'CC Sphere-0004', 'rotation order': 'CC Sphere-0026', 'radius': 'CC Sphere-0006', 'offset': 'CC Sphere-0007', 'render': 'CC Sphere-0008', 'light': 'CC Sphere-0009', 'light intensity': 'CC Sphere-0010', 'light color': 'CC Sphere-0011', 'light height': 'CC Sphere-0012', 'light direction': 'CC Sphere-0013', 'shading': 'CC Sphere-0015', 'ambient': 'CC Sphere-0016', 'diffuse': 'CC Sphere-0017', 'specular': 'CC Sphere-0018', 'roughness': 'CC Sphere-0019', 'metal': 'CC Sphere-0020', 'reflective': 'CC Sphere-0021', 'reflection map': 'CC Sphere-0022'}, 'CC Toner': {'tones': 'CC Toner-0005', 'highlights': 'CC Toner-0001', 'brights': 'CC Toner-0006', 'midtones': 'CC Toner-0002', 'darktones': 'CC Toner-0007', 'shadows': 'CC Toner-0003', 'blend w. original': 'CC Toner-0004'}, 'CSSnowfall': {'flakes': 'CSSnowfall-0001', 'size': 'CSSnowfall-0002', 'variation % (size)': 'CSSnowfall-0003', 'scene depth': 'CSSnowfall-0004', 'speed': 'CSSnowfall-0005', 'variation % (speed)': 'CSSnowfall-0006', 'wind': 'CSSnowfall-0007', 'variation % (wind)': 'CSSnowfall-0008', 'spread': 'CSSnowfall-0009', 'wiggle': 'CSSnowfall-0010', 'amount': 'CSSnowfall-0011', 'variation % (amount)': 'CSSnowfall-0012', 'frequency': 'CSSnowfall-0013', 'variation % (frequency)': 'CSSnowfall-0014', 'flake flatness %': 'CSSnowfall-0016', 'color': 'CSSnowfall-0018', 'opacity': 'CSSnowfall-0019', 'background illumination': 'CSSnowfall-0020', 'influence %': 'CSSnowfall-0021', 'spread width': 'CSSnowfall-0022', 'spread height': 'CSSnowfall-0023', 'transfer mode': 'CSSnowfall-0025', 'extras': 'CSSnowfall-0027', 'offset': 'CSSnowfall-0028', 'ground level %': 'CSSnowfall-0029', 'embed depth %': 'CSSnowfall-0030', 'random seed': 'CSSnowfall-0031'}, 'Keylight 906': {'about': 'Keylight 906-0001', 'view': 'Keylight 906-0002', 'screen colour': 'Keylight 906-0004', 'screen gain': 'Keylight 906-0005', 'screen balance': 'Keylight 906-0006', 'despill bias': 'Keylight 906-0007', 'alpha bias': 'Keylight 906-0008', 'screen pre-blur': 'Keylight 906-0010', 'screen matte': 'Keylight 906-0021', 'clip black': 'Keylight 906-0012', 'clip white': 'Keylight 906-0013', 'clip rollback': 'Keylight 906-0014', 'screen shrink/grow': 'Keylight 906-0015', 'screen softness': 'Keylight 906-0016', 'screen despot black': 'Keylight 906-0017', 'screen despot white': 'Keylight 906-0018', 'replace method': 'Keylight 906-0026', 'replace colour': 'Keylight 906-0027', 'inside mask': 'Keylight 906-0029', 'inside mask softness': 'Keylight 906-0024', 'source alpha': 'Keylight 906-0028', 'outside mask': 'Keylight 906-0034', 'outside mask softness': 'Keylight 906-0032', 'foreground colour correction': 'Keylight 906-0050', 'saturation': 'Keylight 906-0056', 'contrast': 'Keylight 906-0057', 'brightness': 'Keylight 906-0058', 'colour suppression': 'Keylight 906-0044', 'suppress': 'Keylight 906-0060', 'suppression balance': 'Keylight 906-0061', 'suppression amount': 'Keylight 906-0062', 'colour balancing': 'Keylight 906-0068', 'hue': 'Keylight 906-0065', 'sat': 'Keylight 906-0066', 'colour balance wheel': 'Keylight 906-0067', 'edge colour correction': 'Keylight 906-0069', 'edge hardness': 'Keylight 906-0053', 'edge softness': 'Keylight 906-0054', 'edge grow': 'Keylight 906-0055', 'edge colour suppression': 'Keylight 906-0063', 'source crops': 'Keylight 906-0079', 'x method': 'Keylight 906-0071', 'y method': 'Keylight 906-0072', 'edge colour': 'Keylight 906-0073', 'edge colour alpha': 'Keylight 906-0074', 'left': 'Keylight 906-0075', 'right': 'Keylight 906-0076', 'top': 'Keylight 906-0077', 'bottom': 'Keylight 906-0078'}}
# <<< efeitos-after
