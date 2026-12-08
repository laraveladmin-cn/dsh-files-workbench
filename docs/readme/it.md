# Banco di lavoro per i file dell'area di lavoro · dsh-files-workbench

**Non ridisegna la pagina «File» di DeepSeek Harness: aggiunge una sola icona alla barra del titolo di quella pagina — il suo menu contiene fissa l'albero / rimuovi fissaggio, donazioni e supporto e la modalità anteprima. All'apertura l'albero si fissa da solo e la barra laterale destra si divide in due; facendo clic su un file lo si affida all'anteprima nativa di DSH — per impostazione predefinita ogni file si apre in una nuova scheda, come in un editor, e un clic riporta alla sostituzione sul posto — così l'albero non si sposta mai e il rendering Markdown, l'evidenziazione della sintassi, le immagini, i PDF e la visualizzazione Office restano tutti nativi.**

<!--LANG_SWITCH-->
[简体中文](../../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · **Italiano** · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.8.2 · DSH `>= 0.2.2-rc.5` · MIT

## Quale problema risolve

Nella pagina «File» nativa di DSH l'albero si fa da parte per lasciare spazio all'anteprima e il clic successivo la sostituisce. Tenere «l'albero fissato da una parte e l'anteprima nativa che segue dall'altra» richiede un ancoraggio manuale che il clic successivo annulla.

Questo plugin colma questa lacuna senza sostituire nulla:

- **Pagina nativa, potenziata**: percorso, aggiornamento, ricerca e menu di VS Code restano esattamente dove sono; l'unica aggiunta è una **icona dell'albero dell'area di lavoro** a destra di quella barra del titolo. Apre un piccolo menu con tre opzioni: fissa l'albero / rimuovi fissaggio (la spunta mostra lo stato attuale), **donazioni e supporto** e una riga della modalità anteprima che alterna tra nuova scheda per file e anteprima in sede (la riga della modalità ha senso solo con l'albero fissato).
- **Fissato all'apertura**: appena compare la scheda dell'albero la puntina si illumina e la barra laterale destra si divide in due riquadri — l'albero a sinistra, l'anteprima a destra. Lo stato della puntina viene ricordato per sessione.
- **Anteprima nativa**: il contenuto dei file è reso dai tipi di anteprima di DSH stesso (Markdown, evidenziazione della sintassi, immagini, PDF, Office…). Il plugin non legge mai un file, non converte contenuti e non chiede permessi di scrittura.
- **Nuova scheda per impostazione predefinita, come in un editor**: ogni clic su un file apre una nuova scheda nel riquadro di anteprima e conserva le precedenti; facendo clic su un file già aperto si porta in primo piano solo la sua scheda. La pagina predefinita che l'host crea alla divisione viene assunta solo dalla prima anteprima.
- **Sostituzione sul posto su richiesta**: facendo clic sulla riga della modalità anteprima nel menu dell'icona e passando all'**anteprima in sede** si torna al comportamento precedente — una sola scheda di anteprima per riquadro, e facendo clic su un altro file se ne scambia il contenuto. In questa modalità **⌘/Ctrl+clic** apre comunque una nuova scheda. La modalità viene ricordata per sessione e sopravvive ai riavvii.
- **Mostra con un clic**: quando l'albero è fissato, la barra del titolo dell'anteprima guadagna un pulsante con il mirino. Un clic espande l'albero fissato fino a quel file, lo scorre fino a renderlo visibile ed evidenzia l'intera riga. Le cartelle chiuse si aprono livello per livello, l'evidenziazione segue quando un altro file viene aperto nell'anteprima e rimuovere il fissaggio nasconde il pulsante.
- **Donazioni e supporto**: il secondo elemento del menu dell'icona apre una finestra integrata che indica a quale plugin appartiene, con il gruppo QQ **391528810**, i codici QR per le donazioni dell'autore, la versione del plugin e i repository GitHub / Gitee; **Dettagli del plugin ›** in fondo apre la pagina di questo plugin nel pannello **Plugins** di DSH per abilitarlo, disabilitarlo o configurarlo, e facendo clic su un codice QR lo si ingrandisce dentro DSH invece di aprire il browser.
- **19 lingue dell'interfaccia**, nessun passaggio di build, nessuna dipendenza aggiuntiva — JavaScript puro.

## Screenshot

![Riquadri rossi: la barra del titolo della pagina «File» nativa guadagna una sola icona dell'albero dell'area di lavoro, il cui menu contiene fissa, donazioni e supporto e modalità anteprima; il riquadro destro è l'anteprima nativa di DSH](../images/window.en.png)

> Legenda: ① l'unica icona dell'albero dell'area di lavoro aggiunta alla barra del titolo della pagina nativa e il relativo menu (fissa l'albero / donazioni e supporto / modalità anteprima); ② la pagina nativa «File», fissata all'apertura; ③ l'anteprima nativa di DeepSeek Harness — per impostazione predefinita una scheda per file, commutabile in sostituzione sul posto.

| Informazioni e supporto | Codice QR ingrandito nell'app |
| --- | --- |
| ![Finestra Informazioni e supporto](../images/support.en.png) | ![Codice QR ingrandito](../images/zoom.en.png) |

**Come aprirlo**

| ① Aprire la barra laterale destra | ② Scegliere «File dell'area di lavoro» |
| --- | --- |
| ![Fai clic sull'icona «Apri la barra laterale destra» in alto a destra della sessione](../images/open.en.png) | ![Scegli la scheda «File dell'area di lavoro» nella pagina «Avvio»; l'albero si fissa da solo e divide la barra laterale](../images/guide.en.png) |

## Installazione

- **Marketplace dei plugin**: cerca `dsh-files-workbench`, installalo e abilitalo (se il marketplace non lo ha ancora inserito, usa l'installazione locale qui sotto).
- **Directory locale**: DSH **Plugins** → **Add plugin** → seleziona la directory di questo repository; oppure lascia che l'agente esegua `plugin_manager` `install_bundle` con il percorso assoluto di questa directory.
- **Riavvia DSH** (su macOS `Cmd+Q`, poi riaprilo) o ricarica la pagina (`Cmd+R`) in modo che venga caricato il nuovo bundle client.

Disinstallazione: rimuovi il plugin dall'elenco **Plugins**, oppure usa `plugin_manager` `remove_bundle`.

## Utilizzo

1. Apri la barra laterale destra e fai clic su **+** in alto, poi sulla scheda **Albero file fissato** nella pagina guida.
2. L'albero si apre, la puntina si illumina automaticamente e la barra laterale destra si divide in due riquadri (se esistono già due riquadri o lo spazio non basta valgono le regole di posizionamento dell'host e la puntina resta attiva).
3. Fai clic su un file nell'albero → l'anteprima nativa si apre nell'altro riquadro (per impostazione predefinita in una nuova scheda di anteprima).
4. Fai clic su un altro file → si apre un'altra scheda e tutte le precedenti restano; facendo clic su un file già aperto lo si porta semplicemente in primo piano. Per tornare a «una sola scheda con sostituzione sul posto», apri il menu dell'**icona dell'albero dell'area di lavoro** e fai clic sulla riga della modalità anteprima per passare all'**anteprima in sede** (in questa modalità ⌘/Ctrl+clic apre comunque una nuova scheda).
5. Quando l'albero è fissato, la barra del titolo dell'anteprima mostra un pulsante con il mirino: fai clic per espandere l'albero fino al file visualizzato, scorrerlo fino a renderlo visibile ed evidenziare l'intera riga (le cartelle chiuse si aprono livello per livello).
6. Vuoi tornare al comportamento dell'host? Togli la spunta a **Fissa l'albero** nel menu; rimettila per fissare di nuovo.
7. Feedback, donazioni o codici QR: **donazioni e supporto**, il secondo elemento del menu.

## Relazione con la pagina «File» nativa

- **Potenziamento, non sostituzione**: nessun tipo di pagina proprio, nessun visualizzatore disegnato a mano, nessuna logica di lettura dei file.
- L'unica aggiunta visiva è la singola icona e il suo menu nella barra del titolo della pagina nativa; il fissaggio organizza solo il layout e, una volta rimosso, il controllo torna interamente all'host.
- Non si appropria di altre schede, non legge il DOM di altri plugin e non modifica i permessi o i confini dell'area di lavoro dell'host.

## Come funziona (per i contributori)

- Un unico pulsante di ingresso viene iniettato nella barra del titolo nativa dei file tramite `ctx.slots.inject('sidebar.right.tab.files.actions', …)` — quello slot è dichiarato dal pacchetto nativo dei file dentro `FilesBody` e porta con sé l'`absolutePath` per sessione. Il pulsante apre un menu disegnato dal plugin stesso (`role="menu"` + `menuitemcheckbox`).
- Lo stato della puntina vive solo in `localStorage` (per sessione); il valore predefinito è non fissato e le righe del menu espongono il proprio stato tramite `aria-checked`.
- Quando l'albero è fissato, il plugin intercetta i clic sulle righe dei file nella pagina «File» nativa in fase di cattura (righe delle cartelle, stato non fissato e gli altri clic non vengono toccati), risolve l'indirizzo `dsh-resource://file/session/<sid>/<path>` e chiama direttamente `ctx.sidebarRight.openResource(address, { paneId, revealIfOpened: false })` nel riquadro di anteprima, così il riquadro dell'albero non sfarfalla mai. Quando un clic non viene intercettato (ad esempio se l'host apre un file da programma), il plugin ricade sulla via di osservazione: trova la scheda dell'host nell'istantanea `ctx.sidebarRight.openTabs`, la riapre con `openResource(..., { replaceTab })` nel riquadro fissato e chiude la copia dell'host in un `setTimeout` — modificare il layout nella stessa notifica manda in crash la superficie.
- Modalità anteprima: `localStorage` memorizza `modes[sessionId]` per sessione (il valore predefinito `tabs` non viene mai scritto). In modalità `tabs` il plugin ricorda le schede di anteprima che ha aperto (`opened`, al massimo 64) per mettere a fuoco solo le proprie; in modalità `replace` punta `replaceTab` alla scheda di anteprima corrente di quel riquadro, per sostituire sul posto.
- La divisione usa `ctx.sidebarRight.split()` ed elimina la scheda iniziale tramite un confronto su `openTabs`; l'host consente al massimo due riquadri, quindi il plugin ricade sul posizionamento nativo quando lo spazio non basta.
- Si usano solo API pubbliche dell'host (`slot` injection, `openResource` / `split` / `close` / `openTabs` / `mounted`); non si legge il contenuto dei file e `remote.workspaceFiles` non è necessario.

## Documentazione

- [Indice della documentazione](../README.md): punto d'ingresso a requisiti, implementazione e documenti di rilascio
- [Documento dei requisiti](../需求文档.md) · [Note di implementazione](../实现记录.md): contratto di comportamento, criteri di accettazione ed evidenze dei test
- [Pagina di dettaglio del plugin](../DETAIL.it.md) · [Changelog](../../CHANGELOG.md) · [LICENSE](../../LICENSE)
- Le pagine di dettaglio esistono in 19 lingue, ad esempio [简体中文](../DETAIL.zh.md) e [English](../DETAIL.en.md).

## Partecipa alla discussione

Gruppo QQ: **391528810** — scansiona per entrare; domande, suggerimenti o semplicemente due chiacchiere sui plugin DSH sono benvenuti.

[![Codice QR del gruppo QQ LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

## Sostieni il progetto

Se il Banco di lavoro per i file dell'area di lavoro ti è utile, puoi offrire un caffè all'autore. Le donazioni sono volontarie e non cambiano mai la licenza, le funzionalità o gli aggiornamenti.

| Alipay | WeChat Pay |
| --- | --- |
| [![Codice QR Alipay](https://www.laraveladmin.cn/dist/img/alipay.jpg)](https://www.laraveladmin.cn/dist/img/alipay.jpg) | [![Codice QR WeChat Pay](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg)](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg) |

Lo stesso ingresso esiste anche dentro il plugin: l'icona nella barra del titolo dei file → «Donazioni e supporto» (il secondo elemento) nel suo menu, con versione, codice QR del gruppo QQ e codici per le donazioni; un codice QR si ingrandisce dentro DSH invece di aprire il browser.

## Licenza

MIT © 2026 zhangshiping
