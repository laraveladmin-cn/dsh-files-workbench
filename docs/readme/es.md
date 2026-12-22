# Banco de trabajo de archivos del espacio de trabajo · dsh-files-workbench

**No redibuja la página «Archivos» de DeepSeek Harness: añade un único icono en la propia cabecera de esa página. Su menú contiene cinco elementos: Fijar, Nueva pestaña por archivo, Vista previa en el lugar, Mostrar archivos y carpetas ocultos y Acerca de & apoyo (las dos filas de vista previa solo aparecen mientras el árbol está fijado). Al abrir el árbol se fija y la barra lateral derecha se divide automáticamente; al hacer clic en un archivo se entrega a la vista previa nativa de DSH — por defecto, cada archivo se abre en una pestaña nueva, como en un editor, y con un clic se puede volver al reemplazo en el mismo sitio. Así el árbol nunca se mueve y el renderizado Markdown, el resaltado de sintaxis, las imágenes, los PDF y la vista previa de Office siguen siendo nativos.**

<!--LANG_SWITCH-->
[简体中文](../../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · **Español** · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.24.0 · macOS / Windows / Linux · DSH `>= 0.2.2-rc.5` · MIT

## Qué resuelve

En la página Archivos nativa de DSH, el árbol cede su sitio a la vista previa y el siguiente clic la reemplaza. Mantener «el árbol fijado a un lado y la vista previa nativa siguiéndolo al otro» exige un acoplamiento manual que el siguiente clic deshace.

Este plugin cubre ese hueco sin reemplazar nada:

- **Vista previa JSON (plegado y JSON5, activada por defecto)**: `.json`/`.jsonc`/`.json5` se abren en un árbol JSON plegable (raíz expandida, contenedores anidados plegados, expandir/plegar todo); cambie a código fuente para resaltado JSON5; JSON estricto ofrece alternativa JSON5; búsqueda, selección y actualización automática incluidas; se desactiva en el menú.
- **Resaltado de archivos de configuración (activado por defecto)**: las plantillas `.env.*` como `.env.example`, `.env.local` y `.env.production`, y `.gitignore` / `.gitignore.example`, se abren en una vista de solo lectura con resaltado (comentarios, claves, `=`, valores, comillas y `export`; comentarios, negación `!`, directorio `/`, globs y escapes); `.env` sigue usando la vista previa del host y los nombres `*.example` desconocidos como `config.example` quedan en texto plano; se desactiva con la fila **Resaltado de archivos de configuración** del menú.
- **Gestión de archivos (activado por defecto)**: el menú contextual de archivos/carpetas del árbol de trabajo añade **Buscar en archivos…**, **Reemplazar en archivos…** (carpetas) y **Renombrar…**, **Eliminar…** (archivos y carpetas). La búsqueda recorre la carpeta elegida de forma recursiva y omite por defecto carpetas comunes de dependencias/compilación y `.gitignore` (se pueden mostrar elementos ignorados y ocultos), admite mayúsculas/minúsculas, palabra completa, regex y globs de inclusión/exclusión, agrupa resultados por archivo y salta a la línea de la vista previa; el reemplazo previsualiza primero los archivos afectados, protege cada archivo por versión y conserva saltos de línea/BOM; eliminar mueve a la papelera del sistema por defecto y solo pide una eliminación permanente confirmada cuando la papelera no está disponible; renombrar/eliminar mantiene sincronizadas las pestañas de vista previa abiertas. El interruptor **Gestión de archivos** del menú desactiva toda la función.
- **Vista previa de código plegable (activada por defecto)**: archivos de código como JS/TS/JSX/TSX, Python, Java, C/C++, Go, Rust, PHP, plantillas Blade (`.blade.php`/`.blade`), CSS/SCSS/Sass/Less, HTML, YAML, SQL, XML y Vue se abren directamente en la vista previa existente con plegado y expansión; la vista HTML renderizada del host sigue disponible en «Abrir con»; Blade pliega directivas de bloque como `@if`, `@foreach` y `@section`. Se puede desactivar con el interruptor «Plegado de código» del menú.
- **Página nativa, mejorada**: ruta, actualizar, búsqueda y el menú de VS Code se quedan exactamente donde están; lo único que se añade es un solo **icono de árbol del espacio de trabajo** a la derecha de esa cabecera. Abre un menú de cinco filas: **Fijar** (con la etiqueta de estado «Fijado / Sin fijar» a la derecha), **Nueva pestaña por archivo**, **Vista previa en el lugar** (las dos filas de vista previa muestran con una marca el modo actual y solo aparecen mientras el árbol está fijado), **Mostrar archivos y carpetas ocultos** (al marcarlo, el árbol lista también las entradas ocultas), un separador y **Acerca de & apoyo**. Al elegir una fila el menú permanece abierto, para cambiar varias opciones seguidas.
- **Fijado al abrir**: en cuanto aparece la pestaña del árbol, la fijación se ilumina y la barra lateral derecha se divide en dos paneles: árbol a la izquierda, vista previa a la derecha. El estado de fijación se recuerda por sesión, y una desfijación manual no se vuelve a activar en silencio.
- **Vista previa nativa**: el contenido de los archivos lo renderizan los tipos de vista previa propios de DSH (Markdown, resaltado de sintaxis, imágenes, PDF, Office…). El plugin no lee ningún archivo, no convierte contenido ni pide permisos de escritura.
- **Pestaña nueva por defecto, como en un editor**: cada clic en un archivo abre una nueva pestaña en el panel de vista previa y conserva las anteriores; hacer clic en un archivo ya abierto solo enfoca su pestaña. La página por defecto que el host coloca al dividir solo la asume la primera vista previa.
- **Reemplazo en el mismo sitio a demanda**: elige **Vista previa en el lugar** en el menú del icono para recuperar el comportamiento antiguo — una sola pestaña de vista previa por panel, y al hacer clic en otro archivo se intercambia su contenido. En este modo, **⌘/Ctrl-clic** sigue abriendo una pestaña nueva. El modo se recuerda por sesión y sobrevive a los reinicios.
- **Mostrar archivos y carpetas ocultos**: al marcar **Mostrar archivos y carpetas ocultos** en el menú, el árbol lista al instante los archivos y carpetas ocultos que empiezan por punto, como `.git`, `.trae` y `.DS_Store`; al desmarcarlo se ocultan de nuevo. Es la misma elección que edita el botón del ojo del host en la barra de búsqueda, se guarda por espacio de trabajo y sobrevive a una recarga, así que la marca del menú siempre coincide con ese interruptor.
- **Sigue funcionando tras recargar**: tras actualizar la página o reiniciar DSH, el host restaura la disposición anterior de dos paneles mientras la memoria del plugin está vacía. Antes de abrir un archivo, el plugin adopta el panel de vista previa que el host ya ha dibujado (solo lee la estructura de la página, nunca el almacenamiento de diseño del host), así los clics siguen llegando a ese panel; si los paneles se han fusionado, el siguiente clic los vuelve a dividir.
- **Los enlaces de chat llegan al panel de vista previa**: mientras el árbol está fijado, un archivo abierto desde una conversación de IA (incluidas las referencias con número de línea) va directamente al panel de vista previa en lugar de parpadear primero en el panel del árbol; si solo hay un panel, el plugin lo divide y abre el archivo directamente en el panel nuevo. Los **enlaces web** de la conversación (HTTP/HTTPS, que el host abre como pestaña del navegador) también llegan al panel de vista previa sin tapar el árbol fijado a la izquierda.
- **Acciones sobre la selección**: selecciona texto en la vista previa y haz clic con el botón derecho — **Copiar selección**, **Pegar en una conversación nueva** y **Pegar en la conversación reciente**, una lista plana de tres filas (sin submenú). Al añadir se escriben la ruta del archivo, el rango seleccionado y el texto en el cuadro de la conversación de destino (solo borrador, nunca se envía) y se cambia a esa conversación. Las vistas previas de código y texto plano citan el rango exacto de líneas y columnas; las de Markdown, PDF y Office citan la ruta del archivo (y en PDF/Office el rango de páginas) sin inventar números de línea, y la **vista previa segmentada** de archivos que superan el límite cita solo su texto visible (sin números de margen ni saltos de línea falsos en los cortes duros). **Excel / CSV / TSV** se dibujan en un lienzo sin selección DOM: selecciona las celdas, pulsa **⌘/Ctrl+C** y usa el grupo de acciones de la cabecera de la vista previa para pegar el rango copiado como cita en un bloque `tsv`; sin una copia reciente solo se cita la ruta del archivo. Las imágenes y los binarios siguen citando solo la ruta. Para páginas web, instala el complemento comunitario **`dsh-builtin-browser`** (`dsh plugin --profile desktop add dsh-builtin-browser`) y podrás navegar y citar selecciones de la página; los archivos `.html` locales pueden cambiar a **Abrir con › Código/Texto sin formato** para citas exactas de línea y columna.
- **Mostrar con un clic**: mientras el árbol está fijado, la cabecera de la vista previa incorpora un botón de retícula. Un clic expande el árbol fijado hasta ese archivo, lo desplaza hasta dejarlo visible y resalta toda la fila. Las carpetas plegadas se abren nivel a nivel, el resaltado sigue al archivo cuando se previsualiza otro y el botón desaparece al desfijar.
- **Acerca de & apoyo**: el último elemento del menú del icono abre un diálogo integrado que indica a qué plugin pertenece («Banco de trabajo de archivos del espacio de trabajo»), con el grupo QQ **391528810**, los códigos QR de donación del autor, la versión del plugin y los repositorios de GitHub / Gitee; **Detalles del complemento ›** en la parte inferior abre la página de este plugin en la gestión de plugins de DSH, donde se puede activar, desactivar o configurar; al hacer clic en un QR se amplía dentro de DSH en lugar de abrir un navegador.
- **19 idiomas de interfaz**: los textos siguen el idioma de DSH en tiempo real. El artefacto publicado es un único `dist/client.js`: sin paso de compilación, sin dependencias de ejecución adicionales, JavaScript puro.

## Capturas de pantalla

![Captura: árbol de directorios fijado a la izquierda, vista previa de código nativa de DSH a la derecha, una pestaña por archivo de forma predeterminada](../images/preview-pinned.en.webp)

| ② Menú del árbol | ③ Clic derecho tras seleccionar |
| --- | --- |
| ![Captura: el menú del árbol con Fijar, vista previa en pestaña nueva/en el lugar, mostrar archivos ocultos, siete interruptores de funciones y Acerca de & apoyo](../images/preview-menu.en.webp) | ![Captura: tras seleccionar código, el menú contextual con tres entradas: Copiar selección / Pegar en una conversación nueva / Pegar en la conversación reciente](../images/preview-selection.en.webp) |

| ④ La referencia llega al campo de la conversación | ⑤ Vista por segmentos para archivos sobredimensionados |
| --- | --- |
| ![Captura: la referencia al código aparece como una píldora en el campo de la conversación — solo borrador, nunca se envía sola](../images/preview-chat.en.webp) | ![Captura: vista por segmentos de un archivo sobredimensionado, solo 256 KiB por segmento, con segmento anterior / siguiente / saltar al byte / copiar este segmento](../images/preview-segmented.en.webp) |

**Cómo abrirlo**

| ① Abrir la barra lateral derecha | ② Elegir «Archivos del espacio de trabajo» |
| --- | --- |
| ![Hacer clic en el icono «Abrir la barra lateral derecha» en la esquina superior derecha de la sesión](../images/open.en.png) | ![Elegir la tarjeta nativa «Archivos del espacio de trabajo» en la página «Inicio»; el árbol se fija solo y divide la barra lateral](../images/guide.en.png) |

## Instalación

- **Mercado de plugins / npm**: buscar `dsh-files-workbench` en el mercado de plugins de DSH, o ejecutar `dsh plugin --profile <profile> add dsh-files-workbench` para cualquier perfil, y luego activarlo.
- **Directorio local**: DSH **Plugins** → **Añadir plugin** → elegir este directorio del repositorio; o dejar que el agente ejecute `plugin_manager` `install_bundle` con la ruta absoluta de este directorio.
- **Reiniciar DSH** (macOS `Cmd+Q`, y volver a abrirlo) o recargar la página (`Cmd+R`) para que se cargue el nuevo bundle de cliente.

Desinstalar: quitar el plugin de la lista **Plugins**, o `plugin_manager` `remove_bundle`.

## Uso

1. Abrir la barra lateral derecha, hacer clic en **+** arriba y elegir la tarjeta nativa **Archivos del espacio de trabajo** de la página de guía (el plugin no añade ninguna tarjeta propia; solo mejora esa página nativa).
2. El árbol se abre, la fijación se ilumina automáticamente y la barra lateral derecha se divide en dos paneles (si ya hay dos paneles o no hay espacio, se aplican las reglas de colocación del host y la fijación sigue activa).
3. Hacer clic en un archivo del árbol → la vista previa nativa se abre en el otro panel (por defecto, en una pestaña de vista previa nueva).
4. Hacer clic en otro archivo → se abre otra pestaña y se conservan todas las anteriores; hacer clic en un archivo ya abierto solo lo enfoca. Para volver a «una sola pestaña con reemplazo en el mismo sitio», abre el menú del **icono de árbol del espacio de trabajo** y elige **Vista previa en el lugar** (las dos filas muestran el modo actual con una marca; en ese modo, ⌘/Ctrl-clic sigue abriendo una pestaña nueva). Elige **Nueva pestaña por archivo** para volver.
5. Mientras el árbol está fijado, la cabecera de la vista previa muestra un botón de retícula: al hacer clic, el árbol se expande hasta el archivo que se está previsualizando, se desplaza hasta dejarlo visible y resalta toda la fila (las carpetas plegadas se abren nivel a nivel).
6. Para que también aparezcan los archivos ocultos: abre el menú del **icono de árbol del espacio de trabajo** y marca **Mostrar archivos y carpetas ocultos**; el árbol lista al instante los archivos y carpetas ocultos que empiezan por punto. Al desmarcarlo vuelve el filtro.
7. ¿Quieres recuperar el comportamiento del host? Elige **Fijar** en el menú (muestra «Fijado» a la derecha) para desfijar; vuelve a elegirlo para fijar de nuevo.
8. Comentarios, donaciones o códigos QR: **Acerca de & apoyo**, el último elemento del menú.

## Relación con la página «Archivos» nativa

- **Mejora, no reemplazo**: sin tipo de página propio, sin vista previa dibujada por el plugin y sin lógica de lectura de archivos.
- La única adición visual se reduce a un único icono y su menú en la cabecera de la página nativa; fijar solo organiza el diseño y desfijar devuelve el control al host.
- No se apodera de otras pestañas, no lee el DOM de otros plugins ni cambia los permisos del host o los límites del espacio de trabajo.

## Cómo funciona (para colaboradores)

- Se inyecta un único botón de entrada en la cabecera de la página Archivos nativa mediante `ctx.slots.inject('sidebar.right.tab.files.actions', …)`; ese slot lo declara el paquete nativo files dentro de `FilesBody` y aporta el `absolutePath` por sesión. El botón abre un menú que el propio plugin dibuja (`role="menu"` + `menuitemcheckbox` / `menuitem`).
- El estado de fijación vive solo en `localStorage` (por sesión); al abrir la página Archivos se fija automáticamente una vez, una desfijación manual no se reactiva, y la fila **Fijar** expone su estado mediante `aria-checked` además de la etiqueta «Fijado / Sin fijar».
- Mientras el árbol está fijado, el plugin intercepta los clics en las filas de archivo de la página Archivos nativa en fase de captura (las filas de carpeta, el estado sin fijar y el resto de clics no se tocan), resuelve la dirección `dsh-resource://file/session/<sid>/<path>` y llama directamente a `ctx.sidebarRight.openResource(address, { paneId, revealIfOpened: false })` en el panel de vista previa, de modo que el panel del árbol nunca parpadea. Cuando un clic no se intercepta (por ejemplo, si el host abre un archivo por programa), el plugin recurre a la vía de observación: localiza la pestaña del host en la instantánea de `ctx.sidebarRight.openTabs`, la vuelve a abrir con `openResource(..., { replaceTab })` en el panel fijado y cierra la copia del host en un `setTimeout` — cambiar el diseño dentro de la misma notificación hace que la superficie se bloquee.
- Tras una recarga o un reinicio, los dos paneles son la restauración del propio host mientras la memoria del plugin está vacía: antes de abrir un archivo, el plugin adopta el panel que el host ya ha dibujado con `adoptPreviewPane` (solo lee la estructura de la página, nunca el almacenamiento `dsh.sidebar-right.v1.*`) y registra sus pestañas existentes en `opened`; si los paneles se han fusionado, vuelve a dividirlos.
- Mostrar archivos y carpetas ocultos: el árbol y su filtro de entradas ocultas pertenecen al host, cuyo botón del ojo está en la barra de búsqueda (`[data-files-show-hidden]`) y cuya elección se guarda en el `dsh.sidebar-files.workspace-search.v1` del propio host (por espacio de trabajo). El plugin no guarda ninguna copia: la fila del menú solo **reenvía** un clic — abre la barra de búsqueda si está cerrada, pulsa el ojo y vuelve a cerrarla en la misma tarea, sin pintar ningún estado intermedio. La marca se lee del `aria-pressed` del ojo o, si el ojo no está en el DOM, de la preferencia de espacio de trabajo guardada por el host; si el host no tiene ese interruptor, la fila no hace nada ni da error.
- Modo de vista previa: `localStorage` guarda `modes[sessionId]` por sesión (el valor por defecto `tabs` nunca se escribe). En el modo `tabs`, el plugin recuerda las pestañas de vista previa que ha abierto (`opened`, como máximo 64) para enfocar solo sus propias pestañas; en el modo `replace`, apunta `replaceTab` a la pestaña de vista previa actual de ese panel para reemplazar en el mismo sitio. Las dos filas de modo solo aparecen mientras el árbol está fijado y mantienen el menú abierto al elegirlas.
- La división usa `ctx.sidebarRight.split()` y elimina la pestaña inicial mediante un diff de `openTabs`; el host permite como máximo dos paneles, así que el plugin recurre a la colocación nativa cuando no hay sitio.
- Solo se usan API públicas del host (inyección de `slot`, `openResource` / `split` / `close` / `openTabs` / `mounted`); no se lee ningún contenido de archivo y `remote.workspaceFiles` no es necesario.

## Documentación

- [Índice de documentación](../README.md): punto de entrada a los documentos de requisitos, implementación y publicación
- [Requisitos](../需求文档.md) · [Registro de implementación](../实现记录.md): contrato de comportamiento, criterios de aceptación y pruebas
- [Página de detalle del plugin](../DETAIL.es.md) · [Registro de cambios](../../CHANGELOG.md) · [LICENCIA](../../LICENSE)

## Únete a la conversación

Grupo QQ: **391528810** — escanea para unirte; preguntas, sugerencias o simplemente charlar sobre plugins de DSH son bienvenidos.

[![Código QR del grupo QQ de LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

## Apoya el proyecto

Si el Banco de trabajo de archivos del espacio de trabajo te resulta útil, puedes invitar al autor a un café. Las donaciones son voluntarias y nunca cambian la licencia, las funciones ni las actualizaciones.

| Alipay | WeChat Pay |
| --- | --- |
| [![Código QR de Alipay](https://www.laraveladmin.cn/dist/img/alipay.jpg)](https://www.laraveladmin.cn/dist/img/alipay.jpg) | [![Código QR de WeChat Pay](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg)](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg) |

| Acerca de & apoyo | QR ampliado en la aplicación |
| --- | --- |
| ![Diálogo «Acerca de & apoyo»](../images/support.en.png) | ![Código QR ampliado](../images/zoom.en.png) |

La misma entrada está dentro del plugin: el icono de la cabecera de la página Archivos → **Acerca de & apoyo** en su menú, con la versión, el código QR del grupo QQ y los códigos de donación; un código QR se amplía dentro de DSH en lugar de abrir un navegador.

## Licencia

MIT © 2026 zhangshiping
