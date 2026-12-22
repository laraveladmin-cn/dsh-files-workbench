<!--LANG_SWITCH-->
[简体中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh.md) · [繁體中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh-Hant.md) · [English](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.en.md) · [العربية](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ar.md) · [Deutsch](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.de.md) · [Español](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.es.md) · [Français](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.fr.md) · [हिन्दी](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.hi.md) · [Bahasa Indonesia](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.id.md) · [Italiano](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.it.md) · [日本語](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ja.md) · [한국어](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ko.md) · [Nederlands](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.nl.md) · [Polski](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pl.md) · **Português** · [Русский](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ru.md) · [ไทย](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.th.md) · [Türkçe](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.tr.md) · [Tiếng Việt](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.vi.md)

![Captura de tela: árvore de diretórios fixada à esquerda, visualização de código nativa do DSH à direita, uma aba por arquivo por padrão](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-pinned.en.webp)

| ② Menu da árvore | ③ Clique com o botão direito após selecionar |
| --- | --- |
| ![Captura de tela: o menu da árvore com Fixar, prévia em nova aba/no lugar, mostrar arquivos ocultos, sete chaves de recursos e Sobre & apoio](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-menu.en.webp) | ![Captura de tela: após selecionar o código, o menu de contexto com três itens — Copiar seleção / Colar em nova conversa / Colar na conversa recente](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-selection.en.webp) |

| ④ A referência entra no campo da conversa | ⑤ Visualização em segmentos para arquivos acima do limite |
| --- | --- |
| ![Captura de tela: a referência ao código aparece como uma cápsula no campo da conversa — apenas rascunho, nunca enviada automaticamente](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-chat.en.webp) | ![Captura de tela: visualização em segmentos de um arquivo acima do limite, apenas 256 KiB por segmento, com segmento anterior / próximo / ir para o byte / copiar este segmento](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-segmented.en.webp) |

**Bancada de Arquivos do Espaço de Trabalho** não é outro navegador de arquivos: aprimora a página «Arquivos» do próprio DeepSeek Harness. Adiciona apenas um **ícone de árvore do espaço de trabalho** no cabeçalho dessa página, cujo menu tem cinco itens: fixar, nova aba por arquivo, prévia no lugar, mostrar arquivos e pastas ocultos e sobre & apoio (as duas linhas de prévia só aparecem enquanto a árvore está fixada). Abrir a árvore acende a fixação e divide a barra lateral direita em dois painéis; clicar em um arquivo entrega-o à visualização nativa do DSH. Por padrão, cada arquivo abre em uma nova aba de visualização, como em um editor; um clique volta para uma única aba com substituição no mesmo lugar. Caminho, atualizar, pesquisa e o menu do VS Code permanecem intactos.

## Recursos

- **Visualização JSON (dobrar e JSON5, ativada por padrão)**: `.json`/`.jsonc`/`.json5` abrem em uma árvore JSON dobrável (raiz expandida, contêineres aninhados recolhidos, expandir/recolher tudo); alterne para código-fonte para realce JSON5; JSON estrito oferece fallback JSON5; busca, seleção e atualização automática suportadas; desative no menu.
- **Realce de arquivos de configuração (ativado por padrão)**: modelos `.env.*` como `.env.example`, `.env.local` e `.env.production`, além de `.gitignore` / `.gitignore.example`, abrem em uma visualização somente leitura com realce (comentários, chaves, `=`, valores, aspas e `export`; comentários, negação `!`, diretório `/`, globs e escapes); `.env` continua na visualização do host e nomes `*.example` desconhecidos como `config.example` ficam em texto simples; desative pela linha **Realce de arquivos de configuração** do menu.
- **Gerenciamento de arquivos (ativado por padrão)**: o menu de contexto de arquivos/pastas da árvore de trabalho adiciona **Localizar em arquivos…**, **Substituir em arquivos…** (pastas) e **Renomear…**, **Excluir…** (arquivos e pastas). A busca percorre a pasta escolhida recursivamente e ignora por padrão pastas comuns de dependências/build e `.gitignore` (itens ignorados e ocultos podem ser exibidos), suporta maiúsculas/minúsculas, palavra inteira, regex e globs de inclusão/exclusão, agrupa resultados por arquivo e salta para a linha da pré-visualização; a substituição pré-visualiza primeiro os arquivos afetados, protege cada arquivo por versão e preserva fins de linha/BOM; excluir move para a lixeira do sistema por padrão e só pede exclusão permanente confirmada quando a lixeira está indisponível; renomear/excluir mantém as abas de pré-visualização abertas em sincronia. O switch **Gerenciamento de arquivos** do menu desliga toda a função.
- **Visualização de código dobrável (ativada por padrão)**: arquivos de código como JS/TS/JSX/TSX, Python, Java, C/C++, Go, Rust, PHP, templates Blade (`.blade.php`/`.blade`), CSS/SCSS/Sass/Less, HTML, YAML, SQL, XML e Vue abrem diretamente na visualização existente com dobrar/expandir; a visualização HTML renderizada do host continua disponível em “Abrir com”; o Blade dobra diretivas de bloco como `@if`, `@foreach` e `@section`. Pode ser desativado no interruptor “Dobrar código” do menu.
- **Página nativa, aprimorada**: a página Arquivos não é substituída nem redesenhada — apenas um ícone de entrada e seu menu são injetados; a linha de fixação mostra «Fixar» com o estado «Fixado / Não fixado» à direita.
- **Fixada ao abrir**: quando a aba da árvore aparece, a fixação acende e a barra lateral se divide (árvore à esquerda, visualização à direita); o estado da fixação é lembrado por sessão, e um desfixar manual não é reativado silenciosamente.
- **Visualização nativa**: renderização Markdown, realce de sintaxe, imagens / PDF / Office usam os tipos de visualização do próprio host; o plugin nunca lê nem converte o conteúdo dos arquivos.
- **Nova aba por padrão, como em um editor**: cada arquivo clicado abre uma nova aba de visualização e mantém as já abertas; clicar em um arquivo aberto apenas o foca. A página inicial fornecida pelo host só é ocupada pela primeira visualização.
- **Substituição no mesmo lugar quando desejado**: escolha **Prévia no lugar** no menu do ícone para voltar a uma única aba de visualização que troca o conteúdo (as duas linhas são independentes e um visto mostra o modo atual; elas só importam enquanto a árvore está fixada); nesse modo, ⌘/Ctrl-clique ainda abre uma nova aba. O modo é lembrado por sessão.
- **Continua funcionando após recarregar**: após atualizar ou reiniciar, o host restaura os dois painéis enquanto a memória do plugin está vazia; o plugin adota o painel já desenhado na página (lendo apenas a estrutura da página, nunca o armazenamento de layout do host), então os cliques continuam caindo nele, e ele divide de novo se os painéis tiverem sido fundidos.
- **Links do chat chegam ao painel de visualização**: enquanto a árvore está fixada, ao abrir um arquivo a partir de uma conversa de IA (incluindo uma referência a um número de linha), o arquivo é aberto diretamente no painel de visualização em vez de piscar primeiro no painel da árvore e só depois ser movido; se houver apenas um painel, o plugin o divide e abre o arquivo diretamente no novo painel. Os links da web de uma conversa (HTTP/HTTPS, abertos pelo host como aba do navegador) também caem no painel de visualização sem cobrir a árvore fixada à esquerda.
- **Mostrar arquivos e pastas ocultos**: ao marcar no menu, a árvore lista na hora os arquivos e pastas ocultos que começam com ponto, como `.git`, `.trae` e `.DS_Store`, e ao desmarcar eles somem na hora; é a mesma escolha do botão de olho do host na barra de pesquisa (lembrada por espaço de trabalho e mantida após recarregar), então a marca do menu sempre corresponde ao interruptor do host.
- **Mostrar com um clique**: enquanto fixada, o cabeçalho da visualização oferece um botão de mira; ao clicar nele, a árvore fixada se expande até esse arquivo, rola até ficar visível e destaca a linha inteira. As pastas recolhidas abrem nível a nível, e ao desafixar o botão desaparece.
- **Ações de seleção**: selecione texto na visualização e clique com o botão direito — **Copiar seleção**, **Colar em nova conversa** e **Colar na conversa recente** (apenas rascunho, nunca enviado automaticamente); as visualizações de código e de texto simples citam o intervalo exato de linhas e colunas e as de Markdown, PDF e Office citam o caminho do arquivo (e, em PDF/Office, o intervalo de páginas) sem inventar números de linha, enquanto a **pré-visualização segmentada** de arquivos acima do limite usa apenas o texto visível (sem números de margem nem quebras de linha falsas nos cortes rígidos). **Excel / CSV / TSV** são desenhados num canvas sem seleção DOM: selecione as células, pressione **⌘/Ctrl+C** e cole o intervalo copiado pelo grupo de ações do cabeçalho como citação em bloco `tsv`; sem cópia recente, apenas o caminho é citado. HTML (iframe isolado) e imagens continuam oferecendo apenas o caminho, e a visualização HTML padrão não leva a seleção para a conversa; para páginas web, recomenda-se o plugin da comunidade **`dsh-builtin-browser`** (`dsh plugin --profile desktop add dsh-builtin-browser`).
- **Sobre & apoio**: o último item do menu do ícone abre um diálogo que indica a qual plugin pertence («Bancada de Arquivos do Espaço de Trabalho»), com o grupo QQ, os QR codes de doação de Alipay / WeChat Pay, a versão do plugin e os repositórios GitHub / Gitee; **Detalhes do plugin ›** na parte inferior abre a página deste plugin no painel **Plugins** do DSH, onde ele pode ser ativado, desativado ou configurado; os QR codes são ampliados dentro do DSH em vez de abrir um navegador.
- **19 idiomas de interface**: os textos seguem o idioma do DSH, incluindo o árabe da direita para a esquerda; o artefato publicado é um único `dist/client.js` — sem etapa de build, sem dependências extras.

## Instalação

- **Mercado de plugins**: procure `dsh-files-workbench` no mercado de plugins do DSH e depois ative-o na lista **Plugins**.
- **CLI**: `dsh plugin --profile <profile> add dsh-files-workbench` (qualquer perfil; reinicie o DSH em seguida).
- **Diretório local**: DSH → **Plugins** → **Adicionar plugin** → escolha este repositório; ou deixe um agente chamar `install_bundle` do `plugin_manager` com esta pasta.
- Reinicie o DSH (macOS `Cmd+Q`, depois abra de novo) ou recarregue a página (`Cmd+R`) após instalar ou atualizar, para que o novo bundle do cliente seja carregado.

## Uso

1. Abra a barra lateral direita, clique em **+** e escolha o cartão nativo **Arquivos do espaço de trabalho** na página de guia (o plugin não adiciona cartão próprio).
2. A fixação acende automaticamente e a barra lateral direita se divide em dois painéis (se já houver dois painéis ou não houver espaço, valem as regras de posicionamento do host).
3. Clique em um arquivo da árvore → ele abre na visualização nativa do DSH (por padrão, em uma nova aba de visualização).
4. Clique em outro arquivo → outra aba abre e as anteriores permanecem; clicar em um arquivo aberto apenas o foca. Para voltar a uma única aba com substituição no mesmo lugar, abra o menu do **ícone de árvore do espaço de trabalho** e escolha **Prévia no lugar** (nesse modo, ⌘/Ctrl-clique ainda abre uma nova aba). Escolha **Nova aba por arquivo** para voltar.
5. Enquanto estiver fixada, clique no botão de mira do cabeçalho da visualização para expandir a árvore fixada até esse arquivo e destacar a linha inteira (as pastas recolhidas abrem nível a nível).
6. Para ver também os arquivos ocultos: abra o menu do **ícone de árvore do espaço de trabalho** e marque **Mostrar arquivos e pastas ocultos**; a árvore lista na hora os arquivos e pastas ocultos que começam com ponto. Desmarque para voltar ao filtro.
7. Escolha **Fixar** no menu (o rótulo à direita mostra «Fixado») para devolver o controle ao host; escolha de novo para fixar outra vez. O último item do menu — **Sobre & apoio** — abre o diálogo de dúvidas.

## Segurança e privacidade

- Somente leitura: o plugin não tem capacidade de escrita e nunca altera as permissões de arquivos do host.
- Nunca lê o conteúdo dos arquivos: apenas entrega os endereços de arquivo à visualização nativa, que mantém as verificações de espaço de trabalho e permissões do host.
- Nenhum dado é coletado ou enviado; o estado da fixação e a memória dos painéis de visualização vivem apenas no `localStorage` local.

## Compatibilidade

- Requer DSH `>= 0.2.2-rc.5`.
- **Plataforma**: funciona em macOS, Windows e Linux onde quer que o DSH seja executado. O plugin é JavaScript puro do lado do cliente: não tem módulos nativos, nem código específico de sistema operacional, nem dependências adicionais de tempo de execução (atalhos: ⌘ no macOS, Ctrl no Windows e Linux).
- Usa apenas as APIs públicas da barra lateral direita; não substitui a interface do host nem interfere em outros plugins.

## Participe da conversa

Grupo QQ: **391528810** — escaneie para entrar.

Versão 0.15.2 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). A seção «Apoie o projeto» do README tem os códigos de doação do autor; **Sobre & apoio** no menu do ícone do cabeçalho de arquivos abre o mesmo diálogo dentro do DSH, onde os QR codes podem ser ampliados no próprio lugar; **Detalhes do plugin ›** no diálogo leva à página deste plugin no painel **Plugins** do DSH, pronta para ativar, desativar ou configurar.

## Apoio

| Sobre & apoio | QR code ampliado no aplicativo |
| --- | --- |
| ![Diálogo «Sobre & apoio»](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/support.en.png) | ![QR code ampliado](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/zoom.en.png) |

[![QR code do grupo QQ do LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

| Alipay | WeChat Pay |
| --- | --- |
| [![QR code do Alipay](https://www.laraveladmin.cn/dist/img/alipay.jpg)](https://www.laraveladmin.cn/dist/img/alipay.jpg) | [![QR code do WeChat Pay](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg)](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg) |
