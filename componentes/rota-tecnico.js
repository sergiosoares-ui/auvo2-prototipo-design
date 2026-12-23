/* Rota_do_tecnico · «Ver rota» do card do técnico no Mapa da Agenda (13/11, Maira, #1113-discovery-17):
   «O ver rota é a rota que o carro vai fazer, então não pode ser uma reta, precisa respeitar as ruas, e deve trazer nela todos os pontos do
   histórico, sinalizados no mapa: pausas, o tempo que passou em cada ponto, quando ficou sem sinal gps… são gerados sob demanda, o gatilho
   é o botão Ver rota.»
   Um componente só e parametrizado (regra #1113-discovery-11): nenhum técnico tem código próprio; o trajeto vem de telas/rotas.json
   (lat/lng, carregado só no primeiro «Ver rota»: não pesa na abertura). Só front: «gera» = carrega + espera de ~1,5 s.
   A camada fica no espaço do fundo local (mesma posição e tamanho da imagem do mosaico), então a linha cai sobre as ruas em qualquer
   largura do mapa. Pontos do histórico na forma da família A (estudos/familia-icones-mapa-2026-11-13, opção A): ponto da rota = círculo
   pequeno; parada, pausa e sem GPS = círculo com o glifo (schedule, pause, location_off) e o tempo embaixo; fim = directions_car.
   Uso: var R = RotaTecnico({ url, fundo: function () { return { w, h, k, ox, oy, local: tela.fundoLocal, google: tela.fundoGoogle }; }, espera: 1500 });
        R.gera(id) → Promise(true|false) · R.tem(id) · R.camada(ids) → <g> para o SVG dos pinos · R.fim(id) → [x, y] em px do contêiner do mapa
        R.amostra(id) → [[x, y]…] em px do contêiner · R.clique(el) → true se tratou (abre/fecha a dica do ponto) */
(function () {
  var ACAO = '#5B45B0', TINTA = '#201136', CINZA = '#60606C', BRANCO = '#fff';
  var NOME = { inicio: 'Início do dia', ponto: 'Ponto da rota', parada: 'Parada', pausa: 'Pausa', semgps: 'Sem sinal de GPS', fim: 'Última coordenada' };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function min(h) { var p = h.split(':'); return +p[0] * 60 + +p[1]; }
  function dur(a, b) { var m = min(b) - min(a), H = Math.floor(m / 60), M = m % 60; return H ? H + ' h' + (M ? ' ' + M + ' min' : '') : M + ' min'; }

  window.RotaTecnico = function (o) {
    var DADOS = null, carregando = null, dica = null, ERRO = false; /* dica = 'id:k' do ponto aberto */
    var DEST = {}; /* 16/11 (pedido 175144): evento destacado pela linha do tempo, por técnico */
    function carrega() {
      if (DADOS) return Promise.resolve(DADOS);
      if (!carregando) carregando = fetch(o.url).then(function (r) { return r.json(); }).then(function (j) { DADOS = j.rotas || {}; ERRO = false; return DADOS; })
        /* 03/12 (varredura da Agenda, MAP-15): falha ao buscar o trajeto não vira «Sem trajeto»: gera() devolve 'erro' e o próximo «Ver rota» tenta de novo */
        .catch(function () { carregando = null; ERRO = true; return null; });
      return carregando;
    }
    function mundo(lat, lng, z) { var W = 256 * Math.pow(2, z), s = Math.sin(lat * Math.PI / 180); return [(lng + 180) / 360 * W, (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * W]; }
    /* lat/lng → px do fundo local (a imagem do mosaico tem o centro em fundoGoogle) */
    function px(F, q) { var G = F.google, c = mundo(G.lat, G.lng, G.z), m = mundo(q[0], q[1], G.z); return [m[0] - c[0] + F.local.largura / 2, m[1] - c[1] + F.local.altura / 2]; }
    function pts(id) { var F = o.fundo(), r = DADOS && DADOS[id]; return r ? r.pontos.map(function (q) { return px(F, q); }) : []; }
    function noConteiner(id) { var F = o.fundo(), dx = Math.round(F.w / 2 - F.local.largura / 2), dy = Math.round(F.h / 2 - F.local.altura / 2); return pts(id).map(function (q) { return [q[0] + dx, q[1] + dy]; }); }
    function linha(P, a, b) { return P.slice(a, b + 1).map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' '); }
    function texto(e) { return e.fim ? e.h + ' – ' + e.fim + ' · ' + dur(e.h, e.fim) : e.h; }
    /* 13/11 (MP-10, regra #1113-discovery-11): os pontos são desenhados pelo componente da família (componentes/familia-icones.js, opção A);
       com zoom no mapa, escala = 1/zoom mantém o ponto do mesmo tamanho na tela */
    var FAM = window.FamiliaIconesMapa ? window.FamiliaIconesMapa() : null;
    function zoom() { var F = o.fundo(); return F.zoom || 1; }
    function marca(id, e, k, P) {
      var q = P[e.i], aberto = dica === id + ':' + k || (DEST[id] != null && DEST[id].indexOf(k) >= 0), z = zoom();
      var g = FAM.desenha({ tipo: e.tipo === 'ponto' ? 'rota' : e.tipo, x: q[0], y: q[1], escala: z === 1 ? null : 1 / z, selecionado: aberto, tempo: e.fim ? dur(e.h, e.fim) : '',
        classe: 'rt-pt', dados: { 'rt-pt': id + ':' + k, 'rt-tipo': e.tipo }, aria: NOME[e.tipo] + ', ' + texto(e) });
      return g.replace(/^(<g[^>]*>)/, '$1<circle r="14" fill="transparent"/>'); /* área de clique ≥ 24 */
    }
    /* a dica do ponto aberto vai numa camada por cima dos pinos (senão um pino a cobre) */
    function dicaDe(id, e, P) { var q = P[e.i], z = zoom(), s = '<g class="rt-dica-g" transform="translate(' + q[0].toFixed(1) + ',' + q[1].toFixed(1) + ')' + (z === 1 ? '' : ' scale(' + (1 / z).toFixed(4) + ')') + '">';
      { var t1 = NOME[e.tipo] + (e.texto && e.tipo !== 'ponto' && e.texto !== NOME[e.tipo] ? ' · ' + e.texto : ''), t2 = e.fim ? 'Das ' + e.h + ' às ' + e.fim + ' · ' + dur(e.h, e.fim) : 'Às ' + e.h, w = Math.max(t1.length, t2.length) * 6.4 + 20;
        s += '<g class="rt-dica" transform="translate(' + (-w / 2) + ',-58)"><rect width="' + w + '" height="40" rx="6" fill="' + BRANCO + '" stroke="#D3C8EE"/>' +
          '<text x="10" y="16" font-family="Inter,sans-serif" font-size="11" font-weight="600" fill="' + TINTA + '">' + esc(t1) + '</text><text x="10" y="31" font-family="Inter,sans-serif" font-size="11" fill="' + CINZA + '">' + esc(t2) + '</text></g>'; }
      return s + '</g>';
    }
    function desenho(id) {
      var r = DADOS && DADOS[id]; if (!r) return '';
      var P = pts(id), z = zoom(), sw = function (w) { return String(+(w / z).toFixed(2)); }, gaps = (r.semGps || []).slice().sort(function (a, b) { return a[0] - b[0]; }), s = '', de = 0;
      /* trecho com sinal: linha cheia com contorno branco; sem sinal: tracejada e esmaecida (o que foi suposto entre as duas coordenadas) */
      gaps.concat([[P.length - 1, P.length - 1]]).forEach(function (g) {
        /* 04/12 (PM do Service): o trecho sem sinal era cinza a 60% e sumia sobre a rua cinza do mapa (na ponte parecia um buraco na rota). Agora tem o
           mesmo contorno branco da rota e o tracejado na cor dela: lê-se como a mesma rota, em trecho suposto. 05/12 (guardião do DS): o contorno branco é um
           traço só, do começo do trecho com sinal ao fim do trecho sem sinal (antes, um traço branco a mais em cada trecho sem sinal) */
        var ate = g[1] > g[0] ? g[1] : g[0];
        if (ate > de) s += '<polyline class="rt-ok" points="' + linha(P, de, ate) + '" fill="none" stroke="' + BRANCO + '" stroke-width="' + sw(8) + '" stroke-linejoin="round" stroke-linecap="round" opacity=".9"/>';
        if (g[0] > de) s += '<polyline class="rt-ok" points="' + linha(P, de, g[0]) + '" fill="none" stroke="' + ACAO + '" stroke-width="' + sw(4.5) + '" stroke-linejoin="round" stroke-linecap="round"/>';
        if (g[1] > g[0]) s += '<polyline class="rt-semgps" points="' + linha(P, g[0], g[1]) + '" fill="none" stroke="' + ACAO + '" stroke-width="' + sw(3.5) + '" stroke-dasharray="' + sw(2) + ' ' + sw(7) + '" stroke-linecap="round"><title>Sem sinal de GPS · ' + esc(g[2] || '') + '</title></polyline>';
        de = g[1];
      });
      /* 03/12 (varredura da Agenda, MAP-05; decisão 5 do PM do Service: «um ponto por minuto, hora em todo ponto»): um ponto pequeno em cada minuto
         com coordenada (r.min, telas/rotas.json); parado, os minutos caem no mesmo lugar e sai um só. A hora aparece ao passar o mouse (a tela
         lê data-rt-min = id:minuto) e o clique leva a linha do tempo para aquele minuto */
      var M = minutos(id), ult = null; M.forEach(function (q, k) { if (!q || (ult && Math.abs(q[0] - ult[0]) + Math.abs(q[1] - ult[1]) < 5)) return; ult = q;
        s += '<g class="rt-min" data-rt-min="' + id + ':' + (M.ini + k) + '" transform="translate(' + q[0].toFixed(1) + ',' + q[1].toFixed(1) + ')' + (z === 1 ? '' : ' scale(' + (1 / z).toFixed(4) + ')') + '"><circle r="9" fill="transparent"/><circle r="3.2" fill="' + ACAO + '"/><circle r="2" fill="' + BRANCO + '"/></g>'; });
      r.eventos.forEach(function (e, k) { s += marca(id, e, k, P); });
      return '<g data-rt-tec="' + id + '" data-rt-n="' + P.length + '">' + s + '</g>';
    }
    /* r.min → [[x, y] | null, …] em px do fundo local, um por minuto, com .ini (minuto do primeiro) */
    function minutos(id) { var F = o.fundo(), r = DADOS && DADOS[id], L = r && r.min ? r.min.pts.map(function (q) { return q ? px(F, q) : null; }) : []; L.ini = r && r.min ? min(r.min.ini) : 0; return L; }
    /* o que acontecia no minuto m: parada, pausa, sem sinal (o intervalo do evento contém m) ou deslocamento */
    function situacao(id, m) { var r = DADOS && DADOS[id]; if (!r) return ''; var e = r.eventos.filter(function (x) { return x.tipo !== 'ponto' && x.tipo !== 'inicio' && x.tipo !== 'fim' && min(x.h) <= m && m <= (x.fim ? min(x.fim) : x.tipo === 'semgps' ? 1e9 : min(x.h)); })[0];
      return !e ? 'Em deslocamento' : e.tipo === 'parada' ? 'Parado em ' + e.texto : e.tipo === 'pausa' ? 'Em pausa' : 'Sem sinal de GPS'; }
    return {
      gera: function (id) { var t0 = Date.now(); return carrega().then(function (D) { return new Promise(function (ok) { setTimeout(function () { ok(D ? !!D[id] : 'erro'); }, Math.max(0, (o.espera == null ? 1500 : o.espera) - (Date.now() - t0))); }); }); },
      tem: function (id) { return !!(DADOS && DADOS[id]); },
      camada: function (ids) {
        var F = o.fundo(); if (!F.local || !ids.length) return '';
        var html = ids.map(desenho).join(''); if (!html) return '';
        /* dentro do SVG dos pinos (viewBox 1000×620, escala k e margem ox/oy): a camada volta ao px do fundo, por baixo dos pinos */
        var dx = Math.round(F.w / 2 - F.local.largura / 2), dy = Math.round(F.h / 2 - F.local.altura / 2);
        return '<g class="rt" transform="translate(' + ((dx - F.ox) / F.k).toFixed(2) + ',' + ((dy - F.oy) / F.k).toFixed(2) + ') scale(' + (1 / F.k).toFixed(4) + ')">' + html + '</g>';
      },
      dica: function (ids) { var F = o.fundo(), d = dica && dica.split(':'); if (!d || ids.indexOf(d[0]) < 0 || !DADOS || !DADOS[d[0]] || !F.local) return '';
        var e = DADOS[d[0]].eventos[+d[1]]; if (!e) return '';
        var dx = Math.round(F.w / 2 - F.local.largura / 2), dy = Math.round(F.h / 2 - F.local.altura / 2);
        return '<g class="rt rt-sobre" transform="translate(' + ((dx - F.ox) / F.k).toFixed(2) + ',' + ((dy - F.oy) / F.k).toFixed(2) + ') scale(' + (1 / F.k).toFixed(4) + ')">' + dicaDe(d[0], e, pts(d[0])) + '</g>'; },
      fim: function (id) { var P = noConteiner(id); return P.length ? P[P.length - 1] : null; },
      /* 16/11 (Maira, pedido 175144, #1116-discovery-66; #1116-desenho-b-68): linha do tempo do dia do técnico. A hora só existe nos eventos
         (início, paradas, pausas, sem GPS, pontos registrados), cada um num índice da rota; entre dois eventos a hora é interpolada pelo índice
         do ponto (declarado no registro). tempo(id) → { ini, fim } em minutos; pos(id, m) → [x, y] em px do contêiner na hora m;
         destaca(id, m) destaca o evento que passou nos últimos 15 minutos até m (null tira); marcoEm(id, m) → o evento destacado */
      /* 03/12 (MAP-05): com r.min, o dia vai do primeiro ao último minuto com registro, e a posição é a do minuto (sem sinal: a última conhecida) */
      tempo: function (id) { var r = DADOS && DADOS[id]; if (!r || !r.eventos.length) return null; if (r.min) return { ini: min(r.min.ini), fim: min(r.min.ini) + r.min.pts.length - 1 }; var ev = r.eventos; return { ini: min(ev[0].h), fim: Math.max.apply(null, ev.map(function (e) { return min(e.fim || e.h); })) }; },
      situacao: situacao,
      marcos: function (id) { var r = DADOS && DADOS[id]; return !r ? [] : r.eventos.filter(function (e) { return e.tipo === 'parada' || e.tipo === 'pausa' || e.tipo === 'semgps'; }).map(function (e) { return { m: min(e.h), fim: e.fim ? min(e.fim) : null, tipo: e.tipo, texto: NOME[e.tipo] + (e.tipo === 'parada' && e.texto ? ' · ' + e.texto : '') + ' · ' + texto(e) }; }); },
      /* linhas do «Detalhe do dia» saídas da própria rota (MAP-12: uma fonte só para o card e o mapa) */
      detalhe: function (id) { var r = DADOS && DADOS[id], L = []; if (!r) return L; r.eventos.forEach(function (e) {
        if (e.tipo === 'inicio') L.push([e.h, 'Primeira coordenada registrada do dia', '']);
        else if (e.tipo === 'parada') { L.push([e.h, 'Check-in em ' + e.texto, '']); if (e.fim) L.push([e.fim, 'Saída de ' + e.texto, dur(e.h, e.fim) + ' no local']); } /* «Saída», não «Check-out»: sair do local não finaliza a OS (o status dela é o da Lista) */
        else if (e.tipo === 'pausa') L.push([e.h, 'Pausa', e.fim ? 'Até ' + e.fim + ' · ' + dur(e.h, e.fim) : '']);
        else if (e.tipo === 'semgps') L.push([e.h, 'Sem sinal de GPS', e.fim ? 'Até ' + e.fim + ' · ' + dur(e.h, e.fim) : 'Última posição conhecida']);
        else if (e.tipo === 'fim') L.push([e.h, 'Última coordenada registrada', '']); }); return L; },
      minutoDe: function (el) { var g = el.closest && el.closest('[data-rt-min]'); if (!g) return null; var p = g.getAttribute('data-rt-min').split(':'); return { id: p[0], m: +p[1] }; },
      pos: function (id, m) { var r = DADOS && DADOS[id]; if (!r) return null; var P = noConteiner(id); if (!P.length) return null;
        if (r.min) { var F0 = o.fundo(), k0 = Math.max(0, Math.min(r.min.pts.length - 1, Math.round(m) - min(r.min.ini))); while (k0 > 0 && !r.min.pts[k0]) k0--; var q0 = r.min.pts[k0] && px(F0, r.min.pts[k0]);
          if (q0) return [q0[0] + Math.round(F0.w / 2 - F0.local.largura / 2), q0[1] + Math.round(F0.h / 2 - F0.local.altura / 2)]; }
        var mar = []; r.eventos.forEach(function (e) { mar.push([e.i, min(e.h)]); if (e.fim) mar.push([e.i, min(e.fim)]); }); mar.sort(function (a, b) { return a[1] - b[1] || a[0] - b[0]; });
        if (m <= mar[0][1]) return P[mar[0][0]]; var ult = mar[mar.length - 1]; if (m >= ult[1]) return P[Math.min(P.length - 1, ult[0])];
        for (var j = 1; j < mar.length; j++) { var a = mar[j - 1], b = mar[j]; if (m <= b[1]) { var f = b[1] > a[1] ? (m - a[1]) / (b[1] - a[1]) : 1, x = a[0] + (b[0] - a[0]) * f, i0 = Math.floor(x), i1 = Math.min(P.length - 1, i0 + 1), t = x - i0;
          return [P[i0][0] + (P[i1][0] - P[i0][0]) * t, P[i0][1] + (P[i1][1] - P[i0][1]) * t]; } }
        return P[P.length - 1]; },
      /* o marco é o item do Detalhe do dia (com ícone e linha na lista) cuja hora caiu nos últimos 15 minutos até m: a mesma janela da lista */
      /* 05/12 (PM do Service, «prevalecendo a escolha dela»: passo de 15 em 15 minutos): volta a janela dos últimos 15 minutos até m, contando as
         mesmas horas das linhas do Detalhe do dia (detalhe(): a hora de cada evento e a saída da parada), para a lista e o mapa destacarem juntos */
      marcoEm: function (id, m) { var r = DADOS && DADOS[id]; if (!r || m == null) return []; var k = []; r.eventos.forEach(function (e, i) { if (e.tipo === 'ponto') return; var a = min(e.h), b = e.tipo === 'parada' && e.fim ? min(e.fim) : null;
        if ((a > m - 15 && a <= m) || (b != null && b > m - 15 && b <= m)) k.push(i); }); return k; },
      destaca: function (id, m) { if (m == null) delete DEST[id]; else DEST[id] = this.marcoEm(id, m); },
      limpa: function () { DEST = {}; },
      /* o ponto da rota que corresponde a uma linha do Detalhe do dia: o local da parada citado no texto, ou a primeira/última coordenada */
      evento: function (id, texto) { var r = DADOS && DADOS[id]; if (!r) return null; var t = String(texto || ''), k = null;
        r.eventos.forEach(function (e, i) { if (k != null || e.tipo === 'ponto') return;
          if ((e.tipo === 'inicio' && /^Primeira coordenada/.test(t)) || (e.tipo === 'fim' && /^Última coordenada/.test(t)) || (e.tipo === 'parada' && e.texto && t.indexOf(e.texto) >= 0)) k = i; }); return k; },
      destacaIdx: function (id, ks) { if (!ks || !ks.length) delete DEST[id]; else DEST[id] = ks; },
      amostra: function (id) { return noConteiner(id).filter(function (q, i) { return i % 4 === 0; }); },
      clique: function (el) { var g = el.closest && el.closest('[data-rt-pt]'); if (!g) { if (dica) { dica = null; return 'fechou'; } return false; } var k = g.getAttribute('data-rt-pt'); dica = dica === k ? null : k; return true; },
      fechaDica: function () { dica = null; }, dicaAberta: function () { return !!dica; }
    };
  };
})();
