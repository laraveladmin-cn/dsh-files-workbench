    /* -------------------------------------------------- config strings */

    /* DOC-18 labels, kept in their own namespace and table (same pattern as
     * the JSON and segmented-preview tables). Every locale carries both keys;
     * loading/error/retry copy is reused from the code-fold table. */
    const CONFIG_PREVIEW_NS = 'filesWorkbenchConfig'
    const CONFIG_PREVIEW_EN = {
      menuToggle: 'Config file highlighting',
      viewerTitle: 'Config file (highlighted)',
    }
    const CONFIG_PREVIEW_STRINGS = {
      zh: { menuToggle: '配置文件高亮', viewerTitle: '配置文件（高亮）' },
      'zh-Hant': { menuToggle: '設定檔高亮', viewerTitle: '設定檔（高亮）' },
      en: CONFIG_PREVIEW_EN,
      ar: { menuToggle: 'تمييز ملفات الإعدادات', viewerTitle: 'ملف إعدادات (مميّز)' },
      de: { menuToggle: 'Konfigurationsdatei-Hervorhebung', viewerTitle: 'Konfigurationsdatei (hervorgehoben)' },
      es: { menuToggle: 'Resaltado de archivos de configuración', viewerTitle: 'Archivo de configuración (resaltado)' },
      fr: { menuToggle: 'Coloration des fichiers de configuration', viewerTitle: 'Fichier de configuration (coloré)' },
      hi: { menuToggle: 'कॉन्फ़िग फ़ाइल हाइलाइटिंग', viewerTitle: 'कॉन्फ़िग फ़ाइल (हाइलाइट)' },
      id: { menuToggle: 'Penyorotan berkas konfigurasi', viewerTitle: 'Berkas konfigurasi (disorot)' },
      it: { menuToggle: 'Evidenziazione file di configurazione', viewerTitle: 'File di configurazione (evidenziato)' },
      ja: { menuToggle: '設定ファイルのハイライト', viewerTitle: '設定ファイル（ハイライト）' },
      ko: { menuToggle: '설정 파일 강조 표시', viewerTitle: '설정 파일(강조 표시)' },
      nl: { menuToggle: 'Configuratiebestand-markering', viewerTitle: 'Configuratiebestand (gemarkeerd)' },
      pl: { menuToggle: 'Podświetlanie plików konfiguracyjnych', viewerTitle: 'Plik konfiguracyjny (podświetlony)' },
      pt: { menuToggle: 'Realce de arquivos de configuração', viewerTitle: 'Arquivo de configuração (realçado)' },
      ru: { menuToggle: 'Подсветка файлов конфигурации', viewerTitle: 'Файл конфигурации (с подсветкой)' },
      th: { menuToggle: 'ไฮไลต์ไฟล์การกำหนดค่า', viewerTitle: 'ไฟล์การกำหนดค่า (ไฮไลต์)' },
      tr: { menuToggle: 'Yapılandırma dosyası vurgulama', viewerTitle: 'Yapılandırma dosyası (vurgulanmış)' },
      vi: { menuToggle: 'Tô sáng tệp cấu hình', viewerTitle: 'Tệp cấu hình (được tô sáng)' },
    }

    for (const table of Object.values(CONFIG_PREVIEW_STRINGS)) {
      for (const [key, value] of Object.entries(CONFIG_PREVIEW_EN)) {
        if (table[key] === undefined) table[key] = value
      }
    }

    /** One localized config-highlight label in the active locale. */
    function configPreviewText(key, vars) {
      const locale = navActiveLocale()
      const table = CONFIG_PREVIEW_STRINGS[locale] ?? CONFIG_PREVIEW_EN
      let text = table[key] ?? CONFIG_PREVIEW_EN[key] ?? key
      if (vars !== undefined) {
        for (const [name, value] of Object.entries(vars)) text = text.split('{' + name + '}').join(String(value))
      }
      return text
    }
