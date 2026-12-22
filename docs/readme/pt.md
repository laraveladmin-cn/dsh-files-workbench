# Bancada de Arquivos do Espaço de Trabalho · dsh-files-workbench

**Não redesenha a página «Arquivos» do DeepSeek Harness — adiciona um único ícone no cabeçalho dessa própria página. O menu dele tem cinco itens: fixar, nova aba por arquivo, prévia no lugar, mostrar arquivos e pastas ocultos e sobre & apoio (as duas linhas de prévia só aparecem enquanto a árvore está fixada). Abrir a árvore a fixa e divide a barra lateral direita automaticamente; clicar em um arquivo entrega-o à visualização nativa do DSH — por padrão, cada arquivo abre em uma nova aba, exatamente como em um editor, com um clique para voltar à substituição no mesmo lugar. A árvore nunca se move, e Markdown, realce de sintaxe, imagens, PDF e visualização do Office continuam nativos.**

<!--LANG_SWITCH-->
[简体中文](../../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · **Português** · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.24.0 · macOS / Windows / Linux · DSH `>= 0.2.2-rc.5` · MIT

## O que ele resolve

Na página «Arquivos» nativa do DSH, a árvore cede o lugar à visualização e o clique seguinte substitui essa visualização. Manter «a árvore fixada de um lado e a visualização nativa acompanhando do outro» exige um acoplamento manual que o clique seguinte desfaz.

Este plugin cobre essa lacuna sem substituir nada:

- **Visualização JSON (dobrar e JSON5, ativada por padrão)**: `.json`/`.jsonc`/`.json5` abrem em uma árvore JSON dobrável (raiz expandida, contêineres aninhados recolhidos, expandir/recolher tudo); alterne para código-fonte para realce JSON5; JSON estrito oferece fallback JSON5; busca, seleção e atualização automática suportadas; desative no menu.
- **Realce de arquivos de configuração (ativado por padrão)**: modelos `.env.*` como `.env.example`, `.env.local` e `.env.production`, além de `.gitignore` / `.gitignore.example`, abrem em uma visualização somente leitura com realce (comentários, chaves, `=`, valores, aspas e `export`; comentários, negação `!`, diretório `/`, globs e escapes); `.env` continua na visualização do host e nomes `*.example` desconhecidos como `config.example` ficam em texto simples; desative pela linha **Realce de arquivos de configuração** do menu.
- **Gerenciamento de arquivos (ativado por padrão)**: o menu de contexto de arquivos/pastas da árvore de trabalho adiciona **Localizar em arquivos…**, **Substituir em arquivos…** (pastas) e **Renomear…**, **Excluir…** (arquivos e pastas). A busca percorre a pasta escolhida recursivamente e ignora por padrão pastas comuns de dependências/build e `.gitignore` (itens ignorados e ocultos podem ser exibidos), suporta maiúsculas/minúsculas, palavra inteira, regex e globs de inclusão/exclusão, agrupa resultados por arquivo e salta para a linha da pré-visualização; a substituição pré-visualiza primeiro os arquivos afetados, protege cada arquivo por versão e preserva fins de linha/BOM; excluir move para a lixeira do sistema por padrão e só pede exclusão permanente confirmada quando a lixeira está indisponível; renomear/excluir mantém as abas de pré-visualização abertas em sincronia. O switch **Gerenciamento de arquivos** do menu desliga toda a função.
- **Visualização de código dobrável (ativada por padrão)**: arquivos de código como JS/TS/JSX/TSX, Python, Java, C/C++, Go, Rust, PHP, templates Blade (`.blade.php`/`.blade`), CSS/SCSS/Sass/Less, HTML, YAML, SQL, XML e Vue abrem diretamente na visualização existente com dobrar/expandir; a visualização HTML renderizada do host continua disponível em “Abrir com”; o Blade dobra diretivas de bloco como `@if`, `@foreach` e `@section`. Pode ser desativado no interruptor “Dobrar código” do menu.
- **Página nativa, aprimorada**: caminho, atualizar, pesquisa e menu do VS Code ficam exatamente onde estão; o único acréscimo é um só **ícone de árvore do espaço de trabalho** no lado direito desse cabeçalho. Ele abre um menu de cinco linhas — **Fixar** (com o rótulo de estado «Fixado / Não fixado» à direita), **Nova aba por arquivo**, **Prévia no lugar** (as duas linhas de prévia mostram um visto para o modo atual e só aparecem enquanto a árvore está fixada), **Mostrar arquivos e pastas ocultos** (a árvore lista também os itens ocultos quando marcado), um separador e **Sobre & apoio**. Clicar em uma linha mantém o menu aberto, para trocar várias opções em seguida.
- **Fixada ao abrir**: assim que a aba da árvore aparece, a fixação acende e a barra lateral direita se divide em dois painéis — árvore à esquerda, visualização à direita. O estado da fixação é lembrado por sessão, e um desfixar manual não é reativado silenciosamente.
- **Visualização nativa**: o conteúdo dos arquivos é renderizado pelos tipos de visualização nativos do DSH (Markdown, realce de sintaxe, imagens, PDF, Office…). O plugin não lê nenhum arquivo, não converte conteúdo e não pede permissão de escrita.
- **Aba nova por padrão, como em um editor**: cada clique em um arquivo abre uma nova aba no painel de visualização e mantém as anteriores; clicar em um arquivo já aberto apenas foca a aba dele. A página padrão que o host cria ao dividir só é assumida pela primeira visualização.
- **Substituição no mesmo lugar sob demanda**: escolha **Prévia no lugar** no menu do ícone para devolver o comportamento antigo — uma única aba de visualização por painel, e clicar em outro arquivo troca o conteúdo dela. Nesse modo, **⌘/Ctrl+clique** continua abrindo uma aba nova. O modo é lembrado por sessão e sobrevive a reinícios.
- **Mostrar arquivos e pastas ocultos**: marque **Mostrar arquivos e pastas ocultos** no menu e a árvore passa a listar na hora os arquivos e pastas ocultos que começam com ponto, como `.git`, `.trae` e `.DS_Store`; ao desmarcar, eles somem de novo. É a mesma escolha que o botão de olho do host na barra de pesquisa edita, lembrada por espaço de trabalho e mantida após recarregar, então a marca do menu sempre corresponde a esse interruptor.
- **Continua funcionando após recarregar**: depois de atualizar a página ou reiniciar o DSH, o host restaura o layout de dois painéis anterior enquanto a memória do plugin está vazia. Antes de abrir um arquivo, o plugin adota o painel de visualização que o host já desenhou (lendo apenas a estrutura da página, nunca o armazenamento de layout do host), então os cliques continuam caindo nesse painel; se os painéis tiverem sido fundidos, o próximo clique os divide de novo.
- **Links de conversa caem direto no painel de visualização**: enquanto a árvore está fixada, um arquivo aberto de uma conversa com IA (incluindo referências com número de linha) vai direto para o painel de visualização, em vez de piscar primeiro no painel da árvore; se houver apenas um painel, o plugin o divide e abre o arquivo diretamente no novo painel. Os **links da web** de uma conversa (HTTP/HTTPS, abertos pelo host como aba do navegador) também caem no painel de visualização sem cobrir a árvore fixada à esquerda.
- **Ações de seleção**: selecione texto na visualização e clique com o botão direito — **Copiar seleção**, **Colar em nova conversa** e **Colar na conversa recente**, uma lista plana de três linhas (sem submenu). Ao adicionar, o caminho do arquivo, o intervalo selecionado e o texto são gravados na caixa da conversa de destino (apenas rascunho, nunca enviado) e a interface muda para essa conversa. As visualizações de código e de texto simples citam o intervalo exato de linhas e colunas; as de Markdown, PDF e Office citam o caminho do arquivo (e, em PDF/Office, o intervalo de páginas) sem inventar números de linha, e a **pré-visualização segmentada** de arquivos acima do limite cita apenas o texto visível (sem números de margem nem quebras de linha falsas nos cortes rígidos). **Excel / CSV / TSV** são desenhados num canvas sem seleção DOM: selecione as células, pressione **⌘/Ctrl+C** e use o grupo de ações no cabeçalho da visualização para colar o intervalo copiado como citação em bloco `tsv`; sem uma cópia recente, apenas o caminho do arquivo é citado. Imagens e binários continuam citando apenas o caminho. Para páginas web, instale o plugin da comunidade **`dsh-builtin-browser`** (`dsh plugin --profile desktop add dsh-builtin-browser`) para navegar e citar seleções da página; arquivos `.html` locais podem mudar para **Abrir com › Código/Texto simples** para citações exatas de linha e coluna.
- **Revelar com um clique**: enquanto a árvore está fixada, o cabeçalho da visualização ganha um botão de mira. Um clique expande a árvore fixada até esse arquivo, rola até ele ficar visível e realça a linha inteira. As pastas recolhidas abrem nível por nível, o realce acompanha quando você visualiza outro arquivo, e desafixar oculta o botão.
- **Sobre & apoio**: o último item do menu do ícone abre um diálogo integrado que indica a qual plugin pertence, com o grupo QQ **391528810**, os QR codes de doação do autor, a versão do plugin e os repositórios GitHub / Gitee; **Detalhes do plugin ›** na parte inferior abre a página deste plugin no painel **Plugins** do DSH, onde ele pode ser ativado, desativado ou configurado; clicar em um QR code o amplia dentro do DSH em vez de abrir o navegador.
- **19 idiomas de interface**: os textos acompanham o idioma do DSH em tempo real. O artefato publicado é um único `dist/client.js` — sem etapa de build, sem dependências de execução extras, JavaScript puro.

## Capturas de tela

![Captura de tela: árvore de diretórios fixada à esquerda, visualização de código nativa do DSH à direita, uma aba por arquivo por padrão](../images/preview-pinned.en.webp)

| ② Menu da árvore | ③ Clique com o botão direito após selecionar |
| --- | --- |
| ![Captura de tela: o menu da árvore com Fixar, prévia em nova aba/no lugar, mostrar arquivos ocultos, sete chaves de recursos e Sobre & apoio](../images/preview-menu.en.webp) | ![Captura de tela: após selecionar o código, o menu de contexto com três itens — Copiar seleção / Colar em nova conversa / Colar na conversa recente](../images/preview-selection.en.webp) |

| ④ A referência entra no campo da conversa | ⑤ Visualização em segmentos para arquivos acima do limite |
| --- | --- |
| ![Captura de tela: a referência ao código aparece como uma cápsula no campo da conversa — apenas rascunho, nunca enviada automaticamente](../images/preview-chat.en.webp) | ![Captura de tela: visualização em segmentos de um arquivo acima do limite, apenas 256 KiB por segmento, com segmento anterior / próximo / ir para o byte / copiar este segmento](../images/preview-segmented.en.webp) |

**Como abrir**

| ① Abrir a barra lateral direita | ② Escolher «Arquivos do espaço de trabalho» |
| --- | --- |
| ![Clique no ícone «Abrir a barra lateral direita» no canto superior direito da sessão](../images/open.en.png) | ![Escolha o cartão nativo «Arquivos do espaço de trabalho» na página «Início»; a árvore se fixa sozinha e divide a barra lateral](../images/guide.en.png) |

## Instalação

- **Mercado de plugins / npm**: procure `dsh-files-workbench` no mercado de plugins do DSH ou execute `dsh plugin --profile <profile> add dsh-files-workbench` em qualquer perfil e ative-o.
- **Diretório local**: DSH **Plugins** → **Adicionar plugin** → escolha este diretório do repositório; ou deixe o agente executar `plugin_manager` `install_bundle` com o caminho absoluto deste diretório.
- **Reinicie o DSH** (macOS `Cmd+Q`, depois abra de novo) ou recarregue a página (`Cmd+R`) para carregar o novo bundle do cliente.

Desinstalar: remova o plugin da lista **Plugins**, ou `plugin_manager` `remove_bundle`.

## Uso

1. Abra a barra lateral direita, clique em **+** no topo e escolha o cartão nativo **Arquivos do espaço de trabalho** na página de guia (o plugin não adiciona cartão próprio; apenas aprimora essa página nativa).
2. A árvore abre, a fixação acende automaticamente e a barra lateral direita se divide em dois painéis (se já houver dois painéis ou não houver espaço, valem as regras de posicionamento do host e a fixação continua ativa).
3. Clique em um arquivo da árvore → a visualização nativa abre no outro painel (por padrão, em uma nova aba de visualização).
4. Clique em outro arquivo → uma nova aba se abre e todas as anteriores permanecem; clicar em um arquivo já aberto apenas foca a aba dele. Para voltar a uma única aba com substituição no mesmo lugar, abra o menu do **ícone de árvore do espaço de trabalho** e escolha **Prévia no lugar** (as duas linhas mostram o modo atual com um visto; nesse modo, ⌘/Ctrl+clique continua abrindo uma aba nova). Escolha **Nova aba por arquivo** para voltar.
5. Enquanto a árvore está fixada, o cabeçalho da visualização mostra um botão de mira: clique nele para expandir a árvore até o arquivo em visualização, rolar até ele ficar visível e realçar a linha inteira (as pastas recolhidas abrem nível por nível).
6. Para ver também os arquivos ocultos: abra o menu do **ícone de árvore do espaço de trabalho** e marque **Mostrar arquivos e pastas ocultos**; a árvore lista na hora os arquivos e pastas ocultos que começam com ponto. Desmarque para voltar ao filtro.
7. Quer voltar ao comportamento do host? Escolha **Fixar** no menu (o rótulo à direita mostra «Fixado») para desafixar; escolha de novo para fixar outra vez.
8. Dúvidas, doações ou QR codes: **Sobre & apoio**, o último item do menu.

## Relação com a página «Arquivos» nativa

- **Aprimoramento, não substituição**: sem tipo de página próprio, sem visualização desenhada pelo plugin e sem lógica de leitura de arquivos.
- O único acréscimo visual resume-se a um único ícone e ao respetivo menu no cabeçalho da página nativa; fixar apenas organiza o layout e desafixar devolve o controle ao host.
- Não toma outras abas, não lê o DOM de outros plugins e não altera permissões do host nem limites do espaço de trabalho.

## Como funciona (para colaboradores)

- Um único botão de entrada é injetado no cabeçalho da página «Arquivos» nativa via `ctx.slots.inject('sidebar.right.tab.files.actions', …)`; esse slot é declarado pelo pacote nativo files dentro de `FilesBody` e fornece o `absolutePath` por sessão. O botão abre um menu que o próprio plugin desenha (`role="menu"` + `menuitemcheckbox` / `menuitem`).
- O estado da fixação vive apenas no `localStorage` (por sessão); abrir a página de arquivos fixa uma vez automaticamente, um desfixar manual não é reativado, e a linha **Fixar** expõe seu estado via `aria-checked` mais o rótulo «Fixado / Não fixado».
- Enquanto a árvore está fixada, o plugin intercepta os cliques nas linhas de arquivo da página «Arquivos» nativa na fase de captura (linhas de pasta, o estado não fixado e os demais cliques não são tocados), resolve o endereço `dsh-resource://file/session/<sid>/<path>` e chama diretamente `ctx.sidebarRight.openResource(address, { paneId, revealIfOpened: false })` no painel de visualização, de modo que o painel da árvore nunca pisca. Quando um clique não é interceptado (por exemplo, se o host abre um arquivo por programa), o plugin recorre à via de observação: localiza a aba do host no snapshot de `ctx.sidebarRight.openTabs`, reabre-a com `openResource(..., { replaceTab })` no painel fixado e fecha a cópia do host num `setTimeout` — trocar o layout dentro da mesma notificação trava a superfície.
- Após recarregar ou reiniciar, os dois painéis são restaurados pelo próprio host enquanto a memória do plugin está vazia: antes de abrir um arquivo, o plugin adota o painel que o host já desenhou com `adoptPreviewPane` (lendo apenas a estrutura da página, nunca o armazenamento `dsh.sidebar-right.v1.*`) e registra as abas existentes em `opened`; se os painéis tiverem sido fundidos, ele divide de novo.
- Mostrar arquivos e pastas ocultos: a árvore e o filtro de itens ocultos pertencem ao host, cujo botão de olho fica na barra de pesquisa (`[data-files-show-hidden]`) e cuja escolha fica no `dsh.sidebar-files.workspace-search.v1` do próprio host (por espaço de trabalho). O plugin não guarda cópia: a linha do menu apenas **repassa** um clique — abre a barra de pesquisa se estiver fechada, pressiona o olho e a fecha de novo na mesma tarefa, sem pintar estado intermediário. A marca é lida do `aria-pressed` do olho ou, quando ele não está no DOM, da preferência de espaço de trabalho guardada pelo host; um host sem esse interruptor deixa a linha sem efeito, sem erro.
- Modo de visualização: o `localStorage` guarda `modes[sessionId]` por sessão (o padrão `tabs` nunca é gravado). No modo `tabs`, o plugin lembra as abas de visualização que abriu (`opened`, no máximo 64) para focar apenas as suas; no modo `replace`, aponta `replaceTab` para a aba de visualização atual desse painel, para substituir no mesmo lugar. As duas linhas de modo só aparecem enquanto a árvore está fixada e mantêm o menu aberto ao serem escolhidas.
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

| Sobre & apoio | QR code ampliado no aplicativo |
| --- | --- |
| ![Diálogo «Sobre & apoio»](../images/support.en.png) | ![QR code ampliado](../images/zoom.en.png) |

A mesma entrada existe dentro do plugin: o ícone do cabeçalho da página «Arquivos» → «Sobre & apoio» no menu, com a versão, o QR code do grupo QQ e os códigos de doação; um QR code é ampliado dentro do DSH em vez de abrir o navegador.

## Licença

MIT © 2026 zhangshiping
