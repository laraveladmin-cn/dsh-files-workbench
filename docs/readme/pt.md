# Bancada de Arquivos do Espaço de Trabalho · dsh-files-workbench

**Não redesenha a página «Arquivos» do DeepSeek Harness: adiciona dois ícones no cabeçalho dessa própria página — 📌 fixar e ♥ sobre & apoio. Ao abrir a árvore, ela é fixada e a barra lateral direita se divide automaticamente; um clique em um arquivo entrega-o à visualização nativa do DSH, e o clique seguinte substitui o conteúdo no mesmo lugar — assim a árvore permanece firme, e a renderização Markdown, o realce de sintaxe, as imagens, os PDFs e as visualizações do Office continuam nativos.**

<!--LANG_SWITCH-->
[简体中文](../../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · **Português** · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.7.0 · DSH `>= 0.2.2-rc.5` · MIT

## O que ele resolve

Na página «Arquivos» nativa do DSH, um clique na árvore cede o lugar à pré-visualização nativa, e o clique seguinte substitui essa pré-visualização. Manter «a árvore fixada de um lado e a visualização nativa acompanhando do outro» exige um acoplamento manual que o clique seguinte desfaz.

Este plugin cobre essa lacuna sem substituir nada:

- **Página nativa, aprimorada**: caminho, atualizar, pesquisa e menu do VS Code ficam exatamente onde estão; o único acréscimo são um **📌 fixar** (mostra o estado atual) e um ícone **♥ sobre & apoio** no lado direito desse cabeçalho.
- **Fixada ao abrir**: assim que a aba da árvore aparece, a fixação acende e a barra lateral direita se divide em dois painéis: árvore à esquerda, visualização à direita. O estado da fixação é lembrado por sessão.
- **Visualização nativa**: o conteúdo dos arquivos é renderizado pelos tipos de visualização nativos do DSH (Markdown, realce de sintaxe, imagens, PDF, Office…). O plugin não lê nenhum arquivo, não converte conteúdo e não pede permissão de escrita.
- **Substituição no mesmo lugar**: cada painel mantém exatamente uma aba de visualização; clicar em outro arquivo troca o conteúdo dela, sem acumular abas e sem mover a árvore.
- **Revelar com um clique**: enquanto a árvore está fixada, o cabeçalho da visualização ganha um botão de mira. Um clique expande a árvore fixada até esse arquivo, rola até ele ficar visível e realça a linha inteira. As pastas recolhidas abrem nível por nível, o realce acompanha quando outro arquivo é aberto na visualização, e desafixar oculta o botão.
- **Sobre & apoio**: ♥ abre um diálogo integrado que indica a qual plugin pertence («Bancada de Arquivos do Espaço de Trabalho»), com o grupo QQ **391528810**, os QR codes de doação do autor, a versão do plugin e os repositórios GitHub / Gitee; **Detalhes do plugin ›** na parte inferior abre a página deste plugin no gerenciamento de plugins do DSH, onde ele pode ser ativado, desativado ou configurado; clicar em um QR code o amplia dentro do DSH em vez de abrir o navegador.
- **19 idiomas de interface**, sem etapa de build, sem dependências extras: JavaScript puro.

## Capturas de tela

![Caixas vermelhas: o cabeçalho da página «Arquivos» nativa ganha a fixação e o ícone de apoio; o painel direito é a visualização nativa do DSH](../images/window.en.png)

> Legenda: ① os dois ícones adicionados ao cabeçalho da página nativa (📌 fixar / ♥ sobre & apoio); ② a página «Arquivos» nativa, fixada ao abrir; ③ a visualização nativa do DeepSeek Harness: clicar em um arquivo substitui o conteúdo no mesmo lugar neste painel.

| Sobre & apoio | QR code ampliado no aplicativo |
| --- | --- |
| ![Diálogo «Sobre & apoio»](../images/support.en.png) | ![QR code ampliado](../images/zoom.en.png) |

**Como abrir**

| ① Abrir a barra lateral direita | ② Escolher «Arquivos do espaço de trabalho» |
| --- | --- |
| ![Clique no ícone «Abrir a barra lateral direita» no canto superior direito da sessão](../images/open.en.png) | ![Escolha o cartão «Arquivos do espaço de trabalho» na página «Início»; a árvore se fixa sozinha e divide a barra lateral](../images/guide.en.png) |

## Instalação

- **Mercado de plugins**: procure `dsh-files-workbench`, instale e ative (se o mercado ainda não o listou, use a instalação local abaixo).
- **Diretório local**: DSH **Plugins** → **Adicionar plugin** → escolha este diretório do repositório; ou deixe o agente executar `plugin_manager` `install_bundle` com o caminho absoluto deste diretório.
- **Reinicie o DSH** (macOS `Cmd+Q`, depois abra de novo) ou recarregue a página (`Cmd+R`) para carregar o novo bundle do cliente.

Desinstalar: remova o plugin da lista **Plugins**, ou `plugin_manager` `remove_bundle`.

## Uso

1. Abra a barra lateral direita, clique em **+** e escolha o cartão **Árvore de arquivos fixada** na página de guia.
2. A árvore abre, a fixação acende automaticamente e a barra lateral direita se divide em dois painéis (se já houver dois painéis ou não houver espaço, valem as regras de posicionamento do host e a fixação continua ativa).
3. Clique em um arquivo da árvore → a visualização nativa abre no outro painel.
4. Clique em outro arquivo → o conteúdo da visualização é substituído no mesmo lugar; a árvore continua fixada.
5. Enquanto a árvore está fixada, o cabeçalho da visualização mostra um botão de mira: clique nele para expandir a árvore até o arquivo em visualização, rolar até ele ficar visível e realçar a linha inteira (as pastas recolhidas abrem nível por nível).
6. Quer voltar ao comportamento do host? Clique na fixação para desafixar; clique de novo para fixar.
7. Dúvidas, doações ou QR codes: clique em ♥ no cabeçalho.

## Relação com a página «Arquivos» nativa

- **Aprimoramento, não substituição**: sem tipo de página próprio, sem visualização desenhada pelo plugin e sem lógica de leitura de arquivos.
- O único acréscimo visual são os dois ícones no cabeçalho da página nativa; fixar apenas organiza o layout e desafixar devolve o controle ao host.
- Não toma outras abas, não lê o DOM de outros plugins e não altera permissões do host nem limites do espaço de trabalho.

## Como funciona (para colaboradores)

- Dois botões são injetados no cabeçalho da página «Arquivos» nativa via `ctx.slots.inject('sidebar.right.tab.files.actions', …)`; esse slot é declarado pelo pacote nativo files dentro de `FilesBody` e fornece o `absolutePath` por sessão.
- O estado da fixação vive apenas no `localStorage` (por sessão); por padrão não está fixada e o ícone expõe seu estado via `aria-pressed`.
- O plugin não intercepta o clique nativo: depois que o host abre a aba do arquivo, ele a localiza com o snapshot de `ctx.sidebarRight.openTabs` e chama `ctx.sidebarRight.openResource(address, { paneId, replaceTab, revealIfOpened: false })` para colocá-la no painel fixado, fechando em seguida a cópia do host num `setTimeout`; trocar o layout dentro da mesma notificação trava a superfície.
- A divisão usa `ctx.sidebarRight.split()` e remove a aba inicial por um diff de `openTabs`; o host permite no máximo dois painéis, então o plugin recorre ao posicionamento nativo quando não há espaço.
- Só usamos APIs públicas do host (injeção de `slot`, `openResource` / `split` / `close` / `openTabs` / `mounted`); nenhum conteúdo de arquivo é lido e `remote.workspaceFiles` não é necessário.

## Documentação

- [Índice de documentação](../README.md): porta de entrada para os documentos de requisitos, implementação e publicação
- [Requisitos](../需求文档.md) · [Registro de implementação](../实现记录.md): contrato de comportamento, critérios de aceitação e testes
- [Página de detalhe do plugin](../DETAIL.pt.md) · [Registro de alterações](../../CHANGELOG.md) · [LICENÇA](../../LICENSE)

## Participe da conversa

Grupo QQ: **391528810** — escaneie para entrar; perguntas, sugestões ou uma conversa sobre plugins do DSH são bem-vindas.

[![QR code do grupo QQ do LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

## Apoie o projeto

Se a Bancada de Arquivos do Espaço de Trabalho é útil para você, pode pagar um café ao autor. As doações são voluntárias e nunca mudam a licença, os recursos ou as atualizações.

| Alipay | WeChat Pay |
| --- | --- |
| [![QR code do Alipay](https://www.laraveladmin.cn/dist/img/alipay.jpg)](https://www.laraveladmin.cn/dist/img/alipay.jpg) | [![QR code do WeChat Pay](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg)](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg) |

A mesma entrada existe dentro do plugin: ♥ no cabeçalho da página «Arquivos» → «Sobre & apoio», com a versão, o QR code do grupo QQ e os códigos de doação; um QR code é ampliado dentro do DSH em vez de abrir o navegador.

## Licença

MIT © 2026 zhangshiping
