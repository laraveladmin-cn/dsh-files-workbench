# Bancada de Arquivos do Espaço de Trabalho · dsh-files-workbench

**Um plugin do DeepSeek Harness para a barra lateral direita: fixe uma aba de árvore "Arquivos do espaço de trabalho" e mantenha o conteúdo dos arquivos em uma aba separada "Visualização de código" — clicar em um arquivo nunca substitui a árvore, e fixar divide a barra lateral para que ambos fiquem lado a lado.**

<!--LANG_SWITCH--> [简体中文](../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · **Português** · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.2.0 · DSH `>= 0.2.2-rc.5` · MIT

![Árvore do espaço de trabalho e visualização de código lado a lado](../images/window.en.png)

## O que resolve

A página "Arquivos" nativa do DSH abre uma aba de visualização, mas clicar em outro arquivo na árvore dentro dessa visualização **substitui a aba de visualização no local**, e não há layout em que a árvore fique fixada com uma visualização ao lado. Ao ler vários arquivos, a aba fica sendo trocada o tempo todo, ou as abas de visualização vão se acumulando.

Este plugin faz exatamente duas coisas:

- **Arquivos do espaço de trabalho**: uma aba de página que renderiza a árvore nativa do espaço de trabalho (carregamento sob demanda, ícones e raiz por sessão todos reutilizados do host).
- **Visualização de código**: uma aba de página que mostra texto somente leitura. Clicar em um arquivo na árvore apenas atualiza esta aba de visualização; a aba da árvore permanece onde está.

Quer vê-los lado a lado? Clique no **ícone de fixar** à esquerda do título da aba da árvore: o plugin divide a barra lateral direita, coloca uma visualização em branco do outro lado, e cada arquivo em que você clicar depois abre ali.

| Entradas do guia | Layout dividido |
| --- | --- |
| ![Os dois cartões do guia da barra lateral direita](../images/guide.en.png) | ![Árvore e visualização lado a lado](../images/split.en.png) |

## Recursos

- **Uma árvore de arquivos fixada**: a árvore é uma aba de página de verdade — clicar em arquivos, visualizações ou outras abas nunca a substitui.
- **Visualização no local**: clicar em outro arquivo troca o conteúdo da mesma aba de visualização em vez de empilhar abas de visualização.
- **Fixar = dividir**: um clique divide a barra lateral e abre uma visualização em branco no novo painel; desafixar mantém a visualização ali para reutilização.
- **Somente leitura por projeto**: sem gravações, renomeações ou exclusões. As leituras passam pela capacidade `workspaceFiles` do host, somente leitura e limitadas ao espaço de trabalho.
- **19 idiomas de interface**, seguindo a configuração de idioma do DSH: chinês simplificado, chinês tradicional, inglês, japonês, coreano, alemão, francês, espanhol, português, russo, italiano, neerlandês, polonês, turco, indonésio, vietnamita, tailandês, hindi e árabe (direção RTL correta).
- **Sem etapa de build, sem dependências extras**: JavaScript puro; o host carrega `client.js` diretamente.

## Instalação

- **Mercado de plugins**: procure `dsh-files-workbench`, instale e ative. Se o mercado ainda não o indexou, use a instalação local abaixo.
- **Diretório local**: DSH **Plugins** → **Adicionar plugin** → escolha o diretório deste repositório; ou peça a um agente para executar `plugin_manager` `install_bundle` com o caminho absoluto deste diretório.
- Após instalar, **reinicie o DSH** (no macOS `Cmd+Q` e reabra) ou recarregue a página (`Cmd+R`) para que o novo bundle do cliente seja carregado.

Desinstalação: remova o plugin da lista **Plugins** ou use `plugin_manager` `remove_bundle`.

## Uso

1. Abra a barra lateral direita e clique em **+** no topo (ou use a página de guia de um painel vazio).
2. O guia mostra dois cartões, **Arquivos do espaço de trabalho** e **Visualização de código**. Clique em **Arquivos do espaço de trabalho** para abrir a árvore.
3. Clique em um arquivo na árvore: a aba **Visualização de código** abre com o conteúdo. Clique em outro arquivo e a mesma aba é atualizada no local; a aba da árvore continua lá.
4. Para ver lado a lado, clique no ícone de fixar à esquerda do título da aba da árvore. A barra lateral se divide em dois painéis com a árvore e uma visualização em branco; os arquivos em que você clicar depois aparecem no painel de visualização.
5. Desafixe clicando novamente no ícone de fixar. A visualização permanece nesse painel e continua sendo reutilizada.

## Como funciona (para contribuidores)

- Ambos os tipos de aba são registrados como tipos **page** pela API pública `ctx.sidebarRightTabs.register()` (não reivindicam endereço de recurso); seus pontos de entrada são os cartões do guia atrás do "+" da barra lateral.
- A árvore não é reimplementada: a página renderiza `renderFactorySlot('sidebar.files.navigator', { useTabInfo, page: true, onOpen })`, reutiliza a fábrica nativa da árvore e apenas assume o callback de "arquivo clicado".
- A visualização lê texto por meio de `ctx.remote.workspaceFiles.read(sessionId, path, {}, signal)` (uma capacidade do host que retorna um envelope `ok/error`) e o renderiza como texto simples, linha por linha; arquivos que não são UTF-8, muito grandes ou fora do espaço de trabalho recebem mensagens de erro localizadas.
- A divisão, as abas e a vinculação de sessão usam todas as APIs públicas do host (`openTab` / `split` / `close` / `openTabs` / `mounted`). O plugin não substitui a interface do host nem mexe no DOM de outros plugins.
- O estado de fixação é armazenado por sessão em `localStorage`. O host não persiste os parâmetros de navegação das abas, então após reiniciar a visualização fica em branco até você clicar em um arquivo novamente.

## Compatibilidade

- Requer DSH `>= 0.2.2-rc.5` (base atual).
- Funciona na barra lateral direita do DSH Web/desktop; não altera a barra lateral esquerda, a área de conversa nem as permissões de escrita de arquivos.

## Documentação

- [Índice da documentação](../README.md) (em chinês)
- [Requisitos v0.5](../需求文档.md): histórias de usuário, FR-01…FR-07, AC-01…AC-18, riscos, código esqueleto.
- [Registro de implementação](../实现记录.md): mapeamento de requisitos para implementação e verificação estática, ponta a ponta e com interface real (M1–M8).
- Páginas de detalhe do plugin (19 idiomas): [English](../DETAIL.en.md) · [简体中文](../DETAIL.zh.md) · as demais em `docs/DETAIL.<locale>.md`
- Todos os READMEs traduzidos ficam neste diretório (`docs/readme/`).

## Limitações conhecidas

- Texto simples somente leitura: sem editar/salvar/criar/excluir, sem realce de sintaxe, sem visualização de imagens ou binários.
- A divisão é uma capacidade nativa do DSH: **no máximo dois painéis por sessão**; os limites de divisão e a largura dos painéis seguem o host, o plugin não adiciona arraste de largura próprio.
- O estado de fixação é lembrado por sessão, mas o arquivo em visualização atual não é restaurado após reiniciar (o host não persiste os parâmetros de navegação das abas).
- O host não expõe nenhuma API de "fechar as outras abas deste painel", então fixar só fecha as abas de visualização do próprio plugin e deixa as abas nativas intactas.

## Participe da discussão

Perguntas, ideias ou simplesmente vontade de conversar sobre plugins do DSH? Entre no grupo QQ da LaravelAdmin: **391528810**.

<a href="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png"><img src="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png" width="280" alt="Código QR do grupo QQ da LaravelAdmin"></a>

## Apoie o projeto

Se a bancada de arquivos do espaço de trabalho ajuda você, pode pagar um café ao autor. As doações são voluntárias, **nunca alteram a licença, os recursos ou as atualizações** e não desbloqueiam nenhum privilégio.

<p align="center">
  <a href="https://www.laraveladmin.cn/dist/img/alipay.jpg"><img src="https://www.laraveladmin.cn/dist/img/alipay.jpg" width="200" alt="Código QR do Alipay"></a>
  <a href="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg"><img src="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg" width="200" alt="Código QR do WeChat Pay"></a>
</p>

> O mesmo item está disponível no plugin: o botão ♥ na barra de título da aba da árvore abre "Sobre & apoio".


## Licença

[MIT](../LICENSE) © 2026 zhangshiping
