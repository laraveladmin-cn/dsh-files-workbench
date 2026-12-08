# Banco de trabajo de archivos del espacio de trabajo · dsh-files-workbench

**Un plugin de DeepSeek Harness para la barra lateral derecha: fija una pestaña de árbol «Archivos del espacio de trabajo» y mantén el contenido de los archivos en una pestaña independiente «Vista previa de código»: al hacer clic en un archivo nunca se reemplaza el árbol, y al fijarlo la barra lateral se divide para que ambos queden lado a lado.**

<!--LANG_SWITCH--> [简体中文](../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · **Español** · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.2.0 · DSH `>= 0.2.2-rc.5` · MIT

![Árbol del espacio de trabajo y vista previa de código lado a lado](../images/window.en.png)

## Qué resuelve

La página «Archivos» integrada de DSH sí abre una pestaña de vista previa, pero al hacer clic en otro archivo del árbol dentro de esa vista previa **se reemplaza la pestaña de vista previa en el mismo lugar**, y no hay ninguna disposición en la que el árbol permanezca fijado con una vista previa al lado. Al leer varios archivos, la pestaña se va sustituyendo continuamente o las pestañas de vista previa se acumulan.

Este plugin hace exactamente dos cosas:

- **Archivos del espacio de trabajo**: una pestaña de página que muestra el árbol nativo del espacio de trabajo (carga diferida, iconos y raíz por sesión reutilizados del host).
- **Vista previa de código**: una pestaña de página que muestra texto en solo lectura. Al hacer clic en un archivo del árbol solo se actualiza esta pestaña de vista previa; la pestaña del árbol se queda donde está.

¿Los quieres lado a lado? Haz clic en el **icono de anclar** a la izquierda del título de la pestaña del árbol: el plugin divide la barra lateral derecha, coloca una vista previa vacía en el otro lado y cada archivo en el que hagas clic después se abre allí.

| Entradas de la guía | Diseño dividido |
| --- | --- |
| ![Las dos tarjetas de la guía de la barra lateral derecha](../images/guide.en.png) | ![Árbol y vista previa lado a lado](../images/split.en.png) |

## Funciones

- **Un árbol de archivos fijado**: el árbol es una auténtica pestaña de página; hacer clic en archivos, vistas previas u otras pestañas nunca lo reemplaza.
- **Vista previa en el mismo lugar**: al hacer clic en otro archivo se sustituye el contenido de la misma pestaña de vista previa en lugar de apilar pestañas.
- **Fijar = dividir**: un clic divide la barra lateral y abre una vista previa vacía en el nuevo panel; al desanclar, la vista previa se queda allí para reutilizarla.
- **Solo lectura por diseño**: sin escrituras, renombrados ni borrados. Las lecturas pasan por la capacidad `workspaceFiles` del host, en solo lectura y limitadas al espacio de trabajo.
- **19 idiomas de interfaz**, siguiendo el ajuste de idioma de DSH: chino simplificado, chino tradicional, inglés, japonés, coreano, alemán, francés, español, portugués, ruso, italiano, neerlandés, polaco, turco, indonesio, vietnamita, tailandés, hindi y árabe (dirección RTL correcta).
- **Sin paso de compilación ni dependencias adicionales**: JavaScript puro; el host carga `client.js` directamente.

## Instalación

- **Mercado de plugins**: busca `dsh-files-workbench`, instálalo y actívalo. Si el mercado aún no lo ha indexado, usa la instalación local de abajo.
- **Directorio local**: DSH **Plugins** → **Añadir plugin** → elige el directorio de este repositorio; o pide a un agente que ejecute `plugin_manager` `install_bundle` con la ruta absoluta de este directorio.
- Tras instalar, **reinicia DSH** (en macOS `Cmd+Q` y vuelve a abrirlo) o recarga la página (`Cmd+R`) para que se cargue el nuevo bundle de cliente.

Desinstalación: quita el plugin de la lista **Plugins** o usa `plugin_manager` `remove_bundle`.

## Uso

1. Abre la barra lateral derecha y haz clic en **+** en la parte superior (o usa la página de guía de un panel vacío).
2. La guía muestra dos tarjetas, **Archivos del espacio de trabajo** y **Vista previa de código**. Haz clic en **Archivos del espacio de trabajo** para abrir el árbol.
3. Haz clic en un archivo del árbol: la pestaña **Vista previa de código** se abre con su contenido. Haz clic en otro archivo y la misma pestaña se actualiza en el mismo lugar; la pestaña del árbol sigue ahí.
4. Para verlos lado a lado, haz clic en el icono de anclar a la izquierda del título de la pestaña del árbol. La barra lateral se divide en dos paneles con el árbol y una vista previa vacía; los archivos en los que hagas clic después se muestran en el panel de vista previa.
5. Desancla haciendo clic de nuevo en el icono de anclar. La vista previa se queda en ese panel y se sigue reutilizando.

## Cómo funciona (para colaboradores)

- Ambos tipos de pestaña se registran como tipos **page** mediante la API pública `ctx.sidebarRightTabs.register()` (no reclaman ninguna dirección de recurso); sus puntos de entrada son las tarjetas de la guía que hay detrás del «+» de la barra lateral.
- El árbol no se reimplementa: la página renderiza `renderFactorySlot('sidebar.files.navigator', { useTabInfo, page: true, onOpen })`, reutiliza la fábrica nativa del árbol y solo se encarga de la devolución de llamada de «archivo pulsado».
- La vista previa lee texto mediante `ctx.remote.workspaceFiles.read(sessionId, path, {}, signal)` (una capacidad del host que devuelve un sobre `ok/error`) y lo muestra como texto plano línea por línea; los archivos que no son UTF-8, son demasiado grandes o están fuera del espacio de trabajo reciben mensajes de error localizados.
- La división, las pestañas y la vinculación de sesión usan todas las API públicas del host (`openTab` / `split` / `close` / `openTabs` / `mounted`). El plugin no reemplaza la interfaz del host ni toca el DOM de otros plugins.
- El estado de anclaje se guarda por sesión en `localStorage`. El host no conserva los parámetros de navegación de las pestañas, así que tras un reinicio la vista previa aparece vacía hasta que vuelvas a hacer clic en un archivo.

## Compatibilidad

- Requiere DSH `>= 0.2.2-rc.5` (base actual).
- Funciona en la barra lateral derecha de DSH Web/escritorio; no modifica la barra lateral izquierda, la zona de conversación ni los permisos de escritura de archivos.

## Documentación

- [Índice de documentación](../README.md) (en chino)
- [Requisitos v0.5](../需求文档.md): historias de usuario, FR-01…FR-07, AC-01…AC-18, riesgos, código esquema.
- [Registro de implementación](../实现记录.md): correspondencia entre requisitos e implementación y verificación estática, de extremo a extremo y con interfaz real (M1–M8).
- Páginas de detalle del plugin (19 idiomas): [English](../DETAIL.en.md) · [简体中文](../DETAIL.zh.md) · el resto en `docs/DETAIL.<locale>.md`
- Todos los README traducidos están en este directorio (`docs/readme/`).

## Limitaciones conocidas

- Texto plano en solo lectura: sin edición, guardado, creación ni borrado, sin resaltado de sintaxis y sin vista previa de imágenes ni de binarios.
- La división es una capacidad nativa de DSH: **como máximo dos paneles por sesión**; los umbrales de división y el ancho de los paneles siguen al host, el plugin no añade su propio arrastre de anchura.
- El estado de anclaje se recuerda por sesión, pero el archivo que se está previsualizando no se restaura al reiniciar (el host no conserva los parámetros de navegación de las pestañas).
- El host no expone ninguna API para «cerrar las demás pestañas de este panel», así que anclar solo cierra las pestañas de vista previa de este plugin y deja intactas las nativas.

## Únete a la discusión

¿Preguntas, ideas o simplemente ganas de hablar de plugins de DSH? Únete al grupo QQ de LaravelAdmin: **391528810**.

<a href="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png"><img src="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png" width="280" alt="Código QR del grupo QQ de LaravelAdmin"></a>

## Apoya el proyecto

Si el banco de trabajo de archivos del espacio de trabajo te resulta útil, puedes invitar al autor a un café. Las donaciones son voluntarias, **nunca cambian la licencia, las funciones ni las actualizaciones** y no desbloquean ningún privilegio.

<p align="center">
  <a href="https://www.laraveladmin.cn/dist/img/alipay.jpg"><img src="https://www.laraveladmin.cn/dist/img/alipay.jpg" width="200" alt="Código QR de Alipay"></a>
  <a href="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg"><img src="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg" width="200" alt="Código QR de WeChat Pay"></a>
</p>

> La misma entrada está disponible en el plugin: el botón ♥ de la barra de título de la pestaña del árbol abre «Acerca de & apoyo».


## Licencia

[MIT](../LICENSE) © 2026 zhangshiping
