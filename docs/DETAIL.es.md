<!--LANG_SWITCH-->
[简体中文](DETAIL.zh.md) · [繁體中文](DETAIL.zh-Hant.md) · [English](DETAIL.en.md) · [العربية](DETAIL.ar.md) · [Deutsch](DETAIL.de.md) · **Español** · [Français](DETAIL.fr.md) · [हिन्दी](DETAIL.hi.md) · [Bahasa Indonesia](DETAIL.id.md) · [Italiano](DETAIL.it.md) · [日本語](DETAIL.ja.md) · [한국어](DETAIL.ko.md) · [Nederlands](DETAIL.nl.md) · [Polski](DETAIL.pl.md) · [Português](DETAIL.pt.md) · [Русский](DETAIL.ru.md) · [ไทย](DETAIL.th.md) · [Türkçe](DETAIL.tr.md) · [Tiếng Việt](DETAIL.vi.md)

![Dos pestañas: el árbol de archivos del espacio de trabajo y la vista previa del código](images/split.en.png)

**Banco de trabajo de archivos del espacio de trabajo** fija una pestaña de árbol «Archivos del espacio de trabajo» en la barra lateral derecha de DSH y mantiene el contenido de los archivos en una pestaña independiente «Vista previa de código». Al hacer clic en un archivo del árbol solo se actualiza la vista previa: la pestaña del árbol nunca se reemplaza. Al hacer clic en el icono de anclar del título de la pestaña del árbol, la barra lateral se divide para que el árbol y la vista previa queden lado a lado. Solo lectura, sin dependencias adicionales y con 19 idiomas de interfaz.

## Funciones

- **Árbol de archivos fijado**: el árbol nativo de directorios del espacio de trabajo como pestaña de página; hacer clic en archivos nunca lo reemplaza.
- **Vista previa en el mismo lugar**: haz clic archivo tras archivo: la misma pestaña de vista previa se actualiza en el mismo lugar en vez de acumularse.
- **Fijar = dividir**: un clic divide la barra lateral y coloca una vista previa vacía en el segundo panel; al desanclar, la vista previa se queda allí para reutilizarla.
- **Solo lectura por diseño**: sin escrituras, renombrados ni borrados; las lecturas pasan por la capacidad `workspaceFiles` del host y permanecen dentro del espacio de trabajo.
- **Sigue el idioma de la interfaz**: textos en 19 idiomas de interfaz, incluida la disposición de derecha a izquierda para el árabe.

## Uso

1. Abre la barra lateral derecha y haz clic en **+** en la parte superior; la guía muestra las tarjetas **Archivos del espacio de trabajo** y **Vista previa de código**.
2. Haz clic en **Archivos del espacio de trabajo** para abrir el árbol y luego haz clic en cualquier archivo para verlo en la pestaña de vista previa.
3. Para verlos lado a lado, haz clic en el icono de anclar a la izquierda del título de la pestaña del árbol; la barra lateral se divide y los siguientes clics en archivos se abren en el panel de vista previa.

## Seguridad y privacidad

- Solo lectura: el plugin no ofrece ninguna capacidad de escritura y no cambia los permisos de archivos del host.
- Las lecturas usan la capacidad del host vinculada a la sesión y nunca leen contenido fuera del espacio de trabajo.
- No se recopila ni se sube nada; el estado de anclaje solo vive en el `localStorage` local.

## Compatibilidad

- Requiere DSH `>= 0.2.2-rc.5`.
- Usa solo las API públicas de la barra lateral derecha del host; no reemplaza la interfaz del host ni interfiere con otros plugins.

## Únete a la discusión

Grupo QQ: **391528810** — escanea para unirte.

[![Código QR del grupo QQ de LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

Si el banco de trabajo te resulta útil, la sección «Apoya el proyecto» del README contiene los códigos QR de donación del autor; el botón ♥ en la barra de título de la pestaña del árbol abre la misma información dentro de DSH.
