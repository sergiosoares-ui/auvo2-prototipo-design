/* sob-demanda/nota-servico.js · a nota de serviço (NFS-e) de cada empresa emitente da Nota fiscal em passos. LOTE 10c da conferência de tela (PM do Financeiro, 11/12/2026;
   itens 7, 8, 12, 13, 15 e 16 de lacunas-configuracoes-lixeira; D-44, D-47, D-87, D-104, D-105, D-106). Carregado por nota-empresas.js quando a empresa abre do passo 2 ou do 4.
   Regra: regras/cadastro-nota-fiscal-em-passos.feature, cenários «tipo de integração da NFS-e», «nota de serviço, numeração e dados fiscais», «acesso à prefeitura», «ver
   requisitos da prefeitura», «tributos aproximados», «IBS e CBS na nota de serviço», «logotipos e informações adicionais» e «configuração automática pelo certificado».
   Produção (Auvo_Suite origin/master 2bfeb14cdc): AbaNotaFiscal.cshtml (ANF) :752-1219 (a configuração de serviço), configuracoesNotaFiscal.js (CNF) :25-38 (regimes especiais),
   :752-873 (cidade, acesso e requisitos), :1019-1187 (o que liga e desliga), :1710-1723 (apuração e anexo), :2791-2830 (IBS/CBS), :2925-2955 (RPS e DPS), :3081-3182 (tributos
   aproximados), :4803-4926 (importar XML); servidor: ConfiguracaoNotaFiscalCommandHandler.cs (série numérica no Portal Nacional, login e senha de 71), UtilFoto.cs:37-65 (logotipo),
   ImportarXmlConfiguracaoAutomaticaCommandHandler.cs (as recusas do XML); global.js:2639-2683 («XML de outra empresa»).
   - o passo 3 (a nota de produto, NF-e, LOTE 10d) mora em sob-demanda/nota-produto-empresa.js; aqui ficam o que as partes dividem (o XML da última nota, o logotipo,
     os campos) e o repasse dos ganchos de nota-empresas.js;
   - os passos 2 e 4 abrem a mesma lista «Empresas emitentes» dos passos 1 e 5; a empresa abre com a parte do passo: o 4 tem o XML da última nota, os requisitos da prefeitura,
     os parâmetros de emissão e o acesso à prefeitura; o 2, os tributos aproximados, o IBS/CBS, os códigos de serviço e as configurações opcionais. Grava no «Salvar» da empresa,
     menos o logotipo enviado ou removido e o XML importado, que valem na hora, como na produção;
   - os códigos de serviço são os de Serviços e produtos fiscais, da empresa aberta: «Novo código fiscal» e «Editar» abrem a mesma janela (sob-demanda/codigo-fiscal.js), com os
     nomes do modelo nacional e do Portal Nacional do tipo de integração da empresa;
   - os passos 2 e 4 da página mostram o resumo de cada empresa ativa e «Falta em N» ou «Feito» (D-47 item 38);
   - simulado: as exigências de cada cidade são de exemplo (Florianópolis pede login, Joinville pede token, Blumenau só emite pelo Portal Nacional); o XML importado preenche
     série 1, nº 1043 e a inscrição 4471032 quando vazios; para exercitar as recusas, XML com «produto» no nome é de nota de produto, com «outra» é de outra empresa, e arquivo que
     não termina em .xml não é lido; o logotipo vale por formato, tamanho e dimensão do arquivo escolhido;
   - não simulado (a regra vale, fica para a engenharia): a base no eNotas (a caixa «Emite NFS-e Portal Nacional» e o campo único dos tributos), as naturezas de operação da
     NFS-e (beta), o número do provedor fora do exemplo do Portal Nacional e a gravação do código fiscal pelo XML. */
(function () {
  'use strict'; /* guardião do DS (14/12/2026): a cor do logotipo de exemplo vem do token, lido na hora (a imagem é um data: SVG e não lê var()) */ function tkCor(v, r) { try { return getComputedStyle(document.documentElement).getPropertyValue(v).trim() || r; } catch (e) { return r; } }
  var X = window.MOTOR_EXT, N = X && X.nem && X.nem.api; if (!N) return;
  var esc = N.esc, $ = N.$, C = X.cfiApi;
  var INT = ['Provedor do município', 'Provedor do município – modelo nacional', 'Portal Nacional'];
  var RE = ['Sem Regime Tributário Especial', 'Microempresa Municipal', 'Estimativa', 'Sociedade de Profissionais', 'Cooperativa', 'Microempresário Individual (MEI)',
    'Microempresa ou Empresa de Pequeno Porte (ME/EPP)', 'Lucro Real', 'Lucro Presumido', 'Tributação Normal', 'Simples Nacional com excesso do sublimite', 'Empresa de Responsabilidade Limitada'];
  var AP = ['1 – Regime de apuração dos tributos federais e municipais pelo Simples Nacional',
    '2 – Regime de apuração dos tributos federais pelo Simples Nacional e ISSQN fora do Simples, conforme legislação municipal',
    '3 – Regime de apuração dos tributos federais e municipais fora do Simples Nacional, conforme legislações federal e municipal'];
  var AN = ['Anexo I – Comércio', 'Anexo II – Indústria', 'Anexo III – Serviços (instalação, manutenção, contábil…)', 'Anexo IV – Serviços (construção, advocacia, limpeza…)', 'Anexo V – Serviços (TI, engenharia, auditoria…)'];
  var TX = {
    cfg: 'Informações exigidas pela prefeitura municipal para a emissão de NFS-e.',
    xml: 'Importa o XML da última NFS-e emitida e preenche automaticamente os campos ainda vazios com os dados identificados na nota (série e nº {0}, código de tributação e alíquota de ISS). Campos já preenchidos não são alterados.',
    xmlOk: 'Campos preenchidos com os dados da nota. Os que já estavam preenchidos não foram alterados.', xmlNovo: 'Campos preenchidos com os dados da nota. Complete os dados e salve a configuração para ativar a emissão.',
    xmlNfe: 'O arquivo enviado não é um XML de NFS-e (nota de serviço). Importe o XML da última NFS-e emitida.',
    xmlOff: 'Marque «Ativar emissão de NFS-e» para importar o XML da nota de serviço.',
    xmlLer: 'Não foi possível ler os dados do XML enviado. Verifique o arquivo e tente novamente.',
    xmlOutro: 'O XML foi emitido por {0} (CNPJ {1}), diferente do CNPJ desta empresa ({2}).', xmlOutro2: 'Nenhum dado foi importado. Importe o XML da última NFS-e emitida por esta empresa.',
    integ: 'Define como a NFS-e é emitida: pelo provedor próprio do município (padrão municipal), pelo provedor do município já adequado ao modelo nacional da Reforma Tributária, ou diretamente pelo Portal Nacional da NFS-e.',
    im: 'A inscrição municipal é um número repassado pela prefeitura de cadastro.',
    serie: 'Essa é a série da Nota Fiscal de Serviço, a mesma deverá ser informada de acordo com a empresa e município.',
    num: 'O número informado deve ser o próximo número {0} da nota fiscal de serviço. Após isso, a contagem será feita pelo próprio sistema, porém se alguma nota for emitida fora do Auvo o número da nota precisa ser informado novamente para alinhamento.',
    prox: 'Próximo número disponível nesta série: {0}',
    re: 'Este código é informado pela prefeitura no cadastro para emissão de NF. Em caso de dúvida, contate o contador.',
    apur: 'Define como os tributos da empresa serão apurados: todos pelo Simples Nacional ou parte deles (como o ISS) fora do Simples, conforme legislações federal e municipal.',
    anexo: 'O anexo (I a V) define a alíquota de imposto a ser paga. Ele é determinado pelo CNAE da atividade e pode mudar de acordo com o Fator R (relação entre a folha de pagamento e o faturamento). Em caso de dúvidas, recomenda-se consultar um contador.',
    apurM: 'Para o modelo nacional da NFS-e, informe o Regime de apuração dos tributos.', anexoM: 'Para o modelo nacional da NFS-e, informe o Anexo do Simples Nacional.',
    serieN: 'A série da DPS precisa ser numérica para emitir pelo Portal Nacional.', l71: 'O login e a senha da prefeitura devem ter no máximo 71 caracteres cada.',
    soNac: 'Em {0} a nota de serviço só pode ser emitida pelo Portal Nacional.',
    trib: 'Valor aproximado dos tributos informado em todas as notas de serviço desta empresa, como exige a Lei da Transparência Fiscal.',
    auto: 'O provedor de emissão consulta a tabela do IBPT pelo código de serviço e informa na nota os percentuais federal, estadual e municipal. Quando o código de serviço não está na tabela do IBPT, a nota é recusada; nesse caso, desmarque a opção e informe o percentual. Os últimos percentuais informados são preservados.',
    totSn: 'Percentual total aproximado dos tributos da alíquota do Simples Nacional, exigido pela Lei 12.741/2012.',
    mei: 'No MEI o percentual é opcional: com 0,00, a nota sai sem o valor aproximado dos tributos.',
    lucro: 'Percentuais aproximados dos tributos federais, estaduais e municipais que incidem sobre o serviço. Consulte os valores na tabela do IBPT em deolhonoimposto.ibpt.org.br.',
    prev: 'Texto incluído na nota (exemplo com serviço de R$ 1.000,00)', semTrib: 'A nota sai sem o valor aproximado dos tributos.',
    antigo: 'Enquanto os percentuais federal, estadual e municipal não forem informados, as notas continuam com o percentual total de {0}% informado antes, apenas no texto da nota.',
    pTot: 'O percentual aproximado dos tributos deve estar entre 0% e 100%.', pX: 'O percentual dos tributos {0} deve estar entre 0% e 100%.',
    soma: 'A soma dos percentuais federal, estadual e municipal não pode passar de 100%.',
    ali: 'Percentuais aplicados a todos os serviços desta empresa.',
    ibs: 'Ative quando a prefeitura recusar a nota informando que a alíquota ou o valor de IBS/CBS está incorreto. Nos municípios que fazem esse cálculo sozinhos, mantenha desligado.',
    ibsDica: 'Com a opção ligada, o Auvo envia as alíquotas abaixo e calcula a base e os valores de IBS e CBS de cada serviço da nota — a base é o valor do serviço menos ISS, PIS e COFINS. Desligada, a nota vai sem esses valores e quem calcula é a prefeitura. As alíquotas vêm preenchidas com as vigentes e podem ser alteradas.',
    ibsAv: 'O IBS/CBS só é enviado nos códigos de serviço com CST, classificação tributária e indicador da operação preenchidos. Os que estiverem incompletos continuam saindo sem esses valores.',
    ibsF: 'Informe a alíquota de {0} para informar IBS/CBS na emissão.', ibsR: 'A alíquota de {0} deve estar entre 0% e 100%.',
    cods: 'Defina o CNAE e a alíquota de ISSQN dos serviços prestados.', vazio: 'Nenhum código fiscal cadastrado.',
    logo: 'Formatos: JPG ou PNG (máximo 64kB). Dimensões: 160x130px.',
    upFmt: 'São aceitos somente os formatos JPEG e PNG.', upTam: 'A imagem é muito grande. O tamanho máximo permitido é 64kb.', upDim: 'A dimensão {0}x{1} não é suportada. A imagem deve ter no máximo 500x500 pixels.',
    info: 'Selecione os dados adicionais do serviço que devem constar na NFS-e. Alterações não se aplicam a notas já emitidas.',
    off: 'A emissão de NFS-e desta empresa está desligada. Para ligar, marque «Ativar emissão de NFS-e» no passo 4 · Série e emissor.',
    naoS: 'Esta empresa não emite nota de serviço (NFS-e). Para emitir, marque «Notas de serviço» no passo 1 · Regime e dados da empresa.'
  };
  /* o que cada cidade de exemplo exige (a produção lê do provedor: SuportaLogin, SuportaToken, certificado e os códigos, CNF:791-873); nac: só o Portal Nacional (CNF:752-770) */
  var CIDNF = { 'Florianópolis': { cert: 1, login: 1, mun: 1, cnae: 1, re: 1, lc: 1 }, 'Joinville': { cert: 1, token: 1, mun: 1, re: 1, lc: 1 }, 'Blumenau': { cert: 1, nac: 1, re: 1 },
    'Itajaí': { cert: 1, login: 1, cnae: 1, re: 1, lc: 1 } };
  var REQ = [['cert', 'Certificado digital', 'Upload do arquivo ativo e senha de validação.'], ['login', 'Acesso à prefeitura', 'Login e senha do cadastro da empresa.'],
    ['token', 'Token da prefeitura (AEDF)', 'Token AEDF do cadastro da empresa na prefeitura.'], ['ctn', 'Código Tributação Nacional', 'Código de 6 dígitos da lista nacional de serviços, informado em cada código fiscal. Exemplo: 140101.'],
    ['mun', 'Código municipal de serviço', 'Código de tributação de 9 dígitos (semelhante ao CNAE) exigido pelo município. Exemplo: 631190000.'],
    ['cnae', 'CNAE', 'Código da atividade econômica utilizado na emissão.'], ['re', 'Regime especial', 'Código do regime de tributação municipal da empresa.'],
    ['lc', 'Item de serviço (LC 116/03)', 'Código do item de serviço conforme a Lei Complementar 116/03.']];
  var IBSK = [['ibsE', 'IBS estadual', '0,10'], ['ibsM', 'IBS municipal', '0,00'], ['cbs', 'CBS', '0,90']];
  function logoSvg(t, c) { return 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="130" viewBox="0 0 160 130"><rect width="160" height="130" rx="10" fill="' + c + '"/><text x="80" y="78" font-family="Arial,sans-serif" font-size="40" font-weight="700" fill="white" text-anchor="middle">' + t + '</text></svg>'); }
  /* a configuração de serviço de exemplo de cada empresa, pelo CNPJ (fictícia); a nova empresa começa com a emissão ligada se emite nota de serviço e com o cálculo automático marcado (ANF:996) */
  var INI = {
    '12.345.678/0001-90': { on: true, integ: INT[0], im: '4471032', serie: '1', num: '2042', regEsp: RE[6], login: 'frescorclima', senha: 'exemplo-2026', auto: true, vu: true, q: true,
      logos: [{ n: 'logo-frescor-clima.png', src: logoSvg('FC', tkCor('--status-azul', 'teal')) }, { n: 'logo-frescor-antigo.png', src: logoSvg('Frescor', tkCor('--texto-secundario', 'slategray')) }], logo: 0 },
    '12.345.678/0002-70': { on: true, integ: INT[1], im: '88213', serie: '1', num: '318', regEsp: RE[6], apur: AP[0], anexo: AN[2], token: 'AEDF-2026-0418', auto: false, tot: '' },
    '11.222.333/0001-81': { on: true, integ: INT[2], serie: '1', num: '77', prov: '78', regEsp: RE[0], auto: false, fed: '13,45', est: '0,00', mun: '5,00', ibs: true, vl: true },
    '12.345.678/0003-51': { on: false, integ: INT[2], regEsp: RE[0] }
  };
  var NS = null, S = {}, NSX = null; /* NS: a empresa aberta do passo 2 ou 4 ({ e, p }); S: o estado da tela (requisitos abertos, XML e logotipo); NSX: os exemplos da janela do código fiscal */
  function fmt(s) { var a = arguments; return String(s).replace(/\{(\d)\}/g, function (m, i) { return a[+i + 1]; }); }
  function base(e) { return { on: !!e.s, integ: INT[0], im: '', serie: '', num: '', regEsp: RE[0], apur: '', anexo: '', login: '', senha: '', token: '', prov: '', auto: true, tot: '', fed: '', est: '', mun: '',
    ibs: false, ibsE: '0,10', ibsM: '0,00', cbs: '0,90', logos: [], logo: -1, vu: false, vl: false, q: false }; }
  function ini(e) { if (!e.nfse) e.nfse = Object.assign(base(e), INI[e.cnpj] ? { salva: true } : {}, INI[e.cnpj] || {}); if (cid(e).nac) e.nfse.integ = INT[2]; return e.nfse; }
  function dados(e) { return JSON.parse(JSON.stringify(ini(e))); }
  function cid(e) { return CIDNF[e.cid] || { cert: 1, re: 1, lc: 1 }; }
  function modo(v) { return INT.indexOf(v.integ) + 1; }
  function sn(e) { return e.reg === N.REG[0] || e.reg === N.REG[1]; }
  function mei(e) { return e.reg === 'MEI'; }
  function nm(v) { var t = String(v == null ? '' : v).trim().replace(/\./g, '').replace(',', '.'); return t === '' ? NaN : +t; }
  function pc(n) { return n.toFixed(2).replace('.', ','); }
  function brl(n) { var p = n.toFixed(2).split('.'); return p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',' + p[1]; }
  function apurVis(v, e) { return v.on && modo(v) > 1 && sn(e); }
  function acessoVis(v, e) { var c = cid(e); return (c.login || c.token) && modo(v) !== 3; }
  function curto(r) { var m = /\(([^)]+)\)$/.exec(r || ''); return m ? m[1] : r === RE[0] ? 'sem regime especial' : 'regime especial ' + r; }
  function css() { if ($('#nsv-css')) return; var s = document.createElement('style'); s.id = 'nsv-css';
    s.textContent = '.nsv-imp{display:flex;flex-direction:column;gap:var(--md-sys-space-4);align-items:flex-start}.nsv-imp .m{color:var(--risco-texto);font-size:var(--md-sys-typescale-body-small-size)}' +
      '.nsv-req{margin:0;padding:var(--md-sys-space-12) var(--md-sys-space-16);border-radius:var(--md-sys-shape-corner-small);background:var(--fundo-faixa);list-style:none;display:flex;flex-direction:column;gap:var(--md-sys-space-8)}' +
      '.nsv-sub{margin:0 0 var(--md-sys-space-8);color:var(--texto-secundario);font-size:var(--md-sys-typescale-body-medium-size)}.nsv-cab{display:flex;align-items:center;justify-content:space-between;gap:var(--md-sys-space-8);flex-wrap:wrap}' +
      '.nsv-gal{display:flex;flex-wrap:wrap;gap:var(--md-sys-space-12);margin-top:var(--md-sys-space-8)}.nsv-lg{display:flex;flex-direction:column;align-items:center;gap:var(--md-sys-space-4)}' +
      '.nsv-im{position:relative;box-sizing:border-box;width:120px;height:120px;padding:var(--md-sys-space-8);border:1px solid var(--borda-linha);border-radius:var(--md-sys-shape-corner-small);background:var(--fundo-superficie);cursor:pointer;display:flex;align-items:center;justify-content:center}' +
      '.nsv-im img{max-width:100%;max-height:100%;object-fit:contain}.nsv-im[aria-pressed=true]{border:2px solid var(--sucesso-texto)}.nsv-im:focus-visible{outline:2px solid var(--borda-foco);outline-offset:2px}' +
      '.nsv-selo{position:absolute;top:var(--md-sys-space-4);right:var(--md-sys-space-4);display:inline-flex;align-items:center;justify-content:center;width:var(--md-sys-space-24);height:var(--md-sys-space-24);border-radius:var(--md-sys-shape-corner-full);background:var(--sucesso-texto);color:var(--texto-sobre-acao);font-weight:700}' +
      '.nsv-up{display:flex;flex-direction:column;gap:var(--md-sys-space-4)}.nsv-up .m{color:var(--risco-texto);font-size:var(--md-sys-typescale-body-small-size)}.ds-previa p{margin:0}';
    document.head.appendChild(s); }

  /* ---------- campos (os mesmos data-nem e ids de nota-empresas.js: a empresa grava, marca e limpa o erro por eles) ---------- */
  function cp(F, k, rot, o) { o = o || {}; var v = F.v[k] == null ? '' : F.v[k], id = 'nem-' + k, er = F.err[k], dis = o.dis, rq = o.req && !dis,
      db = ((o.aj ? id + '-d ' : '') + (er ? id + '-m' : '')).trim(), at = ' id="' + id + '" data-nem="' + k + '"' + (db ? ' aria-describedby="' + db + '"' : '') + (er ? ' aria-invalid="true"' : '') + (rq ? ' aria-required="true"' : '') + (dis ? ' disabled' : '') + (o.max ? ' maxlength="' + o.max + '"' : ''), c;
    if (o.op) c = '<select' + at + '>' + (o.sv ? '' : '<option value="">' + esc(o.ph || 'Selecione') + '</option>') + o.op.map(function (x) { return '<option' + (x === v ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select>';
    else c = '<input type="' + (o.tp || 'text') + '"' + at + ' value="' + esc(v) + '"' + (o.im ? ' inputmode="' + o.im + '"' : '') + (o.tp === 'password' ? ' autocomplete="off"' : '') + '>';
    return '<div class="cr-c' + (o.par ? ' par' : '') + (er ? ' err' : '') + '"><label for="' + id + '">' + esc(rot) + (rq ? '<i class="req" aria-hidden="true">*</i>' : '') + '</label>' + c +
      (o.aj ? '<div class="d" id="' + id + '-d">' + esc(o.aj) + '</div>' : '') + (o.mais || '') + (er ? '<span class="m" id="' + id + '-m" role="alert">' + esc(er) + '</span>' : '') + '</div>'; }
  function ck(F, k, rot, o) { o = o || {}; var id = 'nem-' + k;
    return '<div class="cr-c"><label class="cr-chk"><input type="checkbox" id="' + id + '" data-nem="' + k + '"' + (F.v[k] ? ' checked' : '') + (o.dis ? ' disabled' : '') + (o.aj ? ' aria-describedby="' + id + '-d"' : '') + '><span>' + esc(rot) + '</span></label>' +
      (o.aj ? '<div class="d" id="' + id + '-d">' + o.aj.map(esc).join('</div><div class="d">') + '</div>' : '') + '</div>'; }
  function sec(tt, sub, h, cab) { return '<section class="cr-sec"><div class="nsv-cab"><h3>' + esc(tt) + '</h3>' + (cab || '') + '</div>' + (sub ? '<p class="nsv-sub">' + esc(sub) + '</p>' : '') + '<div class="cr-grade">' + h + '</div></section>'; } /* a grade do DS dá o espaço entre os campos */

  /* ---------- passo 4 · Série e emissor (ANF:752-970) ---------- */
  function corpo4(F, e) { var v = F.v, c = cid(e), m = modo(v), nac = m > 1, pt = m === 3, off = !v.on, h = '';
    var req = REQ.filter(function (r) { var k = r[0]; return k === 'login' || k === 'token' ? c[k] && !pt : k === 'ctn' ? pt : k === 'mun' ? c.mun && !pt : k === 'lc' ? c.lc && !pt : c[k]; });
    h += xmlBt(fmt(TX.xml, nac ? 'da DPS' : 'do RPS'));
    if (e.cid && req.length) h += '<div class="ds-acordeao"><button type="button" class="ds-item" data-nsv-req="" aria-expanded="' + !!S.req + '" aria-controls="nsv-req"><span class="ds-item-texto">Ver requisitos da prefeitura</span><span class="ms cr-seta" aria-hidden="true">expand_more</span></button>' +
      '<div id="nsv-req" class="ds-acordeao-corpo"' + (S.req ? '' : ' hidden') + '><ul class="nsv-req">' + req.map(function (r) { return '<li><b>' + esc(r[0] === 'mun' && nac ? 'Código de tributação municipal' : r[1]) + ':</b> ' + esc(r[2]) + '</li>'; }).join('') + '</ul></div></div>';
    var p = ck(F, 'on', 'Ativar emissão de NFS-e') +
      cp(F, 'integ', 'Tipo de integração da NFS-e', { op: c.nac ? [INT[2]] : INT, sv: 1, aj: TX.integ, mais: c.nac ? '<div class="d">' + esc(fmt(TX.soNac, e.cid)) + '</div>' : '' }) +
      cp(F, 'im', 'Inscrição Municipal', { req: !pt, dis: off, max: 30, par: 1, aj: TX.im }) +
      cp(F, 'serie', nac ? 'Série da DPS' : 'Série do RPS', { req: 1, dis: off, max: 10, par: 1, aj: TX.serie }) +
      cp(F, 'num', nac ? 'Nº sequencial da DPS' : 'Nº sequencial do RPS', { req: 1, dis: off, max: 15, par: 1, im: 'numeric', aj: fmt(TX.num, nac ? 'da DPS' : 'do RPS'),
        mais: pt && v.prov && String(v.serie).trim() ? '<div class="d" role="status">' + esc(fmt(TX.prox, v.prov)) + '</div>' : '' }) +
      cp(F, 'regEsp', 'Regime especial de tributação', { req: 1, dis: off, op: RE, sv: 1, aj: TX.re }) +
      (apurVis(v, e) ? cp(F, 'apur', 'Regime de apuração dos tributos', { req: 1, op: AP, ph: 'Selecione...', aj: TX.apur }) + cp(F, 'anexo', 'Anexo do Simples Nacional', { req: 1, op: AN, ph: 'Selecione...', aj: TX.anexo }) : '');
    h = sec('Configuração da nota de serviço (NFS-e)', TX.cfg, h) + sec('Parâmetros de emissão', '', p);
    if (acessoVis(v, e)) h += sec('Acesso à prefeitura', '', cp(F, 'login', 'Login', { dis: off, max: 100, par: 1 }) + cp(F, 'senha', 'Senha', { tp: 'password', req: c.login && !off, dis: off, max: 100, par: 1 }) +
      (c.token ? cp(F, 'token', 'Token (AEDF)', { req: !off, dis: off, max: 255 }) : ''));
    return h; }
  /* «Importar XML da última nota», das duas partes (na NF-e, ao lado do botão dos autorizados a baixar o XML) */
  function xmlBt(aj, antes) { return '<div class="nsv-imp">' + (antes ? '<div class="nem-lin">' + antes : '') + '<button type="button" class="cr-b0" data-nsv-xml=""' + (S.xml ? ' disabled aria-busy="true"' : '') + ' aria-describedby="nsv-xml-d">' + (S.xml ? 'Analisando o XML...' : 'Importar XML da última nota') + '</button>' + (antes ? '</div>' : '') +
      '<input type="file" id="nsv-xml" accept=".xml,text/xml" hidden><div class="d" id="nsv-xml-d">' + esc(aj) + '</div>' + (S.xmlErr ? '<span class="m" role="alert">' + esc(S.xmlErr) + '</span>' : '') + '</div>'; }
  /* AT-9131 (configuracoesNotaFiscal.js:817-841, :1064-1071): com a nota de serviço desligada o grupo de acesso fica, desabilitado e sem asterisco, e nada dele é obrigatório; o gravado fica */
  function obr4(v, e) { if (!v.on) return []; var m = modo(v), nac = m > 1, l = [], c = cid(e), vz = function (k) { return !String(v[k] || '').trim(); };
    if (m !== 3 && vz('im')) l.push(['im', 'Inscrição Municipal']); if (vz('serie')) l.push(['serie', nac ? 'Série da DPS' : 'Série do RPS']); if (vz('num')) l.push(['num', nac ? 'Nº sequencial da DPS' : 'Nº sequencial do RPS']);
    if (vz('regEsp')) l.push(['regEsp', 'Regime especial de tributação']);
    if (apurVis(v, e)) { if (vz('apur')) l.push(['apur', 'Regime de apuração dos tributos']); if (vz('anexo')) l.push(['anexo', 'Anexo do Simples Nacional']); }
    if (acessoVis(v, e)) { if (c.login && vz('senha')) l.push(['senha', 'Senha']); if (c.token && vz('token')) l.push(['token', 'Token (AEDF)']); }
    return l; }
  function valida4(v, e) { var E = {}; obr4(v, e).forEach(function (o) { E[o[0]] = o[0] === 'apur' ? TX.apurM : o[0] === 'anexo' ? TX.anexoM : 'Preencha ' + o[1].charAt(0).toLowerCase() + o[1].slice(1) + '.'; });
    if (!v.on) return E;
    if (modo(v) === 3 && !E.serie && !/^\d+$/.test(String(v.serie).trim())) E.serie = TX.serieN; /* CFH:546; o campo fica como digitado e a série vai ao provedor sem zeros à esquerda (normalizeSerieDps, CNF:2941-2948) */
    if (acessoVis(v, e) && (String(v.login).length > 71 || String(v.senha).length > 71)) E[String(v.login).length > 71 ? 'login' : 'senha'] = TX.l71; /* CFH:340 */
    return E; }

  /* ---------- passo 2 · Serviços que você vende (ANF:988-1219) ---------- */
  function corpo2(F, e) { var v = F.v, off = !v.on, h = '', lucro = !sn(e) && !mei(e);
    var t = ck(F, 'auto', 'Calcular automaticamente o valor aproximado dos tributos', { aj: [TX.auto] });
    if (!v.auto) { t += lucro ? cp(F, 'fed', 'Federais (%)', { dis: off, im: 'decimal', par: 1 }) + cp(F, 'est', 'Estaduais (%)', { dis: off, im: 'decimal', par: 1 }) + cp(F, 'mun', 'Municipais (%)', { dis: off, im: 'decimal', par: 1 }) + '<p class="d">' + esc(TX.lucro) + '</p>'
        : cp(F, 'tot', 'Valor aprox. dos tributos (%)', { req: !mei(e), dis: off, im: 'decimal', aj: mei(e) ? TX.mei : TX.totSn });
      var ant = antDe(v, e);
      if (ant) t += '<p class="nem-nota" role="note" data-nsv-ant="">' + esc(fmt(TX.antigo, pc(nm(v.tot)))) + '</p>';
      t += '<div class="ds-previa" data-ds="Prévia"><b class="ds-previa-tt">' + esc(TX.prev) + '</b><p>' + esc(previa(v, e, ant)) + '</p></div>'; }
    h += sec('Tributos aproximados (Lei 12.741)', TX.trib, t);
    var a = ck(F, 'ibs', 'Informar IBS/CBS na emissão', { dis: off, aj: [TX.ibs, TX.ibsDica] });
    if (v.ibs) a += IBSK.map(function (k) { return cp(F, k[0], 'Alíquota ' + k[1] + ' (%)', { req: 1, dis: off, im: 'decimal', par: 1 }); }).join('') + '<p class="d">' + esc(TX.ibsAv) + '</p>';
    h += sec('Tributos e alíquotas', TX.ali, a);
    var ls = cods(N.nome(e)), XF = (N.A.D().financeiro || {}).cadastroFiscal || {}, XT = (X.codigoFiscal && X.codigoFiscal.extra) || {};
    h += sec('Códigos de serviço e alíquotas', TX.cods, '<table class="ds-anx" aria-label="Códigos de serviço e alíquotas"><thead><tr><th scope="col">CNAE</th><th scope="col">ISSQN</th><th scope="col"><span class="cr-sr">Ações</span></th></tr></thead><tbody>' +
      (ls.length ? ls.map(function (l) { var x = XT[l.t] || {}, iss = (XF[l.t] || {})['Alíquota ISS (%)'];
        return '<tr><td class="ds-anx-nome">' + esc(x.cnae || '—') + '<span class="nem-fant">' + esc(l.t) + '</span></td><td>' + esc(isFinite(nm(iss)) ? pc(nm(iss)) + '%' : '—') + '</td><td><button type="button" class="cr-link" data-nsv-cf="' + esc(l.t) + '" aria-label="' + esc('Editar código fiscal: ' + l.t) + '">Editar</button></td></tr>'; }).join('')
        : '<tr><td colspan="3" class="d">' + esc(TX.vazio) + '</td></tr>') + '</tbody></table>',
      '<button type="button" class="cr-b0" data-nsv-cfnovo=""' + (off ? ' disabled' : '') + '>Novo código fiscal</button>');
    var o = logoUp(F, 'Logotipo da nota de serviço NFS-e', TX.logo) +
      '<h4 class="nem-sub">Informações adicionais na NFS-e</h4><p class="nsv-sub">' + esc(TX.info) + '</p>' + ck(F, 'vu', 'Valor Unitário') + ck(F, 'vl', 'Valor Líquido') + ck(F, 'q', 'Quantidade');
    h += sec('Configurações opcionais', '', o);
    return (off ? '<p class="nem-nota" role="note">' + esc(TX.off) + '</p>' : '') + h; }
  /* o envio do logotipo e a galeria dos enviados, com a escolhida marcada (as duas partes) */
  function logoUp(F, rot, aj) { var v = F.v, g = v.logos.map(function (l, i) { var sel = i === v.logo;
      return '<div class="nsv-lg"><button type="button" class="nsv-im" data-nsv-lg="' + i + '" aria-pressed="' + sel + '" title="Selecionar essa imagem" aria-label="' + esc('Selecionar essa imagem: ' + l.n) + '"><img src="' + esc(l.src) + '" alt="">' + (sel ? '<span class="nsv-selo" aria-hidden="true">✓</span>' : '') + '</button>' +
        (sel ? '' : '<button type="button" class="cr-link" data-nsv-rm="' + i + '" aria-label="' + esc('Remover ' + l.n) + '">Remover</button>') + '</div>'; }).join('');
    return '<div class="cr-c nsv-up"><label for="nsv-logo">' + esc(rot) + '</label><div class="ds-upload nem-up" data-ds="Envio de arquivo"><b>' + esc(S.lgSt || 'Arrastar e soltar ou clicar para procurar') + '</b>' +
        '<input type="file" id="nsv-logo" accept=".jpg,.jpeg,.png,image/jpeg,image/png" aria-describedby="nsv-logo-d"' + (S.lgSt ? ' disabled' : '') + '></div><div class="d" id="nsv-logo-d">' + esc(aj) + '</div>' +
        (S.lgSt ? '<span class="cr-sr" role="status">' + esc(S.lgSt) + '</span>' : '') + (S.lgErr ? '<span class="m" role="alert">' + esc(S.lgErr) + '</span>' : '') + (g ? '<div class="nsv-gal" role="group" aria-label="Logotipos enviados">' + g + '</div>' : '') + '</div>'; }
  function previa(v, e, ant) { if (!lucroDe(e) || ant) { var p = nm(v.tot); return !(p > 0) ? TX.semTrib : 'Valor total aproximado dos tributos: R$ ' + brl(10 * p) + ' (' + pc(p) + '%). Fonte: IBPT.'; }
    var f = nm(v.fed) || 0, s = nm(v.est) || 0, m = nm(v.mun) || 0; if (!(f + s + m > 0)) return TX.semTrib;
    return 'Valor aproximado dos tributos: federais R$ ' + brl(10 * f) + ' (' + pc(f) + '%), estaduais R$ ' + brl(10 * s) + ' (' + pc(s) + '%), municipais R$ ' + brl(10 * m) + ' (' + pc(m) + '%). Fonte: IBPT.'; }
  function lucroDe(e) { return !sn(e) && !mei(e); }
  function antDe(v, e) { return lucroDe(e) && !(nm(v.fed) > 0) && !(nm(v.est) > 0) && !(nm(v.mun) > 0) && nm(v.tot) > 0; }
  function obr2(v, e) { if (!v.on) return []; var l = [];
    if (!v.auto && sn(e) && !String(v.tot || '').trim()) l.push(['tot', 'Valor aprox. dos tributos (%)']);
    if (v.ibs) IBSK.forEach(function (k) { if (!String(v[k[0]] || '').trim()) l.push([k[0], 'Alíquota ' + k[1] + ' (%)']); });
    return l; }
  function valida2(v, e) { var E = {}; obr2(v, e).forEach(function (o) { E[o[0]] = o[0] === 'tot' ? 'Preencha valor aprox. dos tributos (%).' : fmt(TX.ibsF, IBSK.filter(function (k) { return k[0] === o[0]; })[0][1]); });
    if (!v.on) return E; var fora = function (x) { return x < 0 || x > 100; };
    if (!v.auto) { if (!lucroDe(e)) { if (!E.tot && fora(nm(v.tot))) E.tot = TX.pTot; }
      else { [['fed', 'federais'], ['est', 'estaduais'], ['mun', 'municipais']].forEach(function (k) { if (fora(nm(v[k[0]]))) E[k[0]] = fmt(TX.pX, k[1]); });
        if (!E.fed && !E.est && !E.mun && (nm(v.fed) || 0) + (nm(v.est) || 0) + (nm(v.mun) || 0) > 100) E.fed = TX.soma; } } /* CNF:3146-3169 e CFH:438-480 */
    if (v.ibs) IBSK.forEach(function (k) { if (!E[k[0]] && fora(nm(v[k[0]]))) E[k[0]] = fmt(TX.ibsR, k[1]); }); /* CFH:408-486 */
    return E; }

  /* ---------- os códigos de serviço da empresa: a lista de Serviços e produtos fiscais dela (08d, cfiApi.troca) ---------- */
  function lst() { var g = ((N.A.D().ajustes || {}).cadastros || {})['servicos-e-produtos-fiscais']; return g && g[0] && g[0].linhas || []; }
  function cods(emp) { if (!C || !C.troca) return lst(); var cur = C.emp(); C.troca(emp); var l = lst().slice(); C.troca(cur); return l; }
  function abreCf(t) { if (!NS) return; var f = function () { if (NS) X.codigoFiscal.abre(t); }; if (X.codigoFiscal) { f(); return; }
    var s = $('#cfi-js'); if (!s) { X.sob('cfi', 'codigo-fiscal'); s = $('#cfi-js'); } if (s) s.addEventListener('load', f, { once: true }); }
  /* enquanto a empresa do passo 2 está aberta, a janela do código fiscal grava na lista dela, com os nomes do tipo de integração dela, e avisa por cima da aba */
  if (C && !C.nsv) { C.nsv = 1; var ex0 = C.ex, red0 = C.redesenha, av0 = C.aviso;
    C.ex = function (k) { return NSX ? NSX.indexOf(k) >= 0 : ex0.apply(this, arguments); };
    C.aviso = function (t) { if (NS) C.avisoSobre(t); else av0.apply(this, arguments); };
    C.redesenha = function () { red0.apply(this, arguments); if (!NS || NS.p !== '2' || !N.F()) return; var a = document.activeElement, k = a && a.getAttribute && a.getAttribute('data-nsv-cf');
      N.desenha(); var f = (k && [].filter.call(document.querySelectorAll('#nem-fic [data-nsv-cf]'), function (b) { return b.getAttribute('data-nsv-cf') === k; })[0]) || $('#nem-fic [data-nsv-cfnovo]'); if (f) f.focus(); }; }

  /* ---------- importar o XML da última nota (CNF:4839-4926; IXH; global.js:2639-2683) ---------- */
  /* o que muda entre as duas partes: o tipo de XML recusado, os textos, os campos que preenche e, na NF-e, a natureza de operação que cadastra (X.npe.xml) */
  function xcfg(e) { return NS && NS.p === '3' && X.npe ? X.npe.xml(e) : { tipo: /produto/i, tErr: TX.xmlNfe, off: TX.xmlOff, out2: TX.xmlOutro2, sv: e.nfse,
    fills: [['serie', '1'], ['num', '1043'], ['im', '4471032']] }; }
  function xml(F, e, arq) { var v = F.v, cf = xcfg(e); S.xmlErr = ''; S.xml = true; N.desenha('#nem-fic [data-nsv-xml]');
    setTimeout(function () { S.xml = false; if (!N.F() || N.F() !== F) return;
      /* a emissão já salva ligada importa mesmo com a caixa desmarcada na tela e grava na hora; a só marcada na tela só preenche (IXH:113-116 e :178-184) */
      var salva = !!(cf.sv.salva && cf.sv.on), erro = !/\.xml$/i.test(arq) ? TX.xmlLer : cf.tipo.test(arq) ? cf.tErr : !v.on && !salva ? cf.off : '';
      if (erro) { S.xmlErr = erro; N.desenha('#nem-fic [data-nsv-xml]'); return; }
      if (/outr/i.test(arq)) { var o = N.EMP.filter(function (x) { return x !== e; })[0];
        N.desenha(); N.dl({ tt: 'XML de outra empresa', alerta: 1, corpo: '<p class="ds-dialogo-tx">' + esc(fmt(TX.xmlOutro, N.nome(o), o.cnpj, e.cnpj)) + '</p><p class="ds-dialogo-tx">' + esc(cf.out2) + '</p>',
          bts: [['Entendi', 'cr-b1', 'x']], faz: function () { N.fechaDl(); var b = $('#nem-fic [data-nsv-xml]'); if (b) b.focus(); } }); return; }
      /* a configuração já salva grava na hora só os campos vazios (CSA:28-123): o Salvar da empresa não precisa repetir; a ainda não salva só preenche a tela (CNF:4803-4833) */
      var sv = cf.sv, ja = salva, o2 = JSON.parse(F.orig); cf.fills.forEach(function (p) {
        if (!String(v[p[0]] || '').trim()) { v[p[0]] = p[1]; if (ja) { sv[p[0]] = p[1]; o2[p[0]] = p[1]; } delete F.err[p[0]]; } });
      if (cf.depois) cf.depois(); F.orig = JSON.stringify(o2); N.desenha('#nem-fic [data-nsv-xml]'); N.sobre(ja ? TX.xmlOk : TX.xmlNovo); }, 700); }

  /* ---------- o logotipo: envio e remoção na hora, a escolha grava no Salvar (ANF:1165-1214; UFO:37-65) ---------- */
  function K() { return NS && NS.p === '3' ? 'nfe' : 'nfse'; } /* a configuração salva da parte aberta */
  function logo(F, arq) { var v = F.v, sv = N.F() && N.EMP[F.i][K()]; S.lgErr = ''; S.lgSt = 'Carregando logotipo'; N.desenha();
    var url = URL.createObjectURL(arq), img = new Image(), w = 0, h = 0, segue = function () { S.lgSt = ''; if (N.F() !== F) return; N.desenha();
      N.dl({ tt: 'Deseja adicionar logotipo?', corpo: '<p class="ds-dialogo-tx">' + esc(arq.name) + '</p>', bts: [['Não', 'cr-b0', 'x'], ['Sim', 'cr-b1', 'ok']], faz: function (b) { N.fechaDl();
        if (b !== 'ok') { var i0 = $('#nsv-logo'); if (i0) i0.focus(); return; }
        S.lgSt = 'Adicionando logotipo'; N.desenha(); setTimeout(function () { S.lgSt = ''; if (N.F() !== F) return;
          var er = !/\.(jpe?g|png)$/i.test(arq.name) || !/^image\/(jpeg|png)$/.test(arq.type) ? TX.upFmt : arq.size > 64 * 1024 ? TX.upTam : w > 500 || h > 500 ? fmt(TX.upDim, w, h) : '';
          if (er) { S.lgErr = er; N.desenha('#nsv-logo'); N.sobre('Erro ao adicionar o logotipo.'); return; }
          var l = { n: arq.name, src: url }, o = JSON.parse(F.orig); sv.logos.push(l); v.logos.push(l); o.logos.push(l); F.orig = JSON.stringify(o); v.logo = v.logos.length - 1;
          N.desenha('#nem-fic [data-nsv-lg="' + v.logo + '"]'); N.sobre('Logotipo adicionado com sucesso.'); }, 600); } }); };
    img.onload = function () { w = img.naturalWidth; h = img.naturalHeight; segue(); }; img.onerror = segue; img.src = url; }
  function remove(F, i) { var v = F.v, l = v.logos[i];
    N.dl({ tt: 'Deseja remover o logotipo?', alerta: 1, corpo: '<p class="ds-dialogo-tx">' + esc(l.n) + '</p>', bts: [['Não', 'cr-b0', 'x'], ['Sim', 'ds-botao-destrutivo', 'ok']], faz: function (b) { N.fechaDl();
      if (b !== 'ok') { var r = $('#nem-fic [data-nsv-rm="' + i + '"]'); if (r) r.focus(); return; }
      var sv = N.EMP[F.i][K()], o = JSON.parse(F.orig), tira = function (x) { var j = x.logos.map(function (y) { return y.n + y.src; }).indexOf(l.n + l.src); if (j < 0) return; x.logos.splice(j, 1); if (x.logo > j) x.logo--; else if (x.logo === j) x.logo = -1; };
      tira(sv); tira(o); tira(v); F.orig = JSON.stringify(o); N.desenha('#nsv-logo'); N.sobre('Logotipo removido com sucesso.'); } }); }

  /* ---------- os passos 2 e 4 da página: o resumo de cada empresa ativa que emite nota de serviço (D-47 item 38) ---------- */
  function resumo() { if (X.npe) X.npe.resumo(); var g = ((N.A.D().ajustes || {}).cadastros || {})['nota-fiscal-em-passos'], ls = g && g[0] && g[0].linhas; if (!ls) return;
    var at = N.EMP.filter(function (e) { return e.ativa && e.s; });
    [['2', obr2, res2], ['4', obr4, res4]].forEach(function (p) { var l = ls.filter(function (x) { return x.t.charAt(0) === p[0]; })[0]; if (!l) return; var n = 0;
      at.forEach(function (e) { n += p[1](ini(e), e).length; }); l.s = n ? 'Falta em ' + n : 'Feito'; l.d = [at.map(function (e) { return p[2](ini(e), e); }).join(' · ') + '.']; }); }
  function res4(v, e) { var n = (e.fant || N.nome(e)) + ': ', m = modo(v); if (!v.on) return n + 'NFS-e desligada';
    return n + (m > 1 ? 'série da DPS ' : 'série do RPS ') + (v.serie || '—') + ', nº ' + (v.num || '—') + (v.im ? ', IM ' + v.im : '') + ', ' + curto(v.regEsp) + ', Portal Nacional ' + (m === 3 ? 'Sim' : 'Não'); }
  function res2(v, e) { var n = (e.fant || N.nome(e)) + ': ', c = cods(N.nome(e)).length, t;
    if (v.auto) t = 'tributos calculados automaticamente'; else if (lucroDe(e)) t = 'federais ' + pc(nm(v.fed) || 0) + '%, estaduais ' + pc(nm(v.est) || 0) + '%, municipais ' + pc(nm(v.mun) || 0) + '%';
    else t = String(v.tot || '').trim() ? 'valor aproximado ' + pc(nm(v.tot)) + '%' : 'valor aproximado dos tributos não informado';
    return n + t + ', ' + (c ? c + (c === 1 ? ' código de serviço' : ' códigos de serviço') : 'nenhum código de serviço'); }

  /* ---------- ganchos de nota-empresas.js ---------- */
  function masc(k, x) { if (k === 'num') return String(x).replace(/\D/g, '').slice(0, 15);
    if (['tot', 'fed', 'est', 'mun', 'ibsE', 'ibsM', 'cbs'].indexOf(k) < 0) return x; var p = String(x).replace(/[^\d,]/g, '').split(','); return p[0].slice(0, 3) + (p.length > 1 ? ',' + p.slice(1).join('').slice(0, 2) : ''); }
  /* a prévia do texto da nota acompanha o que se digita (CNF:3106-3143), com o aviso do percentual antigo */
  document.addEventListener('input', function (ev) { var x = ev.target, k = x.getAttribute && x.getAttribute('data-nem'), F = N.F(); if (!F || F.parte !== '2' || ['tot', 'fed', 'est', 'mun'].indexOf(k) < 0) return;
    var e = N.EMP[F.i], ant = antDe(F.v, e), p = $('#nem-fic .ds-previa p'), a = $('#nem-fic [data-nsv-ant]'); if (p) p.textContent = previa(F.v, e, ant);
    if (ant && !a && p) p.parentNode.insertAdjacentHTML('beforebegin', '<p class="nem-nota" role="note" data-nsv-ant="">' + esc(fmt(TX.antigo, pc(nm(F.v.tot)))) + '</p>'); else if (!ant && a) a.remove(); }, true);
  document.addEventListener('focusout', function (e) { var x = e.target, k = x.getAttribute && x.getAttribute('data-nem'), F = N.F(); if (!F || !F.parte || !x.closest('#nem-fic') || !k || !IBSK.some(function (i) { return i[0] === k; })) return;
    var n = nm(x.value); if (!isNaN(n)) { x.value = pc(n); F.v[k] = x.value; } }, true); /* IBS e CBS com duas casas ao sair (CNF:2791-2830) */
  document.addEventListener('change', function (ev) { var x = ev.target, F = N.F(); if (!F || !F.parte || !NS || !x.files) return;
    if (x.id === 'nsv-xml') { var a = x.files[0]; x.value = ''; if (a) xml(F, NS.e, a.name); return; }
    if (x.id === 'nsv-logo') { var b = x.files[0]; x.value = ''; if (b) logo(F, b); } }, true);
  X.nsv = { pinta: function () {},
    dados: function (e, p) { return p === '3' ? X.npe.dados(e) : dados(e); }, resumo: resumo,
    /* o passo 3 carrega a parte da NF-e (e ela, a natureza de operação) antes de abrir */
    /* o passo 2 lê o CNAE dos códigos na janela do código fiscal: carrega antes de abrir */
    pronto: function (p, cb) { if (p === '3') { if (X.npe) return X.npe.pronto(cb); X.npeQuer = cb; X.sob('npe', 'nota-produto-empresa'); return false; }
      if (p !== '2' || X.codigoFiscal) return true; var s = $('#cfi-js'); if (!s) { X.sob('cfi', 'codigo-fiscal'); s = $('#cfi-js'); } if (s) s.addEventListener('load', function () { cb(); }, { once: true }); return false; },
    entra: function (F) { css(); var e = N.EMP[F.i]; NS = { e: e, p: F.parte }; S = {};
      if (F.parte === '3') X.npe.entra(F, e);
      if (F.parte === '2') { var m = modo(F.v); NSX = (m === 2 ? ['modelo-nacional'] : m === 3 ? ['portal-nacional'] : []).concat(sn(e) ? ['simples'] : []); if (C && C.troca) C.troca(N.nome(e)); } },
    sai: function () { if (NS && NS.p === '3' && X.npe) X.npe.sai(); if (NS && NS.p === '2' && C && C.troca) C.troca(C.emps[0]); NS = null; NSX = null; S = {}; },
    foco: function (F) { return F.parte === '2' ? '#nem-auto' : '#nem-on'; },
    corpo: function (F) { var e = N.EMP[F.i]; if (F.parte === '3') return X.npe.corpo(F, e); if (!e.s) return '<p class="nem-nota" role="note">' + esc(TX.naoS) + '</p>'; return F.parte === '4' ? corpo4(F, e) : corpo2(F, e); },
    falta: function (F) { var e = N.EMP[F.i]; if (F.parte === '3') return X.npe.falta(F, e); return !e.s ? [] : (F.parte === '4' ? obr4 : obr2)(F.v, e).map(function (o) { return o[1]; }); },
    valida: function (F) { var e = N.EMP[F.i]; if (F.parte === '3') return X.npe.valida(F, e); return !e.s ? {} : F.parte === '4' ? valida4(F.v, e) : valida2(F.v, e); },
    masc: function (k, x) { return NS && NS.p === '3' && X.npe ? X.npe.masc(k, x) : masc(k, x); },
    /* o que muda a tela: ligar a emissão, o tipo de integração, o cálculo automático, o IBS/CBS e a série no Portal Nacional */
    muda: function (F, k) { if (k === 'on') S.xmlErr = ''; /* o aviso de marcar a emissão some quando a pessoa marca */ if (F.parte === '3') return X.npe.muda(F, k); var v = F.v; if (k === 'ibs' && v.ibs) IBSK.forEach(function (i) { if (!String(v[i[0]] || '').trim()) v[i[0]] = i[2]; });
      if (k === 'on' || k === 'integ' || k === 'auto' || k === 'ibs') { Object.keys(F.err).forEach(function (x) { if (k !== 'integ' || x === 'serie' || x === 'im') delete F.err[x]; }); return true; }
      return k === 'serie' && modo(v) === 3; },
    clica: function (g, F) { var b;
      if (g.closest('[data-nsv-xml]')) { var i = $('#nsv-xml'); if (i) i.click(); return; }
      if ((b = g.closest('[data-nsv-req]'))) { S.req = !S.req; b.setAttribute('aria-expanded', String(S.req)); var c = $('#nsv-req'); if (c) c.hidden = !S.req; return; }
      if (g.closest('[data-nsv-cfnovo]')) { abreCf(''); return; }
      if ((b = g.closest('[data-nsv-cf]'))) { abreCf(b.getAttribute('data-nsv-cf')); return; }
      if ((b = g.closest('[data-nsv-lg]'))) { F.v.logo = +b.getAttribute('data-nsv-lg'); N.desenha('#nem-fic [data-nsv-lg="' + F.v.logo + '"]'); return; }
      if ((b = g.closest('[data-nsv-rm]'))) { remove(F, +b.getAttribute('data-nsv-rm')); return; }
      if (F.parte === '3' && X.npe) X.npe.clica(g, F); },
    /* o que a parte da NF-e usa daqui */
    u: { cp: cp, ck: ck, sec: sec, fmt: fmt, css: css, nm: nm, sn: sn, mei: mei, xmlBt: xmlBt, logoUp: logoUp, logoSvg: logoSvg, TX: TX } };
  if (X.nsvQuer) { var q = X.nsvQuer; X.nsvQuer = null; q(); }
})();
