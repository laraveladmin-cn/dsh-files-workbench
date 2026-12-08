<!--LANG_SWITCH-->
[简体中文](DETAIL.zh.md) · [繁體中文](DETAIL.zh-Hant.md) · [English](DETAIL.en.md) · [العربية](DETAIL.ar.md) · [Deutsch](DETAIL.de.md) · [Español](DETAIL.es.md) · [Français](DETAIL.fr.md) · [हिन्दी](DETAIL.hi.md) · [Bahasa Indonesia](DETAIL.id.md) · [Italiano](DETAIL.it.md) · [日本語](DETAIL.ja.md) · [한국어](DETAIL.ko.md) · [Nederlands](DETAIL.nl.md) · [Polski](DETAIL.pl.md) · **Português** · [Русский](DETAIL.ru.md) · [ไทย](DETAIL.th.md) · [Türkçe](DETAIL.tr.md) · [Tiếng Việt](DETAIL.vi.md)

![Árvore de arquivos fixada à esquerda, a visualização nativa do DSH à direita](images/window.en.png)

**A Bancada de Arquivos do Espaço de Trabalho** coloca uma aba de árvore «Arquivos do espaço de trabalho» fixada permanentemente na barra lateral direita do DSH. Ao abri-la, ela ativa sozinha a fixação e divide a barra lateral em dois painéis; clicar em um arquivo o abre na visualização de arquivos do DeepSeek Harness (renderização Markdown, realce de código, imagens, PDF, Office), e clicar em outro arquivo substitui a visualização no mesmo lugar. A árvore nunca se move, o plugin nunca desenha seu próprio visualizador e são usados no máximo dois painéis por sessão.

## Recursos

- **Árvore de arquivos fixada**: a árvore nativa de diretórios do espaço de trabalho como aba de página; clicar em arquivos nunca a substitui.
- **Fixada ao abrir**: abrir a aba ativa a fixação e divide a barra lateral; o estado de fixação é lembrado por sessão.
- **Visualização nativa**: os arquivos são renderizados pelos tipos de visualização do DeepSeek Harness, então Markdown, código com realce de sintaxe, imagens, PDFs e arquivos do Office funcionam sem que o plugin leia ou converta nada.
- **Atualizações no mesmo lugar**: uma aba de visualização por painel — clicar em outro arquivo substitui seu conteúdo em vez de empilhar abas.
- **Sobre & apoio**: o ♥ na barra de abas da árvore mostra o grupo QQ, os QR codes de doação, a versão do plugin e os repositórios no GitHub / Gitee; os QR codes são ampliados dentro do DSH em vez de abrir uma aba do navegador.
- **Segue o idioma da interface**: textos para 19 idiomas de interface, incluindo layout RTL para árabe.

## Uso

1. Abrir a barra lateral direita e clicar em **+** no topo; o guia mostra o cartão **Árvore de arquivos fixada**.
2. Clicar nele: a aba da árvore abre, a fixação acende e a barra lateral se divide em dois painéis.
3. Clicar em um arquivo na árvore → a visualização nativa do DSH o abre no painel direito.
4. Clicar em outro arquivo → a visualização é substituída no mesmo lugar; a árvore continua fixada.
5. Desafixar com o alfinete do título da aba; clicar de novo (ou reabrir a aba do plugin) para restaurar. O ♥ abre «Sobre & apoio».

## Segurança e privacidade

- Somente leitura: o plugin não tem capacidade de escrita e não altera as permissões de arquivos do host.
- O plugin não lê os arquivos do espaço de trabalho de forma alguma: os endereços são entregues à visualização do host, que aplica suas verificações habituais de espaço de trabalho e permissões.
- Nada é coletado ou enviado; o estado de fixação, a memória do painel de visualização e o estado do diálogo ficam no `localStorage` local.

## Compatibilidade

- Requer DSH `>= 0.2.2-rc.5`.
- Usa apenas as APIs públicas da barra lateral direita do host; não substitui a interface do host nem interfere em outros plugins.

## Participe da conversa

Grupo QQ: **391528810** — escaneie para entrar.

[![QR code do grupo QQ do LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

Versão 0.4.0 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). A seção «Apoie o projeto» do README traz os QR codes de doação do autor; o botão ♥ da barra de abas da árvore abre o mesmo diálogo dentro do DSH, onde os QR codes são ampliados no mesmo lugar.
