<!--LANG_SWITCH-->
[简体中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh.md) · [繁體中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh-Hant.md) · [English](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.en.md) · [العربية](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ar.md) · [Deutsch](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.de.md) · [Español](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.es.md) · [Français](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.fr.md) · [हिन्दी](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.hi.md) · [Bahasa Indonesia](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.id.md) · [Italiano](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.it.md) · [日本語](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ja.md) · [한국어](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ko.md) · [Nederlands](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.nl.md) · [Polski](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pl.md) · [Português](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pt.md) · **Русский** · [ไทย](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.th.md) · [Türkçe](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.tr.md) · [Tiếng Việt](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.vi.md)

![Иконки закрепления и поддержки, добавленные в заголовок штатной страницы «Файлы рабочей области», и штатный предпросмотр DSH в правой колонке](images/window.en.png)

**Верстак файлов рабочей области** — не ещё один файловый браузер, а расширение штатной страницы «Файлы рабочей области» DeepSeek Harness. В заголовок этой страницы справа добавляются только две иконки: **📌 закрепление** и **♥ о плагине и поддержке**. Открытие дерева включает закрепление, правая панель делится на две колонки, а щелчок по файлу передаёт его штатному предпросмотру DSH; следующий щелчок заменяет содержимое на месте в той же вкладке. Путь, обновление, поиск и меню VS Code остаются как были.

## Возможности

- **Расширение штатной страницы**: страница «Файлы» не заменяется и не перерисовывается — добавляются только две иконки.
- **Открытие сразу закрепляет**: как только вкладка дерева появилась, закрепление включается, а панель делится (дерево слева, предпросмотр справа). Состояние закрепления запоминается для каждой сессии.
- **Штатный предпросмотр**: Markdown, подсветка кода, изображения / PDF / Office — всё обрабатывается собственными типами предпросмотра хоста. Плагин не читает и не преобразует файлы.
- **Замена на месте**: в колонке только одна вкладка предпросмотра. Смена файла заменяет содержимое на месте — вкладки не копятся, дерево не сдвигается.
- **Показ в один клик**: в закреплённом состоянии в заголовке предпросмотра есть кнопка с перекрестием; щелчок по ней разворачивает закреплённое дерево до этого файла, прокручивает его в зону видимости и подсвечивает всю строку. Свёрнутые папки раскрываются уровень за уровнем, а после открепления кнопка исчезает.
- **О плагине и поддержке**: ♥ открывает диалог, который указывает, к какому плагину он относится («Верстак файлов рабочей области»), с группой QQ, QR-кодами для поддержки через Alipay / WeChat Pay, версией плагина и репозиториями GitHub / Gitee; ссылка **Сведения о плагине ›** внизу открывает страницу этого плагина в разделе управления плагинами DSH, где его можно включить, отключить или настроить; QR-код увеличивается внутри DSH, без перехода в браузер.
- **19 языков интерфейса**: следует языковым настройкам DSH, включая арабский с письмом справа налево. Без сборки и без дополнительных зависимостей.

## Использование

1. Откройте правую панель, нажмите **+** и выберите **закреплённое дерево файлов** на странице-руководстве.
2. Закрепление включается автоматически, и правая панель делится на две колонки (если колонок уже две или не хватает места, действуют правила раскладки хоста).
3. Щёлкните файл в дереве → он откроется в штатном предпросмотре DSH.
4. Щёлкните другой файл → предпросмотр заменится на месте, а дерево останется закреплённым.
5. В закреплённом состоянии нажмите кнопку с перекрестием в заголовке предпросмотра, чтобы развернуть закреплённое дерево до этого файла и подсветить всю строку (свёрнутые папки раскрываются уровень за уровнем).
6. Нажмите 📌, чтобы открепить, — вернётся штатное поведение; повторное нажатие снова закрепит дерево. ♥ открывает «О плагине и поддержке».

## Безопасность и конфиденциальность

- Только чтение: у плагина нет возможности записи, и он не меняет права хоста на файлы.
- Содержимое файлов рабочей области не читается вовсе: плагин передаёт адрес файла штатному предпросмотру, а проверку границ и прав по-прежнему выполняет хост.
- Данные не собираются и не передаются. Состояние закрепления и память колонки предпросмотра хранятся только в локальном `localStorage`.

## Совместимость

- Требуется DSH `>= 0.2.2-rc.5`.
- Используются только публичные API правой панели хоста; интерфейс хоста не заменяется, другие плагины не затрагиваются.

## Присоединяйтесь к обсуждению

Группа QQ: **391528810** — отсканируйте QR-код и присоединяйтесь.

[![QR-код группы QQ LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

Версия 0.7.0 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). QR-коды для поддержки автора находятся в разделе README «Поддержите проект». Иконка ♥ в заголовке страницы «Файлы» открывает тот же диалог внутри DSH, где QR-код увеличивается. Ссылка «Сведения о плагине ›» внизу диалога открывает страницу этого плагина в разделе управления плагинами DSH, где его можно включить, отключить или настроить.
