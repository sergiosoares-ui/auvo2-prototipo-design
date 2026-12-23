/* ===== fornecedor (sob demanda) ===== LOTE 9a da conferência de tela (11/12/2026; D-105, D-106; lacunas-auvopay-cadastros, itens 1, 2 e 7; regras em fornecedores.feature).
   O cadastro do fornecedor da produção (Auvo_Suite origin/master: FOV = Areas/Sistema/Views/Fornecedores/Fornecedor.cshtml; FJ = Scripts/Pages/fornecedores/fornecedor.js;
   FAN = .../Fornecedores/FornecedorAnotacao.cshtml; FAX = .../FornecedorAnexo.cshtml; FC = Areas/Sistema/Controllers/FornecedoresController.cs; as recusas do servidor em
   auvo.internal AdicionarFornecedorValidator.cs e AtualizarFornecedorValidator.cs, lidas em 07/12, D-63 item 99) na janela «Novo fornecedor» e «Editar fornecedor» do 2.0, que abre:
   - em Configurações › Cadastro › Fornecedores, no «+ Novo fornecedor» e no «Editar» da linha (antes, o Editar abria a aba de cadastro da v142, sem a maior parte dos campos);
   - na página do fornecedor, no «Editar» do Mais opções e no do bloco «Cadastro do fornecedor» (antes, Nome e Detalhe na própria página: D17, superada pela D-43 item 4).
   O formulário, no padrão do criar.feature (Quem é, O que é, Mais dados; Situação e Responsável à direita):
   - CPF ou CNPJ * com «Buscar», a lupa da produção (FOV:50-62; FJ:275-309, 335-365), a «Situação cadastral na Receita», só informativa (FOV:66-72; FJ:311-333), Nome *,
     Razão social e Código externo (FOV:47, 64, 74);
   - Categoria (o Segmento de hoje, FOV:147-161) e Centro de custo padrão, com a dica da produção (FOV:76-88);
   - em Mais dados: Contatos (telefones e e-mails, vários, e Falar com; FOV:127-145; a máscara do telefone em FJ:73-93), Endereço (CEP a Bairro, Contribuinte ICMS e
     Inscrição estadual; FOV:164-220), Observação (até 2.000; FOV:222-227), Dados bancários (a mais, como estava) e Anexos (até 30 MB; FJ:148-182; FAX);
   - a aba Anotações, com autor e data e o «Editar» de cada uma (FOV:232-262; FAN; FJ:184-226);
   - ao salvar, as recusas do servidor com os textos da produção, no próprio campo; «Cancelar» pede a palavra (FJ:228-265).
   Salvar: no «+ Novo» de Configurações, o motor cria a linha (10f) depois da trava daqui (MOTOR_EXT.edTrava, chamada pelo 05g); no «Editar», este arquivo grava, fecha e avisa
   «Fornecedor atualizado com sucesso.» (FC:259). A ponte (fornApi) e os ganchos forn.troca e forn.clique estão no 08g.
   DADO DE EXEMPLO (fictício, nunca de cliente): o cadastro completo dos 5 fornecedores; CPF/CNPJ e código externo iguais aos do Serviço tomado (08m, ST_FORN). Só tela */
(function () {
  var M = window.MOTOR_EXT, F = M.fornApi; if (!F || M.forn) return;
  var esc = F.esc, TX = function (x) { return (x && x.textContent || '').replace(/\s+/g, ' ').trim(); };
  var S = { abre: null, linha: null, linhaEm: 0 };
  /* ----- CPF e CNPJ (o CNPJ alfanumérico conta cada caractere pelo código menos 48, como o numérico) ----- */
  function dig(s) { return String(s || '').replace(/[^a-zA-Z0-9]+/g, '').toUpperCase(); } /* FJ:374 */
  function cnpjDv(b) { var p1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2], p2 = [6].concat(p1), d = function (s, p) { var t = 0; for (var i = 0; i < s.length; i++) t += (s.charCodeAt(i) - 48) * p[i]; var r = t % 11; return r < 2 ? 0 : 11 - r; };
    var d1 = d(b, p1); return b + d1 + d(b + d1, p2); }
  function cnpjOk(s) { return /^[0-9A-Z]{12}\d\d$/.test(s) && !/^(\d)\1{13}$/.test(s) && cnpjDv(s.slice(0, 12)) === s; }
  function cpfOk(s) { if (!/^\d{11}$/.test(s) || /^(\d)\1{10}$/.test(s)) return false; var f = function (n) { var t = 0; for (var i = 0; i < n; i++) t += +s[i] * (n + 1 - i); var r = t * 10 % 11; return r === 10 ? 0 : r; };
    return f(9) === +s[9] && f(10) === +s[10]; }
  function docFmt(s) { var d = dig(s); if (d.length <= 11) return d.replace(/^(\w{3})(\w)/, '$1.$2').replace(/^(\w{3})\.(\w{3})(\w)/, '$1.$2.$3').replace(/^(\w{3})\.(\w{3})\.(\w{3})(\w)/, '$1.$2.$3-$4');
    return d.slice(0, 14).replace(/^(\w\w)(\w{3})(\w{3})(\w{4})(\w*)$/, function (x, a, b, c, e, f) { return a + '.' + b + '.' + c + '/' + e + (f ? '-' + f : ''); }); }
  /* o telefone com a máscara da produção (FJ:73-93): 0800 e 4003/4004 à parte, celular com 11 números */
  function telFmt(s) { var d = String(s || '').replace(/\D/g, ''); if (/^0800/.test(d)) return d.replace(/^(\d{4})(\d{0,3})(\d{0,4}).*$/, function (x, a, b, c) { return [a, b, c].filter(Boolean).join(' '); });
    if (/^400[34]/.test(d)) return d.replace(/^(\d{4})(\d{0,4}).*$/, function (x, a, b) { return [a, b].filter(Boolean).join(' '); });
    if (d.length < 3) return d; var n = d.length === 11 ? 5 : 4; return '(' + d.slice(0, 2) + ') ' + d.slice(2, 2 + n) + (d.length > 2 + n ? '-' + d.slice(2 + n, 11) : ''); }
  function cepFmt(s) { var d = String(s || '').replace(/\D/g, '').slice(0, 8); return d.length > 5 ? d.slice(0, 2) + '.' + d.slice(2, 5) + '-' + d.slice(5) : d.length > 2 ? d.slice(0, 2) + '.' + d.slice(2) : d; } /* data-mask="99.999-999", FOV:170 */
  function br(iso) { var m = /^(\d{4})-(\d\d)-(\d\d)(?:T(\d\d:\d\d))?/.exec(String(iso || '')); return m ? { d: m[3] + '/' + m[2] + '/' + m[1], h: m[4] || '' } : { d: '', h: '' }; }
  function hoje() { return String(F.D().HOJE || '2026-10-09'); }
  function agora() { var h = new Date(); return hoje() + 'T' + ('0' + h.getHours()).slice(-2) + ':' + ('0' + h.getMinutes()).slice(-2); }
  function quem() { var b = document.querySelector('[aria-label*="abrir o menu do usu"]'); return b ? b.getAttribute('aria-label').split(',')[0].trim() : 'Você'; }
  /* ----- o cadastro de exemplo ----- */
  function ex(nome, base, razao, ext, tel, mail, falar, end, icms, ie, obs, sit, cc, anot) { return { nome: nome, doc: cnpjDv(base), razao: razao, ext: ext, tel: tel, mail: mail, falar: falar,
    cep: end[0], log: end[1], num: end[2], comp: end[3], uf: end[4], cid: end[5], bai: end[6], icms: icms, ie: ie, obs: obs, sit: sit[0], sitEm: sit[1], cc: cc, anot: anot, anx: [] }; }
  var FD = {}; [
    ex('Frio Sul', '234567890001', 'Frio Sul Comércio de Peças Ltda', 'F-101', ['48988401380', '4832245500'], ['vendas@friosul.com.br'], 'Rafael Moreira', ['88015200', 'Rua Conselheiro Mafra', '1120', 'Galpão 2', 'SC', 'Florianópolis', 'Centro'], '2', '254789631',
      'Pedido mínimo de R$ 500,00. Entrega em até 2 dias úteis.', ['ATIVA', '2026-09-02'], '', [['Combinado 5% de desconto no pagamento à vista.', 'Marcos', '2026-09-15T10:12']]),
    ex('Refrigás Distribuidora', '345678900001', 'Refrigás Distribuidora Comércio Ltda.', 'F-102', ['48986446728'], ['comercial@refrigas.com.br', 'financeiro@refrigas.com.br'], 'Simone Barcelos', ['88104800', 'Rodovia BR-101', 'km 205', '', 'SC', 'São José', 'Barreiros'], '2', '256314789',
      '', ['ATIVA', '2026-08-20'], 'Operação · Equipe Sul', []),
    ex('Elétrica Ponto Certo', '456789010001', 'Elétrica Ponto Certo Comércio Ltda.', 'F-103', ['48983424554'], ['atendimento@pontocerto.com.br'], 'Atendimento Elétrica Ponto Certo', ['88070800', 'Rua Santos Saraiva', '455', 'Loja 1', 'SC', 'Florianópolis', 'Estreito'], '2', '257001234',
      '', ['', ''], 'Operação · Equipe Norte', []),
    ex('Cobre Forte', '567890120001', 'Cobre Forte Comércio Ltda.', 'F-104', ['48982353295'], [], 'Atendimento Cobre Forte', ['', '', '', '', '', '', ''], '', '', 'Inativado: as compras de cobre passaram para a Refrigás.', ['BAIXADA', '2026-06-30'], '',
      [['Inativado: a empresa parou de vender cobre em rolo.', 'Marcos', '2026-08-12T16:00']]),
    ex('Posto Rota 116', '678901230001', 'Posto Rota 116 Ltda', 'F-105', ['48983557735'], [], 'Gerente do posto', ['88509900', 'Rodovia BR-116', 'km 245', '', 'SC', 'Lages', 'Universitário'], '2', '258963147', '', ['ATIVA', '2026-07-01'], 'Operação · Equipe Norte', [])
  ].forEach(function (f) { FD[f.nome] = f; });
  var EXT_FORA = ['F-090']; /* código externo de um fornecedor excluído (na Lixeira): a produção também o recusa (AdicionarFornecedorValidator.cs:79) */
  /* a Receita de exemplo: o fornecedor do exemplo devolve o dele; qualquer outro CNPJ, uma empresa fictícia */
  var RECEITA = { razao: 'Climar Comércio de Refrigeração Ltda', cep: '88034100', log: 'Rodovia José Carlos Daux', num: '4150', comp: 'Sala 3', uf: 'SC', cid: 'Florianópolis', bai: 'João Paulo', ie: '259874123', icms: '2', sit: 'ATIVA' };
  var ICMS = [['', 'Selecione o tipo'], ['2', 'Contribuinte ICMS'], ['3', 'Contribuinte isento'], ['1', 'Não contribuinte']]; /* FOV:208-213 */
  /* ----- dados do protótipo ----- */
  function lista() { return ((F.D().admin || {}).fornecedores) || []; }
  function linhasCad() { var g = ((F.D().ajustes || {}).cadastros || {}).fornecedores; return (g && g[0] && g[0].linhas) || []; }
  function centros() { return window.MOTOR_EXT.finCc(); } /* complemento da D-153 (21/12): os centros ativos do cadastro (08d), como a produção (Fornecedores/Fornecedor.cshtml:85, _OpcoesCentroCusto); o já gravado e inativo entra no campo (abaixo) */
  function nomes() { var o = {}; Object.keys(FD).forEach(function (k) { o[k] = 1; }); lista().forEach(function (x) { o[x.titulo] = 1; }); linhasCad().forEach(function (l) { o[l.t] = 1; }); return Object.keys(o); }
  function dadoDe(nome) { var f = FD[nome]; if (f) return f; var it = lista().filter(function (x) { return x.titulo === nome; })[0], l = linhasCad().filter(function (x) { return x.t === nome; })[0], ct = '';
    if (it) { var sc = ((it.ab || {}).secoes || []).filter(function (s) { return s[0] === 'Contato'; })[0]; ct = sc ? String(sc[2]).split(' · ')[0] : ''; }
    /* 19/12 (robô editar-guarda): o fornecedor fora do exemplo de cima abre com o que a ficha dele já mostra (CNPJ, razão social, telefone e e-mail do dado), senão o Salvar recusa o Cpf/Cnpj vazio que a ficha tem */
    var ds = it ? (((it.ab || {}).secoes || []).filter(function (s) { return s[0] === 'Descrição'; })[0] || [])[2] || '' : '', rz = /Razão social · (.+?)(?: · |$)/.exec(ds), sp = function (x) { return String(x || '').split(' · ').map(function (y) { return y.trim(); }).filter(function (y) { return y && y !== '—'; }); };
    return { nome: nome, doc: it && it.doc ? dig(it.doc) : '', razao: rz ? rz[1] : '', ext: '', tel: it ? sp(it.tel).map(dig) : [], mail: it && it.email ? sp(it.email) : l && l.s && l.s !== '—' ? [l.s] : [], falar: ct, cep: '', log: '', num: '', comp: '', uf: '', cid: '', bai: '', icms: '', ie: '', obs: '', sit: '', sitEm: '', cc: '', anot: [], anx: [] }; }
  /* ----- o formulário ----- */
  function cpo(id, rot, ctl, o) { o = o || {}; return '<div class="v1ed-c' + (o.l2 ? ' l2' : '') + '"' + (o.at || '') + '><label for="' + id + '">' + esc(rot) + (o.req ? ' <i class="req" aria-hidden="true">*</i>' : '') + '</label>' + ctl +
    (o.d ? '<div class="d" id="' + id + '-d">' + o.d + '</div>' : '') + '</div>'; }
  function inp(id, l, v, o) { o = o || {}; return '<input id="' + id + '" data-l="' + esc(l) + '" value="' + esc(v || '') + '"' + (o.req ? ' data-req="1" aria-required="true"' : '') + (o.max ? ' maxlength="' + o.max + '"' : '') +
    (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + (o.d ? ' aria-describedby="' + id + '-d"' : '') + (o.x || '') + '>'; }
  function sel(id, l, ops, v) { return '<select id="' + id + '" data-l="' + esc(l) + '">' + ops.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === v ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>'; }
  function chips(k, rot, L, ph) { return '<div class="v1ed-c l2" data-forn-tags="' + k + '"><label for="forn-' + k + '">' + esc(rot) + '</label><div class="forn-tags"><ul class="forn-chips" aria-label="' + esc(rot) + '">' +
    L.map(function (x) { return chip(k, x); }).join('') + '</ul><input id="forn-' + k + '" placeholder="' + esc(ph) + '" aria-describedby="forn-' + k + '-d" autocomplete="off"></div><div class="d" id="forn-' + k + '-d">Enter adiciona; pode ter mais de um.</div></div>'; }
  function chip(k, v) { var t = k === 'tel' ? telFmt(v) : v; return '<li data-v="' + esc(v) + '"><span>' + esc(t) + '</span><button type="button" data-forn-tira="' + k + '" aria-label="Tirar ' + esc(t) + '">×</button></li>'; }
  /* D-142, item 4 (20/12/2026): os Detalhes ficam à vista, como a aba «Detalhes» do cadastro da produção (FOV:47-161, todos os campos abertos): as sanfonas abrem abertas e ainda se recolhem. A «Dados bancários», que a produção não tem no fornecedor, segue como veio */
  function acc(k, tit, corpo) { return '<div class="v1ed-acc" data-forn-acc="' + k + '"><button type="button" aria-expanded="true" aria-controls="forn-acc-' + k + '"><b>' + esc(tit) + '</b><span></span><em aria-hidden="true">▾</em></button>' +
    '<div class="forn-in" id="forn-acc-' + k + '">' + corpo + '</div></div>'; }
  function html(v, novo) { var P = 'forn-';
    var quem = '<section class="v1ed-sec" data-forn-sec="quem"><h3>Quem é</h3><div class="r141a-grade">' +
        cpo(P + 'doc', 'CPF ou CNPJ', '<div class="forn-busca">' + inp(P + 'doc', 'CPF ou CNPJ', docFmt(v.doc), { req: 1, max: 18, d: 1 }) + '<button type="button" class="v1ed-b2" data-forn-buscar="" aria-label="Buscar o CNPJ na Receita">Buscar</button></div>',
          { req: 1, d: 'Com CNPJ, clique em Buscar para preencher a razão social, o endereço, a inscrição estadual e a situação cadastral com os dados da Receita.' }) +
        '<div class="v1ed-c" data-forn-sit hidden><span class="lb">Situação cadastral na Receita</span><p class="forn-sit" data-forn-sit-t></p></div>' +
        cpo(P + 'nome', 'Nome', inp(P + 'nome', 'Nome', v.nome, { req: 1, max: 200 }), { req: 1 }) +
        '<div class="forn-par">' + cpo(P + 'razao', 'Razão social', inp(P + 'razao', 'Razão social', v.razao, { max: 200 })) + cpo(P + 'ext', 'Código externo', inp(P + 'ext', 'Código externo', v.ext, { max: 200 })) + '</div></div></section>';
    var oque = '<section class="v1ed-sec" data-forn-sec="oque"><h3>O que é</h3><div class="r141a-grade" data-forn-oque>' +
        cpo(P + 'cc', 'Centro de custo padrão', sel(P + 'cc', 'Centro de custo padrão', [['', 'Selecione']].concat(centros().concat(v.cc && centros().indexOf(v.cc) < 0 ? [v.cc] : []).map(function (c) { return [c, c]; })), v.cc),
          { d: 'Defina um centro de custo padrão para este registro. Assim, as contas a pagar serão preenchidas automaticamente.' }) + '</div></section>';
    var cont = chips('tel', 'Telefone corporativo', v.tel, 'Adicione telefone') + chips('mail', 'E-mail corporativo', v.mail, 'Adicione e-mail') +
        '<input type="hidden" data-l="E-mail" data-forn-mail1 value="' + esc(v.mail[0] || '') + '">' + cpo(P + 'falar', 'Falar com', inp(P + 'falar', 'Falar com', v.falar, { max: 200 }), { l2: 1 });
    var end = '<div class="forn-g">' + cpo(P + 'cep', 'CEP', inp(P + 'cep', 'CEP', cepFmt(v.cep), { max: 10, ph: 'Adicione o CEP', x: ' inputmode="numeric"' })) + cpo(P + 'log', 'Logradouro', inp(P + 'log', 'Logradouro', v.log, { max: 100 })) +
        cpo(P + 'num', 'Número', inp(P + 'num', 'Número', v.num, { max: 50 })) + cpo(P + 'comp', 'Complemento', inp(P + 'comp', 'Complemento', v.comp, { max: 100 })) +
        cpo(P + 'uf', 'Estado', inp(P + 'uf', 'Estado', v.uf, { max: 100 })) + cpo(P + 'cid', 'Cidade', inp(P + 'cid', 'Cidade', v.cid, { max: 100 })) + cpo(P + 'bai', 'Bairro', inp(P + 'bai', 'Bairro', v.bai, { max: 100 })) +
        cpo(P + 'icms', 'Contribuinte ICMS', sel(P + 'icms', 'Contribuinte ICMS', ICMS, v.icms)) + cpo(P + 'ie', 'Inscrição estadual', inp(P + 'ie', 'Inscrição estadual', v.ie, { max: 15, ph: 'Inscrição estadual ou ISENTO' })) + '</div>';
    var obs = cpo(P + 'obs', 'Observação', '<textarea id="' + P + 'obs" data-l="Observação" maxlength="2000" rows="5" aria-describedby="' + P + 'obs-d">' + esc(v.obs) + '</textarea>', { l2: 1, d: '<span data-forn-obs-n>' + v.obs.length + '</span> de 2.000 caracteres' });
    return quem + oque + '<section class="v1ed-sec" data-v1ed-sec="mais" data-forn-sec="mais"><h3>Detalhes</h3>' + acc('cont', 'Contatos', cont) + acc('end', 'Endereço', end) + acc('obs', 'Observação', obs) + '<div data-forn-banco></div>' +
      acc('anx', 'Anexos', '<div data-forn-anx></div>') + '</section>'; }
  var CSS = '[data-forn-sit][hidden],.forn-in[hidden]{display:none !important}.forn-busca{display:flex;gap:var(--md-sys-space-8);align-items:stretch}.forn-busca input{flex:1 1 auto}.forn-par,.forn-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--md-sys-space-12) var(--md-sys-space-16)}' +
    '.forn-g .v1ed-c:last-child:nth-child(odd){grid-column:1/-1}.forn-in{display:grid;gap:var(--md-sys-space-12);padding:0 14px 14px}.forn-in[hidden]{display:none}.forn-sit{margin:0;font-size:var(--md-sys-typescale-body-medium-size)}' +
    '.forn-tags{display:flex;flex-wrap:wrap;gap:var(--md-sys-space-4);align-items:center;border:1px solid var(--borda-campo);border-radius:var(--md-sys-shape-corner-extra-small-increased);padding:var(--md-sys-space-4) var(--md-sys-space-8);background:var(--fundo-superficie);min-height:40px}' +
    '.forn-tags:focus-within{outline:2px solid var(--borda-foco);outline-offset:1px}.forn-tags input{border:0 !important;outline:0 !important;min-height:30px !important;padding:0 var(--md-sys-space-4) !important;flex:1 1 140px;width:auto !important}' +
    '.forn-chips{display:contents;list-style:none;margin:0;padding:0}.forn-chips li{display:inline-flex;align-items:center;gap:var(--md-sys-space-4);padding:var(--md-sys-space-2) var(--md-sys-space-4) var(--md-sys-space-2) var(--md-sys-space-8);border-radius:var(--md-sys-shape-corner-full);background:var(--fundo-sutil);font-size:var(--md-sys-typescale-body-medium-size)}' +
    '.forn-chips button{all:unset;cursor:pointer;width:24px;height:24px;display:inline-flex;align-items:center;justify-content:center;border-radius:var(--md-sys-shape-corner-full);color:var(--texto-secundario)}.forn-chips button:focus-visible,.forn-lk:focus-visible{outline:2px solid var(--borda-foco)}' +
    '.v1ed-c.err input,.v1ed-c.err select,.v1ed-c.err textarea,.v1ed-c.err .forn-tags{border-color:var(--risco-texto)}.forn-m{color:var(--risco-texto);font-size:var(--md-sys-typescale-body-small-size);white-space:pre-line}' +
    '.forn-lk{all:unset;position:relative;cursor:pointer;display:inline-flex;align-items:center;min-height:24px;color:var(--acao-primaria);font-weight:600;font-size:var(--md-sys-typescale-label-large-size);border-radius:var(--md-sys-shape-corner-extra-small)}.forn-lk:hover{text-decoration:underline}' +
    '.forn-anx{list-style:none;margin:0;padding:0;display:grid;gap:var(--md-sys-space-8)}.forn-anx li{display:flex;gap:var(--md-sys-space-12);align-items:baseline;justify-content:space-between;border-bottom:1px solid var(--borda-linha);padding-bottom:var(--md-sys-space-8)}' +
    '.forn-anx small,.forn-an small{color:var(--texto-secundario);font-size:var(--md-sys-typescale-body-small-size)}.forn-an{list-style:none;margin:var(--md-sys-space-16) 0 0;padding:0;display:grid;gap:var(--md-sys-space-12)}' +
    '.forn-an > li{border:1px solid var(--borda-sutil);border-radius:var(--md-sys-shape-corner-small);padding:var(--md-sys-space-12);display:grid;gap:var(--md-sys-space-4)}.forn-an p{margin:0;white-space:pre-wrap}.forn-an textarea,.forn-nova textarea{width:100%;min-height:96px;resize:vertical}' +
    '.forn-acoes{display:flex;gap:var(--md-sys-space-8);justify-content:flex-end}.forn-cab{display:flex;justify-content:space-between;gap:var(--md-sys-space-8);align-items:baseline}' +
    /* 20/12 (Lote 4 do Financeiro, D-131): os grupos da janela em cartões com título 16/600, como as outras janelas do Financeiro (bancos.js, «Para quem» da fatura) */
    '.v1ed[data-forn] .v1ed-sec{margin:0;padding:var(--espaco-16);background:var(--fundo-superficie);border:1px solid var(--borda-linha);border-radius:var(--canto-card)}.v1ed[data-forn] .v1ed-sec+.v1ed-sec{margin-top:var(--espaco-24)}' +
    '.v1ed[data-forn] .v1ed-sec>h3{margin:0 0 var(--espaco-16);font-size:var(--texto-tamanho-16);line-height:24px;font-weight:600;color:var(--texto-principal);text-transform:none;letter-spacing:normal}' +
    /* D-144 (20/12): sem a coluna lateral; a linha dos Vínculos no fim do «Quem é» */
    '.v1ed[data-forn] .v1ed-corpo[data-forn-semlado]:not([hidden]){grid-template-columns:minmax(0,1fr)}' +
    '.v1ed[data-forn] .forn-vinc{grid-column:1/-1;margin-top:var(--espaco-16);display:flex;flex-direction:row;flex-wrap:wrap;align-items:center;gap:var(--md-sys-space-4);font-size:var(--texto-tamanho-13);font-weight:500;color:var(--texto-secundario)}' +
    '.v1ed[data-forn] .forn-vinc>.lb{font:inherit;color:inherit;text-transform:none;letter-spacing:0}.v1ed[data-forn] .forn-vinc>.lb::after{content:":"}.v1ed[data-forn] .forn-vinc .v1ed-res{display:inline-flex;flex-wrap:wrap;align-items:center;gap:var(--md-sys-space-4);width:auto;min-height:0;padding:0;border:0;background:none;font:inherit}' +
    '.v1ed[data-forn] .forn-vinc>#r141a-vin{flex-basis:100%}.v1ed[data-forn] .forn-vinc button{height:auto;min-height:0;margin:0;padding:0;border:0;background:none;color:var(--acao-primaria);font:inherit;font-weight:600;cursor:pointer}.v1ed[data-forn] .forn-ponto{font-weight:700;color:var(--texto-secundario)}';
  /* monta o formulário na janela aberta (Novo: a janela do criar.json, r141a; Editar: a captura «Editar fornecedor» do card, refeita no mesmo arranjo) */
  function monta(sr) { var ed = sr.querySelector('.v1ed[data-v1-editar="Fornecedor"]'); if (!ed) return false; if (ed.hasAttribute('data-forn')) return true;
    var corpo = ed.querySelector('[data-v1ed-corpo="dados"]'); if (!corpo) return false;
    var novo = ed.getAttribute('data-v1-editar-modo') === 'novo', ab = S.abre; S.abre = null;
    var nome0 = novo ? '' : (ab && ab.nome) || (corpo.querySelector('input[data-l="Nome"]') || {}).value || TX(ed.querySelector('.v1ed-topo h2'));
    var v = novo ? dadoDe('') : JSON.parse(JSON.stringify(dadoDe(nome0))); if (novo) { v.nome = ''; v.tel = []; v.mail = []; v.falar = ''; }
    ed.setAttribute('data-forn', ''); ed.setAttribute('data-r141a', ''); ed._fm = { novo: novo, nome0: nome0, v: v, anot: (v.anot || []).slice(), anx: (v.anx || []).slice(), sit: v.sit, sitEm: v.sitEm };
    if (!sr.querySelector('style[data-forn-css]')) { var st = document.createElement('style'); st.setAttribute('data-forn-css', ''); st.textContent = CSS; sr.appendChild(st); }
    /* o que já vem pronto na janela e fica: a Categoria (lista suspensa do 2.0), a Situação, o Responsável, os Vínculos e a sanfona Dados bancários */
    var cat = (corpo.querySelector('[data-r127i-cat]') || {}).parentNode, sit = (corpo.querySelector('select[data-l="Situação"]') || {}).parentNode, resp = (corpo.querySelector('input[data-l="Responsável"]') || {}).parentNode,
      vin = corpo.querySelector('[data-r141a-ctx="vinculos"]'), bco = [].filter.call(corpo.querySelectorAll('.v1ed-acc'), function (a) { return TX(a.querySelector('b')) === 'Dados bancários'; })[0];
    if (sit && sit.querySelector) { var so = sit.querySelector('select'); [].forEach.call(so.options, function (o) { o.selected = o.defaultSelected = o.value === (novo ? 'Ativo' : (lista().filter(function (x) { return x.titulo === nome0; })[0] || {}).st === 'Inativo' ? 'Inativo' : so.value); }); }
    var keep = [cat, sit, resp, vin, bco].filter(function (x) { return x && x.parentNode; }); keep.forEach(function (x) { x.parentNode.removeChild(x); });
    /* D-144 (20/12/2026, pedido repetido do PO; conferência D-113): sem a coluna lateral. A Situação e o Responsável vão ao «Quem é», em duas colunas, e os Vínculos viram a linha
       «Vínculos: nenhum · Vincular» no fim dele, com o mesmo comportamento; o formulário usa a largura toda. Os campos são os mesmos (D-114). */
    corpo.innerHTML = '<div data-r141a-col="principal">' + html(v, novo) + '</div>'; corpo.setAttribute('data-forn-semlado', '');
    var gq = corpo.querySelector('[data-forn-sec="quem"] > .r141a-grade'); gq.insertAdjacentHTML('beforeend', '<div class="forn-par" data-forn-sr=""></div>');
    var as = gq.querySelector('[data-forn-sr]'), oq = corpo.querySelector('[data-forn-oque]');
    if (cat && cat.querySelector) { cat.classList.remove('l2'); oq.insertBefore(cat, oq.firstChild); poeCat(cat, novo ? [] : catDe(nome0)); } /* a Categoria do próprio fornecedor, não a da captura (volta 2 do LOTE 9a) */
    if (sit && sit.querySelector) as.appendChild(sit);
    /* 21/12 (PM do Service, #1220-service; fornecedores.feature: «Responsável» (colaborador) fica): o «Editar» abre com o Responsável gravado; antes o campo vinha sempre vazio, e salvar sem tocar nele o apagava */
    if (resp && resp.querySelector) { as.appendChild(resp); var ri = resp.querySelector('input[data-l="Responsável"]'); if (!novo && ri && !ri.value && v.resp) ri.value = v.resp; } else as.insertAdjacentHTML('beforeend', cpo('forn-resp', 'Responsável', inp('forn-resp', 'Responsável', novo ? '' : v.resp, { ph: 'Buscar colaborador', x: ' data-r137p-cb="colaborador"' })));
    /* D-149 (21/12/2026; regra busca-opcoes, regras-gerais.feature «Lista de opções de um campo de escolha»): o «Buscar colaborador» abria sem lista. A janela curta, que a D-149
       tirou do + Novo, listava os colaboradores; aqui o campo ganha a mesma lista (o cadastro, sem o inativo e sem os «Colaborador de exemplo»), pela lista do DS (12a: o <datalist>
       na mesma raiz da sombra é a fonte). O texto continua livre, como o «Falar com» da produção (FOV:141-145) */
    var rI = as.querySelector('input[data-l="Responsável"]'); if (rI && !rI.hasAttribute('data-lista-ds') && !rI.hasAttribute('list')) { rI.setAttribute('list', 'forn-resp-dl');
      rI.insertAdjacentHTML('afterend', '<datalist id="forn-resp-dl">' + (((F.D().admin || {}).colaboradores) || []).filter(function (x) { return x.titulo && !/^(Inativ|Removid)/.test(x.st || '') && !/^Colaborador de exemplo/.test(x.titulo); })
        .map(function (x) { return '<option value="' + esc(x.titulo) + '"></option>'; }).join('') + '</datalist>'); }
    if (vin) { vin.classList.add('forn-vinc'); gq.appendChild(vin); var vb = vin.querySelector('button'); if (vb && !vin.querySelector('.forn-ponto')) vb.insertAdjacentHTML('beforebegin', '<span class="forn-ponto" aria-hidden="true">·</span>'); }
    if (bco) corpo.querySelector('[data-forn-banco]').replaceWith(bco); else corpo.querySelector('[data-forn-banco]').remove();
    /* a aba Anotações, entre Dados e Atividades (a produção: Detalhes, Anotações, Anexos e Compras; os anexos ficam na sanfona, as compras na página do fornecedor) */
    var nav = ed.querySelector('.v1ed-abas'), ta = nav && nav.querySelector('[data-aba="ativ"]');
    if (nav && !nav.querySelector('[data-aba="anot"]')) { var b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', 'false'); b.setAttribute('data-aba', 'anot'); b.textContent = 'Anotações'; nav.insertBefore(b, ta || null); }
    if (!ed.querySelector('[data-v1ed-corpo="anot"]')) { var pa = document.createElement('div'); pa.className = 'v1ed-corpo'; pa.setAttribute('data-v1ed-corpo', 'anot'); pa.hidden = true; corpo.parentNode.insertBefore(pa, corpo.nextSibling); }
    [].forEach.call(ed.querySelectorAll('[role=tab]'), function (t) { t.id = t.id || 'forn-ab-' + t.getAttribute('data-aba'); var c = ed.querySelector('[data-v1ed-corpo="' + t.getAttribute('data-aba') + '"]'); if (c) { c.setAttribute('role', 'tabpanel'); c.setAttribute('aria-labelledby', t.id); } });
    anotPinta(ed); anxPinta(ed); resumos(ed); situacao(ed);
    if (!novo) topo(ed, v.nome);
    /* o «Cancelar» da produção pede a palavra (FJ:228-265): o botão do rodapé passa a ser deste arquivo (o do motor fecha direto ou pergunta «Descartar alterações?») */
    var ca = ed.querySelector('[data-v1ed="cancelar"]'); if (ca) { ca.removeAttribute('data-v1ed'); ca.removeAttribute('data-r136b2-cancelar'); ca.setAttribute('data-forn-cancelar', ''); }
    var pri = ed.querySelector('[data-v1ed="salvar"]'); if (pri && !novo) { pri.textContent = 'Salvar'; pri.removeAttribute('aria-disabled'); pri.removeAttribute('data-v1ab-des'); pri.removeAttribute('title'); }
    if (!novo) { var exc = ed.querySelector('[data-v1ed="excluir"]'); if (exc) exc.remove(); } /* a página da produção não exclui (FOV:24-27); o Excluir fica no Mais opções da página e na lista */
    var ms = ed.querySelector('.v1ed-rod .msg'); if (ms && !novo) { ms.textContent = 'Nada alterado'; ms.title = ''; }
    [].forEach.call(ed.querySelectorAll('input, select, textarea'), function (c) { c._crc = 1; if (c.tagName === 'SELECT') [].forEach.call(c.options, function (o) { o.defaultSelected = o.selected; }); else if (c.type !== 'checkbox') c.defaultValue = c.value; });
    /* o campo obrigatório vazio (05g) com o texto da produção (AdicionarFornecedorValidator.cs) */
    new MutationObserver(function () { [].forEach.call(ed.querySelectorAll('[data-req-m]'), function (m) { var c = m.parentNode.querySelector('input[data-l]'), l = c && c.getAttribute('data-l'),
      t = l === 'Nome' ? 'O nome do fornecedor não pode ser vazio.' : l === 'CPF ou CNPJ' ? 'O Cpf/Cnpj do fornecedor não pode ser vazio.' : ''; if (t && m.textContent !== t) m.textContent = t; }); }).observe(ed, { childList: true, subtree: true });
    trava(); return true; }
  function topo(ed, nome) { var h2 = ed.querySelector('.v1ed-topo h2'), s = ed.querySelector('.v1ed-topo .s'), cb = ed.querySelector('[data-v1ab-cartao] b'), it = lista().filter(function (x) { return x.titulo === nome; })[0];
    if (h2) { h2.textContent = nome; h2.title = nome; } if (s) { var t = [(it && it.sub) || '', (it && it.st) || 'Ativo'].filter(Boolean).join(' · '); s.textContent = t; s.title = t; } if (cb) { cb.textContent = nome; cb.title = nome; } ed.setAttribute('aria-label', 'Editar fornecedor ' + nome); }
  /* ----- o resumo de cada sanfona fechada (criar.feature, «Sanfona fechada mostra resumo»: nunca «Vazio») ----- */
  function val(ed, k) { var c = ed.querySelector('#forn-' + k); return c ? String(c.value || '').trim() : ''; }
  function tags(ed, k) { return [].map.call(ed.querySelectorAll('[data-forn-tags="' + k + '"] li'), function (l) { return l.getAttribute('data-v'); }); }
  function pl(n, um, v) { return n + ' ' + (n === 1 ? um : v); }
  function resumos(ed) { var t = tags(ed, 'tel').length, m = tags(ed, 'mail').length, f = val(ed, 'falar'), r = {}, cid = [val(ed, 'cid'), val(ed, 'uf')].filter(Boolean).join(', '), lg = [val(ed, 'log'), val(ed, 'num')].filter(Boolean).join(', ');
    r.cont = t || m || f ? [t ? pl(t, 'telefone', 'telefones') : '', m ? pl(m, 'e-mail', 'e-mails') : '', f ? 'falar com ' + f : ''].filter(Boolean).join(' · ') : 'nenhum contato';
    r.end = lg || cid ? [lg, cid].filter(Boolean).join(' · ') : 'nenhum endereço'; var o = val(ed, 'obs'); r.obs = o ? (o.length > 60 ? o.slice(0, 60) + '…' : o) : 'nenhuma observação';
    var a = (ed._fm || {}).anx || []; r.anx = a.length ? pl(a.length, 'anexo', 'anexos') : 'nenhum anexo';
    Object.keys(r).forEach(function (k) { var sp = ed.querySelector('[data-forn-acc="' + k + '"] > button > span'); if (sp && sp.textContent !== r[k]) { sp.textContent = r[k]; sp.title = r[k]; } });
    var h = ed.querySelector('[data-forn-mail1]'), m1 = tags(ed, 'mail')[0] || ''; if (h && h.value !== m1) h.value = m1; }
  /* a Situação cadastral: só com consulta feita e documento que não seja CPF (FJ:311-333) */
  function situacao(ed) { var fm = ed._fm, b = ed.querySelector('[data-forn-sit]'), d = dig(val(ed, 'doc')); if (!b) return;
    var mostra = !!fm.sit && !(d.length > 0 && d.length <= 11); b.hidden = !mostra; if (mostra) b.querySelector('[data-forn-sit-t]').textContent = fm.sit + (fm.sitEm ? ', consultada em ' + br(fm.sitEm).d : ''); }
  /* ----- Buscar na Receita (FJ:275-309): só CNPJ de 14 números; preenche o que veio, sem mexer no Nome ----- */
  function buscar(ed, b) { var d = dig(val(ed, 'doc')), c = ed.querySelector('#forn-doc');
    if (!/^\d{14}$/.test(d)) { erro(c, 'A consulta automática está disponível apenas para CNPJ numérico. Para CNPJ alfanumérico, preencha os dados manualmente.'); c.focus(); return; }
    limpa(c); b.disabled = true; b.textContent = 'Buscando'; b.setAttribute('aria-busy', 'true');
    setTimeout(function () { b.disabled = false; b.textContent = 'Buscar'; b.removeAttribute('aria-busy');
      var f = Object.keys(FD).map(function (k) { return FD[k]; }).filter(function (x) { return x.doc === d; })[0], R = f ? { razao: f.razao, cep: f.cep, log: f.log, num: f.num, comp: f.comp, uf: f.uf, cid: f.cid, bai: f.bai, ie: f.ie, icms: f.icms, sit: f.sit || 'ATIVA' } : RECEITA;
      ['razao', 'cep', 'log', 'num', 'comp', 'uf', 'cid', 'bai', 'ie', 'icms'].forEach(function (k) { var x = ed.querySelector('#forn-' + k); if (x && R[k]) { x.value = k === 'cep' ? cepFmt(R[k]) : R[k]; x.dispatchEvent(new Event('input', { bubbles: true, composed: true })); } });
      ed._fm.sit = R.sit; ed._fm.sitEm = hoje(); situacao(ed); resumos(ed);
      var me = ed.querySelector('[data-forn-acc="end"] > button'); if (me && me.getAttribute('aria-expanded') !== 'true') abreAcc(ed, 'end');
      anuncia(ed, 'Dados da Receita preenchidos: razão social, endereço e inscrição estadual. Confira e ajuste se precisar.');
      if (b.isConnected) try { b.focus(); } catch (e) { /* foco é conforto */ } }, 600); } /* o botão fica desabilitado na busca e o foco se perdia: volta a ele (nota (a) da conferência do LOTE 9a) */
  function anuncia(ed, t) { var ms = ed.querySelector('.v1ed-rod .msg'); if (ms) { ms.textContent = t; ms.title = t; ms.setAttribute('role', 'status'); } }
  function abreAcc(ed, k, on) { var a = ed.querySelector('[data-forn-acc="' + k + '"]'), b = a && a.querySelector(':scope > button'), c = a && a.querySelector(':scope > .forn-in'); if (!b || !c) return; on = on == null ? true : on; b.setAttribute('aria-expanded', String(on)); c.hidden = !on;
    var em = b.querySelector('em'); if (em) em.textContent = on ? '▴' : '▾'; }
  /* ----- telefones e e-mails, vários (a etiqueta da produção, tagsinput; FOV:127-138) ----- */
  function poeTag(ed, k, inpt) { var v = String(inpt.value || '').trim().replace(/,$/, ''); if (!v) return; var x = k === 'tel' ? v.replace(/\D/g, '') : v; if (!x) { inpt.value = ''; return; }
    if (tags(ed, k).indexOf(x) < 0) ed.querySelector('[data-forn-tags="' + k + '"] ul').insertAdjacentHTML('beforeend', chip(k, x)); inpt.value = ''; limpa(inpt); resumos(ed); suja(ed); }
  function suja(ed) { var ms = ed.querySelector('.v1ed-rod .msg'); if (ms && !ed._fm.novo && !/para corrigir|Receita/.test(ms.textContent)) { ms.textContent = 'Alterações não salvas'; ms.title = ''; } var h = F.aberta(); if (h) h.sujo = true; }
  /* ----- anotações (FOV:232-262; FAN; FJ:184-226): a nova vai para o alto; o «Editar» de cada uma abre o texto com «Editar» e «Cancelar» ----- */
  function anotPinta(ed, foco) { var p = ed.querySelector('[data-v1ed-corpo="anot"]'), L = ed._fm.anot; if (!p) return;
    p.innerHTML = '<section class="v1ed-sec"><h3>Anotações</h3><div class="forn-nova"><div class="v1ed-c"><label for="forn-an-nova">Nova anotação</label><textarea id="forn-an-nova" rows="4" placeholder="Digite uma nova anotação"></textarea></div>' +
      '<div class="forn-acoes"><button type="button" class="v1ed-b1" data-forn-an-add="">Adicionar</button></div></div>' + (L.length ? '<ul class="forn-an" aria-label="Anotações">' + L.map(function (a, i) { var w = br(a[2]);
        return '<li data-i="' + i + '"><div class="forn-cab"><small>' + esc(a[1]) + ' · ' + esc(w.d) + (w.h ? ', ' + esc(w.h) : '') + '</small><button type="button" class="forn-lk" data-forn-an-ed="' + i + '" aria-label="Editar a anotação de ' + esc(a[1]) + ' de ' + esc(w.d) + '">Editar</button></div>' +
          (a.ed ? '<div class="v1ed-c"><label for="forn-an-' + i + '" class="forn-sr" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Texto da anotação</label><textarea id="forn-an-' + i + '" rows="4">' + esc(a[0]) + '</textarea></div><div class="forn-acoes"><button type="button" class="v1ed-b0" data-forn-an-x="' + i + '">Cancelar</button><button type="button" class="v1ed-b1" data-forn-an-ok="' + i + '">Editar</button></div>' : '<p>' + esc(a[0]) + '</p>') + '</li>'; }).join('') + '</ul>' : '<p class="d" style="margin:var(--md-sys-space-16) 0 0;color:var(--texto-secundario)">Nenhuma anotação ainda.</p>') + '</section>';
    var f = foco && p.querySelector(foco); if (f) f.focus(); }
  function anotAdd(ed) { var t = ed.querySelector('#forn-an-nova'), x = String(t.value || ''); if (!x.trim()) { erro(t, 'Anotação não pode ser vazia.'); t.focus(); return; } /* FJ:216-223 */
    ed._fm.anot.unshift([x, quem(), agora()]); suja(ed); anotPinta(ed, '#forn-an-nova'); }
  /* ----- anexos (FJ:148-182; FAX): qualquer tipo; acima de 30 MB não entra ----- */
  function anxPinta(ed, rej) { var b = ed.querySelector('[data-forn-anx]'), L = ed._fm.anx; if (!b) return;
    b.innerHTML = (L.length ? '<ul class="forn-anx" aria-label="Anexos">' + L.map(function (a, i) { return '<li><span>' + esc(a.n) + ' <small>Enviado por ' + esc(a.p) + '</small></span><button type="button" class="forn-lk" data-forn-anx-tira="' + i + '" aria-label="Remover ' + esc(a.n) + '">Remover</button></li>'; }).join('') + '</ul>' : '<p class="d" style="margin:0;color:var(--texto-secundario)">Não existem anexos</p>') +
      (rej ? '<p class="forn-m" role="alert">' + esc(rej) + '</p>' : '') + '<div><button type="button" class="v1ed-b2" data-forn-anx-add="">+ Adicionar anexo</button></div>'; resumos(ed); }
  /* ----- erro no campo ----- */
  function caixa(c) { return c.closest('.v1ed-c'); }
  function erro(c, t) { var x = caixa(c), m = x && x.querySelector('[data-forn-m]'); if (!x) return; x.classList.add('err'); if (!m) { m = document.createElement('div'); m.className = 'forn-m ds-campo-erro'; m.setAttribute('data-forn-m', ''); m.id = (c.id || 'forn') + '-m'; x.appendChild(m); }
    m.textContent = t; c.setAttribute('aria-invalid', 'true'); var d = c.getAttribute('aria-describedby') || ''; if (d.split(' ').indexOf(m.id) < 0) c.setAttribute('aria-describedby', (d + ' ' + m.id).trim()); }
  function limpa(c) { var x = c && caixa(c), m = x && x.querySelector('[data-forn-m]'); if (!x) return; if (m) { c.setAttribute('aria-describedby', (c.getAttribute('aria-describedby') || '').split(' ').filter(function (y) { return y && y !== m.id; }).join(' ')); m.remove(); }
    if (!x.querySelector('[data-req-m]')) x.classList.remove('err'); c.removeAttribute('aria-invalid'); }
  /* ----- salvar: as recusas da produção (fornecedores.feature, «Cadastro do fornecedor: o que o sistema recusa»; D-63 item 99) ----- */
  function le(ed) { var fm = ed._fm, so = ed.querySelector('select[data-l="Situação"]'), ct = ed.querySelector('input[data-l="Categoria"]'), r = ed.querySelector('input[data-l="Responsável"]');
    return { nome: val(ed, 'nome'), doc: dig(val(ed, 'doc')), razao: val(ed, 'razao'), ext: val(ed, 'ext'), tel: tags(ed, 'tel'), mail: tags(ed, 'mail'), falar: val(ed, 'falar'), cep: val(ed, 'cep').replace(/\D/g, ''), log: val(ed, 'log'), num: val(ed, 'num'),
      comp: val(ed, 'comp'), uf: val(ed, 'uf'), cid: val(ed, 'cid'), bai: val(ed, 'bai'), icms: val(ed, 'icms'), ie: val(ed, 'ie'), obs: val(ed, 'obs'), sit: fm.sit, sitEm: fm.sitEm, cc: val(ed, 'cc'), anot: fm.anot.map(function (a) { return [a[0], a[1], a[2]]; }),
      anx: fm.anx.slice(), ativo: !so || so.value !== 'Inativo', cat: ct ? String(ct.value || '').trim() : '', resp: r ? String(r.value || '').trim() : '' }; }
  function confere(ed, v) { var fm = ed._fm, R = [], doc = ed.querySelector('#forn-doc'), d = v.doc;
    if (!v.nome) R.push([ed.querySelector('#forn-nome'), 'O nome do fornecedor não pode ser vazio.']);
    if (!d) R.push([doc, 'O Cpf/Cnpj do fornecedor não pode ser vazio.']);
    else if (d.length !== 11 && d.length !== 14) R.push([doc, "O Cpf/Cnpj deve ter tamanho de 11 ou 14 caracteres. Você digitou '" + d.length + "' caracteres."]);
    else if (d.length === 11 && !cpfOk(d)) R.push([doc, 'O Cpf está inválido.']); else if (d.length === 14 && !cnpjOk(d)) R.push([doc, 'O Cnpj está inválido.']);
    var ruins = v.mail.filter(function (m) { return !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m); }); if (ruins.length) R.push([ed.querySelector('#forn-mail'), ruins.map(function (m) { return 'O e-mail ' + m + ' é inválido.'; }).join('\n')]);
    var nm = v.nome.toLowerCase(); if (v.nome && nomes().some(function (n) { return n !== fm.nome0 && n.toLowerCase() === nm; })) R.push([ed.querySelector('#forn-nome'), "Já existe um fornecedor com o mesmo nome. '" + v.nome + "'"]);
    if (v.ext && (EXT_FORA.indexOf(v.ext) >= 0 || Object.keys(FD).some(function (k) { return k !== fm.nome0 && FD[k].ext === v.ext; }))) R.push([ed.querySelector('#forn-ext'), "Já existe um fornecedor com o mesmo código externo '" + v.ext + "'"]);
    [].forEach.call(ed.querySelectorAll('[data-forn-m]'), function (m) { var c = m.parentNode.querySelector('input,select,textarea'); if (c && !m.closest('.forn-nova')) limpa(c); });
    R.sort(function (a, b) { return a[0].compareDocumentPosition(b[0]) & 2 ? 1 : -1; }); R.forEach(function (x) { erro(x[0], x[1]); });
    if (R.length) { var c0 = R[0][0], ac = c0.closest('[data-forn-acc]'); if (ac) abreAcc(ed, ac.getAttribute('data-forn-acc')); var t = ed.querySelector('[role=tab][data-aba="dados"]'); if (t && t.getAttribute('aria-selected') !== 'true') aba(ed, 'dados');
      var ms = ed.querySelector('.v1ed-rod .msg'); if (ms) { ms.textContent = pl(R.length, 'campo para corrigir', 'campos para corrigir'); ms.title = ms.textContent; } try { c0.focus(); c0.scrollIntoView({ block: 'center' }); } catch (e) { /* foco é conforto */ } }
    return !R.length; }
  /* grava no exemplo e nas listas (a do Financeiro, admin.fornecedores; a de Configurações, ajustes.cadastros.fornecedores) */
  function grava(v, nome0) { var o = FD[nome0] || {}, cs = catLista(v.cat), st0 = (lista().filter(function (x) { return x.titulo === nome0; })[0] || {}).st; v.cat = cs.join(', '); if (nome0 && nome0 !== v.nome) delete FD[nome0]; FD[v.nome] = Object.assign(o, v, { nome: v.nome });
    lista().forEach(function (x) { if (x.titulo !== nome0) return; x.titulo = v.nome; x.st = v.ativo ? 'Ativo' : 'Inativo'; x.cor = v.ativo ? 'azul' : 'cinza'; x.icone = v.ativo ? 'admin-ponta-ativo' : 'st-inativo'; x.sub = cs.join(' · ') || 'Sem categoria';
      x.doc = v.doc ? docFmt(v.doc) : ''; x.tel = v.tel.map(telFmt).join(' · '); x.email = v.mail.join(' · '); busc(x, v); ((x.ab && x.ab.secoes) || []).forEach(function (sc) { if (sc[0] === 'Descrição') sc[2] = descrNova(sc[2], v); else if (sc[0] === 'Contato') sc[2] = String(sc[2]).replace(/ · [^·\s]+@[^·\s]+$/, '') + (v.mail[0] ? ' · ' + v.mail[0] : ''); }); });
    linhasCad().forEach(function (l) { if (l.t !== nome0) return; var M0 = window.MOTOR_EXT, gs = ((F.D().ajustes || {}).cadastros || {}).fornecedores; if (M0.catAtivo) M0.catAtivo('cadastro-fornecedores', gs, l, !v.ativo); /* 19/12 (CAD-3, #1216-service-1 (5)): o inativo sai dos ativos de Configurações (10d); a produção lista todos e filtra por Status (Fornecedores/Index.cshtml:168-172, fornecedores.js:303-317, 3880a5fbad), e o 2.0 mostra os ativos com os inativos em Filtros › Desativados, o mesmo recurso */ l.t = v.nome; l.s = v.mail[0] || '—'; l.d = [v.cat].concat((l.d || []).slice(1)); if (l._v) { l._v.Nome = v.nome; l._v['E-mail'] = v.mail[0] || ''; l._v.Categoria = v.cat; } });
    var t = F.E().tela, cd = t && t.detalhe && t.card && t.card.d; if (cd && cd.titulo === nome0) { cd.titulo = v.nome; cd.st = v.ativo ? 'Ativo' : 'Inativo'; cd.cor = v.ativo ? 'azul' : 'cinza'; cd.icone = v.ativo ? 'admin-ponta-ativo' : 'st-inativo'; cd.sub = cs.join(' · ') || 'Sem categoria';
      if (t.card.tipo && t.card.tipo.porItem) t.card.tipo = Object.assign({}, t.card.tipo, { status: cd.st, cor: cd.cor, icone: cd.icone }); }
    movePag(nome0, st0, v.nome, v.ativo ? 'Ativo' : 'Inativo'); } /* o cartão do alto da página lê o status do tipo do item */
  /* 22/12 (auditoria da base única, PR #103): o telefone ou o e-mail digitado sem Enter se perdia ao salvar; o tagsinput da produção põe a etiqueta ao sair do campo (addOnBlur) */
  function salva(ed) { ['tel', 'mail'].forEach(function (k) { var i = ed.querySelector('#forn-' + k); if (i && i.value.trim()) poeTag(ed, k, i); }); var v = le(ed); if (!confere(ed, v)) return true; var fm = ed._fm;
    if (fm.novo) { FD[v.nome] = Object.assign({}, v); poeNaLista(v); var t = F.E().tela;
      if (t && t.id === 'cadastro-fornecedores') return false; /* em Configurações, o motor cria a linha e avisa (10f) */
      linhasCad().push(linhaCad(v)); var h = F.aberta(); if (h) h.sujo = false; F.fecha(); F.aviso('Novo fornecedor criado.'); F.conteudo(); return true; } /* no «+ Novo» da lista do Financeiro: entra nas duas listas */
    grava(v, fm.nome0); F.fecha(); F.aviso('Fornecedor atualizado com sucesso.'); F.conteudo(); return true; }
  /* a Categoria: na janela, a lista de marcar do 2.0 guarda «Peças, Gases» no campo oculto; Configurações mostra assim, numa célula; o card do Financeiro, «Peças · Gases» */
  function catLista(s) { return (Array.isArray(s) ? s : String(s == null ? '' : s).split(/\s*[,·]\s*/)).map(function (x) { return String(x).trim(); }).filter(function (x) { return x && x !== '—' && x !== 'Sem categoria'; }); }
  function catDe(nome) { var f = FD[nome], l, x; if (f && f.cat != null) return catLista(f.cat); l = linhasCad().filter(function (y) { return y.t === nome; })[0]; if (l) return catLista((l.d || [])[0]);
    x = lista().filter(function (y) { return y.titulo === nome; })[0]; return catLista(x && x.sub); }
  function poeCat(box, xs) { var o = box.querySelector('[data-r127i-oculto]'), d = box.querySelector('[data-r127i-cat]'), s = d && d.querySelector('button span'), v = xs.join(', '); if (o) o.value = o.defaultValue = v;
    if (d) [].forEach.call(d.querySelectorAll('input[type=checkbox]'), function (i) { i.checked = i.defaultChecked = xs.indexOf(i.value) >= 0; }); if (s) { s.textContent = s.title = v || 'Sem categoria'; s.classList.toggle('vazio', !v); } }
  /* a página do fornecedor é a cópia da v142 guardada por «Fornecedor|Situação|Nome» (11-detalhe › detPag): mudou o nome ou a situação, a cópia vai para a chave nova, com o cartão novo;
     sem isso a página caía na montagem genérica, sem as abas e os blocos (volta 1 do LOTE 9a). A cópia de verdade da chave nova, se houver, fica */
  function movePag(n0, s0, n1, s1) { if (!n0 || !s0 || (n0 === n1 && s0 === s1)) return; var faz = function (P) { if (!P) return; Object.keys(P).forEach(function (k) { var p = k.split('|'); if (p[0] !== 'Fornecedor' || p[1] !== s0 || p[2] !== n0) return;
      var nk = ['Fornecedor', s1, n1].concat(p.slice(3)).join('|'); if (P[nk] && !P[nk]._forn) return; var g = JSON.parse(JSON.stringify(P[k])); g._forn = 1; if (g.cartao) { g.cartao.status = s1; g.cartao.titulo = n1; } if (g.nome) g.nome = String(g.nome).replace(n0, n1); P[nk] = g; }); };
    var P = F.pag && F.pag(); if (P && typeof P.then === 'function') P.then(faz); else faz(P); }
  /* o fornecedor novo entra também na lista do Financeiro (admin.fornecedores) e, quando criado fora de Configurações, na lista de lá */
  function docRot(d) { return String(d || '').replace(/\W/g, '').length === 11 ? 'CPF' : 'CNPJ'; }
  function descr(v) { return [v.doc ? docRot(v.doc) + ' · ' + docFmt(v.doc) : '', v.razao ? 'Razão social · ' + v.razao : ''].filter(Boolean).join(' · ') || 'Sem razão social'; }
  function descrNova(old, v) { var resto = String(old || '').replace(/^(?:(?:CNPJ|CPF) · [^·]+ · )?(?:Razão social · [^·]+?)?(?= · ÚLTIMA COMPRA|$)/, '').replace(/^ · /, ''); return descr(v) + (resto ? ' · ' + resto : ''); }
  function poeNaLista(v) { if (lista().some(function (x) { return x.titulo === v.nome; })) return; var w = br(agora());
    lista().push({ id: 'fornecedores-novo-' + (lista().length + 1), st: v.ativo ? 'Ativo' : 'Inativo', cor: v.ativo ? 'azul' : 'cinza', icone: v.ativo ? 'admin-ponta-ativo' : 'st-inativo', critico: false, titulo: v.nome,
      doc: v.doc ? docFmt(v.doc) : '', tel: v.tel.map(telFmt).join(' · '), email: v.mail.join(' · '), sub: catLista(v.cat).join(' · ') || 'Sem categoria', alertas: [], cel: [], ab: { curtos: [['R$ 0,00', 'Comprado no ano']], secoes: [['Descrição', 'esq', descr(v)],
        ['Contato', 'dir', [v.falar, v.tel[0] ? telFmt(v.tel[0]) : '', v.mail[0] || ''].filter(Boolean).join(' · ') || 'Sem contato']], ultima: 'Fornecedor criado · ' + quem() + ' · ' + w.d.slice(0, 5) + ' ' + w.h },
      aPagar: false, semCompra30: false, grupo: 'em dia', menu: 'm0', cad: hoje() }); busc(lista()[lista().length - 1], v); }
  /* LOTE 9d (fornecedores.feature, «Achar o fornecedor»): o que a busca e o Filtro avançado da lista leem (filtrosDado de telas/fornecedores.json) */
  function busc(x, v) { var c = String(v.cep || '').replace(/\D/g, ''); x.ext = v.ext || ''; x.cc = v.cc || ''; x.obs = v.obs || '';
    x.end = [[v.log, v.num].filter(Boolean).join(', ') + (v.comp ? ' - ' + v.comp : ''), v.bai, v.cid ? v.cid + (v.uf ? '/' + v.uf : '') : v.uf, c.length === 8 ? c.slice(0, 5) + '-' + c.slice(5) : ''].filter(Boolean).join(' · '); }
  function linhaCad(v) { var b = linhasCad()[0] || {}, o = {}; Object.keys(b).forEach(function (k) { if (k.charAt(0) !== '_') o[k] = b[k]; }); o.t = v.nome; o.s = v.mail[0] || '—'; o.d = [catLista(v.cat).join(', ')]; return o; }
  /* a trava do Salvar do 05g (MOTOR_EXT.edTrava) é uma só: guarda a que estiver (a do rateio, contas.js) e chama a daqui só na janela do fornecedor */
  function trava() { var t0 = M.edTrava; if (t0 && t0._forn) return; var f = function (r) { if (r && r.hasAttribute && r.hasAttribute('data-forn')) return salva(r); return t0 ? t0.apply(this, arguments) : false; }; f._forn = 1; M.edTrava = f; }
  /* «Cancelar» (FJ:228-265): «Atenção!» e a palavra; outra palavra dá o aviso com a mesma instrução; confirmada, as alterações se perdem e a janela fecha */
  function cancela(ed) { var de = document.activeElement; while (de && de.shadowRoot && de.shadowRoot.activeElement) de = de.shadowRoot.activeElement; fechaVeu();
    document.body.insertAdjacentHTML('beforeend', '<div class="ds-dialogo-veu" data-forn-veu=""><section class="ds-dialogo" role="alertdialog" aria-modal="true" aria-labelledby="forn-dl-tt" aria-describedby="forn-dl-tx" data-ds="Diálogo de confirmação">' +
      '<h2 class="ds-dialogo-tt" id="forn-dl-tt">Atenção!</h2><p class="ds-dialogo-tx" id="forn-dl-tx">Você tem certeza que deseja cancelar a edição? Todas as alterações serão perdidas.</p>' +
      '<div class="cr-c"><label for="forn-dl-p">Digite cancelar para completar a ação</label><input id="forn-dl-p" placeholder="cancelar" autocomplete="off"></div>' +
      '<footer class="ds-dialogo-rod"><button type="button" class="cr-b0" data-forn-dl-x="">Cancelar</button><button type="button" class="ds-botao-destrutivo" data-forn-dl-ok="">Confirmar</button></footer></section></div>');
    var v = document.querySelector('[data-forn-veu]'); v._de = de; v._ed = ed; v.querySelector('#forn-dl-p').focus(); }
  function fechaVeu() { var v = document.querySelector('[data-forn-veu]'); if (!v) return; var de = v._de; v.remove(); if (de && de.isConnected && de.focus) de.focus(); }
  function confirma(v) { var p = v.querySelector('#forn-dl-p'); if (!p) { fechaVeu(); return; }
    if (v._todos) { if (String(p.value || '').trim().toLowerCase() !== 'remover') { F.aviso('Digite remover para excluir'); p.focus(); p.select(); return; } v.remove(); todos(); return; }
    if (String(p.value || '').trim().toLowerCase() !== 'cancelar') { F.aviso('Digite cancelar para completar a ação'); p.focus(); p.select(); return; }
    v.remove(); var h = F.aberta(); if (h) h.sujo = false; F.fecha(); }
  /* ----- «Remover todos» (LOTE 9b2; fornecedores.feature, «Remover todos os fornecedores»; produção: fornecedores.js:162-204, FornecedoresController.cs:131-142, Translate.resx
     gerenciarFornecedoresQtdeRemovidos e NenhumRemovido): «Atenção!» e a palavra; quem tem conta a pagar fica de fora, com a lista e o motivo; os outros saem da lista como na
     Ação em lote (05b, loteSome, com o Desfazer) e entram na Lixeira. O texto da produção diz que não se recuperam; no 2.0 voltam pela Lixeira (D-43 item 5). Só Administrador
     na produção: o protótipo não tem trava por tipo de usuário (a mesma falta do «Remover» do lote, lote-acoes.json) ----- */
  function removeTodos() { fechaVeu(); var de = document.querySelector('.mt-barra button.mais');
    document.body.insertAdjacentHTML('beforeend', '<div class="ds-dialogo-veu" data-forn-veu=""><section class="ds-dialogo" role="alertdialog" aria-modal="true" aria-labelledby="forn-dl-tt" aria-describedby="forn-dl-tx" data-ds="Diálogo de confirmação">' +
      '<h2 class="ds-dialogo-tt" id="forn-dl-tt">Atenção!</h2><p class="ds-dialogo-tx" id="forn-dl-tx">Uma vez removidos, estes fornecedores voltam pela Lixeira.</p>' +
      '<div class="cr-c"><label for="forn-dl-p">Digite remover para excluir</label><input id="forn-dl-p" placeholder="remover" autocomplete="off"></div>' +
      '<footer class="ds-dialogo-rod"><button type="button" class="cr-b0" data-forn-dl-x="">Cancelar</button><button type="button" class="ds-botao-destrutivo" data-forn-dl-ok="">Sim, quero remover todos!</button></footer></section></div>');
    var v = document.querySelector('[data-forn-veu]'); v._de = de; v._todos = true; v.querySelector('#forn-dl-p').focus(); }
  function aPagar(x) { var a = x && x.aPagar; return !!a && String(a) !== 'false' && String(a) !== '0'; }
  /* Volta 1 do 9b2 (conferência, 11/12): «tem conta a pagar» é qualquer conta a pagar, paga ou em aberto, como a produção (auvo.internal RemoverFornecedorValidator.cs:28-30,
     D-63 item 100): o valor em aberto (aPagar), uma compra (admin.compras › sub), uma conta (financeiro.contas › cli; tabelas.aPagar › forn) ou compra no ano */
  function nomeN(v) { return String(v || '').replace(/^Fornecedor /, '').trim().toLowerCase(); }
  function temConta(x) { var n = nomeN(x && x.titulo), Dd = F.D() || {}, eq = function (v) { return n && nomeN(v) === n; };
    return aPagar(x) || ((Dd.admin || {}).compras || []).some(function (c) { return eq(c.sub); }) || ((Dd.financeiro || {}).contas || []).some(function (c) { return eq(c.cli); }) ||
      ((Dd.tabelas || {}).aPagar || []).some(function (c) { return eq(c.forn); }) || (((x && x.ab) || {}).curtos || []).some(function (p) { return /Comprado no ano/.test(p[1] || '') && !/^(0|R\$ 0,00|—|)$/.test(String(p[0] || '').trim()); }); }
  /* Volta 2 do 9b2: só quem está à vista; o que já saiu (Remover todos, Ação em lote) não sai de novo (MOTOR_EXT.sumiu, 05b) */
  function todos() { var fora = [], sai = [], LX = (F.D().ajustes || {}).lixeira, w = br(agora()), em = w.d.slice(0, 5) + ' ' + w.h, por = quem(), pos = [], X = window.MOTOR_EXT || {};
    lista().forEach(function (x) { if (X.sumiu && X.sumiu(x)) return; (temConta(x) ? fora : sai).push(x); });
    var volta = sai.length && F.some ? F.some(sai.map(function (x) { return 'fornecedor:' + x.id; })) : null;
    if (Array.isArray(LX)) sai.forEach(function (x) { var y = { item: x.titulo, tipo: 'Fornecedor', como: 'Removido em «Remover todos»', em: em, por: por }; LX.unshift(y); pos.push(y); });
    var n = sai.length, tx = n ? (n === 1 ? '1 fornecedor removido!' : n + ' fornecedores removidos!') : 'Nenhum fornecedor foi removido!';
    if (n) F.aviso(tx + ' Desfazer', function () { if (volta) volta(); pos.forEach(function (y) { var i = LX.indexOf(y); if (i >= 0) LX.splice(i, 1); }); F.conteudo(); F.aviso('Remover todos desfeito. Tudo voltou como estava.'); });
    else F.aviso(tx);
    if (fora.length) foraDlg(fora); else { var b = document.querySelector('.mt-barra button.mais'); if (b) b.focus(); } }
  function foraDlg(fora) { var de = document.querySelector('.mt-barra button.mais');
    document.body.insertAdjacentHTML('beforeend', '<div class="ds-dialogo-veu" data-forn-veu=""><section class="ds-dialogo" role="dialog" aria-modal="true" aria-labelledby="forn-dl-tt" aria-describedby="forn-dl-tx" data-ds="Diálogo de confirmação">' +
      '<h2 class="ds-dialogo-tt" id="forn-dl-tt">Os seguintes Fornecedores não podem ser removidos</h2><p class="ds-dialogo-tx" id="forn-dl-tx">Fornecedor com conta a pagar fica no cadastro.</p>' +
      '<ul style="margin:0;padding-left:var(--md-sys-space-16);display:grid;gap:var(--md-sys-space-4)">' + fora.map(function (x) { return '<li>' + esc(x.titulo) + ' · tem conta a pagar</li>'; }).join('') + '</ul>' +
      '<footer class="ds-dialogo-rod"><button type="button" class="cr-b1" data-forn-dl-x="">Fechar</button></footer></section></div>');
    var v = document.querySelector('[data-forn-veu]'); v._de = de; v.querySelector('[data-forn-dl-x]').focus(); }
  /* ----- abas da janela ----- */
  function aba(ed, k) { [].forEach.call(ed.querySelectorAll('[role=tab][data-aba]'), function (t) { t.setAttribute('aria-selected', String(t.getAttribute('data-aba') === k)); });
    [].forEach.call(ed.querySelectorAll('[data-v1ed-corpo]'), function (c) { var on = c.getAttribute('data-v1ed-corpo') === k; c.hidden = !on; c.style.display = on ? '' : 'none'; });
    var ca = ed.querySelector('[data-v1ed-corpo="ativ"]'); if (k === 'ativ' && ca && !TX(ca)) ca.innerHTML = '<section class="v1ed-sec"><h3>Atividades</h3><p class="d" style="margin:0;color:var(--texto-secundario)">' + (ed._fm.novo ? 'As atividades aparecem depois de criar o fornecedor.' : 'As mudanças salvas neste cadastro aparecem aqui e na página do fornecedor.') + '</p></section>'; }
  /* ----- os cliques e as teclas dentro da janela ----- */
  function daJanela(e) { var g = e.composedPath ? e.composedPath()[0] : e.target, ed = g && g.closest && g.closest('.v1ed[data-forn]'); return ed ? [g, ed] : null; }
  window.addEventListener('click', function (e) { var vv = document.querySelector('[data-forn-veu]'), g = e.target;
    if (vv) { if (g.closest('[data-forn-dl-x]') || g === vv) { e.stopImmediatePropagation(); fechaVeu(); } else if (g.closest('[data-forn-dl-ok]')) { e.stopImmediatePropagation(); confirma(vv); } return; }
    var x = daJanela(e); if (!x) return; var ed = x[1], b, k, fm = ed._fm, stop = function () { e.stopImmediatePropagation(); e.preventDefault(); };
    if ((b = x[0].closest('[data-r141a-vincular]'))) { stop(); var vc = ed.querySelector('#r141a-vin'), vo = vc.hidden; vc.hidden = !vo; b.setAttribute('aria-expanded', String(vo)); (vo ? vc.querySelector('input') : b).focus(); return; } /* D-149: o Vincular da linha dos Vínculos abre e fecha o campo «Vincular a», como na janela curta (#cr-vin) */
    if ((b = x[0].closest('[data-forn-cancelar]'))) { stop(); cancela(ed); return; }
    if ((b = x[0].closest('[role=tab][data-aba]'))) { stop(); aba(ed, b.getAttribute('data-aba')); return; }
    if ((b = x[0].closest('[data-forn-acc] > button'))) { stop(); k = b.parentNode.getAttribute('data-forn-acc'); abreAcc(ed, k, b.getAttribute('aria-expanded') !== 'true'); return; }
    if ((b = x[0].closest('[data-forn-buscar]'))) { stop(); if (!b.disabled) buscar(ed, b); return; }
    if ((b = x[0].closest('[data-forn-tira]'))) { stop(); k = b.getAttribute('data-forn-tira'); var li = b.closest('li'), nx = li.nextElementSibling || li.previousElementSibling; li.remove(); resumos(ed); suja(ed); (nx ? nx.querySelector('button') : ed.querySelector('#forn-' + k)).focus(); return; }
    if ((b = x[0].closest('[data-forn-an-add]'))) { stop(); anotAdd(ed); return; }
    if ((b = x[0].closest('[data-forn-an-ed]'))) { stop(); k = +b.getAttribute('data-forn-an-ed'); fm.anot[k].ed = true; anotPinta(ed, '#forn-an-' + k); return; }
    if ((b = x[0].closest('[data-forn-an-x]'))) { stop(); k = +b.getAttribute('data-forn-an-x'); delete fm.anot[k].ed; anotPinta(ed, '[data-forn-an-ed="' + k + '"]'); return; }
    if ((b = x[0].closest('[data-forn-an-ok]'))) { stop(); k = +b.getAttribute('data-forn-an-ok'); var ta = ed.querySelector('#forn-an-' + k); fm.anot[k][0] = ta.value; delete fm.anot[k].ed; suja(ed); anotPinta(ed, '[data-forn-an-ed="' + k + '"]'); return; } /* FJ:184-192: o texto muda, sem conferir vazio */
    if ((b = x[0].closest('[data-forn-anx-tira]'))) { stop(); fm.anx.splice(+b.getAttribute('data-forn-anx-tira'), 1); suja(ed); anxPinta(ed); var ad = ed.querySelector('[data-forn-anx-add]'); if (ad) ad.focus(); return; }
    if ((b = x[0].closest('[data-forn-anx-add]'))) { stop(); var fi = document.createElement('input'); fi.type = 'file'; fi.multiple = true; fi.hidden = true; fi.setAttribute('data-forn-anx-input', '');
      fi.onchange = function () { var rj = []; [].forEach.call(fi.files || [], function (f) { if (f.size > 31457280) rj.push(f.name); else fm.anx.push({ n: f.name, p: quem() }); }); suja(ed); anxPinta(ed, rj.length ? 'Tamanho máximo para arquivo: 30Mb' + (rj.length ? ' (' + rj.join(', ') + ' não entrou)' : '') : ''); };
      b.parentNode.appendChild(fi); fi.click(); return; } }, true);
  window.addEventListener('keydown', function (e) { var vv = document.querySelector('[data-forn-veu]');
    if (vv) { if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); fechaVeu(); } else if (e.key === 'Enter' && e.target && e.target.id === 'forn-dl-p') { e.stopImmediatePropagation(); e.preventDefault(); confirma(vv); }
      else if (e.key === 'Tab') { var f = [].slice.call(vv.querySelectorAll('input, button')), i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } } return; }
    var x = daJanela(e); if (!x) return; var g = x[0], ed = x[1], k = g.id === 'forn-tel' ? 'tel' : g.id === 'forn-mail' ? 'mail' : '';
    if (k && (e.key === 'Enter' || e.key === ',')) { e.stopImmediatePropagation(); e.preventDefault(); poeTag(ed, k, g); return; }
    if (k && e.key === 'Backspace' && !g.value) { var ul = ed.querySelector('[data-forn-tags="' + k + '"] ul'); if (ul && ul.lastElementChild) { ul.lastElementChild.remove(); resumos(ed); suja(ed); } } }, true);
  window.addEventListener('input', function (e) { var x = daJanela(e); if (!x) return; var g = x[0], ed = x[1];
    if (g.id === 'forn-doc') { var p = g.selectionStart === g.value.length, f = docFmt(g.value); if (f !== g.value) { g.value = f; if (p) g.setSelectionRange(f.length, f.length); } situacao(ed); }
    else if (g.id === 'forn-tel') { var t = telFmt(g.value); if (t !== g.value) g.value = t; } else if (g.id === 'forn-cep') { var c = cepFmt(g.value); if (c !== g.value) g.value = c; }
    else if (g.id === 'forn-obs') { var n = ed.querySelector('[data-forn-obs-n]'); if (n) n.textContent = g.value.length; }
    if (g.matches('[aria-invalid]')) limpa(g); if (/^forn-(falar|log|num|cid|uf|obs)$/.test(g.id)) resumos(ed); if (!ed._fm.novo && g.closest('[data-v1ed-corpo]')) suja(ed); }, true);
  window.addEventListener('focusout', function (e) { var x = daJanela(e); if (x && /^forn-(tel|mail)$/.test(x[0].id) && x[0].value.trim()) poeTag(x[1], x[0].id.slice(5), x[0]); }, true); /* sair do campo guarda o que foi digitado, como a etiqueta da produção */
  /* ----- abrir a janela ----- */
  function sr0() { var h = document.querySelector('#acx-camada .acx-host'); return h && h.shadowRoot; }
  function olha() { var k = 0; (function tenta() { var sr = sr0(); if (!(sr && monta(sr)) && ++k < 30) setTimeout(tenta, 50); })(); }
  new MutationObserver(function (ms) { ms.forEach(function (m) { [].forEach.call(m.addedNodes, function (n) { if (n.id === 'acx-camada') olha(); }); }); }).observe(document.body, { childList: true });
  /* a janela «Editar fornecedor»: a captura do card (capturas-fornecedores), a do próprio fornecedor ou, sem ela, a do Frio Sul, que o monta refaz com o nome certo */
  function capEditar(nome) { var it = lista().filter(function (x) { return x.titulo === nome; })[0], st = it && it.st === 'Inativo' ? 'Inativo' : 'Ativo';
    return F.cap('fornecedores', 'card|Fornecedor|' + st + '|' + nome + '|Editar') || F.cap('fornecedores', 'card|Fornecedor|Ativo|Frio Sul|Editar'); }
  function abreEditar(nome) { var r = capEditar(nome); if (!r) return false; S.abre = { nome: nome }; F.mostra(r); return true; }
  F.cap('fornecedores', '-'); /* já pede o arquivo das capturas, para a primeira janela abrir sem espera */
  /* o «Editar» da linha de Configurações (a captura da v142 traz o nome no aria-label) e as capturas «Editar» do card e da página: todas viram a janela daqui */
  function troca(r) { var h = r && String(r.html || ''), t = F.E().tela; if (!h) return null;
    if (t && t.id === 'cadastro-fornecedores' && /data-aba-cad/.test(h)) { var m = /aria-label="([^"]+)"/.exec(h), nm = S.linha && Date.now() - S.linhaEm < 3000 ? S.linha : m ? m[1].replace(/&amp;/g, '&') : '', n = capEditar(nm); if (!n) return null; S.abre = { nome: nm }; return n; }
    if (/data-v1-editar="Fornecedor" data-v1-editar-modo="editar"/.test(h) && !S.abre) { var d = t && t.detalhe && t.card && t.card.d; S.abre = { nome: d && /^#detalhe\/fornecedor\//.test(location.hash) ? d.titulo : (/<h2 title="([^"]+)"/.exec(h) || [])[1] || '' }; }
    return null; }
  /* clique antes do motor (08g): o «Editar» do bloco «Cadastro do fornecedor» e o do Mais opções da página abrem a janela inteira; o «Editar» da linha criada nesta
     sessão, em Configurações, também (o do exemplo chega pela captura, em troca) */
  function clique(e) { var g = e.target, t = F.E().tela, b; if (!g || !g.closest || !t) return false;
    if (t.id === 'fornecedores' && (b = g.closest('[data-acx-barra="barra||Remover todos"]'))) { var mm = b.closest('.acx-menu'); if (mm) mm.remove(); removeTodos(); return true; }
    if (/^#detalhe\/fornecedor\//.test(location.hash) && t.detalhe && t.card && t.card.d && (b = g.closest('#conteudo [data-det-editar*="|Cadastro do fornecedor"], #conteudo .det-menu [data-det-msg="Editar"]'))) { if (b.closest('.det-menu') && F.menu) { F.menu(); F.conteudo(); } return abreEditar(t.card.d.titulo); }
    /* LOTE 9c (11/12): «Nova compra» da página do fornecedor, no Mais opções e no cabeçalho da aba Compras, abre a Nova compra da produção (08o, D-84) com o fornecedor
       preenchido; antes, o do Mais opções abria a janela capturada da v142 (com Responsável, Nota de entrada e Adiar vencimento, que a D-84 tirou) e sem o fornecedor */
    if (/^#detalhe\/fornecedor\//.test(location.hash) && t.detalhe && t.card && t.card.d && F.compra && (b = g.closest('#conteudo .det-menu [data-det-msg="Nova compra"], #conteudo [data-det-vinc="Compras"] [data-det-msg="Nova compra"]'))) {
      if (b.closest('.det-menu') && F.menu) { F.menu(); F.conteudo(); var mb = document.querySelector('#conteudo [data-det-mais]'); if (mb) mb.focus(); } F.compra(t.card.d.titulo); return true; }
    if (t.id === 'cadastro-fornecedores' && (b = g.closest('#conteudo [data-aj-msg^="Editar · "]'))) { var nm = b.getAttribute('data-aj-msg').slice(9); if (FD[nm] && FD[nm]._novo !== false && !capEditar(nm)) return false; return abreEditar(nm); }
    return false; }
  /* o nome da linha que vai abrir, antes do clique (o motor abre a captura da v142 pela posição) */
  ['pointerdown', 'keydown'].forEach(function (k) { window.addEventListener(k, function (e) { var b = e.target && e.target.closest && e.target.closest('#conteudo [data-aj-msg^="Editar · "]'); if (b) { S.linha = b.getAttribute('data-aj-msg').slice(9); S.linhaEm = Date.now(); } }, true); });
  /* temConta: o critério do «Remover todos» vale também para a Ação em lote › Remover (lote-acoes.json, fora › fn «forn.temConta»; volta 1 do LOTE 9c), como a produção, que usa
     o mesmo RemoverFornecedorValidator para os selecionados e para todos */
  /* 20/12 (Lote 4 do Financeiro, D-131; Fornecedor.cshtml da produção): na página do fornecedor, «Dados do fornecedor» com o que a produção mostra (antes, «Cadastro do
     fornecedor» com Nome e «Detalhe»), o «Contato» na coluna principal, logo abaixo, e a ação «E-mail» no contato de e-mail. O «Editar» do bloco segue abrindo a janela inteira */
  function pag() { if (!/^#detalhe\/fornecedor\//.test(location.hash)) return; var t = F.E().tela, nm = t && t.card && t.card.d && t.card.d.titulo; if (!nm) return;
    var bl = [].slice.call(document.querySelectorAll('#conteudo .det-corpo section.det-bl')), hx = function (s) { return TX(s.querySelector('h3')); };
    var cad = bl.filter(function (s) { return /^(Cadastro|Dados) do fornecedor$/.test(hx(s)); })[0], ct = bl.filter(function (s) { return hx(s) === 'Contato'; })[0];
    if (cad) { var v = dadoDe(nm), ic = ICMS.filter(function (x) { return x[0] && x[0] === v.icms; })[0], en = [[v.log, v.num].filter(Boolean).join(', '), v.comp, v.bai, [v.cid, v.uf].filter(Boolean).join('/'), v.cep ? 'CEP ' + cepFmt(v.cep) : ''].filter(Boolean).join(' · ');
      var L = [['CPF/CNPJ', v.doc ? docFmt(v.doc) : ''], ['Razão social', v.razao], ['Código externo', v.ext], ['Categoria', catDe(nm).join(', ')], ['Centro de custo padrão', v.cc], ['Contribuinte ICMS', ic ? ic[1] : ''],
        ['Inscrição estadual', v.ie], ['Situação na Receita', v.sit ? v.sit + (v.sitEm ? ' · em ' + br(v.sitEm).d : '') : ''], ['Endereço', en, 1], ['Observação', v.obs, 1]];
      var g = '<div class="det-cg" data-forn-dados="" style="grid-template-columns:repeat(2,minmax(0,1fr))">' + L.map(function (x) { return '<div' + (x[2] ? ' style="grid-column:1 / -1"' : '') + '><span class="det-cr">' + esc(x[0]) + '</span><span class="det-cv">' + esc(x[1] || '—') + '</span></div>'; }).join('') + '</div>';
      var o = cad.querySelector(':scope > .det-cg'); if (!o || o.outerHTML !== g) { if (o) o.outerHTML = g; else cad.insertAdjacentHTML('beforeend', g); }
      var h3 = cad.querySelector('h3'); if (h3.textContent !== 'Dados do fornecedor') h3.textContent = 'Dados do fornecedor';
      if (ct && ct.parentNode !== cad.parentNode) cad.parentNode.insertBefore(ct, cad.nextSibling); }
    if (ct) [].forEach.call(ct.querySelectorAll('.v1g-pe'), function (pe) { var sm = pe.querySelector('.v1g-nm small'), em = TX(pe.querySelector('.v1g-nm b')); if (!sm || TX(sm) !== 'E-mail' || pe.querySelector('[data-ds-acao]')) return;
      pe.insertAdjacentHTML('beforeend', '<button type="button" class="v1g-wa" data-ds-acao="email" data-ab-aviso="' + esc('E-mail para ' + em) + '" aria-label="' + esc('E-mail para ' + em) + '">E-mail</button>'); }); }
  M.forn = { pinta: function () { var sr = sr0(); if (sr) monta(sr); pag(); }, pag: pag, troca: troca, clique: clique, dado: function (n) { return FD[n] || null; }, temConta: temConta };
  if (document.querySelector('#acx-camada')) olha();
})();
