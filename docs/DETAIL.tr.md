<!--LANG_SWITCH-->
[简体中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh.md) · [繁體中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh-Hant.md) · [English](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.en.md) · [العربية](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ar.md) · [Deutsch](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.de.md) · [Español](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.es.md) · [Français](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.fr.md) · [हिन्दी](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.hi.md) · [Bahasa Indonesia](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.id.md) · [Italiano](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.it.md) · [日本語](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ja.md) · [한국어](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ko.md) · [Nederlands](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.nl.md) · [Polski](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pl.md) · [Português](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pt.md) · [Русский](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ru.md) · [ไทย](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.th.md) · **Türkçe** · [Tiếng Việt](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.vi.md)

![Yerleşik “Dosyalar” sayfasının başlık çubuğuna, menüsünde sabitle / sabitlemeyi kaldır, bağış ve destek ile önizleme modu bulunan tek bir çalışma alanı ağacı simgesi eklendi; sağ bölme DSH'nin yerleşik önizlemesinin iki sekmesini gösterir](images/window.en.png)

**Çalışma Alanı Dosya Tezgahı** yeni bir dosya tarayıcısı değildir: DeepSeek Harness'ın kendi “Dosyalar” sayfasını iyileştirir. O sayfanın başlık çubuğuna yalnızca tek bir **çalışma alanı ağacı simgesi** ekler — menüsünde sabitle / sabitlemeyi kaldır, bağış ve destek ile önizleme modu yer alır. Ağacı açmak sabitleme iğnesini yakar ve sağ kenar çubuğunu iki bölmeye ayırır; bir dosyaya tıklamak dosyayı DSH'nin yerleşik önizlemesine devreder. Varsayılan olarak her dosya, bir düzenleyicideki gibi yeni bir önizleme sekmesinde açılır; tek tıklamayla tek sekmede yerinde değiştirmeye dönülebilir. Yol, yenile, arama ve VS Code menüsü olduğu gibi kalır.

## Özellikler

- **Yerleşik sayfa, iyileştirilmiş**: “Dosyalar” sayfası değiştirilmez veya yeniden çizilmez — yalnızca tek bir giriş simgesi ve menüsü enjekte edilir.
- **Açılışta sabit**: ağaç sekmesi göründüğünde sabitleme iğnesi yanar ve kenar çubuğu bölünür (solda ağaç, sağda önizleme); sabitleme durumu oturum başına hatırlanır.
- **Yerleşik önizleme**: Markdown işleme, söz dizimi vurgulama, görseller / PDF / Office tamamen host'un kendi önizleme türlerini kullanır; eklenti dosya içeriğini hiçbir zaman okumaz veya dönüştürmez.
- **Varsayılan olarak düzenleyici gibi yeni sekme**: tıklanan her dosya yeni bir önizleme sekmesi açar ve açık sekmeler korunur; açık bir dosyaya tıklamak yalnızca o sekmeye odaklanır. Host'un önceden hazırladığı sayfayı yalnızca ilk önizleme devralır.
- **İstendiğinde yerinde değiştirme**: içeriği değiştiren tek bir önizleme sekmesine dönmek için simgenin menüsündeki önizleme modu satırına tıklayıp **Yerinde önizleme**'ye geçin; bu modda ⌘/Ctrl-tıklama yine yeni bir sekme açar. Mod oturum başına hatırlanır.
- **Tek tıkla gösterme**: sabitlenmişken önizleme başlık çubuğunda bir nişangâh düğmesi bulunur; tıklandığında sabitlenmiş ağacı o dosyaya kadar genişletir, görünür alana kaydırır ve satırın tamamını vurgular. Katlanmış klasörler seviye seviye açılır ve sabitleme kaldırıldığında düğme kaybolur.
- **Bağış ve destek**: simgenin menüsündeki ikinci öğe, hangi eklentiye ait olduğunu belirten bir iletişim kutusu açar; kutuda QQ grubu, Alipay / WeChat Pay bağış QR kodları, eklenti sürümü ve GitHub / Gitee depoları yer alır; alttaki **Eklenti ayrıntıları ›** bağlantısı bu eklentinin sayfasını DSH'nin **Plugins** panelinde açar; buradan etkinleştirebilir, devre dışı bırakabilir veya yapılandırabilirsiniz; QR kodlar tarayıcı açmak yerine DSH içinde büyütülür.
- **19 arayüz dili**, DSH dilini izler; sağdan sola Arapça dahil; derleme adımı yok, ek bağımlılık yok.

## Kullanım

1. Sağ kenar çubuğunu açın, **+** düğmesine tıklayın ve kılavuz sayfasındaki **Sabitlenmiş dosya ağacı** kartını seçin.
2. Sabitleme iğnesi otomatik yanar ve sağ kenar çubuğu iki bölmeye ayrılır (zaten iki bölme varsa veya yer yoksa host'un yerleştirme kuralları geçerlidir).
3. Ağaçtaki bir dosyaya tıklayın → DSH'nin yerleşik önizlemesinde açılır (varsayılan olarak yeni bir önizleme sekmesinde).
4. Başka bir dosyaya tıklayın → yeni bir sekme açılır ve öncekiler kalır; açık bir dosyaya tıklamak yalnızca ona odaklanır. Tek sekmede yerinde değiştirmeye dönmek için **çalışma alanı ağacı simgesinin** menüsünü açın ve önizleme modu satırına tıklayıp **Yerinde önizleme**'ye geçin (bu modda ⌘/Ctrl-tıklama yine yeni bir sekme açar).
5. Sabitlenmişken önizleme başlık çubuğundaki nişangâh düğmesine tıklayarak sabitlenmiş ağacı o dosyaya kadar genişletin ve satırın tamamını vurgulayın (katlanmış klasörler seviye seviye açılır).
6. Host davranışına dönmek için menüdeki **Ağacı sabitle** onayını kaldırın; yeniden sabitlemek için tekrar işaretleyin. Menüdeki ikinci öğe — **Bağış ve destek** — geri bildirim iletişim kutusunu açar.

## Güvenlik ve gizlilik

- Salt okunur: eklentinin hiçbir yazma yeteneği yoktur ve host'un dosya izinlerini asla değiştirmez.
- Eklenti dosya içeriğini hiçbir zaman okumaz: yalnızca dosya adreslerini yerleşik önizlemeye iletir; çalışma alanı ve izin denetimleri host'ta kalır.
- Hiçbir veri toplanmaz veya yüklenmez; sabitleme durumu ve önizleme bölmesi belleği yalnızca yerel `localStorage` içinde yaşar.

## Uyumluluk

- DSH `>= 0.2.2-rc.5` gerektirir.
- Yalnızca sağ kenar çubuğunun genel API'lerini kullanır; host arayüzünü değiştirmez ve diğer eklentilere müdahale etmez.

## Tartışmaya katılın

QQ grubu: **391528810** — katılmak için tarayın.

[![LaravelAdmin QQ grubu QR kodu](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

Sürüm 0.8.2 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). README'nin “Projeyi destekleyin” bölümünde yazarın bağış kodları vardır; dosyalar başlık çubuğundaki simgenin menüsündeki **Bağış ve destek** aynı iletişim kutusunu DSH içinde açar ve QR kodlar orada büyütülebilir. İletişim kutusundaki **Eklenti ayrıntıları ›** bağlantısı, bu eklentinin DSH'nin **Plugins** panelindeki sayfasına gider; oradan etkinleştirebilir, devre dışı bırakabilir veya yapılandırabilirsiniz.
