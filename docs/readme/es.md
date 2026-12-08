# Banco de trabajo de archivos del espacio de trabajo · dsh-files-workbench

**No redibuja la página «Archivos» de DeepSeek Harness: añade dos iconos en la propia cabecera de esa página — 📌 anclar y ♥ acerca de & apoyo. Al abrir el árbol se ancla y la barra lateral derecha se divide automáticamente; al hacer clic en un archivo se entrega a la vista previa nativa de DSH, y el siguiente clic reemplaza el contenido en el mismo sitio, de modo que el árbol nunca se mueve y el renderizado Markdown, el resaltado de sintaxis, las imágenes, los PDF y la vista previa de Office siguen siendo nativos.**

<!--LANG_SWITCH-->
[简体中文](../../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · **Español** · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.7.0 · DSH `>= 0.2.2-rc.5` · MIT

## Qué resuelve

En la página Archivos nativa de DSH, el árbol cede su sitio a la vista previa y el siguiente clic la reemplaza. Mantener «el árbol anclado a un lado y la vista previa nativa siguiéndolo al otro» exige un acoplamiento manual que el siguiente clic deshace.

Este plugin cubre ese hueco sin reemplazar nada:

- **Página nativa, mejorada**: ruta, actualizar, búsqueda y el menú de VS Code se quedan exactamente donde están; lo único que se añade son un **📌 anclar** (muestra el estado actual) y un icono **♥ acerca de & apoyo** a la derecha de esa cabecera.
- **Anclado al abrir**: en cuanto aparece la pestaña del árbol, el anclaje se ilumina y la barra lateral derecha se divide en dos paneles: árbol a la izquierda, vista previa a la derecha. El estado del anclaje se recuerda por sesión.
- **Vista previa nativa**: el contenido de los archivos lo renderizan los tipos de vista previa propios de DSH (Markdown, resaltado de sintaxis, imágenes, PDF, Office…). El plugin no lee ningún archivo, no convierte contenido ni pide permisos de escritura.
- **Reemplazo en el mismo sitio**: cada panel conserva exactamente una pestaña de vista previa; al hacer clic en otro archivo se intercambia su contenido, sin acumular pestañas y sin mover el árbol.
- **Mostrar con un clic**: mientras el árbol está anclado, la cabecera de la vista previa incorpora un botón de retícula. Un clic expande el árbol anclado hasta ese archivo, lo desplaza hasta dejarlo visible y resalta toda la fila. Las carpetas plegadas se abren nivel a nivel, el resaltado sigue al archivo cuando se previsualiza otro y el botón desaparece al desanclar.
- **Acerca de & apoyo**: ♥ abre un diálogo integrado que indica a qué plugin pertenece («Banco de trabajo de archivos del espacio de trabajo»), con el grupo QQ **391528810**, los códigos QR de donación del autor, la versión del plugin y los repositorios de GitHub / Gitee; **Detalles del complemento ›** en la parte inferior abre la página de este plugin en la gestión de plugins de DSH, donde se puede activar, desactivar o configurar; al hacer clic en un QR se amplía dentro de DSH en lugar de abrir un navegador.
- **19 idiomas de interfaz**, sin paso de compilación, sin dependencias adicionales: JavaScript puro.

## Capturas de pantalla

![Recuadros rojos: la cabecera de la página Archivos nativa recibe el anclaje y el icono de apoyo; el panel derecho es la vista previa nativa de DSH](../images/window.en.png)

> Leyenda: ① los dos iconos añadidos a la cabecera de la página nativa (📌 anclar / ♥ acerca de & apoyo); ② la página «Archivos» nativa, anclada al abrirse; ③ la vista previa nativa de DeepSeek Harness: al hacer clic en un archivo se reemplaza el contenido en el mismo sitio en este panel.

| Acerca de & apoyo | QR ampliado en la aplicación |
| --- | --- |
| ![Diálogo «Acerca de & apoyo»](../images/support.en.png) | ![Código QR ampliado](../images/zoom.en.png) |

**Cómo abrirlo**

| ① Abrir la barra lateral derecha | ② Elegir «Archivos del espacio de trabajo» |
| --- | --- |
| ![Hacer clic en el icono «Abrir la barra lateral derecha» en la esquina superior derecha de la sesión](../images/open.en.png) | ![Elegir la tarjeta «Archivos del espacio de trabajo» en la página «Inicio»; el árbol se ancla solo y divide la barra lateral](../images/guide.en.png) |

## Instalación

- **Mercado de plugins**: buscar `dsh-files-workbench`, instalarlo y activarlo (si el mercado aún no lo ha listado, usar la instalación local de abajo).
- **Directorio local**: DSH **Plugins** → **Añadir plugin** → elegir este directorio del repositorio; o dejar que el agente ejecute `plugin_manager` `install_bundle` con la ruta absoluta de este directorio.
- **Reiniciar DSH** (macOS `Cmd+Q`, y volver a abrirlo) o recargar la página (`Cmd+R`) para que se cargue el nuevo bundle de cliente.

Desinstalar: quitar el plugin de la lista **Plugins**, o `plugin_manager` `remove_bundle`.

## Uso

1. Abrir la barra lateral derecha, hacer clic en **+** arriba y elegir la tarjeta **Árbol de archivos anclado** de la página de guía.
2. El árbol se abre, el anclaje se ilumina automáticamente y la barra lateral derecha se divide en dos paneles (si ya hay dos paneles o no hay espacio, se aplican las reglas de colocación del host y el anclaje sigue activo).
3. Hacer clic en un archivo del árbol → la vista previa nativa se abre en el otro panel.
4. Hacer clic en otro archivo → el contenido de la vista previa se reemplaza en el mismo sitio; el árbol sigue anclado.
5. Mientras el árbol está anclado, la cabecera de la vista previa muestra un botón de retícula: al hacer clic, el árbol se expande hasta el archivo que se está previsualizando, se desplaza hasta dejarlo visible y resalta toda la fila (las carpetas plegadas se abren nivel a nivel).
6. ¿Quieres recuperar el comportamiento del host? Haz clic en el anclaje para desanclar; vuelve a hacer clic para anclar de nuevo.
7. Comentarios, donaciones o códigos QR: hacer clic en ♥ en la cabecera.

## Relación con la página «Archivos» nativa

- **Mejora, no reemplazo**: sin tipo de página propio, sin vista previa dibujada por el plugin y sin lógica de lectura de archivos.
- La única adición visual son los dos iconos en la cabecera de la página nativa; anclar solo organiza el diseño y desanclar devuelve el control al host.
- No se apodera de otras pestañas, no lee el DOM de otros plugins ni cambia los permisos del host o los límites del espacio de trabajo.

## Cómo funciona (para colaboradores)

- Se inyectan dos botones en la cabecera de la página Archivos nativa mediante `ctx.slots.inject('sidebar.right.tab.files.actions', …)`; ese slot lo declara el paquete nativo files dentro de `FilesBody` y aporta el `absolutePath` por sesión.
- El estado del anclaje vive solo en `localStorage` (por sesión); por defecto no está anclado y el icono expone su estado mediante `aria-pressed`.
- El plugin no intercepta el clic nativo: una vez que el host ha abierto la pestaña del archivo, la localiza con la instantánea de `ctx.sidebarRight.openTabs` y llama a `ctx.sidebarRight.openResource(address, { paneId, replaceTab, revealIfOpened: false })` para colocarla en el panel anclado, y luego cierra la copia del host en un `setTimeout`; cambiar el diseño dentro de la misma notificación hace que la superficie se bloquee.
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

La misma entrada está dentro del plugin: ♥ en la cabecera de la página Archivos → «Acerca de & apoyo», con la versión, el código QR del grupo QQ y los códigos de donación; un código QR se amplía dentro de DSH en lugar de abrir un navegador.

## Licencia

MIT © 2026 zhangshiping
