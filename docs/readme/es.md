# Banco de trabajo de archivos del espacio de trabajo · dsh-files-workbench

**Un plugin para la barra lateral derecha de DeepSeek Harness: una pestaña de árbol «Archivos del espacio de trabajo» anclada de forma permanente. Al abrirla, activa sola su anclaje y divide la barra lateral en dos paneles; al hacer clic en un archivo se abre en la vista previa de archivos nativa de DeepSeek Harness —renderizado Markdown, resaltado de código, imágenes / PDF / Office—, y al hacer clic en otro archivo la vista previa se reemplaza en el mismo lugar mientras el árbol permanece quieto.**

<!--LANG_SWITCH-->
[简体中文](../../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · **Español** · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.4.0 · DSH `>= 0.2.2-rc.5` · MIT

![Árbol de archivos anclado a la izquierda, la vista previa nativa de DSH abriendo un archivo de código a la derecha](../images/window.en.png)

## Qué resuelve

La página Archivos integrada de DSH sí abre una vista previa, pero al elegir otro archivo el árbol cede su sitio y la pestaña de vista previa se reemplaza; una disposición en la que el árbol permanece anclado con una vista previa al lado no es algo que el host ofrezca de serie.

Este plugin hace una sola cosa, y por completo:

- **La pestaña de página «Archivos del espacio de trabajo»** renderiza el árbol de trabajo nativo (carga diferida, iconos y raíz por sesión reutilizados del host).
- **Anclado al abrir**: la pestaña activa sola su anclaje y divide la barra lateral derecha en dos paneles en cuanto aparece: el árbol a la izquierda y espacio para la vista previa a la derecha.
- **Vista previa nativa**: al hacer clic en un archivo se lo entrega a la vista previa de archivos integrada de DSH (Markdown, resaltado de código, imágenes, PDF, Office…). El plugin nunca dibuja su propio visor.
- **Reemplazo en el mismo lugar**: al hacer clic en otro archivo se intercambia el contenido de la pestaña de vista previa nativa, de modo que las pestañas de vista previa nunca se acumulan y el árbol nunca se mueve.

| Entrada de la guía | Acerca de & apoyo |
| --- | --- |
| ![La tarjeta «Árbol de archivos anclado» en la guía de la barra lateral derecha](../images/guide.en.png) | ![Diálogo «Acerca de & apoyo»: grupo QQ, códigos QR de donación, versión y repositorios](../images/support.en.png) |

## Funciones

- **Un árbol de archivos anclado**: el árbol es una pestaña de página real; hacer clic en archivos, vistas previas u otras pestañas nunca lo reemplaza.
- **Anclaje y división automáticos**: abrir la pestaña activa el anclaje y divide la barra lateral; el estado de anclaje se recuerda por sesión y la división se restaura al volver.
- **Vista previa nativa**: el renderizado de archivos se delega a los tipos de vista previa de DeepSeek Harness, así que Markdown, código con resaltado de sintaxis, imágenes, PDF y archivos de Office funcionan todos; el plugin nunca lee los archivos del espacio de trabajo por sí mismo y no tiene acceso de escritura.
- **Actualizaciones en el mismo lugar**: una pestaña de vista previa por panel; cambiar de archivo reemplaza su contenido.
- **Acerca de & apoyo**: el ♥ de la barra de pestañas del árbol abre un diálogo con el grupo QQ, los códigos QR de donación, la versión del plugin y los repositorios de GitHub / Gitee. Los códigos QR se amplían dentro de DSH en lugar de abrir una pestaña del navegador.
- **19 idiomas de interfaz**, según el ajuste de idioma de DSH: chino simplificado, chino tradicional, inglés, japonés, coreano, alemán, francés, español, portugués, ruso, italiano, neerlandés, polaco, turco, indonesio, vietnamita, tailandés, hindi y árabe (dirección RTL correcta).
- **Sin paso de compilación ni dependencias adicionales**: JavaScript puro; el host carga `client.js` directamente.

## Instalación

- **Mercado de plugins**: buscar `dsh-files-workbench`, instalarlo y activarlo. Si el mercado aún no lo ha indexado, usar la instalación local de abajo.
- **Directorio local**: DSH **Plugins** → **Añadir plugin** → elegir este directorio del repositorio; o pedir a un agente que ejecute `plugin_manager` `install_bundle` con la ruta absoluta de este directorio.
- Tras instalar, **reiniciar DSH** (macOS `Cmd+Q` y volver a abrir) o recargar la página (`Cmd+R`) para que se cargue el nuevo bundle de cliente.

Desinstalar: quitar el plugin en la lista **Plugins** o ejecutar `plugin_manager` `remove_bundle`.

## Uso

1. Abrir la barra lateral derecha y hacer clic en **+** en la parte superior de la barra de pestañas.
2. Hacer clic en **Árbol de archivos anclado** en la página de guía: la pestaña se abre, el anclaje se ilumina y la barra lateral se divide en dos paneles.
3. Hacer clic en un archivo del árbol → la vista previa nativa de DeepSeek Harness lo abre a la derecha (renderizado Markdown, resaltado de código…).
4. Hacer clic en otro archivo → la vista previa se reemplaza en el mismo lugar; el árbol sigue anclado.
5. Desanclar: hacer clic en el anclaje del título de la pestaña; volver a hacer clic (o reabrir la pestaña del plugin) para restaurarlo.
6. Comentarios o patrocinio: hacer clic en el ♥ de la barra de pestañas del árbol.

## Cómo está construido (para colaboradores)

- El tipo de pestaña es un **tipo de página** registrado mediante la API pública `ctx.sidebarRightTabs.register()` (no reclama ninguna dirección de recurso); su entrada es la tarjeta de la guía detrás del **+** de la barra lateral derecha.
- El árbol no se redibuja: la página llama a `renderFactorySlot('sidebar.files.navigator', { useTabInfo, page: true, onOpen })` y solo se hace cargo del callback «archivo pulsado».
- La vista previa tampoco se redibuja: el callback entrega la dirección `dsh-resource://file/...` a `ctx.sidebarRight.openResource()`, de modo que el tipo de vista previa del host la renderiza; la pestaña de vista previa se reemplaza mediante `replaceTab`.
- Anclaje automático: al montarse, la pestaña llama a `ctx.sidebarRight.split()` y registra la pestaña semilla del nuevo panel a partir de una instantánea de `openTabs`, así el siguiente clic en un archivo cae de forma natural en ese panel.
- Divisiones, pestañas y vinculación de sesión pasan siempre por las API públicas del host (`openResource` / `split` / `close` / `openTabs` / `mounted`); el plugin nunca reemplaza la interfaz del host, no lee el DOM de otros plugins ni lee el contenido de los archivos por sí mismo.
- El estado de anclaje y la memoria del panel de vista previa se guardan por sesión en `localStorage`; el host no persiste los parámetros de navegación de las pestañas, así que tras reiniciar la vista previa está vacía hasta que se hace clic en un archivo de nuevo.

## Compatibilidad

- Requiere DSH `>= 0.2.2-rc.5` (la base actual).
- Funciona en la barra lateral derecha de DSH Web / escritorio; no toca la barra lateral izquierda, la zona de conversación ni los permisos de archivos.

## Documentación

- [Índice de documentación](../README.md)
- [Documento de requisitos](../需求文档.md) (chino): historias de usuario, FR-01…FR-09, AC-01…AC-22
- [Notas de implementación](../实现记录.md) (chino): correspondencia de requisitos y registro de verificación (M1–M9)
- Páginas de detalle del plugin (19 idiomas): [简体中文](../DETAIL.zh.md) · [English](../DETAIL.en.md) · otros idiomas en `docs/DETAIL.<locale>.md`

## Limitaciones conocidas

- Solo lectura: el plugin no ofrece edición, guardado, creación ni borrado; qué tipos de archivo pueden previsualizarse lo decide la vista previa nativa de DSH.
- La división es una capacidad de DSH: **como máximo dos paneles por sesión**, con los umbrales y anchos propios del host; el plugin no implementa su propio ancho de árbol redimensionable.
- El estado de anclaje se recuerda por sesión, pero el archivo que está en la vista previa no se restaura tras reiniciar (el host no persiste los parámetros de navegación de las pestañas).
- Al actualizar desde 0.3.x (que traía su propia pestaña «Vista previa de código») se cierra automáticamente la antigua pestaña de vista previa, una sola vez.

## Únete a la conversación

¿Preguntas, ideas o simplemente ganas de hablar de plugins de DSH? Únete al grupo QQ de LaravelAdmin: **391528810**.

<a href="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png"><img src="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png" width="280" alt="Código QR del grupo QQ de LaravelAdmin"></a>

## Apoya el proyecto

Si el Banco de trabajo de archivos del espacio de trabajo te resulta útil, puedes invitar al autor a un café. Las donaciones son totalmente voluntarias y **nunca cambian la licencia de código abierto, las funciones ni las actualizaciones**.

<p align="center">
  <a href="https://www.laraveladmin.cn/dist/img/alipay.jpg"><img src="https://www.laraveladmin.cn/dist/img/alipay.jpg" width="200" alt="Código QR de Alipay"></a>
  <a href="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg"><img src="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg" width="200" alt="Código QR de WeChat Pay"></a>
</p>

> El mismo diálogo está dentro del plugin: el ♥ de la barra de pestañas del árbol → «Acerca de & apoyo», con la versión y ambos repositorios. Al hacer clic en un código QR se amplía dentro de DSH.

## Licencia

[MIT](../LICENSE) © 2026 zhangshiping
