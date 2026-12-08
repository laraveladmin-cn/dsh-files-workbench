# Banco di lavoro per i file dell'area di lavoro · dsh-files-workbench

**Un plugin per la barra laterale destra di DeepSeek Harness: fissa una scheda ad albero «File dell'area di lavoro» e mantieni il contenuto dei file in una scheda separata «Anteprima del codice»: facendo clic su un file l'albero non viene mai sostituito, e il fissaggio divide la barra laterale così entrambi restano affiancati.**

<!--LANG_SWITCH--> [简体中文](../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · **Italiano** · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.2.0 · DSH `>= 0.2.2-rc.5` · MIT

![Albero dell'area di lavoro e anteprima del codice affiancati](../images/window.en.png)

## Quale problema risolve

La pagina Files integrata di DSH apre effettivamente una scheda di anteprima, ma facendo clic su un altro file nell'albero dentro quell'anteprima **la scheda di anteprima viene sostituita sul posto**, e non esiste una disposizione in cui l'albero resti fissato con un'anteprima accanto. Leggere più file significa che la scheda continua a essere scambiata, oppure che le schede di anteprima si accumulano.

Questo plugin fa esattamente due cose:

- **File dell'area di lavoro**: una scheda di tipo pagina che mostra l'albero nativo dell'area di lavoro (caricamento lazy, icone e radice per sessione, tutti riutilizzati dall'host).
- **Anteprima del codice**: una scheda di tipo pagina che mostra il testo in sola lettura. Facendo clic su un file nell'albero si aggiorna solo questa scheda di anteprima; la scheda dell'albero resta dov'è.

Vuoi vederli affiancati? Fai clic sulla **puntina** a sinistra del titolo della scheda dell'albero: il plugin divide la barra laterale destra, inserisce un'anteprima vuota sull'altro lato e ogni file su cui fai clic successivamente si apre lì.

| Voci della guida | Layout diviso |
| --- | --- |
| ![Le due schede nella guida della barra laterale destra](../images/guide.en.png) | ![Albero e anteprima affiancati](../images/split.en.png) |

## Funzionalità

- **Un albero dei file fissato**: l'albero è una vera scheda di tipo pagina — facendo clic su file, anteprime o altre schede non viene mai sostituito.
- **Anteprima sul posto**: facendo clic su un altro file si scambia il contenuto della stessa scheda di anteprima invece di accumulare schede di anteprima.
- **Fissaggio = divisione**: un clic divide la barra laterale e apre un'anteprima vuota nel nuovo riquadro; rimuovendo il fissaggio l'anteprima resta lì per essere riutilizzata.
- **Sola lettura per design**: nessuna scrittura, rinomina o eliminazione. Le letture passano attraverso la capacità `workspaceFiles` dell'host, in sola lettura e limitate all'area di lavoro.
- **19 lingue dell'interfaccia**, in base all'impostazione della lingua di DSH: cinese semplificato, cinese tradizionale, inglese, giapponese, coreano, tedesco, francese, spagnolo, portoghese, russo, italiano, olandese, polacco, turco, indonesiano, vietnamita, thailandese, hindi e arabo (corretta direzione RTL).
- **Nessun passaggio di build, nessuna dipendenza aggiuntiva**: JavaScript puro; l'host carica direttamente `client.js`.

## Installazione

- **Marketplace dei plugin**: cerca `dsh-files-workbench`, installalo e abilitalo. Se il marketplace non lo ha ancora indicizzato, usa l'installazione locale qui sotto.
- **Directory locale**: DSH **Plugins** → **Add plugin** → seleziona la directory di questo repository; oppure fai eseguire a un agente `plugin_manager` `install_bundle` con il percorso assoluto di questa directory.
- Dopo l'installazione, **riavvia DSH** (su macOS `Cmd+Q` e riapri) o ricarica la pagina (`Cmd+R`) in modo che venga caricato il nuovo bundle client.

Disinstallazione: rimuovi il plugin dall'elenco **Plugins**, oppure usa `plugin_manager` `remove_bundle`.

## Utilizzo

1. Apri la barra laterale destra e fai clic su **+** in alto (o usa la pagina guida di un riquadro vuoto).
2. La guida mostra due schede, **File dell'area di lavoro** e **Anteprima del codice**. Fai clic su **File dell'area di lavoro** per aprire l'albero.
3. Fai clic su un file nell'albero: si apre la scheda **Anteprima del codice** con il suo contenuto. Fai clic su un altro file e la stessa scheda si aggiorna sul posto; la scheda dell'albero è ancora lì.
4. Per visualizzare affiancati, fai clic sulla puntina a sinistra del titolo della scheda dell'albero. La barra laterale si divide in due riquadri con l'albero e un'anteprima vuota; i file su cui fai clic successivamente vengono mostrati nel riquadro di anteprima.
5. Rimuovi il fissaggio facendo di nuovo clic sulla puntina. L'anteprima resta in quel riquadro e continua a essere riutilizzata.

## Come funziona (per i contributori)

- Entrambi i tipi di scheda sono registrati come tipi **page** tramite l'API pubblica `ctx.sidebarRightTabs.register()` (non dichiarano alcun indirizzo di risorsa); i loro punti di ingresso sono le schede della guida dietro il "+" della barra laterale.
- L'albero non viene reimplementato: la pagina esegue il rendering di `renderFactorySlot('sidebar.files.navigator', { useTabInfo, page: true, onOpen })`, riutilizzando la factory nativa dell'albero e assumendo il controllo solo del callback "file cliccato".
- L'anteprima legge il testo tramite `ctx.remote.workspaceFiles.read(sessionId, path, {}, signal)` (una capacità dell'host che restituisce una busta `ok/error`) e lo mostra come testo semplice riga per riga; i file non UTF-8, troppo grandi o fuori dall'area di lavoro ricevono messaggi di errore localizzati.
- La divisione, le schede e l'associazione alla sessione usano tutte API pubbliche dell'host (`openTab` / `split` / `close` / `openTabs` / `mounted`). Il plugin non sostituisce l'interfaccia dell'host né tocca il DOM di altri plugin.
- Il flag di fissaggio è memorizzato per sessione in `localStorage`. L'host non persiste i parametri di navigazione delle schede, quindi dopo un riavvio l'anteprima è vuota finché non fai di nuovo clic su un file.

## Compatibilità

- Richiede DSH `>= 0.2.2-rc.5` (baseline attuale).
- Funziona nella barra laterale destra di DSH Web/desktop; non modifica la barra laterale sinistra, l'area della conversazione o i permessi di scrittura dei file.

## Documentazione

- [Indice della documentazione](../README.md) (cinese)
- [Requisiti v0.5](../需求文档.md): user story, FR-01…FR-07, AC-01…AC-18, rischi, codice scheletro.
- [Registro di implementazione](../实现记录.md): mappatura requisiti-implementazione e verifica statica, end-to-end e su interfaccia reale (M1–M8).
- Pagine di dettaglio del plugin (19 lingue): [English](../DETAIL.en.md) · [简体中文](../DETAIL.zh.md) · altre in `docs/DETAIL.<locale>.md`
- Tutti i README tradotti si trovano in questa directory (`docs/readme/`).

## Limiti noti

- Testo semplice in sola lettura: nessuna modifica/salvataggio/creazione/eliminazione, nessuna evidenziazione della sintassi, nessuna anteprima di immagini o binari.
- La divisione è una capacità nativa di DSH: **al massimo due riquadri per sessione**; le soglie di divisione e le larghezze dei riquadri seguono l'host, il plugin non aggiunge un proprio trascinamento della larghezza.
- Il flag di fissaggio viene ricordato per sessione, ma il file attualmente in anteprima non viene ripristinato dopo un riavvio (l'host non persiste i parametri di navigazione delle schede).
- L'host non espone alcuna API per «chiudere le altre schede in questo riquadro», quindi il fissaggio elimina solo le schede di anteprima di questo plugin e lascia intatte le schede native.

## Unisciti alla discussione

Domande, idee o semplicemente voglia di parlare di plugin DSH? Unisciti al gruppo QQ LaravelAdmin: **391528810**.

<a href="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png"><img src="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png" width="280" alt="Codice QR del gruppo QQ LaravelAdmin"></a>

## Sostieni il progetto

Se il Banco di lavoro per i file dell'area di lavoro ti è utile, puoi offrire un caffè all'autore. Le donazioni sono volontarie, **non cambiano mai licenza, funzionalità o aggiornamenti** e non sbloccano alcun privilegio.

<p align="center">
  <a href="https://www.laraveladmin.cn/dist/img/alipay.jpg"><img src="https://www.laraveladmin.cn/dist/img/alipay.jpg" width="200" alt="Codice QR Alipay"></a>
  <a href="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg"><img src="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg" width="200" alt="Codice QR WeChat Pay"></a>
</p>

> La stessa voce è presente nel plugin: il pulsante ♥ nella barra del titolo della scheda dell'albero apre «Informazioni e supporto».

## Licenza

[MIT](../LICENSE) © 2026 zhangshiping
