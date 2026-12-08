<!--LANG_SWITCH-->
[简体中文](DETAIL.zh.md) · [繁體中文](DETAIL.zh-Hant.md) · [English](DETAIL.en.md) · [العربية](DETAIL.ar.md) · [Deutsch](DETAIL.de.md) · [Español](DETAIL.es.md) · [Français](DETAIL.fr.md) · [हिन्दी](DETAIL.hi.md) · [Bahasa Indonesia](DETAIL.id.md) · [Italiano](DETAIL.it.md) · [日本語](DETAIL.ja.md) · [한국어](DETAIL.ko.md) · [Nederlands](DETAIL.nl.md) · [Polski](DETAIL.pl.md) · **Português** · [Русский](DETAIL.ru.md) · [ไทย](DETAIL.th.md) · [Türkçe](DETAIL.tr.md) · [Tiếng Việt](DETAIL.vi.md)

![Duas abas: a árvore de arquivos do espaço de trabalho e a visualização de código](images/split.en.png)

**Bancada de Arquivos do Espaço de Trabalho** fixa uma aba de árvore "Arquivos do espaço de trabalho" na barra lateral direita do DSH e mantém o conteúdo dos arquivos em uma aba separada "Visualização de código". Clicar em um arquivo na árvore apenas atualiza a visualização — a aba da árvore nunca é substituída. Clicar no ícone de fixar no título da aba da árvore divide a barra lateral para que a árvore e a visualização fiquem lado a lado. Somente leitura, sem dependências extras, com 19 idiomas de interface.

## Recursos

- **Árvore de arquivos fixada**: a árvore nativa de diretórios do espaço de trabalho como aba de página; clicar em arquivos nunca a substitui.
- **Visualização no local**: clique arquivo após arquivo — a mesma aba de visualização é atualizada no local em vez de se acumular.
- **Fixar = dividir**: um clique divide a barra lateral e coloca uma visualização em branco no segundo painel; desafixar mantém a visualização ali para reutilização.
- **Somente leitura por projeto**: sem gravações, renomeações ou exclusões; as leituras passam pela capacidade `workspaceFiles` do host e ficam dentro do espaço de trabalho.
- **Segue o idioma da interface**: textos em 19 idiomas de interface, incluindo o layout da direita para a esquerda para o árabe.

## Uso

1. Abra a barra lateral direita e clique em **+** na parte superior; o guia mostra os cartões **Arquivos do espaço de trabalho** e **Visualização de código**.
2. Clique em **Arquivos do espaço de trabalho** para abrir a árvore e depois em qualquer arquivo para vê-lo na aba de visualização.
3. Para ver lado a lado, clique no ícone de fixar à esquerda do título da aba da árvore; a barra lateral se divide e os próximos cliques em arquivos abrem no painel de visualização.

## Segurança e privacidade

- Somente leitura: o plugin não oferece nenhuma capacidade de escrita e não altera as permissões de arquivos do host.
- As leituras usam a capacidade do host vinculada à sessão e nunca leem conteúdo fora do espaço de trabalho.
- Nada é coletado nem enviado; o estado de fixação fica somente no `localStorage` local.

## Compatibilidade

- Requer DSH `>= 0.2.2-rc.5`.
- Usa apenas as APIs públicas da barra lateral direita do host; não substitui a interface do host nem interfere em outros plugins.

## Participe da discussão

Grupo QQ: **391528810** — escaneie para entrar.

[![Código QR do grupo QQ da LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

Se a bancada ajuda você, a seção "Apoie o projeto" do README traz os códigos QR de doação do autor; o botão ♥ na barra de título da aba da árvore abre as mesmas informações dentro do DSH.
