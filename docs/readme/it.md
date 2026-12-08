# Banco di lavoro per i file dell'area di lavoro · dsh-files-workbench

**Un plugin per la barra laterale destra di DeepSeek Harness: una scheda ad albero «File dell'area di lavoro» fissata in modo permanente. All'apertura la puntina si illumina da sola e la barra laterale si divide in due; facendo clic su un file, questo si apre nell'anteprima file nativa di DeepSeek Harness — rendering Markdown, evidenziazione della sintassi, immagini / PDF / Office — e facendo clic su un altro file l'anteprima viene sostituita sul posto mentre l'albero resta fermo.**

<!--LANG_SWITCH-->
[简体中文](../../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · **Italiano** · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.4.0 · DSH `>= 0.2.2-rc.5` · MIT

![Albero dei file fissato a sinistra e anteprima nativa di DSH che apre un file di codice a destra](../images/window.en.png)

## Quale problema risolve

La pagina File integrata di DSH apre effettivamente un'anteprima, ma quando scegli un altro file l'albero perde il suo posto e la scheda di anteprima viene sostituita; una disposizione in cui l'albero resta fissato con un'anteprima accanto non è offerta dall'host di serie.

Questo plugin fa una cosa sola, ma la fa fino in fondo:

- **La scheda di pagina «File dell'area di lavoro»** mostra l'albero nativo dell'area di lavoro (caricamento lazy, icone e radice per sessione, tutto riutilizzato dall'host).
- **Fissata all'apertura**: la scheda illumina da sola la propria puntina e, appena compare, divide la barra laterale destra in due riquadri — l'albero a sinistra, lo spazio per l'anteprima a destra.
- **Anteprima nativa**: facendo clic su un file lo si affida all'anteprima file integrata di DSH (Markdown, evidenziazione della sintassi, immagini, PDF, Office…). Il plugin non disegna mai un proprio visualizzatore.
- **Sostituzione sul posto**: facendo clic su un altro file si sostituisce il contenuto della scheda di anteprima nativa, così le schede di anteprima non si accumulano e l'albero non si sposta.

| Voce della guida | Informazioni e supporto |
| --- | --- |
| ![La scheda «Albero dei file fissato» nella guida della barra laterale destra](../images/guide.en.png) | ![Finestra «Informazioni e supporto»: gruppo QQ, codici QR per le donazioni, versione e repository](../images/support.en.png) |

## Funzionalità

- **Un albero dei file fissato**: l'albero è una vera scheda di pagina — facendo clic su file, anteprime o altre schede non viene mai sostituito.
- **Fissaggio e divisione automatici**: aprendo la scheda si illumina la puntina e la barra laterale si divide; lo stato della puntina viene ricordato per sessione e la divisione viene ripristinata quando torni.
- **Anteprima nativa**: il rendering dei file è delegato ai tipi di anteprima di DeepSeek Harness, quindi funzionano Markdown, codice con evidenziazione della sintassi, immagini, PDF e file Office; il plugin non legge mai i file dell'area di lavoro e non ha accesso in scrittura.
- **Aggiornamenti sul posto**: una sola scheda di anteprima per riquadro — cambiando file se ne sostituisce il contenuto.
- **Informazioni e supporto**: il ♥ nella barra delle schede dell'albero apre una finestra con il gruppo QQ, i codici QR per le donazioni, la versione del plugin e i repository GitHub / Gitee. I codici QR si ingrandiscono dentro DSH invece di aprire una scheda del browser.
- **19 lingue dell'interfaccia**, in base all'impostazione della lingua di DSH: cinese semplificato, cinese tradizionale, inglese, giapponese, coreano, tedesco, francese, spagnolo, portoghese, russo, italiano, olandese, polacco, turco, indonesiano, vietnamita, thailandese, hindi e arabo (corretta direzione RTL).
- **Nessun passaggio di build, nessuna dipendenza aggiuntiva**: JavaScript puro; l'host carica direttamente `client.js`.

## Installazione

- **Marketplace dei plugin**: cerca `dsh-files-workbench`, installalo e abilitalo. Se il marketplace non lo ha ancora indicizzato, usa l'installazione locale qui sotto.
- **Directory locale**: DSH **Plugins** → **Add plugin** → seleziona la directory di questo repository; oppure fai eseguire a un agente `plugin_manager` `install_bundle` con il percorso assoluto di questa directory.
- Dopo l'installazione, **riavvia DSH** (su macOS `Cmd+Q` e riapri) o ricarica la pagina (`Cmd+R`) in modo che venga caricato il nuovo bundle client.

Disinstallazione: rimuovi il plugin dall'elenco **Plugins**, oppure usa `plugin_manager` `remove_bundle`.

## Utilizzo

1. Apri la barra laterale destra e fai clic sul **+** in cima alla barra delle schede.
2. Fai clic su **Albero dei file fissato** nella pagina guida: la scheda si apre, la puntina si illumina e la barra laterale si divide in due riquadri.
3. Fai clic su un file nell'albero → l'anteprima nativa di DeepSeek Harness lo apre a destra (rendering Markdown, evidenziazione della sintassi, ecc.).
4. Fai clic su un altro file → l'anteprima viene sostituita sul posto; l'albero resta fissato.
5. Per rimuovere il fissaggio: fai clic sulla puntina nel titolo della scheda; fai di nuovo clic (o riapri la scheda del plugin) per ripristinarlo.
6. Per feedback o sponsorizzazioni: fai clic sul ♥ nella barra delle schede dell'albero.

## Come è costruito (per i contributori)

- Il tipo di scheda è un **tipo page** registrato tramite l'API pubblica `ctx.sidebarRightTabs.register()` (non rivendica alcun indirizzo di risorsa); la sua voce è la scheda della guida dietro il **+** della barra laterale destra.
- L'albero non viene ridisegnato: la pagina chiama `renderFactorySlot('sidebar.files.navigator', { useTabInfo, page: true, onOpen })` e assume il controllo solo del callback «file cliccato».
- Anche l'anteprima non viene ridisegnata: il callback passa l'indirizzo `dsh-resource://file/...` a `ctx.sidebarRight.openResource()`, così lo rende il tipo di anteprima nativo dell'host; la scheda di anteprima viene sostituita tramite `replaceTab`.
- Fissaggio automatico: al montaggio la scheda chiama `ctx.sidebarRight.split()` e registra la scheda iniziale del nuovo riquadro da uno snapshot di `openTabs`, così il successivo clic su un file finisce naturalmente in quel riquadro.
- Divisioni, schede e associazione alla sessione passano tutte dalle API pubbliche dell'host (`openResource` / `split` / `close` / `openTabs` / `mounted`); il plugin non sostituisce l'interfaccia dell'host, non legge il DOM di altri plugin e non legge mai direttamente il contenuto dei file.
- Lo stato della puntina e la memoria del riquadro di anteprima sono memorizzati per sessione in `localStorage`; l'host non persiste i parametri di navigazione delle schede, quindi dopo un riavvio l'anteprima è vuota finché non fai di nuovo clic su un file.

## Compatibilità

- Richiede DSH `>= 0.2.2-rc.5` (la baseline attuale).
- Funziona nella barra laterale destra di DSH Web / desktop; non tocca la barra laterale sinistra, l'area della conversazione o i permessi sui file.

## Documentazione

- [Indice della documentazione](../README.md)
- [Documento dei requisiti](../需求文档.md) (cinese): user story, FR-01…FR-09, AC-01…AC-22
- [Note di implementazione](../实现记录.md) (cinese): mappatura dei requisiti e registro di verifica (M1–M9)
- Pagine di dettaglio del plugin (19 lingue): [简体中文](../DETAIL.zh.md) · [English](../DETAIL.en.md) · le altre lingue sono in `docs/DETAIL.<locale>.md`

## Limiti noti

- Sola lettura: il plugin non offre modifica, salvataggio, creazione o eliminazione; quali tipi di file possono essere visualizzati lo decide l'anteprima nativa di DSH.
- La divisione è una capacità di DSH: **al massimo due riquadri per sessione**, con le soglie e le larghezze dell'host; il plugin non implementa una propria larghezza ridimensionabile per l'albero.
- Lo stato della puntina viene ricordato per sessione, ma il file attualmente nell'anteprima non viene ripristinato dopo un riavvio (l'host non persiste i parametri di navigazione delle schede).
- Aggiornando da 0.3.x (che includeva una propria scheda «Anteprima del codice») la vecchia scheda di anteprima viene chiusa automaticamente una volta.

## Partecipa alla discussione

Domande, idee o semplicemente voglia di parlare di plugin DSH? Unisciti al gruppo QQ LaravelAdmin: **391528810**.

<a href="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png"><img src="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png" width="280" alt="Codice QR del gruppo QQ LaravelAdmin"></a>

## Sostieni il progetto

Se il Banco di lavoro per i file dell'area di lavoro ti è utile, puoi offrire un caffè all'autore. Le donazioni sono del tutto volontarie e **non cambiano mai la licenza open source, le funzionalità o gli aggiornamenti**.

<p align="center">
  <a href="https://www.laraveladmin.cn/dist/img/alipay.jpg"><img src="https://www.laraveladmin.cn/dist/img/alipay.jpg" width="200" alt="Codice QR Alipay"></a>
  <a href="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg"><img src="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg" width="200" alt="Codice QR WeChat Pay"></a>
</p>

> La stessa finestra esiste anche dentro il plugin: il ♥ nella barra delle schede dell'albero → «Informazioni e supporto», con la versione e i due repository. Facendo clic su un codice QR lo si ingrandisce dentro DSH.

## Licenza

[MIT](../LICENSE) © 2026 zhangshiping
