    /* ------------------------------------------------------ JSON strings */

    const JSON_PREVIEW_NS = 'filesWorkbenchJson'
    const JSON_PREVIEW_EN = {
      menuToggle: 'JSON preview (folding & JSON5)',
      viewerTitle: 'JSON preview (foldable)',
      treeView: 'Tree',
      sourceView: 'Source',
      parseError: 'JSON parse failed (line {line}, column {column})',
      fallbackJson5: 'View as JSON5',
      treeLabel: 'JSON structure',
      copyValue: 'Copy value',
      copyJson: 'Copy JSON',
      copyPretty: 'Copy formatted JSON',
      copyPath: 'Copy path',
      copyTooLarge: 'Content is too large to copy',
      largeFile: 'File is large; showing source view',
      treeTooLarge: 'Structure is large; showing source view',
      formatView: 'Format view',
      originalFormat: 'Show original',
      formatHint: 'Formatted display only; does not write the file',
      formattedNotice: 'Formatted display only; the file is not modified',
      noFoldable: 'Nothing to fold in this view',
      editorLabel: 'JSON source',
    }
    const JSON_PREVIEW_STRINGS = {
      zh: {
        menuToggle: 'JSON 预览（折叠与 JSON5）', viewerTitle: 'JSON 预览（可折叠）', treeView: '树视图', sourceView: '源码',
        parseError: 'JSON 解析失败（第 {line} 行，第 {column} 列）', fallbackJson5: '按 JSON5 查看', treeLabel: 'JSON 结构',
        copyValue: '复制值', copyJson: '复制 JSON', copyPretty: '复制格式化 JSON', copyPath: '复制路径', copyTooLarge: '内容过大，未复制', largeFile: '文件较大，已降级为源码视图', treeTooLarge: '结构较大，已降级为源码视图',
        formatView: '格式化显示', originalFormat: '显示原文', formatHint: '仅格式化显示，不会写回文件', formattedNotice: '仅格式化显示，不会写回文件', noFoldable: '当前视图没有可折叠的内容', editorLabel: 'JSON 源码',
      },
      'zh-Hant': {
        menuToggle: 'JSON 預覽（摺疊與 JSON5）', viewerTitle: 'JSON 預覽（可摺疊）', treeView: '樹狀檢視', sourceView: '原始碼',
        parseError: 'JSON 解析失敗（第 {line} 行，第 {column} 列）', fallbackJson5: '以 JSON5 檢視', treeLabel: 'JSON 結構',
        copyValue: '複製值', copyJson: '複製 JSON', copyPretty: '複製格式化 JSON', copyPath: '複製路徑', copyTooLarge: '內容過大，未複製', largeFile: '檔案過大，已降級為原始碼檢視', treeTooLarge: '結構過大，已降級為原始碼檢視',
        formatView: '格式化顯示', originalFormat: '顯示原文', formatHint: '僅格式化顯示，不會寫回檔案', formattedNotice: '僅格式化顯示，不會寫回檔案', noFoldable: '目前檢視沒有可摺疊的內容', editorLabel: 'JSON 原始碼',
      },
      en: JSON_PREVIEW_EN,
      ar: {
        menuToggle: 'معاينة JSON (الطي وJSON5)', viewerTitle: 'معاينة JSON (قابلة للطي)', treeView: 'شجرة', sourceView: 'المصدر',
        parseError: 'فشل تحليل JSON (السطر {line}، العمود {column})', fallbackJson5: 'عرض بتنسيق JSON5', treeLabel: 'بنية JSON',
        copyValue: 'نسخ القيمة', largeFile: 'الملف كبير؛ يتم عرض المصدر', treeTooLarge: 'البنية كبيرة؛ يتم عرض المصدر',
      },
      de: {
        menuToggle: 'JSON-Vorschau (Faltung & JSON5)', viewerTitle: 'JSON-Vorschau (faltbar)', treeView: 'Baum', sourceView: 'Quelle',
        parseError: 'JSON-Analyse fehlgeschlagen (Zeile {line}, Spalte {column})', fallbackJson5: 'Als JSON5 anzeigen', treeLabel: 'JSON-Struktur',
        copyValue: 'Wert kopieren', largeFile: 'Datei ist groß; Quellansicht wird gezeigt', treeTooLarge: 'Struktur ist groß; Quellansicht wird gezeigt',
      },
      es: {
        menuToggle: 'Vista previa JSON (plegado y JSON5)', viewerTitle: 'Vista previa JSON (plegable)', treeView: 'Árbol', sourceView: 'Código',
        parseError: 'Error al analizar JSON (línea {line}, columna {column})', fallbackJson5: 'Ver como JSON5', treeLabel: 'Estructura JSON',
        copyValue: 'Copiar valor', largeFile: 'El archivo es grande; se muestra el código', treeTooLarge: 'La estructura es grande; se muestra el código',
      },
      fr: {
        menuToggle: 'Aperçu JSON (repli et JSON5)', viewerTitle: 'Aperçu JSON (pliable)', treeView: 'Arbre', sourceView: 'Source',
        parseError: 'Échec de l’analyse JSON (ligne {line}, colonne {column})', fallbackJson5: 'Voir en JSON5', treeLabel: 'Structure JSON',
        copyValue: 'Copier la valeur', largeFile: 'Le fichier est volumineux ; affichage de la source', treeTooLarge: 'La structure est volumineuse ; affichage de la source',
      },
      hi: {
        menuToggle: 'JSON पूर्वावलोकन (फ़ोल्डिंग और JSON5)', viewerTitle: 'JSON पूर्वावलोकन (फ़ोल्ड करने योग्य)', treeView: 'ट्री', sourceView: 'स्रोत',
        parseError: 'JSON पार्स विफल (पंक्ति {line}, स्तंभ {column})', fallbackJson5: 'JSON5 के रूप में देखें', treeLabel: 'JSON संरचना',
        copyValue: 'मान कॉपी करें', largeFile: 'फ़ाइल बड़ी है; स्रोत दृश्य दिखाया जा रहा है', treeTooLarge: 'संरचना बड़ी है; स्रोत दृश्य दिखाया जा रहा है',
      },
      id: {
        menuToggle: 'Pratinjau JSON (lipat & JSON5)', viewerTitle: 'Pratinjau JSON (dapat dilipat)', treeView: 'Pohon', sourceView: 'Sumber',
        parseError: 'Gagal mengurai JSON (baris {line}, kolom {column})', fallbackJson5: 'Lihat sebagai JSON5', treeLabel: 'Struktur JSON',
        copyValue: 'Salin nilai', largeFile: 'File besar; menampilkan sumber', treeTooLarge: 'Struktur besar; menampilkan sumber',
      },
      it: {
        menuToggle: 'Anteprima JSON (piega e JSON5)', viewerTitle: 'Anteprima JSON (pieghevole)', treeView: 'Albero', sourceView: 'Sorgente',
        parseError: 'Analisi JSON non riuscita (riga {line}, colonna {column})', fallbackJson5: 'Visualizza come JSON5', treeLabel: 'Struttura JSON',
        copyValue: 'Copia valore', largeFile: 'File grande; visualizzazione sorgente', treeTooLarge: 'Struttura grande; visualizzazione sorgente',
      },
      ja: {
        menuToggle: 'JSON プレビュー（折りたたみと JSON5）', viewerTitle: 'JSON プレビュー（折りたたみ可能）', treeView: 'ツリー', sourceView: 'ソース',
        parseError: 'JSON の解析に失敗しました（{line} 行目、{column} 列目）', fallbackJson5: 'JSON5 として表示', treeLabel: 'JSON 構造',
        copyValue: '値をコピー', largeFile: 'ファイルが大きいためソース表示に切り替えました', treeTooLarge: '構造が大きいためソース表示に切り替えました',
      },
      ko: {
        menuToggle: 'JSON 미리보기(접기 및 JSON5)', viewerTitle: 'JSON 미리보기(접기 가능)', treeView: '트리', sourceView: '소스',
        parseError: 'JSON 파싱 실패({line}행, {column}열)', fallbackJson5: 'JSON5로 보기', treeLabel: 'JSON 구조',
        copyValue: '값 복사', largeFile: '파일이 커서 소스 보기로 전환했습니다', treeTooLarge: '구조가 커서 소스 보기로 전환했습니다',
      },
      nl: {
        menuToggle: 'JSON-voorvertoning (vouwen en JSON5)', viewerTitle: 'JSON-voorvertoning (vouwbaar)', treeView: 'Boom', sourceView: 'Bron',
        parseError: 'JSON-parsering mislukt (regel {line}, kolom {column})', fallbackJson5: 'Als JSON5 weergeven', treeLabel: 'JSON-structuur',
        copyValue: 'Waarde kopiëren', largeFile: 'Bestand is groot; bronweergave wordt getoond', treeTooLarge: 'Structuur is groot; bronweergave wordt getoond',
      },
      pl: {
        menuToggle: 'Podgląd JSON (zwijanie i JSON5)', viewerTitle: 'Podgląd JSON (z możliwością zwijania)', treeView: 'Drzewo', sourceView: 'Źródło',
        parseError: 'Nie udało się przeanalizować JSON (wiersz {line}, kolumna {column})', fallbackJson5: 'Zobacz jako JSON5', treeLabel: 'Struktura JSON',
        copyValue: 'Kopiuj wartość', largeFile: 'Plik jest duży; wyświetlono źródło', treeTooLarge: 'Struktura jest duża; wyświetlono źródło',
      },
      pt: {
        menuToggle: 'Visualização JSON (dobrar e JSON5)', viewerTitle: 'Visualização JSON (dobrável)', treeView: 'Árvore', sourceView: 'Código',
        parseError: 'Falha ao analisar JSON (linha {line}, coluna {column})', fallbackJson5: 'Ver como JSON5', treeLabel: 'Estrutura JSON',
        copyValue: 'Copiar valor', largeFile: 'Arquivo grande; exibindo código', treeTooLarge: 'Estrutura grande; exibindo código',
      },
      ru: {
        menuToggle: 'Предпросмотр JSON (сворачивание и JSON5)', viewerTitle: 'Предпросмотр JSON (со сворачиванием)', treeView: 'Дерево', sourceView: 'Исходник',
        parseError: 'Ошибка разбора JSON (строка {line}, столбец {column})', fallbackJson5: 'Открыть как JSON5', treeLabel: 'Структура JSON',
        copyValue: 'Копировать значение', largeFile: 'Файл большой; показан исходник', treeTooLarge: 'Структура большая; показан исходник',
      },
      th: {
        menuToggle: 'พรีวิว JSON (พับและ JSON5)', viewerTitle: 'พรีวิว JSON (พับได้)', treeView: 'ต้นไม้', sourceView: 'ซอร์ส',
        parseError: 'แยกวิเคราะห์ JSON ไม่สำเร็จ (บรรทัด {line} คอลัมน์ {column})', fallbackJson5: 'ดูเป็น JSON5', treeLabel: 'โครงสร้าง JSON',
        copyValue: 'คัดลอกค่า', largeFile: 'ไฟล์มีขนาดใหญ่ แสดงซอร์สแทน', treeTooLarge: 'โครงสร้างมีขนาดใหญ่ แสดงซอร์สแทน',
      },
      tr: {
        menuToggle: 'JSON önizlemesi (katlama ve JSON5)', viewerTitle: 'JSON önizlemesi (katlanabilir)', treeView: 'Ağaç', sourceView: 'Kaynak',
        parseError: 'JSON ayrıştırılamadı (satır {line}, sütun {column})', fallbackJson5: 'JSON5 olarak görüntüle', treeLabel: 'JSON yapısı',
        copyValue: 'Değeri kopyala', largeFile: 'Dosya büyük; kaynak görünüm gösteriliyor', treeTooLarge: 'Yapı büyük; kaynak görünüm gösteriliyor',
      },
      vi: {
        menuToggle: 'Xem trước JSON (gấp và JSON5)', viewerTitle: 'Xem trước JSON (có thể gấp)', treeView: 'Cây', sourceView: 'Mã nguồn',
        parseError: 'Phân tích JSON thất bại (dòng {line}, cột {column})', fallbackJson5: 'Xem dưới dạng JSON5', treeLabel: 'Cấu trúc JSON',
        copyValue: 'Sao chép giá trị', largeFile: 'Tệp lớn; đang hiển thị mã nguồn', treeTooLarge: 'Cấu trúc lớn; đang hiển thị mã nguồn',
      },
    }

    /* Keep the 19 dictionaries complete while short labels may fall back to English. */
    for (const table of Object.values(JSON_PREVIEW_STRINGS)) {
      for (const [key, value] of Object.entries(JSON_PREVIEW_EN)) {
        if (table[key] === undefined) table[key] = value
      }
    }

    /** Localized JSON-preview text; common loading/copy labels come from code-fold strings. */
    function jsonPreviewText(key, vars) {
      const locale = navActiveLocale()
      const table = JSON_PREVIEW_STRINGS[locale] ?? JSON_PREVIEW_EN
      let text = table[key] ?? JSON_PREVIEW_EN[key] ?? key
      if (vars !== undefined) {
        for (const [name, value] of Object.entries(vars)) text = text.split('{' + name + '}').join(String(value))
      }
      return text
    }
