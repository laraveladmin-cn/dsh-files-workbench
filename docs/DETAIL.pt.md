<!--LANG_SWITCH-->
[简体中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh.md) · [繁體中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh-Hant.md) · [English](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.en.md) · [العربية](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ar.md) · [Deutsch](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.de.md) · [Español](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.es.md) · [Français](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.fr.md) · [हिन्दी](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.hi.md) · [Bahasa Indonesia](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.id.md) · [Italiano](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.it.md) · [日本語](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ja.md) · [한국어](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ko.md) · [Nederlands](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.nl.md) · [Polski](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pl.md) · **Português** · [Русский](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ru.md) · [ไทย](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.th.md) · [Türkçe](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.tr.md) · [Tiếng Việt](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.vi.md)

![O cabeçalho da página «Arquivos» nativa ganha os ícones de fixação e de apoio; o painel direito é a visualização nativa do DSH](images/window.en.png)

**Bancada de Arquivos do Espaço de Trabalho** não é outro navegador de arquivos: aprimora a página «Arquivos» do próprio DeepSeek Harness. Adiciona apenas dois ícones no cabeçalho dessa página — **📌 fixar** e **♥ sobre & apoio**. Abrir a árvore acende a fixação e divide a barra lateral direita em dois painéis; clicar em um arquivo entrega-o à visualização nativa do DSH, e clicar em outro arquivo substitui o conteúdo na mesma aba. Caminho, atualizar, pesquisa e o menu do VS Code permanecem intactos.

## Recursos

- **Página nativa, aprimorada**: a página Arquivos não é substituída nem redesenhada — apenas dois ícones são injetados.
- **Fixada ao abrir**: quando a aba da árvore aparece, a fixação acende e a barra lateral se divide (árvore à esquerda, visualização à direita); o estado da fixação é lembrado por sessão.
- **Visualização nativa**: renderização Markdown, realce de sintaxe, imagens / PDF / Office usam os tipos de visualização do próprio host; o plugin nunca lê nem converte o conteúdo dos arquivos.
- **Substituição no mesmo lugar**: cada painel mantém uma única aba de visualização, então trocar de arquivo substitui seu conteúdo sem acumular abas nem mover a árvore.
- **Mostrar com um clique**: enquanto fixada, o cabeçalho da visualização oferece um botão de mira; ao clicar nele, a árvore fixada se expande até esse arquivo, rola até ficar visível e destaca a linha inteira. As pastas recolhidas abrem nível a nível, e ao desafixar o botão desaparece.
- **Sobre & apoio**: ♥ abre um diálogo que indica a qual plugin pertence («Bancada de Arquivos do Espaço de Trabalho»), com o grupo QQ, os QR codes de doação de Alipay / WeChat, a versão do plugin e os repositórios GitHub / Gitee; **Detalhes do plugin ›** na parte inferior abre a página deste plugin no gerenciamento de plugins do DSH, onde ele pode ser ativado, desativado ou configurado; os QR codes são ampliados dentro do DSH em vez de abrir um navegador.
- **19 idiomas de interface**, seguindo o idioma do DSH, incluindo o árabe da direita para a esquerda; sem etapa de build, sem dependências extras.

## Uso

1. Abra a barra lateral direita, clique em **+** e escolha o cartão **Árvore de arquivos** na página de guia.
2. A fixação acende automaticamente e a barra lateral direita se divide em dois painéis (se já houver dois painéis ou não houver espaço, valem as regras de posicionamento do host).
3. Clique em um arquivo da árvore → ele abre na visualização nativa do DSH.
4. Clique em outro arquivo → a visualização é substituída no mesmo lugar e a árvore continua fixada.
5. Enquanto estiver fixada, clique no botão de mira do cabeçalho da visualização para expandir a árvore fixada até esse arquivo e destacar a linha inteira (as pastas recolhidas abrem nível a nível).
6. Clique na fixação para desafixar e recuperar o comportamento do host; clique de novo para fixar. ♥ abre «Sobre & apoio».

## Segurança e privacidade

- Somente leitura: o plugin não tem capacidade de escrita e nunca altera as permissões de arquivos do host.
- Nunca lê o conteúdo dos arquivos: apenas entrega os endereços de arquivo à visualização nativa, que mantém as verificações de espaço de trabalho e permissões do host.
- Nenhum dado é coletado ou enviado; o estado da fixação e a memória dos painéis de visualização vivem apenas no `localStorage` local.

## Compatibilidade

- Requer DSH `>= 0.2.2-rc.5`.
- Usa apenas as APIs públicas da barra lateral direita; não substitui a interface do host nem interfere em outros plugins.

## Participe da conversa

Grupo QQ: **391528810** — escaneie para entrar.

[![QR code do grupo QQ do LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

Versão 0.7.0 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). A seção «Apoie o projeto» do README tem os códigos de doação do autor; ♥ no cabeçalho de arquivos abre o mesmo diálogo dentro do DSH, onde os QR codes podem ser ampliados no próprio lugar. «Detalhes do plugin ›» na parte inferior do diálogo abre a página deste plugin no gerenciamento de plugins do DSH, onde ele pode ser ativado, desativado ou configurado.
