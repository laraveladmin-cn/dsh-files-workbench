# Bancada de Arquivos do Espaço de Trabalho · dsh-files-workbench

**Um plugin para a barra lateral direita do DeepSeek Harness: uma aba de árvore «Arquivos do espaço de trabalho» fixada permanentemente. Ao abri-la, ela ativa sozinha a fixação e divide a barra lateral em dois painéis; clicar em um arquivo o abre na visualização de arquivos nativa do DeepSeek Harness — renderização Markdown, realce de código, imagens / PDF / Office — e clicar em outro arquivo substitui a visualização no mesmo lugar enquanto a árvore permanece firme.**

<!--LANG_SWITCH-->
[简体中文](../../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · **Português** · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.4.0 · DSH `>= 0.2.2-rc.5` · MIT

![Árvore de arquivos fixada à esquerda, a visualização nativa do DSH abrindo um arquivo de código à direita](../images/window.en.png)

## O que resolve

A página Arquivos integrada do DSH até abre uma visualização, mas quando você escolhe outro arquivo a árvore perde seu lugar e a aba de visualização é substituída; um layout em que a árvore permanece fixada com uma visualização ao lado não é algo que o host ofereça de fábrica.

Este plugin faz uma única coisa, e por completo:

- **A aba de página «Arquivos do espaço de trabalho»** renderiza a árvore nativa do espaço de trabalho (carregamento sob demanda, ícones e raiz por sessão todos reaproveitados do host).
- **Fixada ao abrir**: a aba ativa sozinha a fixação e divide a barra lateral direita em dois painéis assim que aparece — árvore à esquerda, espaço para a visualização à direita.
- **Visualização nativa**: clicar em um arquivo o entrega à visualização de arquivos integrada do DSH (Markdown, realce de código, imagens, PDF, Office…). O plugin nunca desenha seu próprio visualizador.
- **Substituída no mesmo lugar**: clicar em outro arquivo troca o conteúdo da aba de visualização nativa, de modo que as abas de visualização nunca se acumulam e a árvore nunca se move.

| Entrada do guia | Sobre & apoio |
| --- | --- |
| ![O cartão «Árvore de arquivos fixada» no guia da barra lateral direita](../images/guide.en.png) | ![Diálogo «Sobre & apoio»: grupo QQ, QR codes de doação, versão e repositórios](../images/support.en.png) |

## Recursos

- **Uma árvore de arquivos fixada**: a árvore é uma aba de página de verdade — clicar em arquivos, visualizações ou outras abas nunca a substitui.
- **Fixação e divisão automáticas**: abrir a aba ativa a fixação e divide a barra lateral; o estado de fixação é lembrado por sessão e a divisão é restaurada quando você volta.
- **Visualização nativa**: a renderização dos arquivos é delegada aos tipos de visualização do próprio DeepSeek Harness, então Markdown, código com realce de sintaxe, imagens, PDFs e arquivos do Office funcionam; o plugin nunca lê os arquivos do espaço de trabalho por conta própria e não tem acesso de escrita.
- **Atualizações no mesmo lugar**: uma aba de visualização por painel — trocar de arquivo substitui seu conteúdo.
- **Sobre & apoio**: o ♥ na barra de abas da árvore abre um diálogo com o grupo QQ, os QR codes de doação, a versão do plugin e os repositórios no GitHub / Gitee. Os QR codes são ampliados dentro do próprio DSH em vez de abrir uma aba do navegador.
- **19 idiomas de interface**, seguindo a configuração de idioma do DSH: chinês simplificado, chinês tradicional, inglês, japonês, coreano, alemão, francês, espanhol, português, russo, italiano, holandês, polonês, turco, indonésio, vietnamita, tailandês, hindi e árabe (direção RTL correta).
- **Sem etapa de build e sem dependências extras**: JavaScript puro; o host carrega `client.js` diretamente.

## Instalação

- **Mercado de plugins**: procurar `dsh-files-workbench`, instalar e ativar. Se o mercado ainda não o indexou, use a instalação local abaixo.
- **Diretório local**: DSH **Plugins** → **Adicionar plugin** → escolher este diretório do repositório; ou pedir a um agente para executar `plugin_manager` `install_bundle` com o caminho absoluto deste diretório.
- Depois de instalar, **reinicie o DSH** (macOS `Cmd+Q` e abra de novo) ou recarregue a página (`Cmd+R`) para que o novo bundle de cliente seja carregado.

Desinstalar: remover o plugin na lista **Plugins** ou executar `plugin_manager` `remove_bundle`.

## Uso

1. Abra a barra lateral direita e clique no **+** no topo da barra de abas.
2. Clique em **Árvore de arquivos fixada** no guia: a aba abre, a fixação acende e a barra lateral se divide em dois painéis.
3. Clique em um arquivo na árvore → a visualização nativa do DeepSeek Harness o abre à direita (renderização Markdown, realce de código…).
4. Clique em outro arquivo → a visualização é substituída no mesmo lugar; a árvore continua fixada.
5. Desafixar: clique no alfinete do título da aba; clique de novo (ou reabra a aba do plugin) para restaurar.
6. Feedback ou patrocínio: clique no ♥ na barra de abas da árvore.

## Como é construído (para colaboradores)

- O tipo de aba é um **tipo de página** registrado pela API pública `ctx.sidebarRightTabs.register()` (ele não reivindica nenhum endereço de recurso); sua entrada é o cartão do guia atrás do **+** da barra lateral direita.
- A árvore não é redesenhada: a página chama `renderFactorySlot('sidebar.files.navigator', { useTabInfo, page: true, onOpen })` e apenas assume o callback «arquivo clicado».
- A visualização também não é redesenhada: o callback entrega o endereço `dsh-resource://file/...` a `ctx.sidebarRight.openResource()`, para que o tipo de visualização do host o renderize; a aba de visualização é substituída por meio de `replaceTab`.
- Fixação automática: ao montar, a aba chama `ctx.sidebarRight.split()` e registra a aba semente do novo painel a partir de um snapshot de `openTabs`, de modo que o próximo clique em arquivo cai naturalmente nesse painel.
- Divisões, abas e vinculação de sessão passam sempre pelas APIs públicas do host (`openResource` / `split` / `close` / `openTabs` / `mounted`); o plugin nunca substitui a interface do host, não lê o DOM de outros plugins nem lê o conteúdo dos arquivos por conta própria.
- O estado de fixação e a memória do painel de visualização são armazenados por sessão no `localStorage`; o host não persiste os parâmetros de navegação das abas, então após reiniciar a visualização fica vazia até você clicar em um arquivo de novo.

## Compatibilidade

- Requer DSH `>= 0.2.2-rc.5` (a base atual).
- Funciona na barra lateral direita do DSH Web / desktop; não mexe na barra lateral esquerda, na área de conversa nem nas permissões de arquivos.

## Documentação

- [Índice da documentação](../README.md)
- [Documento de requisitos](../需求文档.md) (chinês): histórias de usuário, FR-01…FR-09, AC-01…AC-22
- [Notas de implementação](../实现记录.md) (chinês): mapeamento de requisitos e registro de verificação (M1–M9)
- Páginas de detalhe do plugin (19 idiomas): [简体中文](../DETAIL.zh.md) · [English](../DETAIL.en.md) · os demais idiomas em `docs/DETAIL.<locale>.md`

## Limitações conhecidas

- Somente leitura: o plugin não oferece edição, salvamento, criação nem exclusão; quais tipos de arquivo podem ser visualizados é decidido pela visualização nativa do DSH.
- A divisão é um recurso do DSH: **no máximo dois painéis por sessão**, com os limites e larguras do próprio host; o plugin não implementa sua própria largura de árvore redimensionável.
- O estado de fixação é lembrado por sessão, mas o arquivo que está na visualização não é restaurado após reiniciar (o host não persiste os parâmetros de navegação das abas).
- Ao atualizar de 0.3.x (que trazia sua própria aba «Visualização de código»), a aba de visualização antiga é fechada automaticamente uma única vez.

## Participe da conversa

Perguntas, ideias ou simplesmente vontade de conversar sobre plugins do DSH? Entre no grupo QQ do LaravelAdmin: **391528810**.

<a href="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png"><img src="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png" width="280" alt="QR code do grupo QQ do LaravelAdmin"></a>

## Apoie o projeto

Se a Bancada de Arquivos do Espaço de Trabalho ajuda você, pode pagar um café ao autor. As doações são totalmente voluntárias e **nunca alteram a licença de código aberto, os recursos ou as atualizações**.

<p align="center">
  <a href="https://www.laraveladmin.cn/dist/img/alipay.jpg"><img src="https://www.laraveladmin.cn/dist/img/alipay.jpg" width="200" alt="QR code do Alipay"></a>
  <a href="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg"><img src="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg" width="200" alt="QR code do WeChat Pay"></a>
</p>

> O mesmo diálogo existe dentro do plugin: o ♥ na barra de abas da árvore → «Sobre & apoio», com a versão e os dois repositórios. Clicar em um QR code o amplia dentro do DSH.

## Licença

[MIT](../LICENSE) © 2026 zhangshiping
