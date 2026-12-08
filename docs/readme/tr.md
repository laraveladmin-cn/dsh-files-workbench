# Çalışma Alanı Dosya Tezgahı · dsh-files-workbench

**DeepSeek Harness'ın “Dosyalar” sayfasını yeniden çizmez — o sayfanın kendi başlık çubuğuna üç simge ekler: 📌 sabitle, 🔀 önizleme modu ve ♥ destek. Ağacı açmak onu sabitler ve sağ kenar çubuğunu otomatik olarak ikiye böler; bir dosyaya tıkladığınızda dosya DSH'nin yerleşik önizlemesine devredilir — varsayılan olarak her dosya bir düzenleyicideki gibi yeni bir sekmede açılır ve tek tıklamayla yerinde değiştirmeye geri dönülür. Böylece ağaç hiç yerinden oynamaz ve Markdown işleme, söz dizimi vurgulama, görseller, PDF ve Office önizlemeleri yerleşik kalır.**

<!--LANG_SWITCH-->
[简体中文](../../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · **Türkçe** · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.8.0 · DSH `>= 0.2.2-rc.5` · MIT

## Hangi sorunu çözer

DSH'nin yerleşik “Dosyalar” sayfasında ağaç önizlemeye yer açar ve sonraki tıklama önizlemeyi değiştirir. “Ağaç bir yanda sabit, yerleşik önizleme diğer yanda onu izlesin” düzenini korumak elle yerleştirme gerektirir ve sonraki tıklamayla bozulur.

Bu eklenti, hiçbir şeyin yerini almadan bu boşluğu doldurur:

- **Yerleşik sayfa, iyileştirilmiş**: yol, yenile, arama ve VS Code menüsü tam olarak yerinde kalır; eklenen tek şey o başlık çubuğunun sağındaki **📌 sabitle** (geçerli durumu gösterir), **🔀 önizleme modu** ve **♥ destek** simgeleridir.
- **Açılışta sabit**: ağaç sekmesi göründüğü anda sabitleme iğnesi yanar ve sağ kenar çubuğu iki bölmeye ayrılır — solda ağaç, sağda önizleme. Sabitleme durumu oturum başına hatırlanır.
- **Yerleşik önizleme**: dosya içeriği DSH'nin kendi önizleme türleriyle oluşturulur (Markdown, söz dizimi vurgulama, görseller, PDF, Office…). Eklenti hiçbir dosyayı okumaz, içeriği dönüştürmez ve yazma izni istemez.
- **Varsayılan olarak yeni sekme, düzenleyici gibi**: her dosya tıklaması önizleme bölmesinde yeni bir sekme açar ve önceki sekmeleri korur; açık bir dosyaya tıklamak yalnızca sekmesine odaklanır. Host'un bölme sırasında yerleştirdiği varsayılan sayfa yalnızca ilk önizleme tarafından devralınır.
- **İstendiğinde yerinde değiştirme**: eski davranışa dönmek için **🔀 önizleme modu** düğmesine tıklayın — bölme başına tek önizleme sekmesi olur ve başka bir dosyaya tıklamak içeriğini değiştirir. Bu modda **⌘/Ctrl+tıklama** yine yeni sekme açar. Mod oturum başına hatırlanır ve yeniden başlatmalara dayanır.
- **Tek tıklamayla göster**: ağaç sabitken önizleme başlık çubuğuna bir nişangâh düğmesi eklenir. Tek tıklama, sabitlenmiş ağacı o dosyaya kadar açar, görünür alana kaydırır ve satırın tamamını vurgular. Katlanmış klasörler seviye seviye açılır, başka bir dosya önizlendiğinde vurgu onu takip eder ve sabitleme kaldırıldığında düğme gizlenir.
- **Hakkında ve destek**: ♥, hangi eklentiye ait olduğunu belirten yerleşik bir iletişim kutusu açar; kutuda QQ grubu **391528810**, yazarın bağış QR kodları, eklenti sürümü ve GitHub / Gitee depoları yer alır; alttaki **Eklenti ayrıntıları ›** bağlantısı bu eklentinin sayfasını DSH'nin **Plugins** panelinde açar; buradan etkinleştirebilir, devre dışı bırakabilir veya yapılandırabilirsiniz; bir QR koda tıklandığında tarayıcı açılmak yerine DSH içinde büyütülür.
- **19 arayüz dili**, derleme adımı yok, ek bağımlılık yok — saf JavaScript.

## Ekran görüntüleri

![Kırmızı kareler: yerleşik “Dosyalar” sayfasının başlık çubuğuna sabitleme, önizleme modu ve destek düğmeleri eklendi; sağ bölme DSH'nin yerleşik önizlemesi](../images/window.en.png)

> Açıklama: ① yerleşik sayfanın başlık çubuğuna eklenen üç simge (📌 sabitle / 🔀 önizleme modu / ♥ hakkında ve destek); ② açılışta sabitlenen yerleşik “Dosyalar” sayfası; ③ DeepSeek Harness'ın yerleşik önizlemesi — varsayılan olarak dosya başına bir sekme, yerinde değiştirmeye geçirilebilir.

| Hakkında ve destek | Uygulama içinde büyütülmüş QR kod |
| --- | --- |
| ![Hakkında ve destek iletişim kutusu](../images/support.en.png) | ![Büyütülmüş QR kod](../images/zoom.en.png) |

**Nasıl açılır**

| ① Sağ kenar çubuğunu açın | ② “Çalışma alanı dosyaları”nı seçin |
| --- | --- |
| ![Oturumun sağ üst köşesindeki “Sağ kenar çubuğunu aç” simgesine tıklayın](../images/open.en.png) | ![Başlangıç sayfasındaki “Çalışma alanı dosyaları” kartını seçin; ağaç kendiliğinden sabitlenir ve kenar çubuğunu böler](../images/guide.en.png) |

## Kurulum

- **Eklenti mağazası**: `dsh-files-workbench` araması yapıp yükleyin ve etkinleştirin (mağaza henüz listelemiyorsa aşağıdaki yerel kurulumu kullanın).
- **Yerel dizin**: DSH **Plugins** → **Add plugin** → bu depo dizinini seçin; ya da aracın bu dizinin mutlak yoluyla `plugin_manager` `install_bundle` çalıştırmasına izin verin.
- **DSH'yi yeniden başlatın** (macOS'ta `Cmd+Q`, ardından yeniden açın) veya yeni istemci paketinin yüklenmesi için sayfayı yenileyin (`Cmd+R`).

Kaldırma: eklentiyi **Plugins** listesinden çıkarın veya `plugin_manager` `remove_bundle` kullanın.

## Kullanım

1. Sağ kenar çubuğunu açın, üstteki **+** düğmesine ve ardından kılavuz sayfasındaki **Sabitlenmiş dosya ağacı** kartına tıklayın.
2. Ağaç açılır, sabitleme iğnesi otomatik yanar ve sağ kenar çubuğu iki bölmeye ayrılır (zaten iki bölme varsa veya yer yoksa host'un yerleştirme kuralları geçerli olur ve iğne açık kalır).
3. Ağaçtaki bir dosyaya tıklayın → yerleşik önizleme diğer bölmede açılır (varsayılan olarak yeni bir önizleme sekmesinde).
4. Başka bir dosyaya tıklayın → yeni bir sekme açılır ve önceki sekmeler kalır; açık bir dosyaya tıklamak yalnızca ona odaklanır. “Yerinde değiştiren tek sekmeye” dönmek için başlık çubuğundaki **🔀 önizleme modu** düğmesine tıklayın (bu modda ⌘/Ctrl+tıklama yine yeni sekme açar).
5. Ağaç sabitken önizleme başlık çubuğu bir nişangâh düğmesi gösterir: o anda önizlenen dosyaya kadar ağacı açmak, görünür alana kaydırmak ve satırın tamamını vurgulamak için tıklayın (katlanmış klasörler seviye seviye açılır).
6. Host davranışına dönmek ister misiniz? Sabitlemeyi kaldırmak için iğneye tıklayın; yeniden sabitlemek için tekrar tıklayın.
7. Geri bildirim, bağış veya QR kodlar: başlık çubuğundaki ♥ düğmesine tıklayın.

## Yerleşik “Dosyalar” sayfasıyla ilişkisi

- **Değiştirme değil, iyileştirme**: kendi sayfa türü yok, elle çizilmiş önizleyici yok, dosya okuma mantığı yok.
- Tek görsel ekleme, yerleşik sayfanın başlık çubuğundaki üç simgedir; sabitleme yalnızca düzeni düzenler, sabitlemeyi kaldırmak denetimi tamamen host'a bırakır.
- Diğer sekmeleri devralmaz, diğer eklentilerin DOM'unu okumaz, host izinlerini veya çalışma alanı sınırlarını değiştirmez.

## Nasıl çalışır (katkıda bulunanlar için)

- Üç düğme, `ctx.slots.inject('sidebar.right.tab.files.actions', …)` aracılığıyla yerleşik dosyalar başlık çubuğuna enjekte edilir — bu slot, yerleşik dosyalar paketi tarafından `FilesBody` içinde bildirilir ve oturum başına `absolutePath` taşır.
- Sabitleme durumu yalnızca `localStorage`'da (oturum başına) yaşar; varsayılan sabit değildir ve simge durumunu `aria-pressed` ile bildirir.
- Ağaç sabitken eklenti, yerleşik “Dosyalar” sayfasındaki dosya satırlarına yapılan tıklamaları yakalama aşamasında yakalar (klasör satırları, sabit olmayan durum ve diğer tıklamalar etkilenmez), `dsh-resource://file/session/<sid>/<path>` adresini çözer ve `ctx.sidebarRight.openResource(address, { paneId, revealIfOpened: false })` çağrısını doğrudan önizleme bölmesine yapar; böylece ağacın bölmesi hiç titremez. Tıklama yakalanmadığında (örneğin host bir dosyayı programatik olarak açtığında) eklenti gözlem yoluna geri döner: host'un sekmesini `ctx.sidebarRight.openTabs` anlık görüntüsünde bulur, `openResource(..., { replaceTab })` ile sabitlenmiş bölmede yeniden açar ve host'un kopyasını bir `setTimeout` içinde kapatır — düzeni aynı bildirim içinde değiştirmek yüzeyi çökertir.
- Önizleme modu: `localStorage`, oturum başına `modes[sessionId]` değerini saklar (varsayılan `tabs` hiçbir zaman yazılmaz). `tabs` modunda eklenti açtığı önizleme sekmelerini hatırlar (`opened`, en fazla 64) ve yalnızca kendi sekmelerine odaklanır; `replace` modunda `replaceTab` değerini o bölmenin geçerli önizleme sekmesine yöneltir, böylece yerinde değiştirir.
- Bölme `ctx.sidebarRight.split()` ile yapılır ve başlangıç sekmesi bir `openTabs` farkıyla kaldırılır; host en fazla iki bölmeye izin verir, bu yüzden yer yoksa eklenti yerleşik yerleştirmeye geri döner.
- Yalnızca host'un genel API'leri kullanılır (`slot` enjeksiyonu, `openResource` / `split` / `close` / `openTabs` / `mounted`); dosya içeriği okunmaz ve `remote.workspaceFiles` gerekmez.

## Belgeler

- [Belge dizini](../README.md): gereksinim, uygulama ve sürüm belgelerine giriş
- [Gereksinim belgesi](../需求文档.md) · [Uygulama notları](../实现记录.md): davranış sözleşmesi, kabul ölçütleri ve test kanıtları
- [Eklenti ayrıntı sayfası](../DETAIL.tr.md) · [Changelog](../../CHANGELOG.md) · [LICENSE](../../LICENSE)
- Ayrıntı sayfaları 19 dilde mevcuttur; örneğin [简体中文](../DETAIL.zh.md) ve [English](../DETAIL.en.md).

## Tartışmaya katılın

QQ grubu: **391528810** — katılmak için tarayın; sorular, öneriler ya da sadece DSH eklentileri hakkında sohbet etmek memnuniyetle karşılanır.

[![LaravelAdmin QQ grubu QR kodu](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

## Projeyi destekleyin

Çalışma Alanı Dosya Tezgahı işinize yarıyorsa yazara bir kahve ısmarlayabilirsiniz. Bağışlar gönüllüdür ve lisansı, özellikleri veya güncellemeleri asla değiştirmez.

| Alipay | WeChat Pay |
| --- | --- |
| [![Alipay QR kodu](https://www.laraveladmin.cn/dist/img/alipay.jpg)](https://www.laraveladmin.cn/dist/img/alipay.jpg) | [![WeChat Pay QR kodu](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg)](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg) |

Aynı giriş eklentinin içinde de vardır: dosyalar başlık çubuğundaki ♥ → “Hakkında ve destek”; sürüm, QQ grubu QR kodu ve bağış kodları buradadır; bir QR kod tarayıcı açmak yerine DSH içinde büyütülür.

## Lisans

MIT © 2026 zhangshiping
