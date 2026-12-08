# Çalışma Alanı Dosya Tezgahı · dsh-files-workbench

**DeepSeek Harness'ın sağ kenar çubuğu için bir eklenti: kalıcı olarak sabitlenmiş tek bir “Çalışma alanı dosyaları” ağaç sekmesi. Açıldığında sabitleme iğnesi kendiliğinden yanar ve kenar çubuğunu ikiye böler; bir dosyaya tıkladığınızda dosya DeepSeek Harness'ın kendi dosya önizlemesinde açılır — Markdown oluşturma, kod vurgulama, görseller / PDF / Office — ve başka bir dosyaya tıkladığınızda önizleme yerinde değiştirilir, ağaç ise yerinde kalır.**

<!--LANG_SWITCH-->
[简体中文](../../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · **Türkçe** · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.4.0 · DSH `>= 0.2.2-rc.5` · MIT

![Solda sabitlenmiş dosya ağacı, sağda DSH'nin yerel önizlemesi bir kod dosyasını açıyor](../images/window.en.png)

## Hangi sorunu çözer

DSH'nin yerleşik Dosyalar sayfası bir önizleme açar, ancak başka bir dosya seçtiğinizde ağaç yerini bırakır ve önizleme sekmesi değiştirilir; ağacın sabit kalıp yanında bir önizlemenin bulunduğu bir düzeni host kutudan çıktığı gibi sunmaz.

Bu eklenti tek bir şey yapar, ama tam olarak yapar:

- **“Çalışma alanı dosyaları” sayfa sekmesi** yerel çalışma alanı ağacını oluşturur (tembel yükleme, simgeler ve oturum başına kök dizin, hepsi host'tan yeniden kullanılır).
- **Açılışta sabitleme**: sekme kendi sabitleme iğnesini yakar ve göründüğü anda sağ kenar çubuğunu iki bölmeye ayırır — solda ağaç, sağda önizleme için yer.
- **Yerel önizleme**: bir dosyaya tıklamak onu DSH'nin yerleşik dosya önizlemesine devreder (Markdown, kod vurgulama, görseller, PDF, Office…). Eklenti hiçbir zaman kendi görüntüleyicisini çizmez.
- **Yerinde değiştirme**: başka bir dosyaya tıklamak yerel önizleme sekmesinin içeriğini değiştirir; böylece önizleme sekmeleri birikmez ve ağaç yerinden oynamaz.

| Kılavuz girişi | Hakkında ve destek |
| --- | --- |
| ![Sağ kenar çubuğu kılavuzundaki “Sabitlenmiş dosya ağacı” kartı](../images/guide.en.png) | ![Hakkında ve destek iletişim kutusu: QQ grubu, bağış QR kodları, sürüm ve depolar](../images/support.en.png) |

## Özellikler

- **Sabitlenmiş dosya ağacı**: ağaç gerçek bir sayfa sekmesidir — dosyalara, önizlemelere veya diğer sekmelere tıklamak onu asla değiştirmez.
- **Otomatik sabitleme + otomatik bölme**: sekmeyi açmak sabitleme iğnesini yakar ve kenar çubuğunu böler; sabitleme durumu oturum başına hatırlanır ve geri döndüğünüzde bölme geri yüklenir.
- **Yerel önizleme**: dosya oluşturma, DeepSeek Harness'ın kendi önizleme türlerine devredilir; böylece Markdown, söz dizimi vurgulamalı kod, görseller, PDF'ler ve Office dosyaları çalışır; eklenti çalışma alanı dosyalarını asla kendisi okumaz ve yazma erişimi yoktur.
- **Yerinde güncellemeler**: bölme başına tek önizleme sekmesi — dosya değiştirmek içeriğini değiştirir.
- **Hakkında ve destek**: ağaç sekme şeridindeki ♥, QQ grubu, bağış QR kodları, eklenti sürümü ve GitHub / Gitee depolarıyla bir iletişim kutusu açar. QR kodlar tarayıcı sekmesi açmak yerine DSH içinde büyütülür.
- **19 arayüz dili**, DSH dil ayarını izler: Basitleştirilmiş Çince, Geleneksel Çince, İngilizce, Japonca, Korece, Almanca, Fransızca, İspanyolca, Portekizce, Rusça, İtalyanca, Hollandaca, Lehçe, Türkçe, Endonezce, Vietnamca, Tayca, Hintçe ve Arapça (doğru RTL yönü).
- **Derleme adımı yok, ek bağımlılık yok**: saf JavaScript; host `client.js` dosyasını doğrudan yükler.

## Kurulum

- **Eklenti mağazası**: `dsh-files-workbench` araması yapın, yükleyin ve etkinleştirin. Mağaza henüz dizine eklemediyse aşağıdaki yerel kurulumu kullanın.
- **Yerel dizin**: DSH **Plugins** → **Add plugin** → bu depo dizinini seçin; veya bir temsilcinin bu dizinin mutlak yoluyla `plugin_manager` `install_bundle` çalıştırmasını sağlayın.
- Kurulumdan sonra yeni istemci paketinin yüklenmesi için **DSH'yi yeniden başlatın** (macOS'ta `Cmd+Q` ile kapatıp yeniden açın) veya sayfayı yenileyin (`Cmd+R`).

Kaldırma: eklentiyi **Plugins** listesinden kaldırın veya `plugin_manager` `remove_bundle` kullanın.

## Kullanım

1. Sağ kenar çubuğunu açın ve sekme şeridinin üstündeki **+** düğmesine tıklayın.
2. Kılavuz sayfasında **Sabitlenmiş dosya ağacı** öğesine tıklayın: sekme açılır, sabitleme iğnesi yanar ve kenar çubuğu iki bölmeye ayrılır.
3. Ağaçtaki bir dosyaya tıklayın → DeepSeek Harness'ın yerel önizlemesi onu sağda açar (Markdown oluşturma, kod vurgulama, …).
4. Başka bir dosyaya tıklayın → önizleme yerinde değiştirilir; ağaç sabit kalır.
5. Sabitlemeyi kaldırma: sekme başlığındaki sabitleme iğnesine tıklayın; geri yüklemek için tekrar tıklayın (veya eklenti sekmesini yeniden açın).
6. Geri bildirim veya sponsorluk: ağaç sekme şeridindeki ♥ düğmesine tıklayın.

## Nasıl inşa edildi (katkıda bulunanlar için)

- Sekme türü, genel `ctx.sidebarRightTabs.register()` API'si aracılığıyla kaydedilen bir **sayfa türüdür** (herhangi bir kaynak adresi talep etmez); girişi, sağ kenar çubuğundaki **+** düğmesinin arkasındaki kılavuz kartıdır.
- Ağaç yeniden çizilmez: sayfa `renderFactorySlot('sidebar.files.navigator', { useTabInfo, page: true, onOpen })` çağırır ve yalnızca “dosyaya tıklandı” geri çağrısını devralır.
- Önizleme de yeniden çizilmez: geri çağrı `dsh-resource://file/...` adresini `ctx.sidebarRight.openResource()` çağrısına verir; böylece host'un kendi önizleme türü oluşturur; önizleme sekmesi `replaceTab` aracılığıyla değiştirilir.
- Otomatik sabitleme: sekme bağlandığında `ctx.sidebarRight.split()` çağırır ve bir `openTabs` anlık görüntüsünden yeni bölmenin başlangıç sekmesini kaydeder; böylece bir sonraki dosya tıklaması doğal olarak o bölmeye düşer.
- Bölmeler, sekmeler ve oturum bağlama tamamen host'un genel API'lerinden geçer (`openResource` / `split` / `close` / `openTabs` / `mounted`); eklenti host arayüzünü değiştirmez, diğer eklentilerin DOM'unu veya dosya içeriklerini kendisi okumaz.
- Sabitleme durumu ve önizleme bölmesi belleği oturum başına `localStorage` içinde saklanır; host sekme gezinme parametrelerini kalıcı olarak saklamaz, bu yüzden yeniden başlatmadan sonra tekrar bir dosyaya tıklayana kadar önizleme boştur.

## Uyumluluk

- DSH `>= 0.2.2-rc.5` gerektirir (mevcut temel).
- DSH Web / masaüstü sağ kenar çubuğunda çalışır; sol kenar çubuğuna, konuşma alanına veya dosya izinlerine dokunmaz.

## Belgeler

- [Belge dizini](../README.md)
- [Gereksinim belgesi](../需求文档.md) (Çince): kullanıcı hikâyeleri, FR-01…FR-09, AC-01…AC-22
- [Uygulama notları](../实现记录.md) (Çince): gereksinim eşlemesi ve doğrulama kaydı (M1–M9)
- Eklenti ayrıntı sayfaları (19 dil): [简体中文](../DETAIL.zh.md) · [English](../DETAIL.en.md) · diğer diller `docs/DETAIL.<locale>.md` içinde

## Bilinen sınırlamalar

- Salt okunur: eklenti düzenleme, kaydetme, oluşturma veya silme sunmaz; hangi dosya türlerinin önizlenebileceğine DSH'nin yerel önizlemesi karar verir.
- Bölme bir DSH yeteneğidir: **oturum başına en fazla iki bölme**, host'un kendi eşikleri ve genişlikleriyle; eklenti kendi yeniden boyutlandırılabilir ağaç genişliğini uygulamaz.
- Sabitleme durumu oturum başına hatırlanır, ancak önizlemedeki geçerli dosya yeniden başlatmalar arasında geri yüklenmez (host sekme gezinme parametrelerini kalıcı olarak saklamaz).
- Kendi “Kod önizlemesi” sekmesini içeren 0.3.x sürümünden yükseltme yaparken eski önizleme sekmesi bir kez otomatik olarak kapatılır.

## Tartışmaya katılın

Sorularınız mı var, fikirleriniz mi, yoksa sadece DSH eklentileri hakkında konuşmak mı istiyorsunuz? LaravelAdmin QQ grubuna katılın: **391528810**.

<a href="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png"><img src="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png" width="280" alt="LaravelAdmin QQ grubu QR kodu"></a>

## Projeyi destekleyin

Çalışma Alanı Dosya Tezgahı size yardımcı oluyorsa yazara bir kahve ısmarlayabilirsiniz. Bağışlar tamamen gönüllüdür ve **açık kaynak lisansını, özellikleri veya güncellemeleri asla değiştirmez**.

<p align="center">
  <a href="https://www.laraveladmin.cn/dist/img/alipay.jpg"><img src="https://www.laraveladmin.cn/dist/img/alipay.jpg" width="200" alt="Alipay QR kodu"></a>
  <a href="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg"><img src="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg" width="200" alt="WeChat Pay QR kodu"></a>
</p>

> Aynı iletişim kutusu eklentinin içinde de bulunur: ağaç sekme şeridindeki ♥ → “Hakkında ve destek”; sürüm ve her iki depo burada listelenir. Bir QR koda tıklandığında DSH içinde büyütülür.

## Lisans

[MIT](../LICENSE) © 2026 zhangshiping
