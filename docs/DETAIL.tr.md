<!--LANG_SWITCH-->
[简体中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh.md) · [繁體中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh-Hant.md) · [English](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.en.md) · [العربية](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ar.md) · [Deutsch](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.de.md) · [Español](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.es.md) · [Français](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.fr.md) · [हिन्दी](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.hi.md) · [Bahasa Indonesia](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.id.md) · [Italiano](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.it.md) · [日本語](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ja.md) · [한국어](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ko.md) · [Nederlands](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.nl.md) · [Polski](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pl.md) · [Português](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pt.md) · [Русский](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ru.md) · [ไทย](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.th.md) · **Türkçe** · [Tiếng Việt](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.vi.md)

![Ekran görüntüsü: solda sabitlenmiş dizin ağacı, sağda DSH'nin yerleşik kod önizlemesi, varsayılan olarak dosya başına bir sekme](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-pinned.en.webp)

| ② Çalışma alanı ağacı menüsü | ③ Seçimden sonra sağ tıklama |
| --- | --- |
| ![Ekran görüntüsü: çalışma alanı ağacı menüsünde sabitle, yeni sekmede/yerinde önizleme, gizli dosyaları göster, yedi özellik anahtarı ve Hakkında ve destek](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-menu.en.webp) | ![Ekran görüntüsü: kod seçildikten sonra sağ tık menüsünde üç satır — Seçimi kopyala / Yeni konuşmaya yapıştır / Son konuşmaya yapıştır](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-selection.en.webp) |

| ④ Başvuru sohbet giriş alanına ulaşır | ⑤ Sınırı aşan dosyalar için bölümlü önizleme |
| --- | --- |
| ![Ekran görüntüsü: kod başvurusu sohbet giriş alanında bir kapsül olarak görünür — yalnızca taslak, otomatik gönderilmez](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-chat.en.webp) | ![Ekran görüntüsü: sınırı aşan dosyanın bölümlü önizlemesi, bölüm başına yalnızca 256 KiB, önceki/sonraki bölüm, bayta git ve bu bölümü kopyala](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-segmented.en.webp) |

**Çalışma Alanı Dosya Tezgahı** yeni bir dosya tarayıcısı değildir: DeepSeek Harness'ın kendi “Dosyalar” sayfasını iyileştirir. O sayfanın başlık çubuğuna yalnızca tek bir **çalışma alanı ağacı simgesi** ekler — menüsünde beş öğe bulunur: sabitle, dosya başına yeni sekme, yerinde önizleme, gizli dosya ve klasörleri göster ve hakkında ve destek (iki önizleme satırı yalnızca sabitlendiğinde görünür). Ağacı açmak sabitleme iğnesini yakar ve sağ kenar çubuğunu iki bölmeye ayırır; bir dosyaya tıklamak dosyayı DSH'nin yerleşik önizlemesine devreder. Varsayılan olarak her dosya, bir düzenleyicideki gibi yeni bir önizleme sekmesinde açılır; tek tıklamayla tek sekmede yerinde değiştirmeye dönülebilir. Yol, yenile, arama ve VS Code menüsü olduğu gibi kalır.

## Özellikler

- **JSON önizlemesi (katlama ve JSON5, varsayılan açık)**: `.json`/`.jsonc`/`.json5` katlanabilir bir JSON ağacında açılır (kök açık, iç içe kapsayıcılar kapalı, tümünü aç/kapat); JSON5 sözdizimi vurgusu için kaynağa geçin; katı `.json` için JSON5 yedeği sunulur; arama, seçim ve otomatik yenileme desteklenir; menüden kapatılabilir.
- **Yapılandırma dosyası vurgulama (varsayılan açık)**: `.env.example`, `.env.local`, `.env.production` gibi `.env.*` şablonları ile `.gitignore` / `.gitignore.example`, salt okunur vurgulamalı görünümde açılır (yorumlar, anahtarlar, `=`, değerler, tırnaklar, `export`; yorumlar, olumsuzlama `!`, dizin `/`, glob'lar ve kaçışlar); `.env` host önizlemesinde kalır ve `config.example` gibi bilinmeyen `*.example` adları düz metin olur; menüdeki **Yapılandırma dosyası vurgulama** satırıyla kapatılır.
- **Dosya yönetimi (varsayılan açık)**: çalışma alanı ağacındaki dosya/klasör sağ tık menüsüne **Dosyalarda ara…**, **Dosyalarda değiştir…** (klasörler) ile **Yeniden adlandır…**, **Sil…** (dosya ve klasörler) eklenir. Arama seçilen klasörü özyinelemeli tarar, yaygın bağımlılık/derleme klasörlerini ve `.gitignore` kurallarını varsayılan atlar (yoksayılan ve gizli öğeler gösterilebilir), büyük/küçük harf, tam kelime, regex ve include/exclude glob destekler, sonuçları dosyaya göre gruplar ve önizleme satırına atlar; değiştirme önce etkilenen dosyaları önizler, her dosyayı sürüm denetimiyle korur ve satır sonları/BOM’u korur; silme varsayılan sistem geri dönüşüm kutusuna taşır ve yalnızca kutu kullanılamıyorsa açık onaylı kalıcı silme ister; yeniden adlandırma/silme açık önizleme sekmelerini eşitler. Menüdeki **Dosya yönetimi** anahtarı tüm özelliği kapatır.
- **Katlanabilir kod önizlemesi (varsayılan olarak açık)**: JS/TS/JSX/TSX, Python, Java, C/C++, Go, Rust, PHP, Blade şablonları (`.blade.php`/`.blade`), CSS/SCSS/Sass/Less, HTML, YAML, SQL, XML ve Vue gibi kod dosyaları mevcut önizlemede doğrudan katlama/açma ile açılır; ana makinenin işlenmiş HTML görünümü «Birlikte aç» altında kullanılabilir kalır; Blade, `@if`, `@foreach` ve `@section` gibi blok yönergelerini katlar. Menüdeki «Kod katlama önizlemesi» anahtarıyla kapatılabilir.
- **Yerleşik sayfa, iyileştirilmiş**: “Dosyalar” sayfası değiştirilmez veya yeniden çizilmez — yalnızca tek bir giriş simgesi ve menüsü enjekte edilir; sabitleme satırı “Sabitle” olarak görünür ve sağında “Sabitlendi / Sabit değil” durumu yer alır.
- **Açılışta sabit**: ağaç sekmesi göründüğünde sabitleme iğnesi yanar ve kenar çubuğu bölünür (solda ağaç, sağda önizleme); sabitleme durumu oturum başına hatırlanır ve elle kaldırılan sabitleme kendiliğinden yeniden açılmaz.
- **Yerleşik önizleme**: Markdown işleme, söz dizimi vurgulama, görseller / PDF / Office tamamen host'un kendi önizleme türlerini kullanır; eklenti dosya içeriğini hiçbir zaman okumaz veya dönüştürmez.
- **Varsayılan olarak düzenleyici gibi yeni sekme**: tıklanan her dosya yeni bir önizleme sekmesi açar ve açık sekmeler korunur; açık bir dosyaya tıklamak yalnızca o sekmeye odaklanır. Host'un önceden hazırladığı sayfayı yalnızca ilk önizleme devralır.
- **İstendiğinde yerinde değiştirme**: içeriği değiştiren tek bir önizleme sekmesine dönmek için simgenin menüsünde **Yerinde önizleme**'yi seçin (iki satır bağımsızdır ve geçerli modu onay işareti gösterir; yalnızca sabitlendiğinde anlam kazanır); bu modda ⌘/Ctrl+tıklama yine yeni bir sekme açar. Mod oturum başına hatırlanır.
- **Yeniden yüklemeden sonra da çalışır**: yenileme veya yeniden başlatmadan sonra host iki bölmeyi geri yüklerken eklentinin belleği boştur; eklenti sayfada hâlihazırda çizilmiş bölmeyi benimser (yalnızca sayfa yapısını okur, host'un düzen depolamasına asla dokunmaz), böylece tıklamalar yine oraya gider ve bölmeler birleştirilmişse yeniden ayırır.
- **Sohbet bağlantıları doğrudan önizleme bölmesine düşer**: sabitlenmişken bir dosya AI sohbetinden (satır numarası başvurusu dahil) açıldığında, önce ağaç bölmesinde bir an görünüp sonra taşınmak yerine doğrudan önizleme bölmesinde açılır; tek bir bölme varsa eklenti onu ikiye ayırır ve dosyayı doğrudan yeni bölmede açar. Sohbetteki web bağlantıları (HTTP/HTTPS, host tarafından tarayıcı sekmesi olarak açılır) da soldaki sabit ağacı örtmeden önizleme bölmesinde açılır.
- **Gizli dosya ve klasörleri göster**: menüde işaretlendiğinde ağaç `.git`, `.trae` ve `.DS_Store` gibi noktayla başlayan gizli dosya ve dizinleri hemen listeler, işaret kaldırıldığında hemen gizler; host'un arama çubuğundaki göz düğmesiyle aynı seçimdir (çalışma alanı başına hatırlanır ve yeniden yüklemeden sonra korunur), bu yüzden menüdeki onay işareti her zaman host'un anahtarıyla eşleşir.
- **Tek tıkla gösterme**: sabitlenmişken önizleme başlık çubuğunda bir nişangâh düğmesi bulunur; tıklandığında sabitlenmiş ağacı o dosyaya kadar genişletir, görünür alana kaydırır ve satırın tamamını vurgular. Katlanmış klasörler seviye seviye açılır ve sabitleme kaldırıldığında düğme kaybolur.
- **Seçim eylemleri**: önizlemede metin seçip sağ tıklayın — **Seçimi kopyala**, **Yeni konuşmaya yapıştır** ve **Son konuşmaya yapıştır** (yalnızca taslak doldurulur, asla otomatik gönderilmez); kod ve düz metin önizlemeleri tam satır/sütun aralığını belirtir, Markdown, PDF ve Office önizlemeleri dosya yolunu (PDF/Office için sayfa aralığını da) belirtir ve satır numarası uydurmaz; sınırı aşan dosyaların **bölümlü önizlemesi** yalnızca görünen metni alır (kenar numaraları yok, sert kesimlerde sahte satır sonu yok). **Excel / CSV / TSV** DOM seçimi olmayan bir canvas üzerine çizilir: hücreleri seçin, **⌘/Ctrl+C** tuşlarına basın ve kopyalanan aralığı başlıktaki eylem grubundan `tsv` çitli alıntı olarak yapıştırın; yeni kopya yoksa yalnızca dosya yolu alıntılanır. HTML (yalıtılmış iframe) ve görseller yalnızca yol başvurusu verir ve varsayılan HTML önizlemesi seçimi konuşmaya aktaramaz; web sayfaları için topluluk eklentisi **`dsh-builtin-browser`** (`dsh plugin --profile desktop add dsh-builtin-browser`) önerilir.
- **Hakkında ve destek**: simgenin menüsündeki son öğe, hangi eklentiye ait olduğunu belirten bir iletişim kutusu açar; kutuda QQ grubu, Alipay / WeChat Pay bağış QR kodları, eklenti sürümü ve GitHub / Gitee depoları yer alır; alttaki **Eklenti ayrıntıları ›** bağlantısı bu eklentinin sayfasını DSH'nin **Plugins** panelinde açar; buradan etkinleştirebilir, devre dışı bırakabilir veya yapılandırabilirsiniz; QR kodlar orantılı olarak DSH içinde büyütülür, tarayıcı açılmaz.
- **19 arayüz dili**, DSH dilini izler; sağdan sola Arapça dahil; yayımlanan ürün tek bir `dist/client.js` dosyasıdır — derleme adımı yok, ek çalışma zamanı bağımlılığı yok.

## Kurulum

- **Eklenti mağazası**: DSH'nin eklenti mağazasında `dsh-files-workbench` araması yapın, ardından eklentiyi **Plugins** listesinde etkinleştirin.
- **CLI**: `dsh plugin --profile <profile> add dsh-files-workbench` (herhangi bir profil; ardından DSH'yi yeniden başlatın).
- **Yerel klasör**: DSH → **Plugins** → **Eklenti ekle** → bu depoyu seçin; ya da bir ajanın bu klasörle `plugin_manager` `install_bundle` çalıştırmasına izin verin.
- Kurulumdan veya güncellemeden sonra yeni istemci paketinin yüklenmesi için DSH'yi yeniden başlatın (macOS'ta `Cmd+Q`, ardından yeniden açın) veya sayfayı yenileyin (`Cmd+R`).

## Kullanım

1. Sağ kenar çubuğunu açın, **+** düğmesine tıklayın ve kılavuz sayfasındaki yerleşik **Çalışma alanı dosyaları** kartını seçin (eklenti kendi kartını eklemez).
2. Sabitleme iğnesi otomatik yanar ve sağ kenar çubuğu iki bölmeye ayrılır (zaten iki bölme varsa veya yer yoksa host'un yerleştirme kuralları geçerlidir).
3. Ağaçtaki bir dosyaya tıklayın → DSH'nin yerleşik önizlemesinde açılır (varsayılan olarak yeni bir önizleme sekmesinde).
4. Başka bir dosyaya tıklayın → yeni bir sekme açılır ve öncekiler kalır; açık bir dosyaya tıklamak yalnızca ona odaklanır. Tek sekmede yerinde değiştirmeye dönmek için **çalışma alanı ağacı simgesinin** menüsünü açıp **Yerinde önizleme**'yi seçin (bu modda ⌘/Ctrl+tıklama yine yeni bir sekme açar). Geri dönmek için **Dosya başına yeni sekme**'yi seçin.
5. Sabitlenmişken önizleme başlık çubuğundaki nişangâh düğmesine tıklayarak sabitlenmiş ağacı o dosyaya kadar genişletin ve satırın tamamını vurgulayın (katlanmış klasörler seviye seviye açılır).
6. Gizli dosyaların da görünmesi için: **çalışma alanı ağacı simgesinin** menüsünü açın ve **Gizli dosya ve klasörleri göster** seçeneğini işaretleyin; ağaç noktayla başlayan gizli dosya ve dizinleri hemen listeler. İşareti kaldırınca filtre geri gelir.
7. Kontrolü host'a bırakmak için menüden **Sabitle**'yi seçin (sağında “Sabitlendi” yazar); yeniden sabitlemek için tekrar seçin. Menüdeki son öğe — **Hakkında ve destek** — geri bildirim iletişim kutusunu açar.

## Güvenlik ve gizlilik

- Salt okunur: eklentinin hiçbir yazma yeteneği yoktur ve host'un dosya izinlerini asla değiştirmez.
- Eklenti dosya içeriğini hiçbir zaman okumaz: yalnızca dosya adreslerini yerleşik önizlemeye iletir; çalışma alanı ve izin denetimleri host'ta kalır.
- Hiçbir veri toplanmaz veya yüklenmez; sabitleme durumu ve önizleme modu belleği yalnızca yerel `localStorage` içinde yaşar.

## Uyumluluk

- DSH `>= 0.2.2-rc.5` gerektirir.
- **Platform**: macOS, Windows ve Linux üzerinde DSH'nin çalıştığı her yerde çalışır. Eklenti sade istemci tarafı JavaScript'tir: yerleşik modülü, işletim sistemine özgü kodu ve ek çalışma zamanı bağımlılığı yoktur (kısayollar: macOS'ta ⌘, Windows ve Linux'ta Ctrl).
- Yalnızca sağ kenar çubuğunun genel API'lerini kullanır; host arayüzünü değiştirmez ve diğer eklentilere müdahale etmez.

## Tartışmaya katılın

QQ grubu: **391528810** — katılmak için tarayın.

Sürüm 0.15.2 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). README'nin “Projeyi destekleyin” bölümünde yazarın bağış kodları vardır; dosyalar başlık çubuğundaki simgenin menüsündeki **Hakkında ve destek** aynı iletişim kutusunu DSH içinde açar ve QR kodlar orada büyütülebilir. İletişim kutusundaki **Eklenti ayrıntıları ›** bağlantısı, bu eklentinin DSH'nin **Plugins** panelindeki sayfasına gider; oradan etkinleştirebilir, devre dışı bırakabilir veya yapılandırabilirsiniz.

## Destek

| Hakkında ve destek | Uygulama içinde büyütülmüş QR kod |
| --- | --- |
| ![Hakkında ve destek iletişim kutusu](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/support.en.png) | ![Büyütülmüş QR kod](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/zoom.en.png) |

[![LaravelAdmin QQ grubu QR kodu](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

| Alipay | WeChat Pay |
| --- | --- |
| [![Alipay QR kodu](https://www.laraveladmin.cn/dist/img/alipay.jpg)](https://www.laraveladmin.cn/dist/img/alipay.jpg) | [![WeChat Pay QR kodu](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg)](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg) |
