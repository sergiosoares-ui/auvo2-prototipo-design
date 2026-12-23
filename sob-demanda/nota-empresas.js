/* sob-demanda/nota-empresas.js · as empresas emitentes, os dados da empresa e o certificado digital da Nota fiscal em passos. LOTE 10b da conferência de tela
   (PM do Financeiro, 11/12/2026; itens 4 a 6 de lacunas-configuracoes-lixeira; D-44, D-87, D-104, D-105, D-106). Carregado pelo 08d no primeiro clique no «Editar» de qualquer passo.
   Regra: regras/cadastro-nota-fiscal-em-passos.feature, cenários «escolher os tipos de nota», «dados da empresa», «regime tributário», «trocar o regime», «o certificado digital»,
   «o progresso ao enviar o certificado e a conclusão», «CNPJ já configurado em outra base ou em outra empresa emitente», «as empresas emitentes e as licenças»,
   «Adicionar empresa: a conferência antes de abrir o cadastro», «qual empresa emite a nota» e «inativar empresa».
   Produção (Auvo_Suite origin/master): AbaNotaFiscal.cshtml (ANF) :322-428 (a lista), :465-470 (tipo de nota), :534-556 (cartão do certificado), :558-750 (identificação e endereço),
   :660-667 (alerta da troca de regime), :1636-1705 (preferências de emissão); ModalCertificadoDigital.cshtml; configuracoesNotaFiscal.js (CNF) :108-140 (família de códigos),
   :1762-1778 (confirmação da troca), :2063-2217 (envio do certificado), :5745-6035 (buscar CNPJ), :6174-6219 (licença), :6296-6440 (ativar e inativar), :6454-6510 (preferências);
   textos de Translate.resx (empresaEmitente*).
   - como a produção (ANF:34-35, modoListaEmpresas = alguma empresa emitente): os passos 1 e 5 abrem sempre a lista «Empresas emitentes», mesmo com uma só. «Editar empresa» abre a
     empresa por cima da lista, e fechar volta à lista;
   - padrões de aba do DS: o fundo não fecha (aba-25); «Salvar» apagado com «Falta preencher: …» ao lado e «Preencha …» no campo vazio (aba-23/24); a Nova empresa só com o título
     (aba-09); ao abrir, o foco vai ao primeiro campo (aba-31); depois do certificado aceito, Esc ou fechar concluem, porque ele já vale;
   - a empresa tem Tipo de nota fiscal, Certificado digital, Notas recebidas (DF-e, LOTE 10d; só a empresa já cadastrada, ANF:1404-1424), Identificação e Endereço; aberta do
     passo 2 ou do 4, a parte de nota de serviço daquele passo, de sob-demanda/nota-servico.js (LOTE 10c), e do passo 3 a de nota de produto, de sob-demanda/nota-produto-empresa.js
     (LOTE 10d), com o mesmo Salvar; a janela «Transferir padrões de emissão» (desligar um tipo de nota de uma empresa padrão) fica para depois;
   - simulado: «Buscar dados» traz sempre a mesma empresa de exemplo, e o primeiro certificado sem CNPJ digitado usa o 12.345.678/0004-32; na inativação, as contagens dos
     vínculos vão à primeira empresa escolhida;
   - para exercitar no protótipo, na janela do certificado: arquivo com «vencido» no nome responde o certificado vencido, com «outro» o de outro CNPJ, e a senha «errada»,
     a senha que não abre; a senha vazia é marcada no campo, sem processar; a data é a do protótipo (09/10/2026);
   - não simulado (a regra vale, fica para a engenharia): perfil (só o Administrador ativa e inativa; aqui a chave sempre responde, como CB-19), base no eNotas («Migração para o
     PlugNotas necessária»), falha da conferência de licença, CNPJ de outra base, base em demonstração e o certificado da matriz usado pela filial (AT-5102). */
(function () {
  'use strict';
  var X = window.MOTOR_EXT, A = X && X.nemApi; if (!A) return;
  var esc = A.esc, $ = A.$;
  var CID = { 'Blumenau': 'SC', 'Curitiba': 'PR', 'Florianópolis': 'SC', 'Goiânia': 'GO', 'Itajaí': 'SC', 'Joinville': 'SC', 'Porto Alegre': 'RS', 'São Paulo': 'SP' };
  var REG = ['Simples Nacional', 'Simples Nacional - Excesso de sublimite', 'Lucro Presumido', 'Lucro Real', 'MEI'];
  var TX = {
    desc: 'Cada empresa tem certificado, série e numeração próprios. A empresa da nota é definida pelo contrato, pelo cadastro do cliente ou pelas preferências de emissão e pode ser trocada na emissão.',
    lic: 'Primeiro cadastro incluso no módulo financeiro. Para adicionar novas empresas, é necessário adquirir licenças adicionais.',
    ultima: 'A última empresa ativa não pode ser inativada.', semLic: 'Não há licença disponível',
    regAj: 'Regime de tributação em que a empresa opera. Em caso de dúvida, contate o contador.',
    hib: 'Optante pelo Regime Híbrido da Reforma Tributária (destacar IBS/CBS)',
    hibAj: 'Disponível para Simples Nacional e SN - Excesso de sublimite. Ao optar, a empresa destaca IBS e CBS com alíquotas integrais na nota fiscal (recolhidos fora do DAS), permitindo que clientes PJ se creditem do valor total. IRPJ, CSLL e CPP continuam na guia única do Simples.',
    tipo0: 'Você deve selecionar no mínimo um tipo de NF-E para salvar essas configurações.',
    cnpj14: 'O CNPJ informado é inválido e deve conter 14 dígitos.', buscou: 'Dados da empresa preenchidos. Selecione a Cidade para concluir.', cid: 'Selecione a cidade da empresa.',
    dup: 'Este CNPJ já está cadastrado na empresa emitente {0}.',
    certAj: 'O certificado permite a emissão de notas a partir de qualquer dispositivo durante seu período de validade. Os dados são criptografados e armazenados em ambiente seguro.',
    certVenc: 'Certificado digital vencido em {0}. A emissão de notas fiscais está bloqueada. Por favor, envie um novo certificado para regularizar.',
    mcd: 'O certificado digital é utilizado para a homologação e emissão de NF-e e NFS-e. O sistema realizará a configuração automática dos ambientes elegíveis.',
    arq0: 'Selecione um arquivo de certificado (.pfx ou .p12) para continuar.', arqX: 'O arquivo enviado não é um certificado digital A1 válido (.pfx ou .p12).',
    senha: 'A senha informada não abre o certificado. Confira a senha e tente novamente.', venc: 'O certificado enviado está vencido. Envie um certificado válido.',
    outro: 'O certificado enviado pertence a um CNPJ diferente do configurado para esta empresa. Envie o certificado da própria empresa.',
    lim: 'Para cadastrar um novo CNPJ e emitir notas fiscais na mesma base de dados, é necessária a contratação de uma licença de emissão adicional.',
    pref: 'A empresa da nota é definida nesta ordem: configuração do contrato, cadastro do cliente, preferência de emissão (esta janela) e, por último, a troca na própria emissão. A empresa definida no contrato ou no cadastro do cliente prevalece sobre o que for configurado aqui. Apenas empresas ativas são exibidas.',
    vinc: '{0} está definida como empresa emitente nos cadastros abaixo. Para concluir a inativação, confirme a empresa que assume cada tipo de nota; onde só uma empresa emite o tipo, ela já vem selecionada, e onde nenhuma emite, o campo fica em branco. As notas já emitidas continuam disponíveis para consulta.',
    semEm: 'Nenhuma outra empresa ativa emite {0}. Esses campos ficam em branco e a empresa será escolhida na emissão.',
    inat: 'Empresa inativada. As notas já emitidas continuam disponíveis para consulta.',
    /* notas recebidas (DF-e): _CapturaDfeCampos.cshtml e Translate.resx (notasRecebidasDfe_captura_*) */
    dfeAj: 'Busca as NF-e e NFS-e emitidas contra o CNPJ da empresa. As notas chegam sozinhas em Notas Fiscais > Recebidas, em geral poucas horas depois da emissão.',
    dfeHab: 'Habilite a emissão de NF-e ou de NFS-e na empresa para ativar a captura.', dfeMailAj: 'Separe vários endereços com ponto e vírgula.',
    dfe500: 'Os e-mails de aviso devem ter no máximo 500 caracteres.', dfeInv: 'E-mail de aviso inválido: {0}'
  };
  /* as empresas de exemplo: as mesmas da lista de notas e das notas recebidas (Frescor Clima e filiais) e a Brisa Norte, cujo certificado vencido o Painel, o aviso e Configurações › Nota fiscal já mostram.
     vinc: de quantos clientes, contratos e preferências a empresa é a padrão, e de que tipo de nota (p = produto, NF-e; s = serviço, NFS-e) */
  var EMP = [
    { razao: 'Frescor Clima Ltda', fant: 'Frescor Clima', cnpj: '12.345.678/0001-90', cid: 'Florianópolis', ativa: true, cert: '14/08/2027', s: true, p: true, reg: 'Simples Nacional', hib: false, emitiu: true,
      dfeOn: true, dfeAv: true, dfeMail: 'fiscal@frescorclima.com.br; contador@escritorio.com.br', dfeUsou: true,
      mail: 'fiscal@frescorclima.com.br', tel: '(48) 3025-4100', cep: '88010-020', log: 'Rua Felipe Schmidt', num: '315', comp: 'Sala 702', bai: 'Centro', vinc: { cli: 12, con: 4, pref: 2, tp: ['p', 's'] } },
    { razao: 'Frescor Clima Filial Joinville', fant: 'Frescor Joinville', cnpj: '12.345.678/0002-70', cid: 'Joinville', ativa: true, cert: '05/03/2027', s: true, p: false, reg: 'Simples Nacional', hib: false, emitiu: true, dfeOn: false, dfeAv: true, dfeMail: '',
      mail: '', tel: '(47) 3433-2200', cep: '89201-100', log: 'Rua do Príncipe', num: '1200', comp: '', bai: 'Centro', vinc: null },
    { razao: 'Brisa Norte Climatização Ltda', fant: 'Brisa Norte', cnpj: '11.222.333/0001-81', cid: 'Florianópolis', ativa: true, cert: '08/10/2026', s: true, p: true, reg: 'Lucro Presumido', hib: false, emitiu: true, dfeOn: false, dfeAv: true, dfeMail: '',
      mail: 'notas@brisanorte.com.br', tel: '(48) 3224-7710', cep: '88015-200', log: 'Avenida Rio Branco', num: '404', comp: '', bai: 'Centro', vinc: { cli: 3, con: 1, pref: 0, tp: ['p'] } },
    { razao: 'Frescor Clima Filial Blumenau', fant: 'Frescor Blumenau', cnpj: '12.345.678/0003-51', cid: 'Blumenau', ativa: false, cert: '', s: true, p: false, reg: 'Simples Nacional', hib: false, emitiu: false, nsOn: false, dfeOn: false, dfeAv: true, dfeMail: '',
      mail: '', tel: '', cep: '89010-001', log: 'Rua XV de Novembro', num: '820', comp: '', bai: 'Centro', vinc: null }
  ];
  var LIC = 4, PREF = null, L = null, F = null, DL = null, C = null;
  function fmt(s, v) { return String(s).replace('{0}', v); }
  function dg(s) { return String(s || '').toUpperCase().replace(/[^0-9A-Z]/g, ''); } /* o CNPJ aceita letras nas 12 primeiras posições, como a máscara AA.AAA.AAA/AAAA-00 da produção (ANF:566) */
  function cnpjF(s) { var d = dg(s); return d.length === 14 ? msk(d, 'AA.AAA.AAA/AAAA-00') : s; }
  /* máscaras ao digitar, como a produção: CNPJ (ANF:566), CEP «00000-000» (CNF:535) e Telefone «(00) 0000-00009» ou «(00) 00000-0000» (AplicarMascaraTelefone) */
  function msk(v, m) { for (var r = '', i = 0, j = 0; j < m.length && i < v.length; j++) r += /[0A]/.test(m[j]) ? v[i++] : m[j]; return r; }
  function masc(k, v) { var d = String(v).replace(/\D/g, '');
    return k === 'cnpj' ? msk(dg(v).slice(0, 14), 'AA.AAA.AAA/AAAA-00') : k === 'cep' ? msk(d.slice(0, 8), '00000-000') : k === 'tel' ? msk(d.slice(0, 11), d.length > 10 ? '(00) 00000-0000' : '(00) 0000-0000') : v; }
  function data(s) { var p = String(s).split('/'); return new Date(+p[2], p[1] - 1, +p[0]); }
  function hoje() { var p = (A.hoje ? A.hoje() : '2026-10-09').split('-'); return new Date(+p[0], p[1] - 1, +p[2]); } /* a data do protótipo (08l, NR_HOJE), não a do relógio: volta 1 do 10b */
  function dt(d) { return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear(); }
  function vencido(e) { return !!e.cert && data(e.cert) < hoje(); }
  function certTx(e) { return !e.cert ? 'Não informado' : (vencido(e) ? 'Vencido em ' : 'Vence em ') + e.cert; }
  function ativas() { return EMP.filter(function (e) { return e.ativa; }); }
  function nome(e) { return e.razao || 'Empresa sem razão social'; }
  function csosn(r) { return r === 'Simples Nacional' || r === 'MEI'; } /* CNF:110-113: Simples Nacional e MEI usam CSOSN; os demais, CST */
  function css() { if ($('#nem-css')) return; var s = document.createElement('style'); s.id = 'nem-css';
    s.textContent = '#nem-fundo,#nem-fundo2{position:fixed;inset:0;background:var(--veu)}#nem-fundo{z-index:9040}#nem-aba{z-index:9041}#nem-fundo2{z-index:9044}#nem-fic{z-index:9045}' +
      '.nem-desc{margin:0;color:var(--texto-secundario);font-size:var(--md-sys-typescale-body-medium-size)}' +
      '.nem-barra{display:flex;align-items:center;justify-content:space-between;gap:var(--md-sys-space-8);flex-wrap:wrap;margin:var(--md-sys-space-12) 0 var(--md-sys-space-4)}' +
      '.nem-bts{display:flex;gap:var(--md-sys-space-8);flex-wrap:wrap}.nem-lic{font-weight:600}.nem-lic+.d{margin:0 0 var(--md-sys-space-12)}' +
      '.nem-fant{display:block;color:var(--texto-secundario);font-size:var(--md-sys-typescale-body-small-size);font-weight:400}.nem-venc{color:var(--risco-texto);font-weight:600}' +
      '.nem-lin{display:flex;gap:var(--md-sys-space-8);align-items:center}.nem-lin input{flex:1;min-width:0}' +
      '.nem-nota{margin:0;padding:var(--md-sys-space-12) var(--md-sys-space-16);border-radius:var(--md-sys-shape-corner-small);background:var(--fundo-faixa);font-size:var(--md-sys-typescale-body-small-size)}' +
      '.nem-tp{gap:var(--md-sys-space-8)}.nem-tp .cr-chk>span{display:flex;flex-direction:column}.nem-tp .cr-chk .d{font-weight:400}' +
      '.nem-cert{display:flex;flex-direction:column;gap:var(--md-sys-space-8);align-items:flex-start}.nem-cert p{margin:0}' +
      '.nem-up{position:relative;text-align:center}.nem-up:focus-within{outline:2px solid var(--borda-foco);outline-offset:2px}.nem-up input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}' + /* o Envio de arquivo do DS (anexos.css › .ds-upload), com o campo de arquivo por cima: clicar e soltar o arquivo são do próprio campo */
      '.nem-passos{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:var(--md-sys-space-8)}.nem-passos li{display:flex;gap:var(--md-sys-space-8);align-items:center;color:var(--texto-secundario)}' +
      '.nem-passos li[data-ok]{color:var(--texto-principal)}.nem-passos .nem-pt{display:inline-flex;width:16px;justify-content:center}.nem-ok{color:var(--sucesso-texto)}' +
      '.nem-dl .ds-dialogo{max-width:min(640px,calc(100vw - 32px))}.nem-dl .cr-c{display:flex;flex-direction:column;gap:var(--md-sys-space-4);margin-top:var(--md-sys-space-12)}' +
      '.nem-dl .cr-c .m{color:var(--risco-texto);font-size:var(--md-sys-typescale-body-small-size)}.nem-dl .nem-erro{color:var(--risco-texto)}.nem-sub{margin:var(--md-sys-space-12) 0 0;font-size:var(--md-sys-typescale-title-small-size)}' +
      '.nem-pref{width:100%;border-collapse:collapse;margin-top:var(--md-sys-space-12)}.nem-pref th,.nem-pref td{padding:var(--md-sys-space-4) var(--md-sys-space-8) var(--md-sys-space-4) 0;text-align:left}.nem-pref select{width:100%}';
    document.head.appendChild(s); }

  /* ---------- a lista «Empresas emitentes» (ANF:322-428) ---------- */
  function linha(e, i) { var at = ativas().length, liv = at < LIC, b = e.ativa && at <= 1 ? TX.ultima : !e.ativa && !liv ? TX.semLic : '',
      sw = '<input type="checkbox" role="switch" class="ds-chave ds-compacto" data-nem-sw="' + i + '" aria-label="' + esc('Ativa: ' + nome(e)) + '"' + (e.ativa ? ' checked' : '') + (b ? ' disabled aria-describedby="nem-sw' + i + '"' : '') + '>';
    return '<tr><td class="ds-anx-nome"><button type="button" class="cr-link" data-nem-ed="' + i + '">' + esc(nome(e)) + '</button>' + (e.fant && e.fant !== e.razao ? '<span class="nem-fant">' + esc(e.fant) + '</span>' : '') + '</td>' +
      '<td>' + esc(e.cnpj) + '</td><td>' + esc(CID[e.cid] || '') + '</td><td><span' + (vencido(e) ? ' class="nem-venc"' : '') + '>' + esc(certTx(e)) + '</span></td>' +
      '<td>' + (b ? '<span title="' + esc(b) + '">' + sw + '<span class="cr-sr" id="nem-sw' + i + '">' + esc(b) + '</span></span>' : sw) + '</td>' +
      '<td><button type="button" class="cr-link" data-nem-ed="' + i + '" aria-label="' + esc('Editar empresa: ' + nome(e)) + '">Editar empresa</button></td></tr>'; }
  function lista(foco) { var at = ativas().length, ab = $('#nem-aba');
    var h = '<p class="nem-desc">' + esc(TX.desc) + '</p><div class="nem-barra">' + (LIC > 1 ? '<span class="nem-lic">' + at + ' de ' + LIC + ' licenças em uso</span>' : '<span></span>') +
      '<div class="nem-bts">' + (at > 1 ? '<button type="button" class="cr-b0" data-nem-pref="">Preferências de emissão</button>' : '') + '<button type="button" class="cr-b1" data-nem-nova="">Adicionar empresa</button></div></div>' +
      (LIC > 1 ? '<p class="d">' + esc(TX.lic) + '</p>' : '') +
      '<table class="ds-anx" aria-label="Empresas emitentes"><thead><tr><th scope="col">Empresa</th><th scope="col">CNPJ</th><th scope="col">UF</th><th scope="col">Certificado</th><th scope="col">Ativa</th><th scope="col"><span class="cr-sr">Ações</span></th></tr></thead><tbody>' +
      EMP.map(linha).join('') + '</tbody></table>';
    if (!ab) { document.body.insertAdjacentHTML('beforeend', '<div id="nem-fundo"></div><section id="nem-aba" class="cr" role="dialog" aria-modal="true" aria-labelledby="nem-aba-tt" data-ds="Aba de ação" tabindex="-1">' +
      '<header class="cr-topo"><div><h2 id="nem-aba-tt">Empresas emitentes</h2><div class="s">' + esc('Nota fiscal em passos · ' + L.passo) + '</div></div><button type="button" class="cr-x" aria-label="Fechar" data-nem-x="">×</button></header>' +
      '<div class="cr-corpo"><div data-cr-col="principal"><section class="cr-sec" data-nem-corpo=""></section></div></div><footer class="cr-rod" data-ds="Rodapé com botões"><button type="button" class="cr-b0" data-nem-x="">Fechar</button></footer></section>'); ab = $('#nem-aba'); }
    ab.querySelector('[data-nem-corpo]').innerHTML = h; var f = foco && ab.querySelector(foco); (f || ab).focus(); }
  function fechaLista() { ['#nem-fundo', '#nem-aba'].forEach(function (s) { var e = $(s); if (e) e.remove(); }); var v = L && L.volta; L = null; passo5(); if (X.nsv) X.nsv.resumo(); A.redesenha(); volta(v); }
  /* a página se redesenha ao fechar: o foco volta ao «Editar» do mesmo passo, achado de novo pelo rótulo */
  function volta(v) { var m = v && v.getAttribute && v.getAttribute('data-aj-msg'), n = m ? [].filter.call(document.querySelectorAll('#conteudo [data-aj-msg]'), function (x) { return x.getAttribute('data-aj-msg').slice(0, 10) === m.slice(0, 10); })[0] : v; if (n && n.isConnected && n.focus) n.focus(); }

  /* ---------- a empresa (ANF:465-750): tipo de nota, certificado, identificação e endereço ---------- */
  function ficha(i, volta) { css(); var e = i == null ? null : EMP[i], pt = e && L && /^[234]$/.test(L.p) ? L.p : '', vv = volta || document.activeElement;
    /* do passo 2, 3 ou 4, a empresa abre com a parte do passo (nota-servico.js, LOTE 10c, que leva a nota-produto-empresa.js no passo 3, LOTE 10d), carregada no primeiro uso */
    if (pt && !X.nsv) { X.nsvQuer = function () { ficha(i, vv); }; X.sob('nsv', 'nota-servico'); return; } if (pt && !X.nsv.pronto(pt, function () { ficha(i, vv); })) return;
    F = { i: i, parte: pt, volta: vv, v: pt ? X.nsv.dados(e, pt) : e ? JSON.parse(JSON.stringify(e)) : { razao: '', fant: '', cnpj: '', cid: '', ativa: true, cert: '', s: false, p: false, reg: '', hib: false, emitiu: false, mail: '', tel: '', cep: '', log: '', num: '', comp: '', bai: '', vinc: null, dfeOn: false, dfeAv: true, dfeMail: '' }, err: {} };
    F.orig = JSON.stringify(F.v); F.reg0 = F.v.reg; if (pt) X.nsv.entra(F);
    var tt = e ? nome(e) : 'Nova empresa';
    document.body.insertAdjacentHTML('beforeend', '<div id="nem-fundo2"></div><section id="nem-fic" class="cr" role="dialog" aria-modal="true" aria-labelledby="nem-fic-tt" data-ds="Aba de ação" tabindex="-1">' +
      '<header class="cr-topo"><div><h2 id="nem-fic-tt">' + esc(tt) + '</h2>' + (e ? '<div class="s">' + esc('Empresas emitentes · ' + e.cnpj) + '</div>' : '') + '</div><button type="button" class="cr-x" aria-label="Fechar" data-nem-fx="">×</button></header>' +
      '<div class="cr-corpo"><div data-cr-col="principal" data-nem-fc=""></div></div><footer class="cr-rod" data-ds="Rodapé com botões"><span class="msg" id="nem-falta"></span><button type="button" class="cr-b0" data-nem-fx="">Cancelar</button><button type="button" class="cr-b1" data-nem-salva="">Salvar</button></footer></section>');
    desenha(pt ? X.nsv.foco(F) : '[data-nem="s"]'); }
  function campo(k, rot, o) { o = o || {}; var v = F.v[k] == null ? '' : F.v[k], id = 'nem-' + k, er = F.err[k], aj = o.aj ? '<div class="d" id="' + id + '-d">' + esc(o.aj) + '</div>' : '',
      db = (o.aj ? id + '-d ' : '') + (er ? id + '-m' : ''), at = ' id="' + id + '" data-nem="' + k + '"' + (db ? ' aria-describedby="' + db.trim() + '"' : '') + (er ? ' aria-invalid="true"' : '') + (o.req ? ' aria-required="true"' : '') + (o.ro ? ' readonly' : '') + (o.max ? ' maxlength="' + o.max + '"' : ''), c;
    if (o.op) c = '<select' + at + '><option value="">' + esc(o.ph || 'Selecione') + '</option>' + o.op.map(function (x) { return '<option' + (x === v ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select>';
    else c = '<input type="' + (o.tp || 'text') + '"' + at + ' value="' + esc(v) + '"' + (o.im ? ' inputmode="' + o.im + '"' : '') + '>';
    if (o.bt) c = '<div class="nem-lin">' + c + o.bt + '</div>';
    return '<div class="cr-c' + (o.par ? ' par' : '') + (er ? ' err' : '') + '"><label for="' + id + '">' + esc(rot) + (o.req ? '<i class="req" aria-hidden="true">*</i>' : '') + '</label>' + c + aj + (er ? '<span class="m" id="' + id + '-m" role="alert">' + esc(er) + '</span>' : '') + '</div>'; }
  function chk(k, tit, d) { return '<label class="cr-chk"><input type="checkbox" data-nem="' + k + '"' + (F.v[k] ? ' checked' : '') + (F.err.tipo ? ' aria-invalid="true" aria-describedby="nem-tipo-m"' : '') + '><span><b>' + esc(tit) + '</b>' + (d ? '<span class="d">' + esc(d) + '</span>' : '') + '</span></label>'; }
  function desenha(foco) { if (F.parte) { $('#nem-fic [data-nem-fc]').innerHTML = X.nsv.corpo(F); rodape(); var f0 = foco && $(foco); if (f0) f0.focus(); return; }
    var v = F.v, ab = $('#nem-fic'), sn = v.reg === REG[0] || v.reg === REG[1], troca = v.emitiu && F.reg0 && v.reg && csosn(F.reg0) !== csosn(v.reg), de = csosn(F.reg0) ? 'CSOSNs' : 'CSTs', pa = csosn(v.reg) ? 'CSOSNs' : 'CSTs';
    var h = '<section class="cr-sec"><h3>Tipo de nota fiscal<i class="req" aria-hidden="true">*</i></h3><div class="cr-grade"><div class="cr-c nem-tp' + (F.err.tipo ? ' err' : '') + '" role="group" aria-label="Tipo de nota fiscal">' +
        chk('s', 'Notas de serviço', 'Para empresas prestadoras de serviços (NFS-e).') + chk('p', 'Notas de produto', 'Para venda de mercadorias e produtos físicos (NF-e).') +
        (F.err.tipo ? '<span class="m" id="nem-tipo-m" role="alert">' + esc(F.err.tipo) + '</span>' : '') + '</div></div></section>' +
      '<section class="cr-sec"><h3>Certificado digital</h3><div class="nem-cert">' + (v.cert ? '<p>O atual certificado vence em ' + esc(v.cert) + '</p>' : '') + (vencido(v) ? '<p class="nem-venc" role="note">' + esc(fmt(TX.certVenc, v.cert)) + '</p>' : '') +
        '<button type="button" class="cr-b0" data-nem-cert="">' + (v.cert ? 'Gerenciar Certificado Digital' : 'Configurar certificado e automações') + '</button><p class="d">' + esc(TX.certAj) + '</p></div></section>' + (F.i != null ? dfe() : '') +
      '<section class="cr-sec"><h3>Identificação</h3><div class="cr-grade">' +
        campo('cnpj', 'CNPJ', { req: 1, max: 18, bt: '<button type="button" class="cr-b0" data-nem-busca="">Buscar dados</button>' }) +
        campo('reg', 'Regime de tributação', { req: 1, op: REG, aj: TX.regAj }) +
        (sn ? '<div class="cr-c"><label class="cr-chk"><input type="checkbox" data-nem="hib" aria-describedby="nem-hib-d"' + (v.hib ? ' checked' : '') + '><span>' + esc(TX.hib) + '</span></label><div class="d" id="nem-hib-d">' + esc(TX.hibAj) + '</div></div>' : '') +
        (troca ? '<div class="cr-c"><p class="nem-nota" role="note"><b>Atenção - Alteração de regime tributário.</b> Ao alterar o regime, novas NF-e usarão ' + pa + ' em vez de ' + de + '. NF-e já emitidas não serão afetadas. NF-e em rascunho com códigos incompatíveis exibirão alerta ao abrir. Configure a situação tributária nas suas Naturezas de Operação: na emissão, ela tem prioridade sobre o cadastro dos produtos e evita a correção produto a produto.</p></div>' : '') +
        campo('razao', 'Razão Social', { req: 1, max: 255 }) + campo('fant', 'Nome fantasia', { par: 1, max: Math.max(60, String(JSON.parse(F.orig).fant || '').length) }) +
        campo('mail', 'E-mail', { par: 1, max: 45, tp: 'email' }) + campo('tel', 'Telefone', { par: 1, im: 'tel', max: 15 }) + '</div></section>' +
      '<section class="cr-sec"><h3>Endereço</h3><div class="cr-grade">' +
        campo('cep', 'CEP', { req: 1, par: 1, im: 'numeric', max: 9 }) + campo('log', 'Logradouro', { req: 1, max: 255 }) + campo('num', 'Número', { par: 1, im: 'numeric', max: 8 }) +
        campo('comp', 'Complemento', { par: 1, max: 255 }) + campo('bai', 'Bairro', { req: 1, par: 1, max: 100 }) + campo('cid', 'Cidade', { req: 1, par: 1, op: Object.keys(CID) }) +
        '<div class="cr-c par"><label for="nem-uf">UF<i class="req" aria-hidden="true">*</i></label><input type="text" id="nem-uf" value="' + esc(CID[v.cid] || '') + '" disabled></div>' +
        '<div class="cr-c par"><label for="nem-pais">País<i class="req" aria-hidden="true">*</i></label><input type="text" id="nem-pais" value="' + (v.cid ? 'Brasil' : '') + '" disabled></div></div></section>';
    ab.querySelector('[data-nem-fc]').innerHTML = h; rodape(); var f = foco && $(foco); if (f) f.focus(); }
  /* notas recebidas (DF-e), só na empresa já cadastrada (ANF:1404-1424; DFE:25-42): sem NF-e nem NFS-e ligada e salva, a captura fica desligada, menos para desligar a que já está ligada;
     sem o aviso, os e-mails ficam desligados; tudo grava no Salvar da empresa (DFE:121-128) */
  function emite(e) { return (e.s && (e.nfse ? e.nfse.on : e.nsOn !== false)) || (e.p && (e.nfe ? e.nfe.on : e.npOn !== false)); }
  function dfe() { var v = F.v, e = EMP[F.i], pode = emite(e) || !!e.dfeOn, er = F.err.dfeMail;
    return '<section class="cr-sec"><h3>Notas recebidas (DF-e)</h3><div class="cr-grade"><div class="cr-c"><label class="cr-chk"><input type="checkbox" id="nem-dfeOn" data-nem="dfeOn"' + (v.dfeOn ? ' checked' : '') + (pode ? '' : ' disabled') +
      ' aria-describedby="nem-dfeOn-d"><span>Capturar notas recebidas (DF-e)</span></label><div class="d" id="nem-dfeOn-d">' + esc(TX.dfeAj) + '</div>' + (pode ? '' : '<p class="nem-nota" role="note">' + esc(TX.dfeHab) + '</p>') + '</div>' +
      '<h4 class="nem-sub">Avisos por e-mail</h4><div class="cr-c"><label class="cr-chk"><input type="checkbox" id="nem-dfeAv" data-nem="dfeAv"' + (v.dfeAv ? ' checked' : '') + '><span>Avisar a cada nova nota recebida e a cada nota cancelada pelo emitente</span></label></div>' +
      '<div class="cr-c' + (er ? ' err' : '') + '"><label for="nem-dfeMail">E-mails para os avisos</label><input type="text" id="nem-dfeMail" data-nem="dfeMail" maxlength="500" inputmode="email" placeholder="financeiro@empresa.com.br; contador@escritorio.com.br" value="' + esc(v.dfeMail || '') + '"' +
      ' aria-describedby="nem-dfeMail-d' + (er ? ' nem-dfeMail-m" aria-invalid="true"' : '"') + (v.dfeAv ? '' : ' disabled') + '><div class="d" id="nem-dfeMail-d">' + esc(TX.dfeMailAj) + '</div>' + (er ? '<span class="m" id="nem-dfeMail-m" role="alert">' + esc(er) + '</span>' : '') + '</div></div></section>'; }
  /* aba-23 e aba-24 do DS: o «Salvar» fica apagado com «Falta preencher: A e B.» ao lado; clicar com falta marca cada vazio com «Preencha …» e leva o foco ao primeiro */
  var OB = { cnpj: ['CNPJ', 'CNPJ'], reg: ['Regime de tributação', 'regime de tributação'], razao: ['Razão Social', 'razão social'], cep: ['CEP', 'CEP'], log: ['Logradouro', 'logradouro'], bai: ['Bairro', 'bairro'], cid: ['Cidade', 'cidade'] };
  function falta() { if (F.parte) return X.nsv.falta(F); var v = F.v, l = !v.s && !v.p ? ['Tipo de nota fiscal'] : []; Object.keys(OB).forEach(function (k) { if (!String(v[k] || '').trim()) l.push(OB[k][0]); }); return l; }
  function rodape() { var f = F ? falta() : [], m = $('#nem-falta'), b = $('[data-nem-salva]'); if (!m || !b) return; var t = !f.length ? '' : 'Falta preencher: ' + (f.length <= 2 ? f.join(' e ') : f.slice(0, 2).join(', ') + ' e mais ' + (f.length - 2)) + '.';
    m.textContent = t; m.title = t; m.classList.toggle('err', !!(F && F.tentou && t)); b.setAttribute('aria-disabled', String(!!t)); if (t) b.setAttribute('aria-describedby', 'nem-falta'); else b.removeAttribute('aria-describedby'); }
  function mudou() { return !!F && JSON.stringify(F.v) !== F.orig; }
  function fechaFicha(forca) { if (!F) return; if (!forca && mudou() && A.descarta) { A.descarta(true, function () { fechaFicha(true); }, function () { var f = $('#nem-fic'); if (f) f.focus(); }); return; }
    ['#nem-fundo2', '#nem-fic'].forEach(function (s) { var e = $(s); if (e) e.remove(); }); var v = F.volta; if (F.parte) X.nsv.sai(); F = null;
    if (L) lista(v && v.hasAttribute ? (v.hasAttribute('data-nem-nova') ? '[data-nem-nova]' : v.hasAttribute('data-nem-ed') ? 'td:last-child > [data-nem-ed="' + v.getAttribute('data-nem-ed') + '"]' : '') : ''); /* a lista se redesenha: o foco volta ao botão que abriu a empresa */ else { passo5(); A.redesenha(); volta(v); } }
  /* Buscar dados (CNF:5745-5760 e :5990-6035): preenche pelo CNPJ e pede a cidade; aqui, um CNPJ da lista traz a própria empresa e qualquer outro, uma filial de exemplo */
  function achaCnpj(d) { var e = EMP.filter(function (x) { return dg(x.cnpj) === d; })[0];
    return e ? { razao: e.razao, fant: e.fant, mail: e.mail, tel: e.tel, cep: e.cep, log: e.log, num: e.num, comp: e.comp, bai: e.bai, cid: e.cid }
      : { razao: 'Frescor Clima Filial Itajaí', fant: 'Frescor Itajaí', mail: '', tel: '(47) 3348-1500', cep: '88301-010', log: 'Rua Hercílio Luz', num: '500', comp: '', bai: 'Centro', cid: 'Itajaí' }; }
  function busca() { var d = dg(F.v.cnpj); if (d.length !== 14) { F.err = { cnpj: TX.cnpj14 }; desenha('#nem-cnpj'); return; }
    var r = achaCnpj(d); F.v.cnpj = cnpjF(d); Object.keys(r).forEach(function (k) { if (k !== 'cid') F.v[k] = r[k]; }); F.v.cid = ''; F.err = {}; desenha('#nem-cid'); A.sobre(TX.buscou); }
  function salva() { var v = F.v, E = {}; F.tentou = true;
    if (F.parte) { E = X.nsv.valida(F); if (Object.keys(E).length) { F.err = E; desenha(); var p0 = $('#nem-fic [aria-invalid="true"]'); if (p0) p0.focus(); return; } F.err = {}; grava(); return; }
    if (F.i != null && v.dfeAv) { var em = String(v.dfeMail || ''), ruim = em.split(';').map(function (x) { return x.trim(); }).filter(function (x) { return x && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x); })[0]; /* DFE:130-148 */
      if (em.length > 500) E.dfeMail = TX.dfe500; else if (ruim) E.dfeMail = fmt(TX.dfeInv, ruim); }
    if (!v.s && !v.p) E.tipo = TX.tipo0; /* o texto da produção (CNF:1693-1697) */
    Object.keys(OB).forEach(function (k) { if (!String(v[k] || '').trim()) E[k] = 'Preencha ' + OB[k][1] + '.'; });
    if (!E.cnpj && dg(v.cnpj).length !== 14) E.cnpj = TX.cnpj14;
    var dup = !E.cnpj && EMP.filter(function (x, j) { return j !== F.i && dg(x.cnpj) === dg(v.cnpj); })[0]; if (dup) E.cnpj = fmt(TX.dup, nome(dup));
    if (Object.keys(E).length) { F.err = E; desenha(); var p = $('#nem-fic [aria-invalid="true"]'); if (p) p.focus(); return; }
    F.err = {};
    if (v.emitiu && F.reg0 && csosn(F.reg0) !== csosn(v.reg)) { var de = csosn(F.reg0) ? 'CSOSN' : 'CST', pa = csosn(v.reg) ? 'CSOSN' : 'CST'; /* CNF:1762-1778 e :124-136 */
      dl({ tt: 'Alterar o regime tributário?', alerta: 1, corpo: '<p class="ds-dialogo-tx">Novas NF-e passarão a usar códigos ' + pa + ' em vez de ' + de + '.</p><p class="ds-dialogo-tx">As notas fiscais já emitidas não serão afetadas — permanecem exatamente como foram autorizadas.</p><p class="ds-dialogo-tx">Configure a situação tributária nas suas Naturezas de Operação: na emissão ela tem prioridade sobre o cadastro dos produtos, o que evita corrigir produto a produto.</p>',
        bts: [['Cancelar', 'cr-b0', 'x'], ['Alterar regime', 'cr-b1', 'ok']], faz: function (b) { fechaDl(); if (b === 'ok') grava(); else { var s = $('[data-nem-salva]'); if (s) s.focus(); } } }); return; }
    grava(); }
  /* «Salvando configurações...» e «Configuração salva» (ANF:1441-1495) */
  function grava() { var b = $('[data-nem-salva]'); if (b) { b.disabled = true; b.textContent = 'Salvando configurações...'; }
    setTimeout(function () { if (!F) return; var v = F.v; if (F.parte) { v.salva = true; EMP[F.i][F.parte === '3' ? 'nfe' : 'nfse'] = v; } /* a parte do passo grava só a configuração dela */
      else { v.cnpj = cnpjF(v.cnpj); v.ativa = F.i == null ? true : v.ativa; if (v.reg !== REG[0] && v.reg !== REG[1]) v.hib = false; if (F.i == null) EMP.push(v); else EMP[F.i] = v; } var sobreLista = !!L; fechaFicha(true); (sobreLista ? A.sobre : A.aviso)('Configuração salva'); }, 600); }

  /* ---------- o certificado digital (ModalCertificadoDigital.cshtml; CNF:2063-2217) ---------- */
  function cert() { var v = F.v; C = { arq: '', senha: '', err: '', troca: !!v.cert };
    dl({ tt: 'Inserir certificado digital', corpo: '', bts: [['Cancelar', 'cr-b0', 'x'], ['Salvar', 'cr-b1', 'ok']], faz: function (b) { if (b === 'ok') envia(); else if (b === 'fim' || (C && C.ate)) conclui(); /* depois de pronto, fechar também conclui: o certificado já foi aceito */ else { fechaDl(); C = null; var g = $('[data-nem-cert]'); if (g) g.focus(); } } });
    certForm('#nem-arq'); }
  function certForm(foco) { var c = $('#nem-dl-c'); if (!c) return;
    c.innerHTML = '<p class="ds-dialogo-tx">' + esc(TX.mcd) + '</p><h3 class="nem-sub">Certificado digital</h3>' +
      '<div class="cr-c"><label for="nem-arq">Arquivo PFX. ou .P12<i class="req" aria-hidden="true">*</i></label><div class="ds-upload nem-up" data-ds="Envio de arquivo"><b>Clique para selecionar ou arraste o arquivo .pfx ou .p12 aqui</b>' + (C.arq ? '<span data-nem-arqtx="">' + esc(C.arq) + '</span>' : '') + '<input type="file" id="nem-arq" accept=".pfx,.p12"></div></div>' +
      '<div class="cr-c' + (C.errS ? ' err' : '') + '"><label for="nem-senha">Senha do certificado<i class="req" aria-hidden="true">*</i></label><input type="password" id="nem-senha" maxlength="100" autocomplete="off" aria-required="true"' + (C.arq ? '' : ' disabled') + (C.errS ? ' aria-invalid="true" aria-describedby="nem-senha-m"' : '') + '>' + (C.errS ? '<div class="m" id="nem-senha-m" role="alert">' + esc(C.errS) + '</div>' : '') + '</div>' +
      (C.err ? '<p class="ds-dialogo-tx nem-erro" role="alert">' + esc(C.err) + '</p>' : '');
    var r = $('[data-nem-dl] .ds-dialogo-rod'); if (r) r.style.display = ''; var f = foco && $(foco); if (f) f.focus(); }
  function envia() { var s = $('#nem-senha'); C.senha = s ? s.value : ''; C.errS = '';
    if (!C.arq) { C.err = TX.arq0; certForm('#nem-arq'); return; }
    if (!/\.(pfx|p12)$/i.test(C.arq)) { C.err = TX.arqX; certForm('#nem-arq'); return; }
    if (!C.senha) { C.err = ''; C.errS = 'Preencha a senha do certificado.'; certForm('#nem-senha'); return; } /* obrigatória: não processa (CNF:1451 e :2061) */
    var passos = C.troca ? ['Validando o certificado digital', 'Atualizando o certificado nos ambientes de emissão'] : ['Validando o certificado digital', 'Buscando dados do CNPJ', 'Identificando CNAE e alíquotas', 'Ativando a busca automática de notas (DF-e)'],
      erro = /errada/i.test(C.senha) ? TX.senha : /vencido/i.test(C.arq) ? TX.venc : /outro/i.test(C.arq) ? TX.outro : '';
    $('#nem-dl-c').innerHTML = '<p class="ds-dialogo-tx"><b>Processando o certificado e configurando…</b></p><p class="cr-sr" role="status" data-nem-vivo="">Processando o certificado e configurando…</p><ul class="nem-passos">' + passos.map(function (p) { return '<li><span class="nem-pt" aria-hidden="true">·</span><span>' + esc(p) + '</span></li>'; }).join('') + '</ul>';
    $('[data-nem-dl] .ds-dialogo-rod').style.display = 'none'; /* o rodapé do DS é flex: o atributo hidden não o esconde */ $('[data-nem-dl] .ds-dialogo').focus(); DL.ocupado = true;
    /* os passos acompanham o servidor (regra): aqui, um visto a cada meio segundo; a recusa volta ao formulário com a mensagem depois da validação */
    var li = [].slice.call(document.querySelectorAll('[data-nem-dl] .nem-passos li')), n = 0;
    (function tique() { if (!C || !$('[data-nem-dl]')) return;
      if (erro && n === 1) { DL.ocupado = false; C.err = erro; certForm('#nem-arq'); A.sobre(erro); return; }
      if (n < li.length) { li[n].setAttribute('data-ok', ''); li[n].querySelector('.nem-pt').innerHTML = '<span class="nem-ok">✓</span>'; $('[data-nem-vivo]').textContent = li[n].textContent.replace(/^\W+/, '') + ': concluído'; n++; setTimeout(tique, 500); return; }
      pronto(); })(); }
  function pronto() { DL.ocupado = false; var ate = hoje(); ate.setFullYear(ate.getFullYear() + 1); C.ate = dt(ate);
    $('#nem-dl-c').innerHTML = '<p class="ds-dialogo-tx"><span class="nem-ok" aria-hidden="true">✓</span> <b>' + (C.troca ? 'Certificado atualizado' : 'Certificado importado e configuração iniciada') + '</b></p>' +
      '<p class="ds-dialogo-tx">Certificado ativo até ' + C.ate + ' · CNPJ verificado</p>' +
      (C.troca ? '' : '<p class="ds-dialogo-tx">Dados da empresa, CNAE e endereço foram preenchidos automaticamente.</p><p class="ds-dialogo-tx">A busca automática de notas (DF-e) foi ativada e leva cerca de 2 horas para trazer os documentos.</p>');
    var r = $('[data-nem-dl] .ds-dialogo-rod'); r.innerHTML = '<button type="button" class="cr-b1" data-nem-b="fim">Concluir</button>'; r.style.display = ''; r.querySelector('button').focus(); }
  /* concluído: o certificado vale já (não espera o Salvar da empresa, como a produção); na primeira ativação, os campos vazios da empresa vêm do CNPJ */
  function conclui() { var troca = C.troca, ate = C.ate, v = F.v; fechaDl(); C = null; v.cert = ate;
    if (!troca) { var r = achaCnpj(dg(v.cnpj)); Object.keys(r).forEach(function (k) { if (!String(v[k] || '').trim()) v[k] = r[k]; }); if (dg(v.cnpj).length !== 14) v.cnpj = '12.345.678/0004-32'; }
    if (F.i != null) { EMP[F.i].cert = ate; F.orig = JSON.stringify(Object.assign(JSON.parse(F.orig), { cert: ate })); }
    desenha('[data-nem-cert]'); A.sobre(troca ? 'Certificado atualizado.' : 'Certificado importado.'); }

  /* ---------- diálogos (Diálogo do DS, criar.css › .ds-dialogo) ---------- */
  function dl(o) { fechaDl(); css(); DL = o; DL.volta = document.activeElement;
    document.body.insertAdjacentHTML('beforeend', '<div class="ds-dialogo-veu nem-dl" data-nem-dl=""><section class="ds-dialogo" role="' + (o.alerta ? 'alertdialog' : 'dialog') + '" aria-modal="true" aria-labelledby="nem-dl-tt" data-ds="Diálogo de confirmação" tabindex="-1">' +
      '<h2 class="ds-dialogo-tt" id="nem-dl-tt">' + esc(o.tt) + '</h2><div id="nem-dl-c">' + o.corpo + '</div><footer class="ds-dialogo-rod">' +
      o.bts.map(function (b) { return '<button type="button" class="' + b[1] + '" data-nem-b="' + b[2] + '">' + esc(b[0]) + '</button>'; }).join('') + '</footer></section></div>');
    var f = $('[data-nem-dl] select:not([disabled]), [data-nem-dl] [data-nem-b]'); if (f) f.focus(); }
  function fechaDl() { var v = $('[data-nem-dl]'); if (v) v.remove(); DL = null; }

  /* ---------- ativar e inativar (CNF:6296-6440), Adicionar empresa (CNF:6174-6219) e preferências (ANF:1636-1705) ---------- */
  function ativa(i) { var e = EMP[i]; if (ativas().length >= LIC) { lista('[data-nem-sw="' + i + '"]'); A.sobre(TX.semLic); return; } e.ativa = true; lista('[data-nem-sw="' + i + '"]'); A.sobre('Empresa ativada.'); }
  function qtd(n, s, p) { return n + ' ' + (n === 1 ? s : p); }
  function inativa(i) { var e = EMP[i], volta = function () { fechaDl(); lista('[data-nem-sw="' + i + '"]'); };
    if (ativas().length <= 1) { volta(); A.sobre(TX.ultima); return; }
    var fim = function () { e.ativa = false; fechaDl(); lista('[data-nem-sw="' + i + '"]'); A.sobre(TX.inat); };
    if (!e.vinc) { dl({ tt: 'Inativar empresa', alerta: 1, corpo: '<p class="ds-dialogo-tx">Inativar <b>' + esc(nome(e)) + '</b>? As notas já emitidas continuam disponíveis para consulta.</p>', bts: [['Não', 'cr-b0', 'x'], ['Inativar empresa', 'ds-botao-destrutivo', 'ok']], faz: function (b) { if (b === 'ok') fim(); else volta(); } }); return; }
    var w = e.vinc, branco = [], campos = w.tp.map(function (t) { var rot = t === 'p' ? 'Produto (NF-e) – empresa que assume' : 'Serviço (NFS-e) – empresa que assume', cand = ativas().filter(function (x) { return x !== e && x[t]; });
      if (!cand.length) { branco.push(t === 'p' ? 'nota de produto (NF-e)' : 'nota de serviço (NFS-e)'); return ''; }
      return '<div class="cr-c"><label for="nem-ass-' + t + '">' + esc(rot) + '<i class="req" aria-hidden="true">*</i></label><select id="nem-ass-' + t + '" data-nem-ass="' + t + '"' + (cand.length === 1 ? ' disabled' : '') + '>' +
        (cand.length > 1 ? '<option value="">Selecionar empresa</option>' : '') + cand.map(function (x) { return '<option>' + esc(nome(x)) + '</option>'; }).join('') + '</select><span class="m" role="alert" data-nem-ass-m="' + t + '"></span></div>'; }).join('');
    dl({ tt: 'Inativar empresa', corpo: '<h3 class="nem-sub">Vínculos que serão transferidos</h3><ul class="ds-dialogo-tx">' + [qtd(w.cli, 'cliente', 'clientes'), qtd(w.con, 'contrato', 'contratos'), qtd(w.pref, 'preferência de emissão', 'preferências de emissão')].filter(function (x) { return !/^0 /.test(x); }).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
        '<p class="ds-dialogo-tx">' + esc(fmt(TX.vinc, nome(e))) + '</p>' + campos + (branco.length ? '<p class="ds-dialogo-tx" role="note">' + esc(fmt(TX.semEm, branco.join(' / '))) + '</p>' : ''),
      bts: [['Cancelar', 'cr-b0', 'x'], ['Inativar empresa', 'ds-botao-destrutivo', 'ok']],
      faz: function (b) { if (b !== 'ok') { volta(); return; } var vaz = [].filter.call(document.querySelectorAll('[data-nem-ass]'), function (s) { return !s.value; });
        [].forEach.call(document.querySelectorAll('[data-nem-ass-m]'), function (m) { m.textContent = ''; });
        if (vaz.length) { vaz.forEach(function (s) { s.setAttribute('aria-invalid', 'true'); $('[data-nem-ass-m="' + s.getAttribute('data-nem-ass') + '"]').textContent = 'Escolha a empresa que assume os vínculos.'; }); vaz[0].focus(); return; }
        /* os vínculos passam à empresa que assume (CNF:6276-6280, «pede a empresa ativa que assume todos eles»); no protótipo, as contagens vão à primeira escolhida e cada uma passa a constar com o tipo que assumiu */
        var alvo = [].map.call(document.querySelectorAll('[data-nem-ass]'), function (s) { return [s.getAttribute('data-nem-ass'), EMP.filter(function (x) { return nome(x) === s.value; })[0]]; }).filter(function (a) { return a[1]; });
        alvo.forEach(function (a, j) { var z = a[1].vinc || (a[1].vinc = { cli: 0, con: 0, pref: 0, tp: [] }); if (z.tp.indexOf(a[0]) < 0) z.tp.push(a[0]); if (!j) { z.cli += w.cli; z.con += w.con; z.pref += w.pref; } });
        e.vinc = null; fim(); } }); }
  function nova() { var b = $('[data-nem-nova]'); if (b) { b.disabled = true; b.setAttribute('aria-busy', 'true'); }
    setTimeout(function () { if (b) { b.disabled = false; b.removeAttribute('aria-busy'); }
      if (ativas().length < LIC) { ficha(null, b); return; }
      dl({ tt: 'Limite de Licenças Atingido', alerta: 1, corpo: '<p class="ds-dialogo-tx">' + esc(TX.lim) + '</p>', bts: [['Fechar', 'cr-b0', 'x'], ['Falar com um consultor', 'cr-b1', 'ok']],
        faz: function (k) { fechaDl(); if (k === 'ok') window.open('https://api.whatsapp.com/send?phone=5562991597949', '_blank', 'noopener'); if (b) b.focus(); } }); }, 400); }
  function prefs() { var at = ativas(), O = ['Fatura', 'Contrato', 'Projeto', 'Emissão avulsa'], P = PREF || {};
    var sel = function (o, t) { var q = at.filter(function (e) { return e[t]; }), pr = at.filter(function (e) { return e === EMP[0] && e[t]; })[0], v = P[o + t] != null ? P[o + t] : pr ? nome(pr) : '';
      return '<select data-nem-pf="' + o + t + '" data-t="' + t + '" aria-label="' + esc(o + ' · ' + (t === 'p' ? 'Nota de produto' : 'Nota de serviço')) + '"' + (q.length ? '' : ' disabled') + '><option value="">Selecionar empresa</option>' + q.map(function (e) { return '<option' + (nome(e) === v ? ' selected' : '') + '>' + esc(nome(e)) + '</option>'; }).join('') + '</select>'; };
    dl({ tt: 'Preferências de emissão', corpo: '<p class="nem-nota" role="note">' + esc(TX.pref) + '</p><div class="cr-c"><label for="nem-pf-todas">Usar a mesma empresa em todos os campos</label><select id="nem-pf-todas" data-nem-pf-todas=""><option value="">Selecionar empresa</option>' + at.map(function (e) { return '<option>' + esc(nome(e)) + '</option>'; }).join('') + '</select></div>' +
        '<table class="nem-pref"><thead><tr><th scope="col">Origem da nota</th><th scope="col">Nota de produto</th><th scope="col">Nota de serviço</th></tr></thead><tbody>' + O.map(function (o) { return '<tr><td>' + esc(o) + '</td><td>' + sel(o, 'p') + '</td><td>' + sel(o, 's') + '</td></tr>'; }).join('') + '</tbody></table>',
      bts: [['Cancelar', 'cr-b0', 'x'], ['Salvar', 'cr-b1', 'ok']],
      faz: function (k) { if (k === 'ok') { PREF = {}; [].forEach.call(document.querySelectorAll('[data-nem-pf]'), function (s) { PREF[s.getAttribute('data-nem-pf')] = s.value; }); fechaDl(); $('[data-nem-pref]').focus(); A.sobre('Preferências de emissão salvas.'); } else { fechaDl(); $('[data-nem-pref]').focus(); } } }); }

  /* ---------- o passo 5 na página: a situação e o texto seguem os certificados das empresas ativas ---------- */
  function passo5() { var g = ((A.D().ajustes || {}).cadastros || {})['nota-fiscal-em-passos'], l = g && g[0] && g[0].linhas.filter(function (x) { return /^5 · /.test(x.t); })[0]; if (!l) return;
    var at = ativas().slice().sort(function (a, b) { return (a.cert ? data(a.cert) : 9e15) - (b.cert ? data(b.cert) : 9e15); }), sem = at.filter(function (e) { return !e.cert; }).length; /* vencido primeiro, sem certificado por último */
    l.s = at.some(vencido) ? 'VENCIDO' : sem ? 'Falta em ' + sem : 'Feito';
    l.d = [at.map(function (e) { var n = e.fant || nome(e); return !e.cert ? n + ' sem certificado' : vencido(e) ? n + ' VENCIDO em ' + e.cert : n + ' válido até ' + e.cert; }).join(' · ') + '. Um certificado A1 por empresa da conta; avisamos 30, 15 e 7 dias antes de vencer e no dia.']; }

  /* ---------- abrir, teclado e cliques ---------- */
  function abre(p, volta) { css(); fechaDl(); if (F) fechaFicha(true); if ($('#nem-aba')) fechaLista();
    L = { p: p, passo: { 1: '1 · Regime e dados da empresa', 2: '2 · Serviços que você vende', 3: '3 · Peças e produtos', 4: '4 · Série e emissor', 5: '5 · Certificado digital' }[p], volta: volta }; lista(); }
  function topo() { return $('[data-nem-dl] .ds-dialogo') || $('#nem-fic') || $('#nem-aba'); }
  window.addEventListener('click', function (e) { var g = e.target; if (!g || !g.closest || !g.closest('#nem-aba, #nem-fundo, #nem-fic, #nem-fundo2, [data-nem-dl]')) return; e.stopImmediatePropagation();
    var b;
    if ((b = g.closest('[data-nem-dl]'))) { if ((b = g.closest('[data-nem-b]'))) DL && DL.faz(b.getAttribute('data-nem-b')); else if (!g.closest('.ds-dialogo') && DL && !DL.ocupado) DL.faz('x'); return; } /* enquanto processa o certificado, a janela não fecha */
    if (g.closest('#nem-fic, #nem-fundo2')) { if (g.closest('[data-nem-fx]')) fechaFicha(); else if (g.closest('[data-nem-salva]')) salva(); else if (F && F.parte) X.nsv.clica(g, F); else if (g.closest('[data-nem-busca]')) busca(); else if (g.closest('[data-nem-cert]')) cert(); return; }
    if (g.closest('[data-nem-x]')) { fechaLista(); return; }
    if ((b = g.closest('[data-nem-ed]'))) { ficha(+b.getAttribute('data-nem-ed'), b); return; }
    if (g.closest('[data-nem-nova]')) { nova(); return; }
    if (g.closest('[data-nem-pref]')) prefs(); }, true);
  document.addEventListener('change', function (e) { var x = e.target, k, i;
    if (x.closest && x.closest('#nem-aba') && (i = x.getAttribute('data-nem-sw')) != null) { x.checked = !x.checked; /* a chave só muda quando a ação termina */ if (EMP[+i].ativa) inativa(+i); else ativa(+i); return; }
    if (x.id === 'nem-arq' && C) { C.arq = x.files && x.files[0] ? x.files[0].name : ''; C.err = ''; certForm(C.arq ? '#nem-senha' : '#nem-arq'); return; }
    if (x.hasAttribute && x.hasAttribute('data-nem-pf-todas') && x.value) { [].forEach.call(document.querySelectorAll('[data-nem-pf]'), function (s) { if ([].some.call(s.options, function (o) { return o.text === x.value; })) s.value = x.value; }); return; }
    if (x.hasAttribute && x.hasAttribute('data-nem-ass')) { x.removeAttribute('aria-invalid'); var m = $('[data-nem-ass-m="' + x.getAttribute('data-nem-ass') + '"]'); if (m) m.textContent = ''; return; }
    if (!F || !x.closest || !x.closest('#nem-fic') || !(k = x.getAttribute('data-nem'))) return;
    F.v[k] = x.type === 'checkbox' ? x.checked : x.value; rodape(); if (F.parte) { if (X.nsv.muda(F, k)) desenha('#nem-' + k); return; }
    if (k === 's' || k === 'p') { if (F.err.tipo && (F.v.s || F.v.p)) { delete F.err.tipo; desenha('[data-nem="' + k + '"]'); } return; }
    if (k === 'reg' || k === 'cid') { delete F.err[k]; desenha('#nem-' + k); }
    if (k === 'dfeAv') { delete F.err.dfeMail; desenha('#nem-dfeAv'); } }, true);
  /* a senha recusada por vazia limpa a marca ao digitar, como o Parsley da produção (triggerAfterFailure: 'input') e os campos da empresa */
  document.addEventListener('input', function (e) { var x = e.target; if (x.id !== 'nem-senha' || !C || !C.errS) return; C.errS = ''; x.removeAttribute('aria-invalid'); x.removeAttribute('aria-describedby');
    var c = x.closest('.cr-c'), m = $('#nem-senha-m'); if (c) c.classList.remove('err'); if (m) m.remove(); }, true);
  document.addEventListener('input', function (e) { var x = e.target, k = x.getAttribute && x.getAttribute('data-nem'); if (!F || !k || !x.closest('#nem-fic') || x.type === 'checkbox' || x.tagName === 'SELECT') return; var mv = F.parte ? X.nsv.masc(k, x.value) : masc(k, x.value); if (mv !== x.value) x.value = mv; F.v[k] = x.value; rodape();
    if (F.err[k]) { delete F.err[k]; x.removeAttribute('aria-invalid'); var c = x.closest('.cr-c'), m = c && c.querySelector('.m'); if (c) c.classList.remove('err'); if (m) m.remove(); } }, true);
  window.addEventListener('keydown', function (e) { var t = topo(); if (!t) return; if ($('.ds-dialogo-veu:not([data-nem-dl])') || (!DL && $('#cfi-aba, #nop-aba, #axm-aba'))) return; /* o «Descartar alterações?» do motor e as janelas do código fiscal, da natureza e dos autorizados ficam com o teclado */
    if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); if (DL) { if (!DL.ocupado) DL.faz('x'); } else if (F) fechaFicha(); else fechaLista(); return; }
    if (e.key === 'Enter' && F && !DL && e.target.id === 'nem-cnpj') { e.preventDefault(); busca(); return; }
    if (e.key !== 'Tab') return; var f = [].filter.call(t.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),[href]'), function (x) { return x.getClientRects().length; }), i = f.indexOf(document.activeElement);
    if (f.length && (e.shiftKey ? i <= 0 : (i < 0 || i === f.length - 1))) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } }, true);
  ['dragenter', 'dragleave', 'drop'].forEach(function (t) { document.addEventListener(t, function (e) { var z = e.target && e.target.closest && e.target.closest('.nem-up'); if (z) z.classList.toggle('sobre', t === 'dragenter'); }, true); }); /* o estado «sobre» do DS ao arrastar */
  X.nem = { abre: abre, pinta: function () {}, /* a ponte de sob-demanda/nota-servico.js */
    api: { esc: esc, $: $, A: A, EMP: EMP, REG: REG, nome: nome, dl: dl, fechaDl: fechaDl, sobre: A.sobre, F: function () { return F; }, desenha: function (f) { if (F) desenha(f); } } };
  if (X.nemQuer) { var q = X.nemQuer; X.nemQuer = null; abre(q[0], q[1]); }
})();
