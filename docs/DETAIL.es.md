<!--LANG_SWITCH-->
[简体中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh.md) · [繁體中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh-Hant.md) · [English](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.en.md) · [العربية](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ar.md) · [Deutsch](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.de.md) · **Español** · [Français](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.fr.md) · [हिन्दी](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.hi.md) · [Bahasa Indonesia](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.id.md) · [Italiano](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.it.md) · [日本語](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ja.md) · [한국어](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ko.md) · [Nederlands](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.nl.md) · [Polski](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pl.md) · [Português](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pt.md) · [Русский](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ru.md) · [ไทย](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.th.md) · [Türkçe](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.tr.md) · [Tiếng Việt](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.vi.md)

![La cabecera de la página Archivos nativa recibe un único icono de árbol del espacio de trabajo, cuyo menú contiene Fijar, los modos de vista previa, mostrar archivos ocultos y otras opciones; el panel derecho muestra dos pestañas de vista previa nativa de DSH](images/window.en.png)

**Banco de trabajo de archivos del espacio de trabajo** no es otro explorador de archivos: mejora la propia página «Archivos» de DeepSeek Harness. Solo añade un único **icono de árbol del espacio de trabajo** a la cabecera de esa página: su menú contiene cinco elementos: Fijar, Nueva pestaña por archivo, Vista previa en el lugar, Mostrar archivos y carpetas ocultos y Acerca de & apoyo (las dos filas de vista previa solo aparecen mientras el árbol está fijado). Abrir el árbol enciende la fijación y divide la barra lateral derecha en dos paneles; hacer clic en un archivo lo entrega a la vista previa nativa de DSH. Por defecto cada archivo se abre en una nueva pestaña de vista previa, como en un editor; un clic permite volver a una única pestaña con reemplazo en el mismo sitio. La ruta, actualizar, la búsqueda y el menú de VS Code permanecen intactos.

## Funciones

- **Página nativa, mejorada**: la página Archivos no se reemplaza ni se redibuja; solo se inyectan un icono de entrada y su menú; la fila **Fijar** muestra a la derecha el estado «Fijado / Sin fijar».
- **Fijado al abrir**: en cuanto aparece la pestaña del árbol, la fijación se ilumina y la barra lateral se divide (árbol a la izquierda, vista previa a la derecha); el estado de fijación se recuerda por sesión y una desfijación manual no se vuelve a activar en silencio.
- **Vista previa nativa**: el renderizado Markdown, el resaltado de sintaxis, las imágenes / PDF / Office usan los tipos de vista previa del propio host; el plugin nunca lee ni convierte el contenido de los archivos.
- **Nueva pestaña por defecto, al estilo de un editor**: cada archivo en el que se hace clic abre una nueva pestaña de vista previa y conserva las ya abiertas; hacer clic en un archivo abierto solo lo enfoca. La página inicial del host solo la ocupa la primera vista previa.
- **Reemplazo en el mismo sitio cuando se quiera**: en el menú del icono, elige **Vista previa en el lugar** para volver a una sola pestaña de vista previa que intercambia su contenido (las dos filas son independientes y una marca muestra el modo actual; solo importan mientras el árbol está fijado); en ese modo, ⌘/Ctrl-clic sigue abriendo una nueva pestaña. El modo se recuerda por sesión.
- **Sigue funcionando tras recargar**: tras actualizar la página o reiniciar DSH, el host restaura los dos paneles mientras la memoria del plugin está vacía; el plugin adopta el panel que el host ya ha dibujado (solo lee la estructura de la página, nunca el almacenamiento de diseño del host), así los clics siguen llegando a ese panel, y vuelve a dividirlos si se han fusionado.
- **Los enlaces del chat llegan al panel de vista previa**: mientras está fijado, al abrir un archivo desde una conversación de IA (incluida una referencia a un número de línea), el archivo se abre directamente en el panel de vista previa en lugar de aparecer un instante en el panel del árbol y luego moverse; si solo existe un panel, el plugin lo divide y abre el archivo directamente en el nuevo panel. Los enlaces web de la conversación (HTTP/HTTPS, que el host abre como pestaña del navegador) también llegan al panel de vista previa sin tapar el árbol fijado a la izquierda.
- **Mostrar archivos y carpetas ocultos**: al marcarlo en el menú, el árbol lista al instante los archivos y carpetas ocultos que empiezan por punto, como `.git`, `.trae` y `.DS_Store`, y al desmarcarlo se ocultan de nuevo; es la misma elección que el botón del ojo del host en la barra de búsqueda (guardada por espacio de trabajo y conservada tras recargar), así que la marca del menú siempre coincide con el interruptor del host.
- **Mostrar con un clic**: mientras está fijado, la cabecera de la vista previa ofrece un botón de mira; al hacer clic, expande el árbol fijado hasta ese archivo, lo desplaza a la vista y resalta toda la fila. Las carpetas plegadas se abren nivel a nivel, y al desfijar se oculta el botón.
- **Acciones sobre la selección**: selecciona texto en la vista previa y haz clic con el botón derecho — **Copiar selección**, **Pegar en una conversación nueva** y **Pegar en la conversación reciente** (solo rellena el borrador, nunca se envía automáticamente); las vistas previas de código y de texto plano citan el rango exacto de líneas y columnas y, desde 0.14.0, también las de Markdown, PDF y Office (con la ruta del archivo y, en PDF/Office, el rango de páginas, sin inventar números de línea); HTML (iframe aislado), Excel (lienzo) e imágenes mantienen el menú contextual predeterminado del host.
- **Acerca de & apoyo**: el último elemento del menú del icono abre un diálogo que indica a qué plugin pertenece, con el grupo QQ, los códigos QR de donación de Alipay / WeChat, la versión del plugin y los repositorios de GitHub / Gitee; **Detalles del complemento ›** en la parte inferior abre la página de este plugin en la gestión de plugins de DSH, donde se puede activar, desactivar o configurar; los códigos QR se amplían proporcionalmente dentro de DSH en lugar de abrir un navegador.
- **19 idiomas de interfaz**, siguiendo el idioma de DSH, incluido el árabe de derecha a izquierda; el artefacto publicado es un único `client.js`: sin paso de compilación, sin dependencias de ejecución adicionales.

## Instalación

- **Mercado de plugins**: buscar `dsh-files-workbench` en el mercado de plugins de DSH y, después, activarlo en la lista **Plugins**.
- **CLI**: `dsh plugin --profile <profile> add dsh-files-workbench` (cualquier perfil; reiniciar DSH después).
- **Directorio local**: DSH → **Plugins** → **Añadir plugin** → elegir este repositorio; o dejar que un agente llame a `install_bundle` de `plugin_manager` con esta carpeta.
- Reiniciar DSH (macOS `Cmd+Q`, y volver a abrirlo) o recargar la página (`Cmd+R`) tras instalar o actualizar para que se cargue el nuevo bundle del cliente.

## Uso

1. Abrir la barra lateral derecha, hacer clic en **+** y elegir la tarjeta nativa **Archivos del espacio de trabajo** de la página de guía (el plugin no añade ninguna tarjeta propia).
2. La fijación se ilumina automáticamente y la barra lateral derecha se divide en dos paneles (si ya hay dos paneles o no hay espacio, se aplican las reglas de colocación del host).
3. Hacer clic en un archivo del árbol → se abre en la vista previa nativa de DSH (en una nueva pestaña de vista previa por defecto).
4. Hacer clic en otro archivo → se abre otra pestaña y las anteriores se conservan; hacer clic en un archivo abierto solo lo enfoca. Para volver a una sola pestaña de vista previa con reemplazo en el mismo sitio, abrir el menú del **icono de árbol del espacio de trabajo** y elegir **Vista previa en el lugar** (en ese modo, ⌘/Ctrl-clic sigue abriendo una nueva pestaña). Elige **Nueva pestaña por archivo** para volver.
5. Mientras está fijado, hacer clic en el botón de mira de la cabecera de la vista previa para expandir el árbol fijado hasta ese archivo y resaltar toda la fila (las carpetas plegadas se abren nivel a nivel).
6. Para que también aparezcan los archivos ocultos: abre el menú del **icono de árbol del espacio de trabajo** y marca **Mostrar archivos y carpetas ocultos**; el árbol lista al instante los archivos y carpetas ocultos que empiezan por punto. Al desmarcarlo vuelve el filtro.
7. Elige **Fijar** en el menú (muestra «Fijado» a la derecha) para devolver el control al host; vuelve a elegirlo para fijar de nuevo. El último elemento del menú — **Acerca de & apoyo** — abre el diálogo de comentarios.

## Seguridad y privacidad

- Solo lectura: el plugin no tiene capacidad de escritura y nunca cambia los permisos de archivos del host.
- Nunca lee el contenido de los archivos: solo entrega las direcciones de archivo a la vista previa nativa, que conserva las comprobaciones de espacio de trabajo y permisos del host.
- No se recopila ni se sube ningún dato; el estado de fijación y la memoria del modo de vista previa viven únicamente en el `localStorage` local.

## Compatibilidad

- Requiere DSH `>= 0.2.2-rc.5`.
- **Plataforma**: funciona en macOS, Windows y Linux dondequiera que se ejecute DSH. El plugin es JavaScript puro del lado del cliente: no tiene módulos nativos, ni código específico del sistema operativo, ni dependencias de ejecución adicionales (atajos: ⌘ en macOS, Ctrl en Windows y Linux).
- Usa solo las API públicas de la barra lateral derecha; no reemplaza la interfaz del host ni interfiere con otros plugins.

## Únete a la conversación

Grupo QQ: **391528810** — escanea para unirte.

[![Código QR del grupo QQ de LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

Versión 0.9.0 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). La sección «Apoya el proyecto» del README contiene los códigos de donación del autor; **Acerca de & apoyo** en el menú del icono de la cabecera de archivos abre el mismo diálogo dentro de DSH, donde los códigos QR se pueden ampliar en el mismo sitio. «Detalles del complemento ›» en la parte inferior del diálogo abre la página de este plugin en la gestión de plugins de DSH, donde se puede activar, desactivar o configurar.
