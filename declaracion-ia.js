/* Declaración y trazabilidad del uso de IA (Ruta de investigación+IA)
   Guarda en localStorage con la clave "ruta-ia-trazabilidad": la Matriz (mismo origen
   investigium.github.io) y el reporte de la revisión pueden leer la misma bitácora.
   Fuentes: Declaración de Heredia y Guía de Penabad-Camacho et al. (2024, Educare);
   escala de Perkins et al. (2024) recogida por la Universidad de los Andes (2024). */
(function () {
  "use strict";
  var K = "ruta-ia-trazabilidad", VERSION = 2;
  var FASES = ["", "Paso 0 · Prompts y agentes", "Paso 1 · Preparar el proyecto e idea inicial", "Paso 2 · Matriz de coherencia", "Paso 3 · Revisión de literatura", "Paso 4 · Ajustar la matriz con el mapa", "Paso 5a · Cronograma", "Paso 5b · Presupuesto", "Paso 6 · Resumen del proyecto", "Paso 7 · Evaluación de coherencia", "Recolección de datos", "Análisis de datos", "Escritura y revisión"];
  var CUENTAS = ["", "Institucional", "De pago personal", "Gratuita", "Modelo local"];
  var NIVELES = ["", "1 · Sin IA", "2 · Ideas y estructura", "3 · Editar y mejorar", "4 · Completar partes con revisión humana", "5 · Uso pleno"];
  var TIPOS = ["", "Inicial", "Secundario · enriquecer", "Secundario · ampliar", "Secundario · refinar", "Secundario · aclarar", "Complementario · redacción y ortografía", "Complementario · citación y formato", "Complementario · traducción", "Complementario · otro"];
  var COMP = [
    ["informado", "Uso informado", "Conozco cómo funciona la herramienta, sus límites y sus riesgos."],
    ["transparente", "Uso transparente", "Declaro qué modelo usé, en qué fase, cuándo y para qué."],
    ["filtrado", "Uso filtrado", "No integré ninguna respuesta sin revisar su pertinencia y su veracidad."],
    ["integro", "Uso íntegro", "No presento como propio lo que generó la IA y lo cito según la norma de mi programa."],
    ["responsable", "Uso responsable", "No entregué datos personales ni confidenciales sin anonimizar ni autorización."]
  ];
  /* emisor y enlace para la referencia APA de cada modelo */
  var EMISORES = [[/chatgpt|gpt/i, "OpenAI", "ChatGPT", "https://chatgpt.com"], [/claude/i, "Anthropic", "Claude", "https://claude.ai"], [/gemini|bard/i, "Google", "Gemini", "https://gemini.google.com"], [/copilot/i, "Microsoft", "Copilot", "https://copilot.microsoft.com"], [/elicit/i, "Elicit", "Elicit", "https://elicit.com"], [/perplexity/i, "Perplexity AI", "Perplexity", "https://www.perplexity.ai"], [/deepseek/i, "DeepSeek", "DeepSeek", "https://chat.deepseek.com"], [/notebooklm/i, "Google", "NotebookLM", "https://notebooklm.google.com"]];

  var COLS_U = [["sel", FASES], ["date"], ["text"], ["sel", CUENTAS], ["text"], ["ta"], ["ta"], ["ta"], ["sel", NIVELES]];
  var HDR_U = ["Fase", "Fecha", "Herramienta y versión", "Tipo de cuenta", "Prompts usados", "Para qué la usó", "Qué integró y qué descartó", "Cómo la filtró y verificó", "Nivel de uso"];
  var COLS_P = [["text"], ["sel", TIPOS], ["text"], ["sel", FASES], ["ta"], ["ta"]];
  var HDR_P = ["Código", "Tipo", "Deriva de", "Fase", "Texto del prompt", "Qué cambió y por qué"];
  var CAMPOS = ["nombre", "programa", "titulo", "lineamiento", "financiamiento"];

  var $ = function (q) { return document.querySelector(q); };
  var F = function (v) { return v != null && String(v).trim() !== ""; };
  var esc = function (x) { return String(x == null ? "" : x).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var hoy = function () { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  var vacioU = function () { return ["", hoy(), "", "", "", "", "", "", ""]; };
  var vacioP = function () { return ["", "", "", "", "", ""]; };

  var S;
  try { S = JSON.parse(localStorage.getItem(K) || "null"); } catch (e) { S = null; }
  if (!S || S.v !== VERSION || !Array.isArray(S.usos)) S = { v: VERSION, usos: [vacioU()], prompts: [vacioP()], comp: {}, texto: "" };
  function persist() { try { localStorage.setItem(K, JSON.stringify(S)); } catch (e) {} }

  function tabla(body, key, cols, hdr, nueva) {
    var el = $(body);
    function draw() {
      el.innerHTML = S[key].map(function (r, i) {
        return "<tr>" + cols.map(function (c, j) {
          var al = ' aria-label="' + esc(hdr[j] + ", fila " + (i + 1)) + '" data-k="' + key + '" data-r="' + i + '" data-j="' + j + '"';
          var ctl = c[0] === "ta" ? '<textarea rows="2"' + al + ">" + esc(r[j]) + "</textarea>"
            : c[0] === "sel" ? "<select" + al + ">" + c[1].map(function (o) { return "<option" + ((r[j] || "") === o ? " selected" : "") + ">" + esc(o) + "</option>"; }).join("") + "</select>"
            : '<input type="' + c[0] + '"' + al + ' value="' + esc(r[j]) + '">';
          return '<td data-l="' + esc(hdr[j]) + '">' + ctl + "</td>";
        }).join("") + '<td><button class="btn mini" type="button" data-del="' + key + '" data-r="' + i + '" aria-label="Quitar fila ' + (i + 1) + '">Quitar</button></td></tr>';
      }).join("");
    }
    function set(e) { var t = e.target; if (t.dataset.k !== key) return; S[key][+t.dataset.r][+t.dataset.j] = t.value; persist(); cambio(); }
    el.addEventListener("input", set);
    el.addEventListener("change", set);
    el.addEventListener("click", function (e) {
      var b = e.target.closest("[data-del]"); if (!b || b.dataset.del !== key) return;
      S[key].splice(+b.dataset.r, 1); if (!S[key].length) S[key].push(nueva());
      persist(); draw(); cambio();
    });
    draw(); return draw;
  }
  var drawU = tabla("#trzBody", "usos", COLS_U, HDR_U, vacioU);
  var drawP = tabla("#prmBody", "prompts", COLS_P, HDR_P, vacioP);
  $("#trzAdd").onclick = function () { S.usos.push(vacioU()); persist(); drawU(); };
  $("#prmAdd").onclick = function () { S.prompts.push(vacioP()); persist(); drawP(); };

  $("#trzEjemplo").onclick = function () {
    if (usosLlenos().length && !confirm("El ejemplo reemplaza lo que ha registrado. ¿Continuar?")) return;
    var P1 = FASES[3], P2 = FASES[4], P5 = FASES[8];
    S.usos = [
      [P1, "2026-11-12", "Claude · Opus", "De pago personal", "P-01, P-01.1", "Ordenar la idea inicial en un problema con población y contexto", "Integré la delimitación del contexto; descarté la pregunta que propuso", "Conversado con el director", NIVELES[2]],
      [P1, "2026-11-19", "ChatGPT · GPT-5", "Institucional", "P-07, P-07.1, P-07.2", "Revisar la coherencia entre pregunta, objetivos y técnicas", "Integré dos de cinco técnicas; descarté el grupo focal", "Rúbrica de coherencia de la Ruta", NIVELES[3]],
      [P2, "2026-11-26", "Elicit", "Gratuita", "B-02", "Proponer términos para las cadenas de búsqueda", "Agregué tres sinónimos; descarté los términos en inglés británico", "Cadenas probadas en Scopus y SciELO", NIVELES[2]],
      [P2, "2026-12-02", "ChatGPT · GPT-5", "Institucional", "F-04, F-04.1", "Extraer datos de 13 estudios a la tabla de evidencia", "Corregí 4 de 52 celdas", "DOI revisados en Crossref y doble lectura de 3 estudios", NIVELES[4]],
      [P5, "2026-12-08", "Copilot institucional", "Institucional", "R-01, R-01.1", "Revisar la claridad del resumen que escribí", "Acepté cambios de puntuación; mantuve mi redacción", "Leído de nuevo por mí y por el director", NIVELES[3]]
    ];
    S.prompts = [
      ["P-01", TIPOS[1], "", P1, "Con base en mis notas adjuntas, ayúdame a delimitar el problema: población, fenómeno, contexto y alcance. No propongas autores.", ""],
      ["P-01.1", TIPOS[5], "P-01", P1, "¿Por qué propones ese alcance? Explica qué parte de mis notas lo sostiene.", "La delimitación no citaba mis notas"],
      ["P-07", TIPOS[1], "", P1, "Revisa la coherencia entre la pregunta, los objetivos y las técnicas de la matriz adjunta.", ""],
      ["P-07.1", TIPOS[4], "P-07", P1, "Trabaja solo con el adjunto y marca [FALTA] lo que no esté.", "La respuesta inventaba autores"],
      ["P-07.2", TIPOS[2], "P-07", P1, "Agrega para cada técnica qué objetivo específico atiende.", "Faltaba relacionar técnica y objetivo"],
      ["B-02", TIPOS[1], "", P2, "Sugiere sinónimos y términos controlados para: escritura académica, IA generativa, estudiantes universitarios.", ""],
      ["F-04", TIPOS[1], "", P2, "Extrae de cada PDF: autor, año, país, diseño, participantes y hallazgo principal. Si un dato no está, escribe [NO ESTÁ].", ""],
      ["F-04.1", TIPOS[3], "F-04", P2, "Agrega una columna con las limitaciones que declara cada estudio.", "La tabla no permitía valorar la calidad"],
      ["R-01", TIPOS[1], "", P5, "Señala frases poco claras en mi resumen. No reescribas el texto: solo indica dónde y por qué.", ""],
      ["R-01.1", TIPOS[6], "R-01", P5, "Corrige solo la ortografía y la puntuación del párrafo final.", ""]
    ];
    S.texto = ""; S.textoEditado = false; editado = false;
    persist(); drawU(); drawP(); cambio(true);
  };

  /* compromisos */
  $("#trzCompromisos").innerHTML = COMP.map(function (c) {
    return '<label class="campo" style="display:flex;gap:10px;align-items:flex-start;font-weight:400"><input type="checkbox" data-comp="' + c[0] + '"' + (S.comp[c[0]] ? " checked" : "") + ' style="margin-top:4px"><span><b>' + esc(c[1]) + ".</b> " + esc(c[2]) + "</span></label>";
  }).join("");
  $("#trzCompromisos").addEventListener("change", function (e) { var t = e.target; if (!t.dataset.comp) return; S.comp[t.dataset.comp] = t.checked; persist(); cambio(); });

  /* utilidades de lenguaje */
  var MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  function mes(iso) { var p = String(iso || "").split("-"); return p.length > 1 ? MESES[+p[1] - 1] + " de " + p[0] : ""; }
  function lista(a) { return a.length < 2 ? (a[0] || "") : a.slice(0, -1).join(", ") + " y " + a[a.length - 1]; }
  function uniq(a) { return a.filter(function (x, i) { return F(x) && a.indexOf(x) === i; }); }
  function minus(v) { return /^[A-ZÁÉÍÓÚÑ][a-záéíóúñ]/.test(v) ? v.charAt(0).toLowerCase() + v.slice(1) : v; }
  function usosLlenos() { return S.usos.filter(function (r) { return F(r[2]); }); }
  function promptsLlenos() { return S.prompts.filter(function (r) { return F(r[0]); }); }
  function grupo(t) { return /^Inicial/.test(t) ? "ini" : /^Secundario/.test(t) ? "sec" : /^Complementario/.test(t) ? "com" : ""; }
  function conteo() {
    var Pr = promptsLlenos(), fases = FASES.filter(function (f) { return f && Pr.some(function (r) { return r[3] === f; }); });
    if (Pr.some(function (r) { return !F(r[3]); })) fases.push("");
    return fases.map(function (f) {
      var R = Pr.filter(function (r) { return (r[3] || "") === f; }), c = { ini: 0, sec: 0, com: 0 };
      R.forEach(function (r) { var g = grupo(r[1]); if (g) c[g]++; });
      return [f || "Sin fase", c.ini, c.sec, c.com, R.length];
    });
  }

  /* red de prompts: árbol por fase a partir de "Deriva de" */
  function arbol() {
    var Pr = promptsLlenos(), por = {};
    Pr.forEach(function (r) { por[r[0].trim()] = r; });
    var hijos = {}; Pr.forEach(function (r) { var p = (r[2] || "").trim(); if (p && por[p] && p !== r[0].trim()) (hijos[p] = hijos[p] || []).push(r); });
    var raices = Pr.filter(function (r) { var p = (r[2] || "").trim(); return !p || !por[p]; });
    return { raices: raices, hijos: hijos };
  }
  function pintarRed() {
    var A = arbol(), caja = $("#redPrompts");
    if (!A.raices.length) { caja.innerHTML = '<p class="nota">Registre prompts con su tipo y su origen para ver aquí la red.</p>'; $("#redConteo").innerHTML = ""; return; }
    function nodo(r, vistos) {
      var cod = r[0].trim(); if (vistos[cod]) return ""; vistos[cod] = 1;
      var h = (A.hijos[cod] || []).map(function (x) { return nodo(x, vistos); }).join("");
      var g = grupo(r[1]);
      var pill = '<span style="display:inline-block;padding:1px 10px;border-radius:999px;font-weight:700;' + (g === "ini" ? "background:var(--lab,#74c7ee)" : g === "com" ? "background:#17181A;color:#fff" : "background:#E3E5E8") + '">' + esc(cod) + "</span>";
      return '<li style="margin:6px 0">' + pill + ' <span class="nota" style="margin:0">' + esc(r[1] || "Sin tipo") + (F(r[4]) ? " · " + esc(r[4].slice(0, 90)) + (r[4].length > 90 ? "…" : "") : "") + "</span>" + (h ? '<ul style="list-style:none;margin:0;padding-left:22px;border-left:2px solid #E3E5E8">' + h + "</ul>" : "") + "</li>";
    }
    var porFase = {}; A.raices.forEach(function (r) { (porFase[r[3] || "Sin fase"] = porFase[r[3] || "Sin fase"] || []).push(r); });
    var vistos = {};
    caja.innerHTML = Object.keys(porFase).map(function (f) {
      return '<p style="margin:12px 0 2px;font-weight:700">' + esc(f) + '</p><ul style="list-style:none;margin:0;padding:0">' + porFase[f].map(function (r) { return nodo(r, vistos); }).join("") + "</ul>";
    }).join("");
    var C = conteo(), tot = C.reduce(function (a, r) { return [0, a[1] + r[1], a[2] + r[2], a[3] + r[3], a[4] + r[4]]; }, [0, 0, 0, 0, 0]);
    $("#redConteo").innerHTML = "<thead><tr><th>Fase</th><th>Iniciales</th><th>Secundarios</th><th>Complementarios</th><th>Total</th></tr></thead><tbody>" +
      C.map(function (r) { return "<tr>" + r.map(function (x) { return "<td>" + esc(x) + "</td>"; }).join("") + "</tr>"; }).join("") +
      "<tr><td><b>Total</b></td><td><b>" + tot[1] + "</b></td><td><b>" + tot[2] + "</b></td><td><b>" + tot[3] + "</b></td><td><b>" + tot[4] + "</b></td></tr></tbody>";
  }

  /* referencias APA de los modelos registrados */
  function referencias() {
    var U = usosLlenos(), vistos = {}, out = [];
    U.forEach(function (r) {
      var h = r[2].trim(), e = EMISORES.filter(function (x) { return x[0].test(h); })[0];
      var ver = (h.split("·")[1] || "").trim(), anio = (r[1] || hoy()).slice(0, 4);
      var clave = (e ? e[2] : h) + "|" + ver + "|" + anio; if (vistos[clave]) return; vistos[clave] = 1;
      out.push(e ? e[1] + ". (" + anio + "). " + e[2] + (ver ? " (" + ver + ")" : "") + " [Modelo de lenguaje]. " + e[3]
        : "[Empresa]. (" + anio + "). " + h + " [Modelo de lenguaje]. [URL]");
    });
    return out;
  }

  /* declaración para la metodología */
  function generar() {
    var U = usosLlenos(); if (!U.length) return "";
    var herr = uniq(U.map(function (r) { return r[2].trim(); }));
    var fechas = U.map(function (r) { return r[1]; }).filter(F).sort();
    var fases = uniq(U.map(function (r) { return r[0]; }));
    var porFase = fases.map(function (f) {
      var t = uniq(U.filter(function (r) { return r[0] === f; }).map(function (r) { return minus((r[5] || "").trim().replace(/\.$/, "")); }));
      return minus(f.replace(/^Paso \d+[ab]? · /, "")) + (t.length ? " (" + lista(t) + ")" : "");
    });
    var nivMax = U.map(function (r) { return NIVELES.indexOf(r[8]); }).reduce(function (a, b) { return Math.max(a, b); }, 0);
    var verif = uniq(U.map(function (r) { return minus((r[7] || "").trim().replace(/\.$/, "")); }));
    var C = conteo(), n = C.reduce(function (a, r) { return [a[0] + r[1], a[1] + r[2], a[2] + r[3]]; }, [0, 0, 0]);
    var t = "En este proyecto se usó IA generativa (" + lista(herr) + ")";
    if (fechas.length) { var a = mes(fechas[0]), b = mes(fechas[fechas.length - 1]), ya = fechas[0].slice(0, 4) === fechas[fechas.length - 1].slice(0, 4); t += a === b ? " en " + a : " entre " + (ya ? a.replace(/ de \d{4}$/, "") : a) + " y " + b; }
    t += ". Intervino en " + (fases.length === 1 ? "una fase" : fases.length + " fases") + ": " + lista(porFase) + ".";
    if (nivMax > 0) t += " El nivel de uso más alto fue el " + NIVELES[nivMax].toLowerCase().replace(" · ", ", ") + " (Perkins et al., 2024).";
    if (n[0] + n[1] + n[2]) { var PL = { prompt: "prompts", inicial: "iniciales", secundario: "secundarios", complementario: "complementarios" }; var pl = function (k, w) { return k + " " + (k === 1 ? w : PL[w]); }; t += " Se registraron " + pl(n[0] + n[1] + n[2], "prompt") + ": " + pl(n[0], "inicial") + ", " + pl(n[1], "secundario") + " y " + pl(n[2], "complementario") + "; su texto y su red de relaciones están en el anexo A."; }
    else t += " Los prompts se registraron con código y se incluyen en el anexo A.";
    if (verif.length) t += " Ninguna respuesta se integró sin revisión humana; se verificaron así: " + lista(verif) + ".";
    if (nivMax >= 4) t += " Los fragmentos generados con IA que se conservan en el texto están marcados con comillas o nota al pie.";
    if (S.comp.responsable) t += " No se entregaron a la IA datos personales ni confidenciales sin anonimizar.";
    t += F(S.financiamiento) && !/^ningun/i.test(S.financiamiento.trim()) ? " El uso de IA contó con financiamiento de " + S.financiamiento.trim().replace(/\.$/, "") + "." : " El uso de IA no contó con financiamiento de terceros.";
    t += " La IA no redactó resultados ni conclusiones y no figura como autora; las decisiones metodológicas y la responsabilidad del texto son de quien investiga.";
    return t;
  }
  var editado = !!S.textoEditado;
  function cambio(forzar) { pintarRed(); pintarLinea(); estadoRubrica(); if (editado && !forzar) return; S.texto = generar(); $("#trzTexto").value = S.texto; persist(); }
  $("#trzTexto").value = S.texto || generar();
  $("#trzTexto").addEventListener("input", function () { S.texto = this.value; editado = S.textoEditado = true; persist(); });
  $("#trzRegenerar").onclick = function () { editado = S.textoEditado = false; cambio(true); };
  $("#trzCopiar").onclick = function () { var b = this; navigator.clipboard.writeText($("#trzTexto").value).then(function () { b.textContent = "Copiado"; setTimeout(function () { b.textContent = "Copiar"; }, 1600); }); };
  CAMPOS.forEach(function (k) { var el = $("#trz" + k.charAt(0).toUpperCase() + k.slice(1)); el.value = S[k] || ""; el.addEventListener("input", function () { S[k] = el.value; persist(); if (k === "financiamiento") cambio(); }); });
  pintarRed(); pintarLinea(); estadoRubrica();

  /* Word: mismo generador y misma integridad (SRI) que el resto de la Ruta */
  var LIB = ["https://cdn.jsdelivr.net/npm/docx@8.5.0/build/index.umd.js", "https://unpkg.com/docx@8.5.0/build/index.umd.js"];
  var SRI = "sha384-4xaIisuLEy2lo2HkB2C4rEf7v8jbTb2kuogX6TkuEt9feTWKBSFSOzsqNNbV+sKh";
  function cargar() {
    if (window.docx) return Promise.resolve(window.docx);
    return LIB.reduce(function (p, u) {
      return p.then(function (d) {
        if (d) return d;
        return new Promise(function (ok) { var s = document.createElement("script"); s.src = u; s.integrity = SRI; s.crossOrigin = "anonymous"; s.onload = function () { ok(window.docx || null); }; s.onerror = function () { ok(null); }; document.head.appendChild(s); });
      });
    }, Promise.resolve(null));
  }
  /* partes(d, pref): página de declaración (p1) y bloque de trazabilidad (ch).
     Las usan el Word de esta sección y el informe integral del proyecto. */
  function partes(d, pref) {
    pref = pref || "";
    var P = function (t, o) { o = o || {}; return new d.Paragraph({ children: [new d.TextRun({ text: String(t == null ? "" : t), bold: !!o.b, italics: !!o.i, size: o.s || 22, color: o.c })], indent: o.ind ? { left: o.ind } : undefined, spacing: { after: o.a == null ? 120 : o.a, before: o.bf || 0 } }); };
    var H2 = function (t) { return P(t, { b: true, s: 26, c: "1B44CC", bf: 280, a: 100 }); };
    var cell = function (t, o) { o = o || {}; return new d.TableCell({ children: [new d.Paragraph({ children: [new d.TextRun({ text: String(F(t) || t === 0 ? t : "—"), bold: !!o.b, size: o.s || 18, color: o.c })] })], shading: o.f ? { type: d.ShadingType.CLEAR, fill: o.f, color: "auto" } : undefined, width: o.w ? { size: o.w, type: d.WidthType.PERCENTAGE } : undefined }); };
    var hdr = function (H) { return new d.TableRow({ tableHeader: true, children: H.map(function (h) { return cell(h, { b: true, f: "141821", c: "FFFFFF" }); }) }); };
    var tabla = function (rows) { return new d.Table({ width: { size: 100, type: d.WidthType.PERCENTAGE }, rows: rows }); };
    var falta = function (v) { return F(v) ? v : "[FALTA]"; };
    var U = usosLlenos(), Pr = promptsLlenos();
    var herr = uniq(U.map(function (r) { return r[2].trim(); }));
    var fases = uniq(U.map(function (r) { return r[0]; }));
    var nivMax = U.map(function (r) { return NIVELES.indexOf(r[8]); }).reduce(function (a, b) { return Math.max(a, b); }, 0);

    /* Página 1: declaración para firmar, antes del índice */
    var p1 = [
      P("Declaración de uso de inteligencia artificial (IA)", { b: true, s: 32, c: "141821", a: 200 }),
      tabla([["Nombre", S.nombre], ["Programa", S.programa], ["Título del trabajo", S.titulo], ["Lineamiento institucional", S.lineamiento]].map(function (kv) { return new d.TableRow({ children: [cell(kv[0], { b: true, f: "EEF2FE", w: 30, s: 20 }), cell(falta(kv[1]), { w: 70, s: 20, c: F(kv[1]) ? undefined : "C81E4A" })] }); })),
      P("", { a: 120 }),
      P("Declaro lo siguiente sobre el uso de herramientas de IA generativa en la elaboración de este trabajo:", { a: 160 }),
      P("1. Nivel y tipo de uso", { b: true, a: 60 }),
      P(nivMax ? "El nivel de uso más alto fue el " + NIVELES[nivMax].toLowerCase().replace(" · ", ", ") + ", según la escala de Perkins et al. (2024)." : "[FALTA: nivel de uso]", { ind: 360 }),
      P("2. Propósito y fases", { b: true, a: 60 }),
      P(fases.length ? "La IA se usó en " + lista(fases.map(function (f) { return minus(f.replace(/^Paso \d+[ab]? · /, "")); })) + ". El detalle de cada uso está en la tabla de trazabilidad." : "[FALTA: fases]", { ind: 360 }),
      P("3. Herramientas y documentación", { b: true, a: 60 }),
      P("Modelos: " + (herr.length ? lista(herr) : "[FALTA]") + ". Los prompts se registraron con código, tipo y origen; su texto completo y su red de relaciones están en el anexo A.", { ind: 360 }),
      P("Financiamiento de terceros: " + (F(S.financiamiento) ? S.financiamiento : "ninguno") + ".", { ind: 360 }),
      P("4. Aporte intelectual, responsabilidad y autoría", { b: true, a: 60 }),
      P("La concepción, el análisis, las decisiones metodológicas y las conclusiones son mías. Revisé cada respuesta de la IA antes de integrarla y verifiqué la veracidad de la información y de las referencias. La IA no figura como autora: soy responsable de la calidad del trabajo y de su contenido.", { ind: 360, a: 360 }),
      P("Fecha: " + hoy(), { a: 480 }),
      P("______________________________", { a: 40 }),
      P(F(S.nombre) ? S.nombre : "Nombre y firma", { s: 20 })
    ];

    /* Páginas siguientes: trazabilidad */
    var ch = [
      H2(pref + "1. Declaración para la metodología"),
      P(falta($("#trzTexto").value)),
      H2(pref + "2. Trazabilidad por fase"),
      U.length ? tabla([hdr(HDR_U)].concat(U.map(function (r) { return new d.TableRow({ children: r.map(function (x) { return cell(x); }) }); }))) : P("Sin usos registrados.", { i: true })
    ];
    if (U.length) {
      ch.push(H2(pref + "3. Línea de tiempo y resumen por fase"));
      var C = conteo(), porF = {}; C.forEach(function (r) { porF[r[0]] = r; });
      var fs = FASES.filter(function (f) { return f && U.some(function (r) { return r[0] === f; }); });
      ch.push(tabla([hdr(["Fase", "Periodo", "Modelos", "Usos", "Nivel más alto", "Prompts (ini · sec · comp)"])].concat(fs.map(function (f) {
        var R = U.filter(function (r) { return r[0] === f; }), c = porF[f];
        var n = R.map(function (r) { return NIVELES.indexOf(r[8]); }).reduce(function (a, b) { return Math.max(a, b); }, 0);
        var dd = R.map(function (r) { return r[1]; }).filter(F).sort();
        return new d.TableRow({ children: [cell(f, { b: true }), cell(periodo(dd[0], dd[dd.length - 1])), cell(uniq(R.map(function (r) { return r[2].trim(); })).join(", ")), cell(String(R.length)), cell(n ? NIVELES[n] : "—"), cell(c ? c[1] + " · " + c[2] + " · " + c[3] : "0")] });
      }))));
    }
    ch.push(H2(pref + "4. Red de prompts"));
    var A = arbol();
    if (A.raices.length) {
      var vistos = {};
      var linea = function (r, nivel) {
        var cod = r[0].trim(); if (vistos[cod]) return; vistos[cod] = 1;
        ch.push(P((nivel ? "└ " : "● ") + cod + " · " + (r[1] || "Sin tipo") + (F(r[3]) && !nivel ? " · " + r[3] : ""), { ind: 360 * nivel, a: 40, b: !nivel }));
        (A.hijos[cod] || []).forEach(function (x) { linea(x, nivel + 1); });
      };
      A.raices.forEach(function (r) { linea(r, 0); });
      var Ct = conteo(); ch.push(P("", { a: 80 }));
      ch.push(tabla([hdr(["Fase", "Iniciales", "Secundarios", "Complementarios", "Total"])].concat(Ct.map(function (r) { return new d.TableRow({ children: r.map(function (x) { return cell(x); }) }); }))));
      ch.push(P("Tipos según Penabad-Camacho, Morera-Castro y Penabad-Camacho (2024).", { i: true, s: 18, c: "4B5563", bf: 80 }));
    } else ch.push(P("Sin prompts registrados.", { i: true }));
    ch.push(H2(pref + "5. Compromisos de uso"));
    COMP.forEach(function (c) { ch.push(P((S.comp[c[0]] ? "☑ " : "☐ ") + c[1] + ". " + c[2], { a: 60 })); });
    ch.push(H2(pref ? pref + "6. Prompts usados (anexo A)" : "Anexo A. Prompts usados"));
    ch.push(Pr.length ? tabla([hdr(HDR_P)].concat(Pr.map(function (r) { return new d.TableRow({ children: r.map(function (x, j) { return cell(x, j === 0 ? { b: true } : {}); }) }); }))) : P("Sin prompts registrados.", { i: true }));
    ch.push(H2(pref ? pref + "7. Referencias de los modelos y fuentes" : "Referencias"));
    referencias().concat([
      "Committee on Publication Ethics [COPE]. (2023). Authorship and AI tools: COPE position statement. https://publicationethics.org/cope-position-statements/ai-author",
      "Penabad-Camacho, L., Morera-Castro, M. y Penabad-Camacho, M. A. (2024). Guía para uso y reporte de inteligencia artificial en revistas científico-académicas. Revista Electrónica Educare, 28(S), 1-41. https://doi.org/10.15359/ree.28-S.19830",
      "Penabad-Camacho, L., Penabad-Camacho, M. A., Mora-Campos, A., Cerdas-Vega, G., Morales-López, Y., Ulate-Segura, M., Méndez-Solano, A., Nova-Bustos, N., Vega-Solano, M. F. y Castro-Solano, M. M. (2024). Declaración de Heredia: Principios sobre el uso de inteligencia artificial en la edición científica. Revista Electrónica Educare, 28(S), 1-10. https://doi.org/10.15359/ree.28-S.19967",
      "Perkins, M., Furze, L., Roe, J. y MacVaugh, J. (2024). The Artificial Intelligence Assessment Scale (AIAS): A framework for ethical integration of generative AI in educational assessment. Journal of University Teaching and Learning Practice, 21(6). https://doi.org/10.53761/q3azde36",
      "Universidad de los Andes. (2024). Lineamientos para el uso de inteligencia artificial generativa (IAG) en la Universidad de los Andes. https://secretariageneral.uniandes.edu.co/images/documents/lineamientos-uso-inteligencia-artificial-generativa-IAG-uniandes.pdf"
    ]).forEach(function (r) { ch.push(P(r, { s: 20, a: 80 })); });

    return { p1: p1, ch: ch, vacio: !U.length && !Pr.length };
  }
  function construir(d) {
    var X = partes(d), p1 = X.p1;
    var ch = [new d.Paragraph({ children: [new d.TextRun({ text: "Trazabilidad del uso de IA", bold: true, size: 32, color: "141821" })], spacing: { after: 80 } }), new d.Paragraph({ children: [new d.TextRun({ text: "Ruta de investigación+IA · Elver Chaparro Cardozo", size: 20, color: "4B5563" })], spacing: { after: 200 } })].concat(X.ch);
    var margen = { top: 1000, bottom: 1000, left: 1100, right: 1100 };
    return new d.Document({ styles: { default: { document: { run: { font: "Calibri", size: 22 } } } }, sections: [
      { properties: { page: { margin: margen } }, children: p1 },
      { properties: { page: { size: { orientation: d.PageOrientation.LANDSCAPE }, margin: margen } }, children: ch }
    ] });
  }
  $("#trzDocx").onclick = function () {
    var b = this, est = $("#trzEstado"); est.textContent = "Preparando el documento…"; b.disabled = true;
    cargar().then(function (d) {
      if (!d) { est.textContent = "No se pudo cargar el generador de Word. Revise la conexión."; return; }
      return d.Packer.toBlob(construir(d)).then(function (blob) {
        var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "Declaracion_y_trazabilidad_IA_" + hoy() + ".docx";
        document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
        est.textContent = "Documento descargado.";
      });
    }).catch(function () { est.textContent = "No se pudo crear el documento."; }).then(function () { b.disabled = false; });
  };
  /* Paso 8 de la revisión (RAISE): pasar su tabla de herramientas a la bitácora */
  var addIa = document.getElementById("addIa");
  if (addIa) {
    var bt = document.createElement("button"); bt.className = "btn sec"; bt.type = "button"; bt.textContent = "Pasar a la bitácora de IA";
    addIa.parentNode.appendChild(bt);
    bt.onclick = function () {
      var R; try { R = JSON.parse(localStorage.getItem("ruta-ia-rsl-v1") || "{}"); } catch (e) { R = {}; }
      var I = (R.ia || []).filter(function (r) { return F(r[0]); }), fase = FASES[4], n = 0;
      if (!I.length) { bt.textContent = "La tabla está vacía"; setTimeout(function () { bt.textContent = "Pasar a la bitácora de IA"; }, 1800); return; }
      S.usos = S.usos.filter(function (u) { return F(u[2]); });
      I.forEach(function (r) {
        var h = r[0].trim() + (F(r[1]) && r[1].trim() !== "—" ? " · " + r[1].trim() : "");
        if (S.usos.some(function (u) { return u[0] === fase && u[2] === h && u[1] === (r[2] || ""); })) return;
        S.usos.push([fase, r[2] || "", h, "", "", r[3] || "", "", "", ""]); n++;
      });
      if (!S.usos.length) S.usos.push(vacioU());
      persist(); drawU(); cambio();
      bt.textContent = n ? "Pasados: " + n + ". Complete prompts y verificación en “Declarar el uso de IA”" : "Ya estaban en la bitácora";
    };
  }

  /* ---------- Línea de tiempo por fase ---------- */
  function fecha(iso) { var MES3 = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"], p = String(iso || "").split("-"); return p.length === 3 ? +p[2] + " " + MES3[+p[1] - 1] + " " + p[0] : (iso || ""); }
  function periodo(a, b) { return !a ? "Sin fecha" : a === b ? fecha(a) : fecha(a) + " – " + fecha(b); }
  function linea() {
    var U = usosLlenos(), Pr = promptsLlenos();
    return FASES.filter(function (f) { return f && U.some(function (r) { return r[0] === f; }); }).map(function (f) {
      var R = U.filter(function (r) { return r[0] === f; }), d = R.map(function (r) { return r[1]; }).filter(F).sort();
      return { fase: f, ini: d[0] || "", fin: d[d.length - 1] || "", herr: uniq(R.map(function (r) { return r[2].trim(); })), usos: R.length, prompts: Pr.filter(function (p) { return p[3] === f; }).length };
    });
  }
  function pintarLinea() {
    var caja = document.getElementById("trzLinea"); if (!caja) return;
    var L = linea();
    if (!L.length) { caja.innerHTML = '<p class="nota">Cuando registre usos con fecha y fase, aquí verá en qué periodo usó la IA en cada etapa.</p>'; return; }
    var t = L.map(function (x) { return x.ini; }).concat(L.map(function (x) { return x.fin; })).filter(F).sort();
    var t0 = Date.parse(t[0]), t1 = Date.parse(t[t.length - 1]), span = Math.max(t1 - t0, 864e5);
    caja.innerHTML = '<div class="scroll" style="position:relative;min-width:0;max-width:100%"><table style="min-width:760px"><thead><tr><th>Fase</th><th>Periodo</th><th style="width:28%">En el tiempo</th><th>Herramientas</th><th>Usos</th><th>Prompts</th></tr></thead><tbody>' +
      L.map(function (x) {
        var a = x.ini ? (Date.parse(x.ini) - t0) / span * 100 : 0, b = x.fin ? (Date.parse(x.fin) - t0) / span * 100 : a;
        var bar = x.ini ? '<div style="position:relative;height:12px;background:#F1F2F3;border-radius:6px" aria-hidden="true"><span style="position:absolute;top:0;bottom:0;left:' + a.toFixed(1) + '%;width:max(12px,' + (b - a).toFixed(1) + '%);background:var(--lab,#74c7ee);border-radius:6px"></span></div>' : "";
        return "<tr><td><b>" + esc(x.fase) + "</b></td><td>" + esc(periodo(x.ini, x.fin)) + "</td><td>" + bar + "</td><td>" + esc(x.herr.join(", ")) + "</td><td>" + x.usos + "</td><td>" + x.prompts + "</td></tr>";
      }).join("") + "</tbody></table></div>" +
      '<p class="nota" style="margin-top:8px">Uso de IA entre ' + esc(fecha(t[0])) + " y " + esc(fecha(t[t.length - 1])) + ", en " + (L.length === 1 ? "una fase" : L.length + " fases") + ".</p>";
  }

  /* ---------- Anotar desde cada paso: marca la fase y la fecha ---------- */
  function faseDe(code) { var c = String(code || "").toLowerCase(); return FASES.filter(function (f) { return f.toLowerCase().indexOf("paso " + c + " ·") === 0; })[0] || ""; }
  function anotar(code) {
    var f = faseDe(code); if (!f) return;
    var u = S.usos[S.usos.length - 1];
    if (u && !F(u[2])) { u[0] = f; u[1] = hoy(); } else S.usos.push([f, hoy(), "", "", "", "", "", "", ""]);
    persist(); drawU(); cambio();
    setTimeout(function () {
      var rows = document.querySelectorAll("#trzBody tr"), last = rows[rows.length - 1]; if (!last) return;
      last.scrollIntoView({ block: "center" }); var inp = last.querySelector('[data-j="2"]'); if (inp) inp.focus();
      var av = document.getElementById("trzAviso"); if (av) av.textContent = "Fila nueva en " + f + ", con fecha de hoy. Complete la herramienta, los prompts y cómo verificó.";
    }, 350);
  }
  (function () {
    var q = new URLSearchParams(location.search), c = q.get("fase");
    if (c) { q.delete("fase"); var qs = q.toString(); history.replaceState(null, "", location.pathname + (qs ? "?" + qs : "") + location.hash); anotar(c); }
    [["rsl", "3"], ["engranaje", "6"], ["rubrica", "7"]].forEach(function (x) {
      var sec = document.getElementById(x[0]); if (!sec) return;
      var w = sec.querySelectorAll(":scope > .wrap"), dest = w[w.length - 1] || sec;
      var p = document.createElement("p"); p.className = "nota anotar-ia"; p.style.marginTop = "18px";
      p.innerHTML = '¿Usó IA en este paso? <a href="?fase=' + x[1] + '#declaracion-ia" data-fase="' + x[1] + '">Anótelo en la bitácora de IA</a>: la fase y la fecha quedan marcadas.';
      dest.appendChild(p);
    });
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[data-fase]"); if (!a) return;
      e.preventDefault(); location.hash = "#declaracion-ia"; anotar(a.dataset.fase);
    });
  })();

  /* ---------- Paso 7: estado de la declaración antes de entregar ---------- */
  function estadoRubrica() {
    var sec = document.getElementById("rubrica"); if (!sec) return;
    var el = document.getElementById("trzRubrica");
    if (!el) { el = document.createElement("div"); el.id = "trzRubrica"; el.className = "relacion"; el.style.marginTop = "18px"; var w = sec.querySelectorAll(":scope > .wrap"); (w[w.length - 1] || sec).appendChild(el); }
    var U = usosLlenos(), L = linea(), sinV = U.filter(function (r) { return !F(r[7]); }).length, sinP = U.filter(function (r) { return !F(r[4]); }).length;
    if (!U.length) { el.innerHTML = '<p><b>Uso de IA: sin registrar.</b> Antes de entregar, anote en la <a href="#declaracion-ia">bitácora de IA</a> qué usó en cada fase. Si no usó IA, declárelo en su metodología.</p>'; return; }
    var t = U.map(function (r) { return r[1]; }).filter(F).sort();
    var pend = []; if (sinP) pend.push(sinP + (sinP === 1 ? " uso sin prompts" : " usos sin prompts")); if (sinV) pend.push(sinV + (sinV === 1 ? " uso sin verificación" : " usos sin verificación"));
    el.innerHTML = "<p><b>Uso de IA: " + U.length + (U.length === 1 ? " uso" : " usos") + " en " + (L.length === 1 ? "una fase" : L.length + " fases") + (t.length ? ", entre " + esc(fecha(t[0])) + " y " + esc(fecha(t[t.length - 1])) : "") + ".</b> " +
      (pend.length ? "Pendiente: " + esc(lista(pend)) + ". " : "Cada uso tiene prompts y verificación. ") + '<a href="#declaracion-ia">Revisar la declaración</a></p>';
  }
  /* para el reporte de la revisión y la matriz: misma bitácora */
  window.trazabilidadIA = { datos: function () { return S; }, generar: generar, referencias: referencias, partes: partes, anotar: anotar };
})();
