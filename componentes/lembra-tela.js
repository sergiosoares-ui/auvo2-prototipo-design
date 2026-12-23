/* Lembra_tela · memória das escolhas por tela (RG-1 = B da Maira, 13/11: guarda filtros e modo por tela; não guarda busca livre nem
   seleção). Primeiro uso: o Mapa da Agenda (#1113-discovery-17 item 4: o padrão vale só na primeira abertura; o Período do mapa volta
   sempre a hoje, por isso a tela nem o grava). Formato que vale para todas as telas:
     chave = «auvo-leve:<usuário>:<tela>»; valor = JSON do objeto que a tela passar.
   Usuário: window.VER_COMO_USUARIO (quando o «Ver como» de usuário existir) ou o usuário do menu (sigla do rodapé); senão «padrao».
   Tudo em try/catch: sem localStorage (janela privada, prévia, artefato sem armazenamento) a tela abre no padrão e funciona igual.
   Uso: LembraTela.le('mapa') → objeto ou null · LembraTela.grava('mapa', obj) · LembraTela.apaga('mapa') */
(function () {
  function usuario() {
    try {
      if (window.VER_COMO_USUARIO) return String(window.VER_COMO_USUARIO);
      var b = document.querySelector('#mn-r .rod > button[aria-label]:last-child');
      return b ? b.getAttribute('aria-label').split(/[,:]/)[0].trim() : 'padrao'; /* «Valmir Dias, Gestor: abrir o menu…» → «Valmir Dias» */
    } catch (e) { return 'padrao'; }
  }
  function chave(tela) { return 'auvo-leve:' + usuario() + ':' + tela; }
  window.LembraTela = {
    chave: chave,
    le: function (tela) { try { var v = window.localStorage.getItem(chave(tela)); return v ? JSON.parse(v) : null; } catch (e) { return null; } },
    grava: function (tela, obj) { try { window.localStorage.setItem(chave(tela), JSON.stringify(obj)); return true; } catch (e) { return false; } },
    apaga: function (tela) { try { window.localStorage.removeItem(chave(tela)); } catch (e) { /* sem armazenamento: nada a apagar */ } }
  };
})();
