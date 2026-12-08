<!--LANG_SWITCH-->
[简体中文](DETAIL.zh.md) · [繁體中文](DETAIL.zh-Hant.md) · [English](DETAIL.en.md) · [العربية](DETAIL.ar.md) · [Deutsch](DETAIL.de.md) · **Español** · [Français](DETAIL.fr.md) · [हिन्दी](DETAIL.hi.md) · [Bahasa Indonesia](DETAIL.id.md) · [Italiano](DETAIL.it.md) · [日本語](DETAIL.ja.md) · [한국어](DETAIL.ko.md) · [Nederlands](DETAIL.nl.md) · [Polski](DETAIL.pl.md) · [Português](DETAIL.pt.md) · [Русский](DETAIL.ru.md) · [ไทย](DETAIL.th.md) · [Türkçe](DETAIL.tr.md) · [Tiếng Việt](DETAIL.vi.md)

![Árbol de archivos anclado a la izquierda, la vista previa nativa de DSH a la derecha](images/window.en.png)

**El Banco de trabajo de archivos del espacio de trabajo** coloca una pestaña de árbol «Archivos del espacio de trabajo» anclada de forma permanente en la barra lateral derecha de DSH. Al abrirla, activa ella misma el anclaje y divide la barra lateral en dos paneles; al hacer clic en un archivo se abre en la vista previa de archivos de DeepSeek Harness (renderizado Markdown, resaltado de código, imágenes, PDF, Office), y al hacer clic en otro archivo la vista previa se reemplaza en el mismo lugar. El árbol nunca se mueve, el plugin nunca dibuja su propio visor y se usan como máximo dos paneles por sesión.

## Funciones

- **Árbol de archivos anclado**: el árbol nativo de directorios del espacio de trabajo como pestaña de página; hacer clic en archivos nunca lo reemplaza.
- **Anclado al abrir**: abrir la pestaña activa el anclaje y divide la barra lateral; el estado de anclaje se recuerda por sesión.
- **Vista previa nativa**: los archivos los renderizan los tipos de vista previa de DeepSeek Harness, así que Markdown, código con resaltado de sintaxis, imágenes, PDF y archivos de Office funcionan sin que el plugin lea ni convierta nada.
- **Actualizaciones en el mismo lugar**: una pestaña de vista previa por panel; al hacer clic en otro archivo se reemplaza su contenido en lugar de apilar pestañas.
- **Acerca de & apoyo**: el ♥ de la barra de pestañas del árbol muestra el grupo QQ, los códigos QR de donación, la versión del plugin y los repositorios de GitHub / Gitee; los códigos QR se amplían dentro de DSH en lugar de abrir una pestaña del navegador.
- **Sigue el idioma de la interfaz**: textos para 19 idiomas de interfaz, incluida la disposición RTL para el árabe.

## Uso

1. Abrir la barra lateral derecha y hacer clic en **+** arriba; la guía muestra la tarjeta **Árbol de archivos anclado**.
2. Hacer clic en ella: la pestaña del árbol se abre, el anclaje se ilumina y la barra lateral se divide en dos paneles.
3. Hacer clic en un archivo del árbol → la vista previa nativa de DSH lo abre en el panel derecho.
4. Hacer clic en otro archivo → la vista previa se reemplaza en el mismo lugar; el árbol sigue anclado.
5. Desanclar con el anclaje del título de la pestaña; volver a hacer clic (o reabrir la pestaña del plugin) para restaurarlo. El ♥ abre «Acerca de & apoyo».

## Seguridad y privacidad

- Solo lectura: el plugin no tiene capacidad de escritura y no modifica los permisos de archivos del host.
- El plugin no lee en absoluto los archivos del espacio de trabajo: las direcciones se entregan a la vista previa del host, que aplica sus comprobaciones habituales de espacio de trabajo y permisos.
- No se recopila ni se sube nada; el estado de anclaje, la memoria del panel de vista previa y el estado del diálogo viven en el `localStorage` local.

## Compatibilidad

- Requiere DSH `>= 0.2.2-rc.5`.
- Usa únicamente las API públicas de la barra lateral derecha del host; no reemplaza la interfaz del host ni interfiere con otros plugins.

## Únete a la conversación

Grupo QQ: **391528810** — escanea para unirte.

[![Código QR del grupo QQ de LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

Versión 0.4.0 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). La sección «Apoya el proyecto» del README contiene los códigos QR de donación del autor; el botón ♥ de la barra de pestañas del árbol abre el mismo diálogo dentro de DSH, donde los códigos QR se amplían en el mismo lugar.
