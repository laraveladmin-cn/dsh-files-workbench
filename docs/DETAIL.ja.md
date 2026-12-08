<!--LANG_SWITCH-->
[简体中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh.md) · [繁體中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh-Hant.md) · [English](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.en.md) · [العربية](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ar.md) · [Deutsch](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.de.md) · [Español](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.es.md) · [Français](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.fr.md) · [हिन्दी](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.hi.md) · [Bahasa Indonesia](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.id.md) · [Italiano](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.it.md) · **日本語** · [한국어](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ko.md) · [Nederlands](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.nl.md) · [Polski](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pl.md) · [Português](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pt.md) · [Русский](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ru.md) · [ไทย](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.th.md) · [Türkçe](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.tr.md) · [Tiếng Việt](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.vi.md)

![標準の「ワークスペースのファイル」ページのヘッダーに追加された 1 つのワークスペースツリーアイコン（メニューにピン留め・寄付とサポート・プレビューモード）、右ペインには DSH 標準のプレビュータブが 2 つ](images/window.en.png)

**ワークスペースファイルワークベンチ** は、もう一つのファイルブラウザではありません。DeepSeek Harness 標準の「ワークスペースのファイル」ページを拡張します。追加するのはそのページのヘッダー右側の **ワークスペースツリーアイコン** 1 つだけで、そのメニューにはピン留め / ピン留め解除、寄付とサポート、プレビューモードが入っています。ツリーを開くとピンが点灯して右サイドバーが 2 列に分かれ、ファイルをクリックすると DSH 標準のプレビューに引き渡されます。既定ではエディターのようにファイルごとに新しいプレビュータブで開き、ワンクリックで 1 つのタブのその場置き換えに戻せます。パス、更新、検索、VS Code メニューはそのままです。

## 機能

- **標準ページをそのまま拡張**: 「ファイル」ページを置き換えたり描き直したりせず、1 つの入り口アイコンとそのメニューを注入するだけです。
- **開くと同時に固定**: ツリータブが表示されるとピンが点灯し、サイドバーが分割されます（左にツリー、右にプレビュー）。ピンの状態はセッションごとに記憶されます。
- **標準プレビュー**: Markdown レンダリング、構文ハイライト、画像 / PDF / Office はすべてホスト自身のプレビュータイプを使います。プラグインはファイルを読み取ることも変換することもありません。
- **既定ではエディターのように新しいタブ**: クリックしたファイルはそれぞれ新しいプレビュータブで開き、既に開いているタブはそのまま残ります。開いているファイルをクリックしたときは、そのタブにフォーカスするだけです。ホストが用意する初期ページを引き継ぐのは最初のプレビューだけです。
- **必要に応じてその場で置き換え**: アイコンのメニューでプレビューモードの行を **その場でプレビュー** に切り替えると、内容を入れ替える 1 つのプレビュータブに戻ります。このモードでも ⌘/Ctrl クリックなら新しいタブが開きます。モードはセッションごとに記憶されます。
- **ワンクリックで表示**: 固定中はプレビューヘッダーに照準ボタンが表示されます。クリックすると固定ツリーがそのファイルまで展開され、見える位置までスクロールして行全体をハイライトします。折りたたまれたフォルダーは 1 階層ずつ開き、ピン留めを解除するとボタンは消えます。
- **寄付とサポート**: アイコンのメニューの 2 番目の項目「寄付とサポート」でダイアログが開き、どのプラグインのものか（ワークスペースファイルワークベンチ）を示したうえで、QQ グループ、Alipay / WeChat Pay の支援用 QR コード、プラグインのバージョン、GitHub / Gitee リポジトリを表示します。下部の **プラグインの詳細 ›** を押すと、DSH のプラグイン管理ページでこのプラグインのページが開き、有効化・無効化・設定ができます。QR コードはブラウザを開かず DSH 内で拡大されます。
- **19 言語の UI**: DSH の言語設定に追従し、右から左へ書くアラビア語にも対応。ビルド不要、追加の依存関係なし。

## 使い方

1. 右サイドバーを開き、**+** をクリックしてガイドページで **固定ファイルツリー** を選択します。
2. ピンが自動で点灯し、右サイドバーが 2 列に分かれます（すでに 2 列ある場合やスペースが足りない場合はホストの配置ルールに従います）。
3. ツリー内のファイルをクリック → DSH 標準プレビューで開きます（既定では新しいプレビュータブ）。
4. 別のファイルをクリック → 新しいタブが開き、前に開いたタブは残ります。開いているファイルをクリックしたときは、そのタブにフォーカスするだけです。1 つのタブのその場置き換えに戻すには、ヘッダーの**ワークスペースツリーアイコン**のメニューを開き、プレビューモードの行を **その場でプレビュー** に切り替えます（このモードでも ⌘/Ctrl クリックなら新しいタブが開きます）。
5. 固定中はプレビューヘッダーの照準ボタンをクリックすると、固定ツリーがそのファイルまで展開され、行全体がハイライトされます（折りたたまれたフォルダーは 1 階層ずつ開きます）。
6. メニューで **ツリーをピン留め** のチェックを外すと標準の動作に戻ります。もう一度チェックすると再び固定されます。メニューの 2 番目の項目 **寄付とサポート** を選ぶとフィードバック用ダイアログが開きます。

## 安全性とプライバシー

- 読み取り専用: プラグインに書き込み能力はなく、ホストのファイル権限も変更しません。
- ワークスペースのファイル内容は一切読み取りません: ファイルのアドレスを標準プレビューに渡すだけで、ワークスペースと権限のチェックはホストがそのまま行います。
- データの収集・送信は行いません。ピンの状態とプレビュー列の記憶はローカルの `localStorage` にのみ保存されます。

## 互換性

- DSH `>= 0.2.2-rc.5` が必要です。
- ホストの公開されている右サイドバー API のみを使用し、ホストの UI を置き換えたり他のプラグインを妨害したりしません。

## ディスカッションに参加

QQ グループ: **391528810** — スキャンして参加。

[![LaravelAdmin QQ グループの QR コード](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

バージョン 0.8.2 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench)。README の「プロジェクトを支援する」セクションには作者の支援用 QR コードがあります。ファイルページのヘッダーアイコンのメニューにある「寄付とサポート」は同じダイアログを DSH 内で開き、QR コードはそこで拡大表示されます。ダイアログ下部の「プラグインの詳細 ›」を押すと、DSH のプラグイン管理ページでこのプラグインのページが開き、有効化・無効化・設定ができます。
