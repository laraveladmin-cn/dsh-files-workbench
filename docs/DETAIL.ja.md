<!--LANG_SWITCH-->
[简体中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh.md) · [繁體中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh-Hant.md) · [English](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.en.md) · [العربية](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ar.md) · [Deutsch](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.de.md) · [Español](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.es.md) · [Français](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.fr.md) · [हिन्दी](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.hi.md) · [Bahasa Indonesia](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.id.md) · [Italiano](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.it.md) · **日本語** · [한국어](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ko.md) · [Nederlands](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.nl.md) · [Polski](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pl.md) · [Português](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pt.md) · [Русский](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ru.md) · [ไทย](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.th.md) · [Türkçe](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.tr.md) · [Tiếng Việt](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.vi.md)

![スクリーンショット: 左に固定されたディレクトリツリー、右に DSH 標準のコードプレビュー、既定ではファイルごとに 1 タブ](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-pinned.en.webp)

| ② ワークスペースツリーのメニュー | ③ 選択後の右クリック |
| --- | --- |
| ![スクリーンショット: ワークスペースツリーのメニューに固定、新規タブ/その場でのプレビュー、隠しファイルの表示、7 つの機能スイッチ、概要とサポート](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-menu.en.webp) | ![スクリーンショット: コードを選択して右クリックすると、3 項目のメニュー「選択範囲をコピー / 新しい会話に貼り付け / 最近の会話に貼り付け」](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-selection.en.webp) |

| ④ 引用が会話の入力欄に入る | ⑤ サイズ超過ファイルの分割プレビュー |
| --- | --- |
| ![スクリーンショット: コードの引用が会話の入力欄にカプセルとして表示され、下書きのみで自動送信されない](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-chat.en.webp) | ![スクリーンショット: サイズ超過ファイルの分割プレビュー。1 セグメントあたり 256 KiB のみ読み取り、前のセグメント / 次のセグメント / バイト位置へ移動 / このセグメントをコピー](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-segmented.en.webp) |

**ワークスペースファイルワークベンチ** は、もうひとつのファイルブラウザーではありません。DeepSeek Harness 標準の「ファイル」ページそのものを強化します。ページのヘッダーに **ワークスペースツリーのアイコン** を 1 つ追加するだけで、そのメニューには固定・新しいタブでのプレビュー・その場でのプレビュー・隠しファイル/フォルダーを表示・概要とサポートの 5 項目が並びます（プレビュー方式の 2 行は固定中にのみ表示されます）。ツリーを開くとピンが点灯して右サイドバーが 2 つのペインに分かれ、ファイルをクリックすると DSH 標準のプレビューに渡されます。既定ではエディターのようにファイルごとに新しいプレビュータブで開き、ワンクリックで 1 つのタブをその場で置き換える方式にも戻せます。パス・更新・検索・VS Code メニューはそのまま残ります。

## 機能

- **JSON プレビュー（折りたたみと JSON5、既定でオン）**：`.json`/`.jsonc`/`.json5` を折りたたみ可能な JSON ツリーで表示（ルート展開、入れ子コンテナは折りたたみ、すべて展開/折りたたみ）；ソースに切り替えて JSON5 の構文強調表示；厳密 JSON は JSON5 フォールバックを提供；検索・選択・自動更新に対応；メニューでオフにできます。
- **設定ファイルのハイライト（既定でオン）**：`.env.example`・`.env.local`・`.env.production` などの `.env.*` テンプレートと `.gitignore` / `.gitignore.example` を読み取り専用のハイライト表示で開きます（コメント、キー、`=`、値、引用符、`export`、およびコメント・否定 `!`・ディレクトリ `/`・glob・エスケープ）；`.env` はホストのプレビューのままで、`config.example` のような未知の `*.example` はプレーンテキストのままです。メニューの **設定ファイルのハイライト** でオフにできます。
- **ファイル管理（既定でオン）**：ワークスペースツリーのファイル/フォルダー右クリックメニューに **ファイル内を検索…**、**ファイル内を置換…**（フォルダー）、**名前を変更…**、**削除…**（ファイル/フォルダー）を追加します。検索は選択フォルダーを再帰的にたどり、既定で一般的な依存/ビルドフォルダーと `.gitignore` を除外（無視・隠し項目の表示切替可）、大文字小文字・単語単位・正規表現・include/exclude glob に対応し、ファイルごとにグループ化してプレビュー行へジャンプします。置換はまず影響ファイルをプレビューし、ファイルごとにバージョンで保護しつつ改行/BOM を保持します。削除は既定でシステムのごみ箱へ移動し、ごみ箱が使えない場合のみ明示確認付きの完全削除を求めます。名前変更/削除時は開いているプレビュータブを同期します。メニューの **ファイル管理** スイッチで機能全体をオフにできます。
- **コード折りたたみプレビュー（既定でオン）**: JS/TS/JSX/TSX、Python、Java、C/C++、Go、Rust、PHP、Blade テンプレート（`.blade.php`/`.blade`）、CSS/SCSS/Sass/Less、HTML、YAML、SQL、XML、Vue などのコードファイルを既存のプレビュー内で直接折りたたみ/展開できます。ホストの HTML レンダリング表示は「プログラムから開く」で引き続き利用可能。Blade は `@if`、`@foreach`、`@section` などのブロックディレクティブを折りたたみます。メニューの「コード折りたたみプレビュー」スイッチでオフにできます。
- **標準ページを強化**: 「ファイル」ページを置き換えたり描き直したりはせず、入口アイコンとそのメニューだけを注入します。固定行は「固定」と表示し、右側に「固定済み / 未固定」の状態を示します。
- **開けば固定**: ツリータブが表示されるとピンが点灯し、サイドバーが 2 つのペインに分かれます（左がツリー、右がプレビュー）。固定状態はセッションごとに記憶され、手動で解除した状態が勝手に再び有効になることはありません。
- **標準プレビュー**: Markdown のレンダリング、構文ハイライト、画像 / PDF / Office はすべてホスト標準のプレビュー種別で表示されます。プラグインがファイルを読み取ったり内容を変換したりすることはありません。
- **既定はエディターのように新しいタブ**: ファイルをクリックするたびに新しいプレビュータブが開き、それまでのタブはそのまま残ります。開いているファイルをクリックすると、そのタブにフォーカスするだけです。分割時にホストが用意する既定ページを引き継ぐのは最初のプレビューだけです。
- **必要に応じてその場で置き換え**: アイコンのメニューで **その場でプレビュー** を選ぶと、1 つのプレビュータブの中身が切り替わる従来の動作に戻ります（2 行は独立しており、チェックマークが現在のモードを示します。固定中にのみ意味を持ちます）。このモードでも **⌘/Ctrl クリック** で新しいタブを開けます。モードはセッションごとに記憶されます。
- **再読み込み後も動作**: ページを更新したり DSH を再起動すると、ホストが 2 ペインのレイアウトを復元しますが、プラグインのメモリは空です。ファイルを開く前に、プラグインはすでに描画されているペインを採用し（読むのはページ構造だけで、ホストのレイアウト保存領域には一切触れません）、クリックがそのペインに届くようにします。ペインが統合されていた場合は再び分割します。
- **チャットのリンクはプレビューペインに直接開く**: 固定中は、AI との会話からファイルを開くと（行番号への参照を含む）、ツリーペインで一瞬表示されてから移動されるのではなく、プレビューペインに直接開きます。ペインが 1 つしかない場合は、プラグインがそのペインを分割し、新しいペインでファイルを直接開きます。会話内のウェブリンク（HTTP/HTTPS、ホストがブラウザタブとして開くもの）も同様に右側のプレビューペインに開き、左側の固定ツリーを覆うことはありません。
- **隠しファイル/フォルダーを表示**: メニューでチェックすると、ツリーは `.git`、`.trae`、`.DS_Store` のようなドットで始まる隠しファイルとディレクトリをすぐに一覧表示し、チェックを外すとすぐに隠します。これはホストの検索バーにある目のボタンが変更するのと同じ選択です（ワークスペースごとに記憶され、再読み込み後も保持されるため、メニューのチェック状態は常にホストのスイッチと一致します）。
- **ワンクリックで位置を表示**: 固定中はプレビューヘッダーに照準ボタンが表示されます。クリックすると固定したツリーがそのファイルまで展開され、画面内にスクロールして行全体がハイライトされます。折りたたまれたフォルダーは段階的に開きます。固定を解除するとボタンは消えます。
- **選択範囲の操作**: プレビューでテキストを選択して右クリックすると、**選択範囲をコピー**、**新しい会話に貼り付け**、**最近の会話に貼り付け** が使えます（下書きに入るだけで自動送信はされません）。コードとプレーンテキストのプレビューは正確な行・列を引用し、Markdown、PDF、Office のプレビューはファイルパス（PDF/Office はページ範囲も）を引用して行番号は作りません。上限を超えるファイルの**分割プレビュー**は表示中の本文だけを引用します（行番号の欄を含めず、折り返し位置に偽の改行も入れません）。**Excel / CSV / TSV** は DOM 選択を持たないキャンバス描画なので、セルを選んで **⌘/Ctrl+C** でコピーし、タイトルバーの操作グループから `tsv` フェンスの引用として貼り付けてください。新しくコピーしていない場合はファイルパスだけを引用します。HTML（隔離 iframe）と画像は引き続きパスのみの参照で、既定の HTML プレビューは選んだ内容を会話へ渡せません。Web ページにはコミュニティプラグイン **`dsh-builtin-browser`**（`dsh plugin --profile desktop add dsh-builtin-browser`）の導入をおすすめします。
- **概要とサポート**: アイコンメニューの最後の項目は、どのプラグインのものかを示すダイアログを開きます。QQ グループ、作者の Alipay / WeChat 寄付用 QR コード、プラグインバージョン、GitHub / Gitee リポジトリを表示します。下部の **プラグインの詳細 ›** は DSH のプラグイン管理でこのバンドルのページを開き、有効化・無効化・設定ができます。QR コードはブラウザーを開かず DSH 内で比率を保って拡大されます。
- **19 の UI 言語**: 右から左に書くアラビア語も含め、DSH の言語に即座に追従します。配布物は単一の `dist/client.js` で、ビルド工程も追加の実行時依存もありません。

## インストール

- **マーケットプレイス**: DSH のプラグインマーケットで `dsh-files-workbench` を検索し、プラグイン一覧で有効にします。
- **CLI**: `dsh plugin --profile <profile> add dsh-files-workbench`（プロファイルは任意。実行後は DSH を再起動してください）。
- **ローカルフォルダー**: DSH → Plugins → プラグインを追加 → このリポジトリを選択します。または、エージェントに `plugin_manager` の `install_bundle` をこのフォルダーで呼ばせます。
- インストールまたはアップグレードの後は、新しいクライアントバンドルを読み込むために DSH を再起動する（macOS では `Cmd+Q` を押してから再度開く）か、更新（`Cmd+R`）してください。

## 使い方

1. 右サイドバーを開き、上部の **+** をクリックして、ガイドページで標準の **ワークスペースのファイル** カードを選びます（プラグイン独自のカードは追加しません）。
2. ピンが自動的に点灯し、右サイドバーが 2 つのペインに分かれます（すでに 2 ペインある場合やスペースがない場合は、ホストの配置ルールに従います）。
3. ツリーでファイルをクリック → DSH 標準のプレビューで開きます（既定では新しいプレビュータブ）。
4. 別のファイルをクリック → さらにタブが開き、それまでのタブは残ります。開いているファイルをクリックすると、そのタブにフォーカスするだけです。1 つのタブをその場で置き換える方式に戻すには、**ワークスペースツリーのアイコン** のメニューで **その場でプレビュー** を選びます（このモードでも ⌘/Ctrl クリックで新しいタブを開けます）。戻すときは **ファイルごとに新しいタブ** を選びます。
5. 固定中は、プレビューヘッダーの照準ボタンをクリックすると、ツリーがそのファイルまで展開され行全体がハイライトされます（折りたたまれたフォルダーは段階的に開きます）。
6. 隠しファイルも表示したいとき: **ワークスペースツリーアイコン** のメニューを開き、**隠しファイル/フォルダーを表示** にチェックを入れます。ツリーはドットで始まる隠しファイルとディレクトリをすぐに一覧表示します。チェックを外すとフィルターに戻ります。
7. ホストの動作に戻すには、メニューの **固定**（右側に「固定済み」と表示）を選びます。もう一度選ぶと再び固定されます。メニューの最後の項目 **概要とサポート** でフィードバック用ダイアログを開けます。

## 安全性とプライバシー

- 読み取り専用: プラグインに書き込み機能はなく、ホストのファイル権限を変更することもありません。
- ファイルの内容は読み取りません。ファイルのアドレスを標準プレビューに渡すだけで、ワークスペースと権限の確認はホストが行います。
- データの収集やアップロードは行いません。固定状態とプレビュー方式の記憶はローカルの `localStorage` にのみ保存されます。

## 互換性

- DSH `>= 0.2.2-rc.5` が必要です。
- **プラットフォーム**: macOS、Windows、Linux で動作し、DSH が動く環境ならどこでも利用できます。プラグインは純粋なクライアントサイド JavaScript です。ネイティブモジュールも、OS 固有のコードも、追加の実行時依存もありません（ショートカット: macOS では ⌘、Windows と Linux では Ctrl）。
- 公開されている右サイドバー API のみを使用し、ホスト UI を置き換えたり、他のプラグインに干渉したりしません。

## ディスカッションに参加

QQ グループ: **391528810** — スキャンして参加してください。

バージョン 0.15.2 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench)。README の「プロジェクトを支援する」セクションに作者の寄付用 QR コードがあります。ファイルヘッダーのアイコンメニューの **概要とサポート** からも同じダイアログを開け、QR コードはその場で拡大できます。ダイアログ内の **プラグインの詳細 ›** は DSH のプラグイン管理でこのプラグインのページを開き、有効化・無効化・設定を行えます。

## サポート

| 概要とサポート | QR コードをアプリ内で拡大 |
| --- | --- |
| ![概要とサポートのダイアログ](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/support.en.png) | ![拡大表示した QR コード](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/zoom.en.png) |

[![LaravelAdmin QQ グループの QR コード](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

| Alipay | WeChat Pay |
| --- | --- |
| [![Alipay の QR コード](https://www.laraveladmin.cn/dist/img/alipay.jpg)](https://www.laraveladmin.cn/dist/img/alipay.jpg) | [![WeChat Pay の QR コード](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg)](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg) |
