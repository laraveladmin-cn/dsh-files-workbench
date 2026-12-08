# Çalışma Alanı Dosya Tezgahı · dsh-files-workbench

**DeepSeek Harness'ın sağ kenar çubuğu için bir eklenti: “Çalışma alanı dosyaları” ağaç sekmesini sabitleyin ve dosya içeriklerini ayrı bir “Kod önizlemesi” sekmesinde tutun — bir dosyaya tıklamak ağacı asla değiştirmez ve sabitleme kenar çubuğunu böler, böylece ikisi yan yana kalır.**

<!--LANG_SWITCH--> [简体中文](../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · **Türkçe** · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.2.0 · DSH `>= 0.2.2-rc.5` · MIT

![Çalışma alanı ağacı ve kod önizlemesi yan yana](../images/window.en.png)

## Hangi sorunu çözer

DSH'nin yerleşik Files sayfası bir önizleme sekmesi açar, ancak o önizlemenin içindeki ağaçta başka bir dosyaya tıklamak **önizleme sekmesini yerinde değiştirir** ve ağacın sabit kaldığı ve yanında bir önizlemenin bulunduğu bir düzen yoktur. Birden çok dosyayı okumak, sekmelerin sürekli değiştirilmesi veya önizleme sekmelerinin yığılması anlamına gelir.

Bu eklenti tam olarak iki şey yapar:

- **Çalışma alanı dosyaları**: yerel çalışma alanı ağacını işleyen bir page sekmesi (lazy loading, simgeler ve oturum başına kök dizin, hepsi host'tan yeniden kullanılır).
- **Kod önizlemesi**: metni salt okunur gösteren bir page sekmesi. Ağaçtaki bir dosyaya tıklamak yalnızca bu önizleme sekmesini günceller; ağaç sekmesi olduğu yerde kalır.

Yan yana görmek ister misiniz? Ağaç sekmesi başlığının solundaki **sabitleme simgesine** tıklayın: eklenti sağ kenar çubuğunu böler, diğer tarafa boş bir önizleme bırakır ve bundan sonra tıkladığınız her dosya orada açılır.

| Kılavuz öğeleri | Bölünmüş düzen |
| --- | --- |
| ![Sağ kenar çubuğu kılavuzundaki iki kart](../images/guide.en.png) | ![Ağaç ve önizleme yan yana](../images/split.en.png) |

## Özellikler

- **Sabitlenmiş dosya ağacı**: ağaç gerçek bir page sekmesidir — dosyalara, önizlemelere veya diğer sekmelere tıklamak onu asla değiştirmez.
- **Yerinde önizleme**: başka bir dosyaya tıklamak, önizleme sekmelerini yığmak yerine aynı önizleme sekmesinin içeriğini değiştirir.
- **Sabitleme = bölme**: tek tıklama kenar çubuğunu böler ve yeni bölmede boş bir önizleme açar; sabitleme kaldırıldığında önizleme yeniden kullanılmak üzere orada kalır.
- **Tasarım gereği salt okunur**: yazma, yeniden adlandırma veya silme yok. Okumalar host'un `workspaceFiles` yeteneği üzerinden yapılır; salt okunur ve çalışma alanıyla sınırlıdır.
- **19 arayüz dili**, DSH dil ayarını izler: Basitleştirilmiş Çince, Geleneksel Çince, İngilizce, Japonca, Korece, Almanca, Fransızca, İspanyolca, Portekizce, Rusça, İtalyanca, Hollandaca, Lehçe, Türkçe, Endonezce, Vietnamca, Tayca, Hintçe ve Arapça (doğru RTL yönü).
- **Derleme adımı yok, ek bağımlılık yok**: düz JavaScript; host `client.js` dosyasını doğrudan yükler.

## Kurulum

- **Eklenti marketi**: `dsh-files-workbench` araması yapın, kurun ve etkinleştirin. Market henüz indekslemediyse aşağıdaki yerel kurulumu kullanın.
- **Yerel dizin**: DSH **Plugins** → **Add plugin** → bu depo dizinini seçin; veya bir ajana `plugin_manager` `install_bundle` komutunu bu dizinin mutlak yoluyla çalıştırtın.
- Kurulduktan sonra **DSH'yi yeniden başlatın** (macOS `Cmd+Q` ve yeniden açın) ya da yeni istemci paketinin yüklenmesi için sayfayı yenileyin (`Cmd+R`).

Kaldırma: eklentiyi **Plugins** listesinden kaldırın veya `plugin_manager` `remove_bundle` kullanın.

## Kullanım

1. Sağ kenar çubuğunu açın ve üstteki **+** düğmesine tıklayın (veya boş bir bölmenin kılavuz sayfasını kullanın).
2. Kılavuz iki kart gösterir: **Çalışma alanı dosyaları** ve **Kod önizlemesi**. Ağacı açmak için **Çalışma alanı dosyaları** kartına tıklayın.
3. Ağaçtaki bir dosyaya tıklayın: **Kod önizlemesi** sekmesi içeriğiyle açılır. Başka bir dosyaya tıklayın, aynı sekme yerinde güncellenir; ağaç sekmesi hâlâ oradadır.
4. Yan yana görüntülemek için ağaç sekmesi başlığının solundaki sabitleme simgesine tıklayın. Kenar çubuğu, ağaç ve boş bir önizlemeyle iki bölmeye ayrılır; bundan sonra tıkladığınız dosyalar önizleme bölmesinde görünür.
5. Sabitleme simgesine tekrar tıklayarak sabitlemeyi kaldırın. Önizleme o bölmede kalır ve kullanılmaya devam eder.

## Nasıl çalışır (katkıda bulunanlar için)

- Her iki sekme türü de genel `ctx.sidebarRightTabs.register()` API'si aracılığıyla **page** türü olarak kaydedilir (herhangi bir kaynak adresi talep etmezler); giriş noktaları kenar çubuğunun "+" düğmesinin arkasındaki kılavuz kartlarıdır.
- Ağaç yeniden uygulanmaz: sayfa `renderFactorySlot('sidebar.files.navigator', { useTabInfo, page: true, onOpen })` işler, yerel ağaç fabrikasını yeniden kullanır ve yalnızca "dosyaya tıklandı" geri çağrısını devralır.
- Önizleme metni `ctx.remote.workspaceFiles.read(sessionId, path, {}, signal)` aracılığıyla okur (bir `ok/error` zarfı döndüren host yeteneği) ve satır satır düz metin olarak işler; UTF-8 olmayan, aşırı büyük veya çalışma alanı dışındaki dosyalar için yerelleştirilmiş hata mesajları gösterilir.
- Bölme, sekmeler ve oturum bağlama, hepsi genel host API'lerini kullanır (`openTab` / `split` / `close` / `openTabs` / `mounted`). Eklenti host arayüzünün yerini almaz ve diğer eklentilerin DOM'una dokunmaz.
- Sabitleme bayrağı oturum başına `localStorage` içinde saklanır. Host sekme gezinme parametrelerini kalıcı olarak saklamaz, bu nedenle yeniden başlatmadan sonra bir dosyaya tekrar tıklayana kadar önizleme boştur.

## Uyumluluk

- DSH `>= 0.2.2-rc.5` gerektirir (mevcut temel sürüm).
- DSH Web/masaüstü sağ kenar çubuğunda çalışır; sol kenar çubuğunu, konuşma alanını veya dosya yazma izinlerini değiştirmez.

## Belgeler

- [Belge dizini](../README.md) (Çince)
- [Gereksinimler v0.5](../需求文档.md): kullanıcı hikâyeleri, FR-01…FR-07, AC-01…AC-18, riskler, iskelet kod.
- [Uygulama kaydı](../实现记录.md): gereksinimden uygulamaya eşleme ve statik, uçtan uca ve gerçek arayüz (M1–M8) doğrulaması.
- Eklenti ayrıntı sayfaları (19 dil): [English](../DETAIL.en.md) · [简体中文](../DETAIL.zh.md) · diğerleri `docs/DETAIL.<locale>.md` altında
- Tüm çevrilmiş README dosyaları bu dizinde bulunur (`docs/readme/`).

## Bilinen sınırlamalar

- Salt okunur düz metin: düzenleme/kaydetme/oluşturma/silme yok, söz dizimi vurgulama yok, görsel veya ikili dosya önizlemesi yok.
- Bölme yerel bir DSH yeteneğidir: **oturum başına en fazla iki bölme**; bölme eşikleri ve bölme genişlikleri host'u izler, eklenti kendi genişlik sürüklemesini eklemez.
- Sabitleme bayrağı oturum başına hatırlanır, ancak geçerli önizleme dosyası yeniden başlatmalar arasında geri yüklenmez (host sekme gezinme parametrelerini kalıcı olarak saklamaz).
- Host "bu bölmedeki diğer sekmeleri kapat" API'si sunmaz, bu nedenle sabitleme yalnızca bu eklentinin kendi önizleme sekmelerini temizler ve yerel sekmelere dokunmaz.

## Tartışmaya katılın

Sorularınız, fikirleriniz mi var ya da sadece DSH eklentileri hakkında sohbet etmek mi istiyorsunuz? LaravelAdmin QQ grubuna katılın: **391528810**.

<a href="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png"><img src="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png" width="280" alt="LaravelAdmin QQ grubu QR kodu"></a>

## Projeyi destekleyin

Çalışma Alanı Dosya Tezgahı işinize yarıyorsa yazara bir kahve ısmarlayabilirsiniz. Bağışlar gönüllülük esasına dayanır, **lisansı, özellikleri veya güncellemeleri asla değiştirmez** ve hiçbir ayrıcalık sağlamaz.

<p align="center">
  <a href="https://www.laraveladmin.cn/dist/img/alipay.jpg"><img src="https://www.laraveladmin.cn/dist/img/alipay.jpg" width="200" alt="Alipay QR kodu"></a>
  <a href="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg"><img src="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg" width="200" alt="WeChat Pay QR kodu"></a>
</p>

> Aynı giriş eklentinin içinde de bulunur: ağaç sekmesinin başlık çubuğundaki ♥ düğmesi “Hakkında ve destek” penceresini açar.

## Lisans

[MIT](../LICENSE) © 2026 zhangshiping
