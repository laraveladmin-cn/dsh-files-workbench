# Banco di lavoro per i file dell'area di lavoro · dsh-files-workbench

**Non ridisegna la pagina «File» di DeepSeek Harness: aggiunge una sola icona alla barra del titolo di quella pagina. Il suo menu contiene cinque voci: Fissa, Nuova scheda per file, Anteprima in sede, Mostra file e cartelle nascosti e Informazioni e supporto (le due voci di anteprima compaiono solo quando l'albero è fissato). All'apertura l'albero si fissa da solo e la barra laterale destra si divide in due; facendo clic su un file lo si affida all'anteprima nativa di DSH — per impostazione predefinita ogni file si apre in una nuova scheda, come in un editor, con un clic per tornare alla sostituzione in sede. Così l'albero non si sposta mai e il rendering Markdown, l'evidenziazione della sintassi, le immagini, i PDF e la visualizzazione Office restano tutti nativi.**

<!--LANG_SWITCH-->
[简体中文](../../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · **Italiano** · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.24.0 · macOS / Windows / Linux · DSH `>= 0.2.2-rc.5` · MIT

## Quale problema risolve

Nella pagina «File» nativa di DSH l'albero si fa da parte per lasciare spazio all'anteprima e il clic successivo la sostituisce. Tenere «l'albero fissato da una parte e l'anteprima nativa che segue dall'altra» richiede un ancoraggio manuale che il clic successivo annulla.

Questo plugin colma questa lacuna senza sostituire nulla:

- **Anteprima JSON (piega e JSON5, attiva per impostazione predefinita)**: `.json`/`.jsonc`/`.json5` si aprono in un albero JSON pieghevole (radice espansa, contenitori annidati compressi, espandi/comprimi tutto); passare al sorgente per l’evidenziazione JSON5; il JSON rigoroso offre il fallback JSON5; ricerca, selezione e aggiornamento automatico supportati; disattivabile dal menu.
- **Evidenziazione file di configurazione (attiva per impostazione predefinita)**: i modelli `.env.*` come `.env.example`, `.env.local` e `.env.production`, più `.gitignore` / `.gitignore.example`, si aprono in una vista in sola lettura con evidenziazione (commenti, chiavi, `=`, valori, virgolette e `export`; commenti, negazione `!`, cartella `/`, glob ed escape); `.env` resta nell’anteprima dell’host e i nomi `*.example` sconosciuti come `config.example` restano testo semplice; disattivabile dalla riga **Evidenziazione file di configurazione** del menu.
- **Gestione file (attiva per impostazione predefinita)**: il menu contestuale di file/cartelle dell’albero aggiunge **Cerca nei file…**, **Sostituisci nei file…** (cartelle) e **Rinomina…**, **Elimina…** (file e cartelle). La ricerca percorre ricorsivamente la cartella scelta e ignora per impostazione predefinita le cartelle comuni di dipendenze/build e `.gitignore` (elementi ignorati e nascosti possono essere mostrati), supporta maiuscole/minuscole, parola intera, regex e glob include/esclude, raggruppa i risultati per file e salta alla riga dell’anteprima; la sostituzione mostra prima l’anteprima dei file interessati, protegge ogni file con la versione e conserva fine riga/BOM; l’eliminazione sposta nel cestino di sistema per impostazione predefinita e chiede un’eliminazione definitiva confermata solo se il cestino non è disponibile; rinomina/elimina mantengono sincronizzate le schede di anteprima aperte. L’interruttore **Gestione file** del menu disattiva l’intera funzione.
- **Anteprima codice pieghevole (attiva per impostazione predefinita)**: file di codice come JS/TS/JSX/TSX, Python, Java, C/C++, Go, Rust, PHP, template Blade (`.blade.php`/`.blade`), CSS/SCSS/Sass/Less, HTML, YAML, SQL, XML e Vue si aprono direttamente nell’anteprima esistente con comprimi/espandi; la vista HTML renderizzata dell’host resta disponibile in «Apri con»; Blade comprime direttive di blocco come `@if`, `@foreach` e `@section`. Si disattiva dall’interruttore «Piegamento del codice» nel menu.
- **Pagina nativa, potenziata**: percorso, aggiornamento, ricerca e menu di VS Code restano esattamente dove sono; l'unica aggiunta è una **icona dell'albero dell'area di lavoro** a destra di quella barra del titolo. Apre un menu a cinque voci: **Fissa** (con l'etichetta di stato «Fissato / Non fissato» a destra), **Nuova scheda per file**, **Anteprima in sede** (le due voci di anteprima mostrano con una spunta la modalità corrente e compaiono solo quando l'albero è fissato), **Mostra file e cartelle nascosti** (l'albero elenca anche le voci nascoste quando è selezionato), un separatore e **Informazioni e supporto**. Scegliendo una voce il menu resta aperto, così si possono cambiare più opzioni di seguito.
- **Fissato all'apertura**: appena compare la scheda dell'albero la puntina si illumina e la barra laterale destra si divide in due riquadri — l'albero a sinistra, l'anteprima a destra. Lo stato della puntina viene ricordato per sessione e, se il fissaggio viene rimosso manualmente, non viene riattivato in silenzio.
- **Anteprima nativa**: il contenuto dei file è reso dai tipi di anteprima di DSH stesso (Markdown, evidenziazione della sintassi, immagini, PDF, Office…). Il plugin non legge mai un file, non converte contenuti e non chiede permessi di scrittura.
- **Nuova scheda per impostazione predefinita, come in un editor**: ogni clic su un file apre una nuova scheda nel riquadro di anteprima e conserva le precedenti; facendo clic su un file già aperto si porta in primo piano solo la sua scheda. La pagina predefinita che l'host crea alla divisione viene assunta solo dalla prima anteprima.
- **Sostituzione in sede su richiesta**: scegli **Anteprima in sede** nel menu dell'icona per tornare al comportamento precedente — una sola scheda di anteprima per riquadro, e facendo clic su un altro file se ne scambia il contenuto. In questa modalità **⌘/Ctrl+clic** apre comunque una nuova scheda. La modalità viene ricordata per sessione e sopravvive ai riavvii.
- **Mostra file e cartelle nascosti**: seleziona **Mostra file e cartelle nascosti** nel menu e l'albero elenca subito anche i file e le directory nascosti che iniziano con un punto, come `.git`, `.trae` e `.DS_Store`; deselezionando tornano nascosti. È la stessa scelta che modifica il pulsante a forma di occhio dell'host nella barra di ricerca, viene ricordata per area di lavoro e sopravvive a un ricaricamento, quindi la spunta del menu corrisponde sempre a quell'interruttore.
- **Funziona ancora dopo un ricaricamento**: dopo un aggiornamento della pagina o un riavvio di DSH l'host ripristina la disposizione a due riquadri mentre la memoria del plugin è vuota. Prima di aprire un file il plugin adotta il riquadro di anteprima già disegnato dall'host (legge solo la struttura della pagina, mai la memoria di layout dell'host), così i clic arrivano comunque in quel riquadro; se i riquadri sono stati uniti, il clic successivo li divide di nuovo.
- **I link della chat arrivano nel riquadro di anteprima**: quando l'albero è fissato, un file aperto da una conversazione con l'IA (compresi i riferimenti con numero di riga) arriva direttamente nel riquadro di anteprima invece di lampeggiare prima nel riquadro dell'albero; se esiste un solo riquadro, il plugin lo divide e apre il file direttamente nel nuovo riquadro. I **link web** di una conversazione (HTTP/HTTPS, aperti dall'host come scheda del browser) arrivano anch'essi nel riquadro di anteprima senza coprire l'albero fissato a sinistra.
- **Azioni sulla selezione**: seleziona del testo nell'anteprima e fai clic con il tasto destro — **Copia selezione**, **Incolla in una nuova conversazione** e **Incolla nella conversazione recente**, un elenco piatto di tre righe (senza sottomenu). L'aggiunta scrive il percorso del file, l'intervallo selezionato e il testo nella casella della conversazione di destinazione (solo bozza, mai inviata) e passa a quella conversazione. Le anteprime di codice e testo semplice citano l'intervallo esatto di righe e colonne; quelle Markdown, PDF e Office citano il percorso del file (e per PDF/Office l'intervallo di pagine) senza inventare numeri di riga, e l'**anteprima a segmenti** dei file oltre il limite cita solo il testo visibile (senza numeri di gutter, senza finte interruzioni di riga sui tagli rigidi). **Excel / CSV / TSV** sono disegnati su una canvas senza selezione DOM: seleziona le celle, premi **⌘/Ctrl+C**, poi usa il gruppo di azioni nell'intestazione dell'anteprima per incollare l'intervallo copiato come citazione in un blocco `tsv`; senza una copia recente cita solo il percorso del file. Le anteprime di immagini e file binari citano ancora solo il percorso. Per le pagine web installa il plugin della community **`dsh-builtin-browser`** (`dsh plugin --profile desktop add dsh-builtin-browser`) per navigare e citare le selezioni della pagina; i file `.html` locali possono passare a **Apri con › Codice/Testo semplice** per citazioni esatte di riga e colonna.
- **Mostra con un clic**: quando l'albero è fissato, la barra del titolo dell'anteprima guadagna un pulsante con il mirino. Un clic espande l'albero fissato fino a quel file, lo scorre fino a renderlo visibile ed evidenzia l'intera riga. Le cartelle chiuse si aprono livello per livello, l'evidenziazione segue quando un altro file viene aperto nell'anteprima e rimuovere il fissaggio nasconde il pulsante.
- **Informazioni e supporto**: l'ultima voce del menu dell'icona apre una finestra integrata che indica a quale plugin appartiene, con il gruppo QQ **391528810**, i codici QR per le donazioni dell'autore, la versione del plugin e i repository GitHub / Gitee; **Dettagli del plugin ›** in fondo apre la pagina di questo plugin nel pannello **Plugins** di DSH per abilitarlo, disabilitarlo o configurarlo, e facendo clic su un codice QR lo si ingrandisce dentro DSH invece di aprire il browser.
- **19 lingue dell'interfaccia**: i testi seguono la lingua di DSH in tempo reale. L'artefatto pubblicato è un unico `dist/client.js`: nessun passaggio di build, nessuna dipendenza di runtime aggiuntiva, JavaScript puro.

## Screenshot

![Screenshot: albero delle cartelle fissato a sinistra, anteprima codice nativa di DSH a destra, una scheda per file per impostazione predefinita](../images/preview-pinned.en.webp)

| ② Menu dell'albero | ③ Clic destro dopo la selezione |
| --- | --- |
| ![Screenshot: il menu dell'albero con Fissa, anteprima in nuova scheda/in sede, mostra file nascosti, sette interruttori delle funzioni e Informazioni e supporto](../images/preview-menu.en.webp) | ![Screenshot: dopo aver selezionato il codice, il menu contestuale con tre voci — Copia selezione / Incolla in una nuova conversazione / Incolla nella conversazione recente](../images/preview-selection.en.webp) |

| ④ Il riferimento arriva nel campo della conversazione | ⑤ Anteprima a segmenti per file sovradimensionati |
| --- | --- |
| ![Screenshot: il riferimento al codice appare come una pillola nel campo della conversazione — solo bozza, mai inviata automaticamente](../images/preview-chat.en.webp) | ![Screenshot: anteprima a segmenti di un file sovradimensionato, solo 256 KiB per segmento, con segmento precedente / successivo / vai al byte / copia questo segmento](../images/preview-segmented.en.webp) |

**Come aprirlo**

| ① Aprire la barra laterale destra | ② Scegliere «File dell'area di lavoro» |
| --- | --- |
| ![Fai clic sull'icona «Apri la barra laterale destra» in alto a destra della sessione](../images/open.en.png) | ![Scegli la scheda nativa «File dell'area di lavoro» nella pagina «Avvio»; l'albero si fissa da solo e divide la barra laterale](../images/guide.en.png) |

## Installazione

- **Marketplace dei plugin / npm**: cerca `dsh-files-workbench` nel marketplace dei plugin di DSH, oppure esegui `dsh plugin --profile <profile> add dsh-files-workbench` per qualsiasi profilo, poi abilitalo.
- **Directory locale**: DSH **Plugins** → **Add plugin** → seleziona la directory di questo repository; oppure lascia che l'agente esegua `plugin_manager` `install_bundle` con il percorso assoluto di questa directory.
- **Riavvia DSH** (su macOS `Cmd+Q`, poi riaprilo) o ricarica la pagina (`Cmd+R`) in modo che venga caricato il nuovo bundle client.

Disinstallazione: rimuovi il plugin dall'elenco **Plugins**, oppure usa `plugin_manager` `remove_bundle`.

## Utilizzo

1. Apri la barra laterale destra, fai clic su **+** in alto, poi sulla scheda nativa **File dell'area di lavoro** nella pagina guida (il plugin non aggiunge una propria scheda; potenzia solo quella pagina nativa).
2. L'albero si apre, la puntina si illumina automaticamente e la barra laterale destra si divide in due riquadri (se esistono già due riquadri o lo spazio non basta valgono le regole di posizionamento dell'host e la puntina resta attiva).
3. Fai clic su un file nell'albero → l'anteprima nativa si apre nell'altro riquadro (per impostazione predefinita in una nuova scheda di anteprima).
4. Fai clic su un altro file → si apre un'altra scheda e tutte le precedenti restano; facendo clic su un file già aperto lo si porta semplicemente in primo piano. Per tornare a «una sola scheda con sostituzione in sede», apri il menu dell'**icona dell'albero dell'area di lavoro** e scegli **Anteprima in sede** (le due voci mostrano la modalità corrente con una spunta; in quella modalità ⌘/Ctrl+clic apre comunque una nuova scheda). Scegli **Nuova scheda per file** per tornare indietro.
5. Quando l'albero è fissato, la barra del titolo dell'anteprima mostra un pulsante con il mirino: fai clic per espandere l'albero fino al file visualizzato, scorrerlo fino a renderlo visibile ed evidenziare l'intera riga (le cartelle chiuse si aprono livello per livello).
6. Per vedere anche i file nascosti: apri il menu dell'**icona dell'albero dell'area di lavoro** e seleziona **Mostra file e cartelle nascosti**; l'albero elenca subito i file e le directory nascosti che iniziano con un punto. Deseleziona per ripristinare il filtro.
7. Vuoi tornare al comportamento dell'host? Scegli **Fissa** nel menu (a destra mostra «Fissato») per togliere il fissaggio; scegli di nuovo per fissare ancora.
8. Feedback, donazioni o codici QR: **Informazioni e supporto**, l'ultima voce del menu.

## Relazione con la pagina «File» nativa

- **Potenziamento, non sostituzione**: nessun tipo di pagina proprio, nessun visualizzatore disegnato a mano, nessuna logica di lettura dei file.
- L'unica aggiunta visiva è la singola icona e il suo menu nella barra del titolo della pagina nativa; il fissaggio organizza solo il layout e, una volta rimosso, il controllo torna interamente all'host.
- Non si appropria di altre schede, non legge il DOM di altri plugin e non modifica i permessi o i confini dell'area di lavoro dell'host.

## Come funziona (per i contributori)

- Un unico pulsante di ingresso viene iniettato nella barra del titolo nativa dei file tramite `ctx.slots.inject('sidebar.right.tab.files.actions', …)` — quello slot è dichiarato dal pacchetto nativo dei file dentro `FilesBody` e porta con sé l'`absolutePath` per sessione. Il pulsante apre un menu disegnato dal plugin stesso (`role="menu"` + `menuitemcheckbox` / `menuitem`).
- Lo stato della puntina vive solo in `localStorage` (per sessione); all'apertura della pagina «File» il fissaggio avviene automaticamente una volta, un fissaggio rimosso manualmente non viene riattivato, e la riga **Fissa** espone il proprio stato tramite `aria-checked` oltre all'etichetta «Fissato / Non fissato».
- Quando l'albero è fissato, il plugin intercetta i clic sulle righe dei file nella pagina «File» nativa in fase di cattura (righe delle cartelle, stato non fissato e gli altri clic non vengono toccati), risolve l'indirizzo `dsh-resource://file/session/<sid>/<path>` e chiama direttamente `ctx.sidebarRight.openResource(address, { paneId, revealIfOpened: false })` nel riquadro di anteprima, così il riquadro dell'albero non sfarfalla mai. Quando un clic non viene intercettato (ad esempio se l'host apre un file da programma), il plugin ricade sulla via di osservazione: trova la scheda dell'host nell'istantanea `ctx.sidebarRight.openTabs`, la riapre con `openResource(..., { replaceTab })` nel riquadro fissato e chiude la copia dell'host in un `setTimeout` — modificare il layout nella stessa notifica manda in crash la superficie.
- Dopo un ricaricamento o un riavvio i due riquadri sono il ripristino dell'host mentre la memoria del plugin è vuota: prima di aprire un file il plugin adotta il riquadro che l'host ha già disegnato con `adoptPreviewPane` (legge solo la struttura della pagina, mai la memoria `dsh.sidebar-right.v1.*`) e registra le sue schede esistenti in `opened`; se i riquadri sono stati uniti, li divide di nuovo.
- Mostra file e cartelle nascosti: l'albero e il filtro delle voci nascoste appartengono all'host, il cui pulsante a forma di occhio si trova nella barra di ricerca (`[data-files-show-hidden]`) e la cui scelta è salvata nel `dsh.sidebar-files.workspace-search.v1` dell'host (per area di lavoro). Il plugin non ne conserva copia: la riga del menu si limita a **inoltrare** un clic — apre la barra di ricerca se è chiusa, preme l'occhio e la richiude nello stesso task, senza dipingere stati intermedi. La spunta viene letta da `aria-pressed` dell'occhio oppure, se l'occhio non è nel DOM, dalla preferenza dell'area di lavoro salvata dall'host; un host senza quell'interruttore lascia la riga inerte, senza errori.
- Modalità anteprima: `localStorage` memorizza `modes[sessionId]` per sessione (il valore predefinito `tabs` non viene mai scritto). In modalità `tabs` il plugin ricorda le schede di anteprima che ha aperto (`opened`, al massimo 64) per mettere a fuoco solo le proprie; in modalità `replace` punta `replaceTab` alla scheda di anteprima corrente di quel riquadro, per sostituire in sede. Le due righe di modalità compaiono solo quando l'albero è fissato e lasciano il menu aperto quando vengono scelte.
- La divisione usa `ctx.sidebarRight.split()` ed elimina la scheda iniziale tramite un confronto su `openTabs`; l'host consente al massimo due riquadri, quindi il plugin ricade sul posizionamento nativo quando lo spazio non basta.
- Si usano solo API pubbliche dell'host (`slot` injection, `openResource` / `split` / `close` / `openTabs` / `mounted`); non si legge il contenuto dei file e `remote.workspaceFiles` non è necessario.

## Documentazione

- [Indice della documentazione](../README.md): punto d'ingresso a requisiti, implementazione e documenti di rilascio
- [Documento dei requisiti](../需求文档.md) · [Note di implementazione](../实现记录.md): contratto di comportamento, criteri di accettazione ed evidenze dei test
- [Pagina di dettaglio del plugin](../DETAIL.it.md) · [Changelog](../../CHANGELOG.md) · [LICENSE](../../LICENSE)

## Partecipa alla discussione

Gruppo QQ: **391528810** — scansiona per entrare; domande, suggerimenti o semplicemente due chiacchiere sui plugin DSH sono benvenuti.

[![Codice QR del gruppo QQ LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

## Sostieni il progetto

Se il Banco di lavoro per i file dell'area di lavoro ti è utile, puoi offrire un caffè all'autore. Le donazioni sono volontarie e non cambiano mai la licenza, le funzionalità o gli aggiornamenti.

| Alipay | WeChat Pay |
| --- | --- |
| [![Codice QR Alipay](https://www.laraveladmin.cn/dist/img/alipay.jpg)](https://www.laraveladmin.cn/dist/img/alipay.jpg) | [![Codice QR WeChat Pay](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg)](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg) |

| Informazioni e supporto | Codice QR ingrandito nell'app |
| --- | --- |
| ![Finestra Informazioni e supporto](../images/support.en.png) | ![Codice QR ingrandito](../images/zoom.en.png) |

Lo stesso ingresso esiste anche dentro il plugin: l'icona nella barra del titolo dei file → **Informazioni e supporto** nel suo menu, con versione, codice QR del gruppo QQ e codici per le donazioni; un codice QR si ingrandisce dentro DSH invece di aprire il browser.

## Licenza

MIT © 2026 zhangshiping
