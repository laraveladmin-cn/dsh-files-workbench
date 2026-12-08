<!--LANG_SWITCH-->
[简体中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh.md) · [繁體中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh-Hant.md) · [English](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.en.md) · [العربية](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ar.md) · [Deutsch](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.de.md) · **Español** · [Français](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.fr.md) · [हिन्दी](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.hi.md) · [Bahasa Indonesia](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.id.md) · [Italiano](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.it.md) · [日本語](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ja.md) · [한국어](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ko.md) · [Nederlands](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.nl.md) · [Polski](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pl.md) · [Português](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pt.md) · [Русский](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ru.md) · [ไทย](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.th.md) · [Türkçe](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.tr.md) · [Tiếng Việt](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.vi.md)

![La cabecera de la página Archivos nativa recibe los iconos de anclaje y de apoyo; el panel derecho es la vista previa nativa de DSH](images/window.en.png)

**Banco de trabajo de archivos del espacio de trabajo** no es otro explorador de archivos: mejora la propia página «Archivos» de DeepSeek Harness. Solo añade dos iconos a la cabecera de esa página — **📌 anclar** y **♥ acerca de & apoyo**. Abrir el árbol enciende el anclaje y divide la barra lateral derecha en dos paneles; hacer clic en un archivo lo entrega a la vista previa nativa de DSH, y hacer clic en otro archivo reemplaza el contenido en la misma pestaña. La ruta, actualizar, la búsqueda y el menú de VS Code permanecen intactos.

## Funciones

- **Página nativa, mejorada**: la página Archivos no se reemplaza ni se redibuja; solo se inyectan dos iconos.
- **Anclado al abrir**: en cuanto aparece la pestaña del árbol, el anclaje se ilumina y la barra lateral se divide (árbol a la izquierda, vista previa a la derecha); el estado del anclaje se recuerda por sesión.
- **Vista previa nativa**: el renderizado Markdown, el resaltado de sintaxis, las imágenes / PDF / Office usan los tipos de vista previa del propio host; el plugin nunca lee ni convierte el contenido de los archivos.
- **Reemplazo en el mismo sitio**: cada panel conserva una sola pestaña de vista previa, de modo que cambiar de archivo intercambia su contenido sin acumular pestañas ni mover el árbol.
- **Mostrar con un clic**: mientras está anclado, la cabecera de la vista previa ofrece un botón de mira; al hacer clic, expande el árbol anclado hasta ese archivo, lo desplaza a la vista y resalta toda la fila. Las carpetas plegadas se abren nivel a nivel, y al desanclar se oculta el botón.
- **Acerca de & apoyo**: ♥ abre un diálogo que indica a qué plugin pertenece («Banco de trabajo de archivos del espacio de trabajo»), con el grupo QQ, los códigos QR de donación de Alipay / WeChat, la versión del plugin y los repositorios de GitHub / Gitee; **Detalles del complemento ›** en la parte inferior abre la página de este plugin en la gestión de plugins de DSH, donde se puede activar, desactivar o configurar; los códigos QR se amplían dentro de DSH en lugar de abrir un navegador.
- **19 idiomas de interfaz**, siguiendo el idioma de DSH, incluido el árabe de derecha a izquierda; sin paso de compilación, sin dependencias adicionales.

## Uso

1. Abrir la barra lateral derecha, hacer clic en **+** y elegir la tarjeta **Árbol de archivos** de la página de guía.
2. El anclaje se ilumina automáticamente y la barra lateral derecha se divide en dos paneles (si ya hay dos paneles o no hay espacio, se aplican las reglas de colocación del host).
3. Hacer clic en un archivo del árbol → se abre en la vista previa nativa de DSH.
4. Hacer clic en otro archivo → la vista previa se reemplaza en el mismo sitio y el árbol sigue anclado.
5. Mientras está anclado, hacer clic en el botón de mira de la cabecera de la vista previa para expandir el árbol anclado hasta ese archivo y resaltar toda la fila (las carpetas plegadas se abren nivel a nivel).
6. Haz clic en el anclaje para desanclar y recuperar el comportamiento del host; vuelve a hacer clic para anclar de nuevo. ♥ abre «Acerca de & apoyo».

## Seguridad y privacidad

- Solo lectura: el plugin no tiene capacidad de escritura y nunca cambia los permisos de archivos del host.
- Nunca lee el contenido de los archivos: solo entrega las direcciones de archivo a la vista previa nativa, que conserva las comprobaciones de espacio de trabajo y permisos del host.
- No se recopila ni se sube ningún dato; el estado del anclaje y la memoria de los paneles de vista previa viven únicamente en el `localStorage` local.

## Compatibilidad

- Requiere DSH `>= 0.2.2-rc.5`.
- Usa solo las API públicas de la barra lateral derecha; no reemplaza la interfaz del host ni interfiere con otros plugins.

## Únete a la conversación

Grupo QQ: **391528810** — escanea para unirte.

[![Código QR del grupo QQ de LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

Versión 0.7.0 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). La sección «Apoya el proyecto» del README contiene los códigos de donación del autor; ♥ en la cabecera de archivos abre el mismo diálogo dentro de DSH, donde los códigos QR se pueden ampliar en el mismo sitio. «Detalles del complemento ›» en la parte inferior del diálogo abre la página de este plugin en la gestión de plugins de DSH, donde se puede activar, desactivar o configurar.
