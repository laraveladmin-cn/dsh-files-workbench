# Çalışma Alanı Dosya Tezgahı · dsh-files-workbench

**DeepSeek Harness'ın “Dosyalar” sayfasını yeniden çizmez — o sayfanın kendi başlık çubuğuna tek bir simge ekler. Bu simgenin menüsünde beş öğe bulunur: sabitle, dosya başına yeni sekme, yerinde önizleme, gizli dosya ve klasörleri göster ve hakkında ve destek (iki önizleme satırı yalnızca sabitlendiğinde görünür). Ağacı açmak onu sabitler ve sağ kenar çubuğunu otomatik olarak ikiye böler; bir dosyaya tıkladığınızda dosya DSH'nin yerleşik önizlemesine devredilir — varsayılan olarak her dosya bir düzenleyicideki gibi yeni bir sekmede açılır ve yerinde değiştirmeye geri dönülebilir. Böylece ağaç hiç yerinden oynamaz ve Markdown işleme, söz dizimi vurgulama, görseller, PDF ve Office önizlemeleri yerleşik kalır.**

<!--LANG_SWITCH-->
[简体中文](../../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · **Türkçe** · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.24.0 · macOS / Windows / Linux · DSH `>= 0.2.2-rc.5` · MIT

## Hangi sorunu çözer

DSH'nin yerleşik “Dosyalar” sayfasında ağaç önizlemeye yer açar ve sonraki tıklama önizlemeyi değiştirir. “Ağaç bir yanda sabit, yerleşik önizleme diğer yanda onu izlesin” düzenini korumak elle yerleştirme gerektirir ve sonraki tıklamayla bozulur.

Bu eklenti, hiçbir şeyin yerini almadan bu boşluğu doldurur:

- **JSON önizlemesi (katlama ve JSON5, varsayılan açık)**: `.json`/`.jsonc`/`.json5` katlanabilir bir JSON ağacında açılır (kök açık, iç içe kapsayıcılar kapalı, tümünü aç/kapat); JSON5 sözdizimi vurgusu için kaynağa geçin; katı `.json` için JSON5 yedeği sunulur; arama, seçim ve otomatik yenileme desteklenir; menüden kapatılabilir.
- **Yapılandırma dosyası vurgulama (varsayılan açık)**: `.env.example`, `.env.local`, `.env.production` gibi `.env.*` şablonları ile `.gitignore` / `.gitignore.example`, salt okunur vurgulamalı görünümde açılır (yorumlar, anahtarlar, `=`, değerler, tırnaklar, `export`; yorumlar, olumsuzlama `!`, dizin `/`, glob'lar ve kaçışlar); `.env` host önizlemesinde kalır ve `config.example` gibi bilinmeyen `*.example` adları düz metin olur; menüdeki **Yapılandırma dosyası vurgulama** satırıyla kapatılır.
- **Dosya yönetimi (varsayılan açık)**: çalışma alanı ağacındaki dosya/klasör sağ tık menüsüne **Dosyalarda ara…**, **Dosyalarda değiştir…** (klasörler) ile **Yeniden adlandır…**, **Sil…** (dosya ve klasörler) eklenir. Arama seçilen klasörü özyinelemeli tarar, yaygın bağımlılık/derleme klasörlerini ve `.gitignore` kurallarını varsayılan atlar (yoksayılan ve gizli öğeler gösterilebilir), büyük/küçük harf, tam kelime, regex ve include/exclude glob destekler, sonuçları dosyaya göre gruplar ve önizleme satırına atlar; değiştirme önce etkilenen dosyaları önizler, her dosyayı sürüm denetimiyle korur ve satır sonları/BOM’u korur; silme varsayılan sistem geri dönüşüm kutusuna taşır ve yalnızca kutu kullanılamıyorsa açık onaylı kalıcı silme ister; yeniden adlandırma/silme açık önizleme sekmelerini eşitler. Menüdeki **Dosya yönetimi** anahtarı tüm özelliği kapatır.
- **Katlanabilir kod önizlemesi (varsayılan olarak açık)**: JS/TS/JSX/TSX, Python, Java, C/C++, Go, Rust, PHP, Blade şablonları (`.blade.php`/`.blade`), CSS/SCSS/Sass/Less, HTML, YAML, SQL, XML ve Vue gibi kod dosyaları mevcut önizlemede doğrudan katlama/açma ile açılır; ana makinenin işlenmiş HTML görünümü «Birlikte aç» altında kullanılabilir kalır; Blade, `@if`, `@foreach` ve `@section` gibi blok yönergelerini katlar. Menüdeki «Kod katlama önizlemesi» anahtarıyla kapatılabilir.
- **Yerleşik sayfa, iyileştirilmiş**: yol, yenile, arama ve VS Code menüsü tam olarak yerinde kalır; eklenen tek şey o başlık çubuğunun sağındaki **çalışma alanı ağacı simgesidir**. Simge beş satırlık bir menü açar — sağında “Sabitlendi / Sabit değil” durum etiketiyle **Sabitle**, **Dosya başına yeni sekme**, **Yerinde önizleme** (iki önizleme satırı geçerli modu onay işaretiyle gösterir ve yalnızca sabitlendiğinde görünür), **Gizli dosya ve klasörleri göster** (seçildiğinde ağaç gizli öğeleri de listeler), bir ayırıcı ve **Hakkında ve destek**. Bir satırı seçmek menüyü açık tutar; böylece art arda birkaç seçenek değiştirebilirsiniz.
- **Açılışta sabit**: ağaç sekmesi göründüğü anda sabitleme iğnesi yanar ve sağ kenar çubuğu iki bölmeye ayrılır — solda ağaç, sağda önizleme. Sabitleme durumu oturum başına hatırlanır ve elle kaldırılan sabitleme kendiliğinden yeniden açılmaz.
- **Yerleşik önizleme**: dosya içeriği DSH'nin kendi önizleme türleriyle oluşturulur (Markdown, söz dizimi vurgulama, görseller, PDF, Office…). Eklenti hiçbir dosyayı okumaz, içeriği dönüştürmez ve yazma izni istemez.
- **Varsayılan olarak yeni sekme, düzenleyici gibi**: her dosya tıklaması önizleme bölmesinde yeni bir sekme açar ve önceki sekmeleri korur; açık bir dosyaya tıklamak yalnızca sekmesine odaklanır. Host'un bölme sırasında yerleştirdiği varsayılan sayfa yalnızca ilk önizleme tarafından devralınır.
- **İstendiğinde yerinde değiştirme**: eski davranışa dönmek için simgenin menüsünde **Yerinde önizleme**'yi seçin — bölme başına tek önizleme sekmesi olur ve başka bir dosyaya tıklamak içeriğini değiştirir. Bu modda **⌘/Ctrl+tıklama** yine yeni sekme açar. Mod oturum başına hatırlanır ve yeniden başlatmalara dayanır.
- **Gizli dosya ve klasörleri göster**: menüde işaretleyin, ağaç `.git`, `.trae` ve `.DS_Store` gibi noktayla başlayan gizli dosya ve dizinleri hemen listeler; işareti kaldırınca yeniden gizlenir. Host'un arama çubuğundaki göz düğmesinin değiştirdiği seçimin aynısıdır; çalışma alanı başına hatırlanır ve yeniden yüklemeden sonra da korunur, bu yüzden menüdeki onay işareti her zaman o anahtarla eşleşir.
- **Yeniden yüklemeden sonra da çalışır**: sayfa yenilendikten veya DSH yeniden başlatıldıktan sonra host önceki iki bölmeli düzeni geri yüklerken eklentinin belleği boştur. Eklenti bir dosyayı açmadan önce host'un hâlihazırda çizdiği önizleme bölmesini benimser (yalnızca sayfa yapısını okur, host'un düzen depolamasına asla dokunmaz); böylece tıklamalar yine o bölmeye gider, bölmeler birleştirilmişse sonraki tıklama onları yeniden ayırır.
- **Sohbet bağlantıları önizleme bölmesine gider**: ağaç sabitken bir AI sohbetinden açılan dosya (satır numarası belirten bağlantılar dahil), önce ağaç bölmesinde bir an görünüp oradan taşınmak yerine doğrudan önizleme bölmesine gider; yalnızca tek bölme varsa eklenti onu böler ve dosyayı doğrudan yeni bölmede açar. Sohbetteki **web bağlantıları** (HTTP/HTTPS, host tarafından tarayıcı sekmesi olarak açılır) da soldaki sabit ağacı örtmeden önizleme bölmesine düşer.
- **Seçim eylemleri**: önizlemede metin seçip sağ tıklayın — **Seçimi kopyala**, **Yeni konuşmaya yapıştır** ve **Son konuşmaya yapıştır**, alt menüsü olmayan üç satırlık tek bir liste. Eklendiğinde dosya yolu, seçilen aralık ve metin hedef konuşmanın giriş alanına yazılır (yalnızca taslak, asla otomatik gönderilmez) ve o konuşmaya geçilir. Kod ve düz metin önizlemeleri tam satır/sütun aralığını belirtir; Markdown, PDF ve Office önizlemeleri dosya yolunu (PDF/Office için sayfa aralığını da) belirtir ve satır numarası uydurmaz; sınırı aşan dosyaların **bölümlü önizlemesi** yalnızca görünen metni alıntılar (kenar çubuğu numaraları yok, sert kesimlerde sahte satır sonları yok). **Excel / CSV / TSV** DOM seçimi olmayan bir canvas üzerine çizilir: hücreleri seçin, **⌘/Ctrl+C** tuşlarına basın, ardından önizleme başlığındaki eylem grubundan kopyalanan aralığı `tsv` çitli alıntı olarak yapıştırın; yeni bir kopya yoksa yalnızca dosya yolu alıntılanır. Görsel ve ikili dosya önizlemeleri yine yalnızca yolu alıntılar. Web sayfaları için sayfaları gezip seçimleri alıntılamak üzere topluluk eklentisi **`dsh-builtin-browser`** (`dsh plugin --profile desktop add dsh-builtin-browser`) önerilir; yerel `.html` dosyaları **Birlikte aç › Kod/Düz metin** ile tam satır/sütun alıntıları verebilir.
- **Tek tıklamayla göster**: ağaç sabitken önizleme başlık çubuğuna bir nişangâh düğmesi eklenir. Tek tıklama, sabitlenmiş ağacı o dosyaya kadar açar, görünür alana kaydırır ve satırın tamamını vurgular. Katlanmış klasörler seviye seviye açılır, başka bir dosya önizlendiğinde vurgu onu takip eder ve sabitleme kaldırıldığında düğme gizlenir.
- **Hakkında ve destek**: simgenin menüsündeki son öğe, hangi eklentiye ait olduğunu belirten yerleşik bir iletişim kutusu açar; kutuda QQ grubu **391528810**, yazarın bağış QR kodları, eklenti sürümü ve GitHub / Gitee depoları yer alır; alttaki **Eklenti ayrıntıları ›** bağlantısı bu eklentinin sayfasını DSH'nin **Plugins** panelinde açar; buradan etkinleştirebilir, devre dışı bırakabilir veya yapılandırabilirsiniz; bir QR koda tıklandığında tarayıcı açılmak yerine DSH içinde büyütülür.
- **19 arayüz dili**: ifadeler DSH dilini canlı olarak izler. Yayımlanan ürün tek bir `dist/client.js` dosyasıdır — derleme adımı yok, ek çalışma zamanı bağımlılığı yok; saf JavaScript.

## Ekran görüntüleri

![Ekran görüntüsü: solda sabitlenmiş dizin ağacı, sağda DSH'nin yerleşik kod önizlemesi, varsayılan olarak dosya başına bir sekme](../images/preview-pinned.en.webp)

| ② Çalışma alanı ağacı menüsü | ③ Seçimden sonra sağ tıklama |
| --- | --- |
| ![Ekran görüntüsü: çalışma alanı ağacı menüsünde sabitle, yeni sekmede/yerinde önizleme, gizli dosyaları göster, yedi özellik anahtarı ve Hakkında ve destek](../images/preview-menu.en.webp) | ![Ekran görüntüsü: kod seçildikten sonra sağ tık menüsünde üç satır — Seçimi kopyala / Yeni konuşmaya yapıştır / Son konuşmaya yapıştır](../images/preview-selection.en.webp) |

| ④ Başvuru sohbet giriş alanına ulaşır | ⑤ Sınırı aşan dosyalar için bölümlü önizleme |
| --- | --- |
| ![Ekran görüntüsü: kod başvurusu sohbet giriş alanında bir kapsül olarak görünür — yalnızca taslak, otomatik gönderilmez](../images/preview-chat.en.webp) | ![Ekran görüntüsü: sınırı aşan dosyanın bölümlü önizlemesi, bölüm başına yalnızca 256 KiB, önceki/sonraki bölüm, bayta git ve bu bölümü kopyala](../images/preview-segmented.en.webp) |

**Nasıl açılır**

| ① Sağ kenar çubuğunu açın | ② “Çalışma alanı dosyaları”nı seçin |
| --- | --- |
| ![Oturumun sağ üst köşesindeki “Sağ kenar çubuğunu aç” simgesine tıklayın](../images/open.en.png) | ![Başlangıç sayfasındaki yerleşik “Çalışma alanı dosyaları” kartını seçin; ağaç kendiliğinden sabitlenir ve kenar çubuğunu böler](../images/guide.en.png) |

## Kurulum

- **Eklenti mağazası / npm**: DSH eklenti mağazasında `dsh-files-workbench` araması yapın ya da herhangi bir profil için `dsh plugin --profile <profile> add dsh-files-workbench` çalıştırın, ardından etkinleştirin.
- **Yerel dizin**: DSH **Plugins** → **Add plugin** → bu depo dizinini seçin; ya da aracın bu dizinin mutlak yoluyla `plugin_manager` `install_bundle` çalıştırmasına izin verin.
- **DSH'yi yeniden başlatın** (macOS'ta `Cmd+Q`, ardından yeniden açın) veya yeni istemci paketinin yüklenmesi için sayfayı yenileyin (`Cmd+R`).

Kaldırma: eklentiyi **Plugins** listesinden çıkarın veya `plugin_manager` `remove_bundle` kullanın.

## Kullanım

1. Sağ kenar çubuğunu açın, üstteki **+** düğmesine tıklayın ve kılavuz sayfasındaki yerleşik **Çalışma alanı dosyaları** kartını seçin (eklenti kendi kartını eklemez; yalnızca bu yerleşik sayfayı iyileştirir).
2. Ağaç açılır, sabitleme iğnesi otomatik yanar ve sağ kenar çubuğu iki bölmeye ayrılır (zaten iki bölme varsa veya yer yoksa host'un yerleştirme kuralları geçerli olur ve iğne açık kalır).
3. Ağaçtaki bir dosyaya tıklayın → yerleşik önizleme diğer bölmede açılır (varsayılan olarak yeni bir önizleme sekmesinde).
4. Başka bir dosyaya tıklayın → yeni bir sekme açılır ve önceki sekmeler kalır; açık bir dosyaya tıklamak yalnızca ona odaklanır. Tek sekmede yerinde değiştirmeye dönmek için **çalışma alanı ağacı simgesinin** menüsünü açıp **Yerinde önizleme**'yi seçin (iki satır geçerli modu onay işaretiyle gösterir; bu modda ⌘/Ctrl+tıklama yine yeni sekme açar). Geri dönmek için **Dosya başına yeni sekme**'yi seçin.
5. Ağaç sabitken önizleme başlık çubuğu bir nişangâh düğmesi gösterir: o anda önizlenen dosyaya kadar ağacı açmak, görünür alana kaydırmak ve satırın tamamını vurgulamak için tıklayın (katlanmış klasörler seviye seviye açılır).
6. Gizli dosyaların da görünmesi için: **çalışma alanı ağacı simgesinin** menüsünü açın ve **Gizli dosya ve klasörleri göster** seçeneğini işaretleyin; ağaç noktayla başlayan gizli dosya ve dizinleri hemen listeler. İşareti kaldırınca filtre geri gelir.
7. Kontrolü host'a bırakmak için menüden **Sabitle**'yi seçin (sağında “Sabitlendi” yazar); yeniden sabitlemek için tekrar seçin.
8. Geri bildirim, bağış veya QR kodlar: menüdeki son öğe olan **Hakkında ve destek**.

## Yerleşik “Dosyalar” sayfasıyla ilişkisi

- **Değiştirme değil, iyileştirme**: kendi sayfa türü yok, elle çizilmiş önizleyici yok, dosya okuma mantığı yok.
- Tek görsel ekleme, yerleşik sayfanın başlık çubuğundaki tek simge ve onun menüsüdür; sabitleme yalnızca düzeni düzenler, sabitlemeyi kaldırmak denetimi tamamen host'a bırakır.
- Diğer sekmeleri devralmaz, diğer eklentilerin DOM'unu okumaz, host izinlerini veya çalışma alanı sınırlarını değiştirmez.

## Nasıl çalışır (katkıda bulunanlar için)

- Yerleşik dosyalar başlık çubuğuna `ctx.slots.inject('sidebar.right.tab.files.actions', …)` aracılığıyla tek bir giriş düğmesi enjekte edilir — bu slot, yerleşik dosyalar paketi tarafından `FilesBody` içinde bildirilir ve oturum başına `absolutePath` taşır. Düğme, eklentinin kendi çizdiği bir menüyü açar (`role="menu"` + `menuitemcheckbox` / `menuitem`).
- Sabitleme durumu yalnızca `localStorage`'da (oturum başına) yaşar; dosyalar sayfası açıldığında otomatik olarak bir kez sabitlenir, elle kaldırılan sabitleme yeniden açılmaz ve **Sabitle** satırı durumunu `aria-checked` ile birlikte “Sabitlendi / Sabit değil” etiketiyle bildirir.
- Ağaç sabitken eklenti, yerleşik “Dosyalar” sayfasındaki dosya satırlarına yapılan tıklamaları yakalama aşamasında yakalar (klasör satırları, sabit olmayan durum ve diğer tıklamalar etkilenmez), `dsh-resource://file/session/<sid>/<path>` adresini çözer ve `ctx.sidebarRight.openResource(address, { paneId, revealIfOpened: false })` çağrısını doğrudan önizleme bölmesine yapar; böylece ağacın bölmesi hiç titremez. Tıklama yakalanmadığında (örneğin host bir dosyayı programatik olarak açtığında) eklenti gözlem yoluna geri döner: host'un sekmesini `ctx.sidebarRight.openTabs` anlık görüntüsünde bulur, `openResource(..., { replaceTab })` ile sabitlenmiş bölmede yeniden açar ve host'un kopyasını bir `setTimeout` içinde kapatır — düzeni aynı bildirim içinde değiştirmek yüzeyi çökertir.
- Yeniden yükleme veya yeniden başlatmadan sonra iki bölme host'un kendi geri yüklemesidir ve eklenti belleği boştur: eklenti bir dosyayı açmadan önce host'un hâlihazırda çizdiği bölmeyi `adoptPreviewPane` ile benimser (yalnızca sayfa yapısını okur, `dsh.sidebar-right.v1.*` depolamasına asla dokunmaz) ve mevcut sekmelerini `opened` içine kaydeder; bölmeler birleştirilmişse yeniden ayırır.
- Gizli dosya ve klasörleri göster: ağaç ve gizli öğe filtresi host'a aittir; host'un göz düğmesi arama çubuğundadır (`[data-files-show-hidden]`) ve seçim host'un kendi `dsh.sidebar-files.workspace-search.v1` deposunda tutulur (çalışma alanı başına). Eklenti kopya tutmaz: menü satırı yalnızca bir tıklamayı **iletir** — arama çubuğu kapalıysa açar, göz düğmesine basar ve aynı görev içinde çubuğu yeniden kapatır; böylece görünür bir ara durum oluşmaz. Onay işareti öncelikle gözün `aria-pressed` değerinden, göz DOM'da yoksa host'un kaydettiği çalışma alanı tercihinden okunur; host'ta bu anahtar yoksa satıra tıklamak durumu değiştirmez ve hata vermez.
- Önizleme modu: `localStorage`, oturum başına `modes[sessionId]` değerini saklar (varsayılan `tabs` hiçbir zaman yazılmaz). `tabs` modunda eklenti açtığı önizleme sekmelerini hatırlar (`opened`, en fazla 64) ve yalnızca kendi sekmelerine odaklanır; `replace` modunda `replaceTab` değerini o bölmenin geçerli önizleme sekmesine yöneltir, böylece yerinde değiştirir. İki mod satırı yalnızca sabitlendiğinde görünür ve seçildiklerinde menüyü açık tutar.
- Bölme `ctx.sidebarRight.split()` ile yapılır ve başlangıç sekmesi bir `openTabs` farkıyla kaldırılır; host en fazla iki bölmeye izin verir, bu yüzden yer yoksa eklenti yerleşik yerleştirmeye geri döner.
- Yalnızca host'un genel API'leri kullanılır (`slot` enjeksiyonu, `openResource` / `split` / `close` / `openTabs` / `mounted`); dosya içeriği okunmaz ve `remote.workspaceFiles` gerekmez.

## Belgeler

- [Belge dizini](../README.md): gereksinim, uygulama ve sürüm belgelerine giriş
- [Gereksinim belgesi](../需求文档.md) · [Uygulama notları](../实现记录.md): davranış sözleşmesi, kabul ölçütleri ve test kanıtları
- [Eklenti ayrıntı sayfası](../DETAIL.tr.md) · [Changelog](../../CHANGELOG.md) · [LICENSE](../../LICENSE)

## Tartışmaya katılın

QQ grubu: **391528810** — katılmak için tarayın; sorular, öneriler ya da sadece DSH eklentileri hakkında sohbet etmek memnuniyetle karşılanır.

[![LaravelAdmin QQ grubu QR kodu](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

## Projeyi destekleyin

Çalışma Alanı Dosya Tezgahı işinize yarıyorsa yazara bir kahve ısmarlayabilirsiniz. Bağışlar gönüllüdür ve lisansı, özellikleri veya güncellemeleri asla değiştirmez.

| Alipay | WeChat Pay |
| --- | --- |
| [![Alipay QR kodu](https://www.laraveladmin.cn/dist/img/alipay.jpg)](https://www.laraveladmin.cn/dist/img/alipay.jpg) | [![WeChat Pay QR kodu](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg)](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg) |

| Hakkında ve destek | Uygulama içinde büyütülmüş QR kod |
| --- | --- |
| ![Hakkında ve destek iletişim kutusu](../images/support.en.png) | ![Büyütülmüş QR kod](../images/zoom.en.png) |

Aynı giriş eklentinin içinde de vardır: dosyalar başlık çubuğundaki simge → menüsündeki “Hakkında ve destek”; sürüm, QQ grubu QR kodu ve bağış kodları buradadır; bir QR kod tarayıcı açmak yerine DSH içinde büyütülür.

## Lisans

MIT © 2026 zhangshiping
