'use strict'

const IsoLanguages = (() => {
  const preferenceKey = 'IsoSprout.language'
  const messages = {
    en: {
      language: 'Language',
      auto: 'Auto',
      garden: 'Block garden',
      title: 'An island, block by block.',
      intro: 'Choose a material and tap a top face. Hold Shift and tap to lower a column.',
      grid: 'Island grid',
      tools: 'Island tools',
      colors: 'Materials',
      modes: 'Editing mode',
      grass: 'Grass', sand: 'Sand', rock: 'Rock', sea: 'Sea', coral: 'Coral', snow: 'Snow',
      raise: 'Build', lower: 'Lower', paint: 'Paint',
      undo: 'Undo', redo: 'Redo', rotate: 'Rotate',
      demo: 'Sample island', empty: 'Flat sea',
      saveProject: 'Save project', openProject: 'Open project', exportSvg: 'Export SVG',
      files: 'Projects use JSON (up to {kb} KiB). Files stay on this device.',
      cell: 'Column {x}, row {y} · {material} · height {h}',
      block: 'block', blocks: 'blocks',
      status: '{n} × {n}  /  {count} {unit} · height limit {limit}',
      keys: 'Tab to the grid · Arrow keys to move · Enter or Space to edit · Shift to lower',
      reading: 'Opening project…',
      opened: 'Project opened. Undo to restore your previous island.',
      unchanged: 'This project matches your island.',
      saved: 'Project download started. Open the JSON file to edit again.',
      exported: 'SVG download started. Save a project to keep editing.',
      saveFailed: 'Couldn’t start the download. Check your browser settings and try again.',
      readFailed: 'Couldn’t read the file. Choose a UTF-8 JSON file and try again.',
      tooLarge: 'File too large. Choose a project up to {kb} KiB.',
      badFile: 'Invalid project. Choose a JSON file saved by IsoSprout.',
      badVersion: 'Unsupported project version. Open a version {version} file.',
      badGrid: 'Invalid grid. The project needs a {n} × {n} grid.',
      badCell: 'Invalid tile. Heights must be 0–{limit} and materials 0–{last}.',
      changed: 'Your island changed while the file was opening. Open it again to import.',
    },
    'zh-Hans': {
      language: '语言',
      auto: '自动',
      garden: '方块小岛',
      title: '从一块草地到一座岛',
      intro: '选择材质，点一下顶面就能堆起一层。按住 Shift 点击可降低一层。',
      grid: '小岛网格',
      tools: '小岛编辑工具',
      colors: '材质',
      modes: '编辑模式',
      grass: '草地', sand: '沙地', rock: '岩石', sea: '浅海', coral: '珊瑚', snow: '积雪',
      raise: '加高', lower: '降低', paint: '着色',
      undo: '撤销', redo: '重做', rotate: '旋转',
      demo: '示例小岛', empty: '清空为海面',
      saveProject: '保存工程', openProject: '打开工程', exportSvg: '导出 SVG',
      files: '工程为 JSON 文件，最大 {kb} KiB。所有文件仅在本机处理。',
      cell: '第 {x} 列，第 {y} 行 · {material} · 高度 {h} 层',
      block: '方块', blocks: '方块',
      status: '{n} × {n}  /  {count} 个{unit} · 上限 {limit} 层',
      keys: 'Tab 进入网格 · 方向键选格 · 回车或空格编辑 · 按住 Shift 降低',
      reading: '正在打开工程…',
      opened: '已打开工程。撤销即可还原之前的小岛。',
      unchanged: '该工程与当前小岛相同。',
      saved: '已开始下载工程。下次打开这个 JSON 文件即可继续编辑。',
      exported: '已开始下载 SVG。若要继续编辑，请另存工程。',
      saveFailed: '无法开始下载，请检查浏览器设置并重试。',
      readFailed: '无法读取文件，请选择 UTF-8 编码的 JSON 文件重试。',
      tooLarge: '文件过大，请选择不超过 {kb} KiB 的工程。',
      badFile: '工程格式无效，请选择由 IsoSprout 保存的 JSON 文件。',
      badVersion: '不支持此工程版本，请打开版本为 {version} 的文件。',
      badGrid: '网格尺寸有误，工程需要 {n} × {n} 个格子。',
      badCell: '格子数据有误，高度应为 0–{limit}，材质编号应为 0–{last}。',
      changed: '读取期间小岛有改动，未导入。请重新打开工程。',
    },
    'zh-Hant': {
      language: '語言',
      auto: '自動',
      garden: '方塊小島',
      title: '從一塊草地到一座島',
      intro: '選擇材質，點一下頂面就能堆高一層。按住 Shift 點選可降低一層。',
      grid: '小島格線',
      tools: '小島編輯工具',
      colors: '材質',
      modes: '編輯模式',
      grass: '草地', sand: '沙地', rock: '岩石', sea: '淺海', coral: '珊瑚', snow: '積雪',
      raise: '加高', lower: '降低', paint: '上色',
      undo: '復原', redo: '重做', rotate: '旋轉',
      demo: '範例小島', empty: '清空為海面',
      saveProject: '儲存專案', openProject: '開啟專案', exportSvg: '匯出 SVG',
      files: '專案為 JSON 檔，大小上限為 {kb} KiB。所有檔案只在本機處理。',
      cell: '第 {x} 欄，第 {y} 列 · {material} · 高度 {h} 層',
      block: '方塊', blocks: '方塊',
      status: '{n} × {n}  /  {count} 個{unit} · 上限 {limit} 層',
      keys: 'Tab 進入格線 · 方向鍵選格 · Enter 或空白鍵編輯 · 按住 Shift 降低',
      reading: '正在開啟專案…',
      opened: '已開啟專案。按「復原」即可回到原本的小島。',
      unchanged: '此專案與目前的小島相同。',
      saved: '已開始下載專案。下次開啟這個 JSON 檔即可繼續編輯。',
      exported: '已開始下載 SVG。若要繼續編輯，請另存專案。',
      saveFailed: '無法開始下載，請檢查瀏覽器設定後再試一次。',
      readFailed: '無法讀取檔案，請選擇 UTF-8 編碼的 JSON 檔再試一次。',
      tooLarge: '檔案過大，請選擇不超過 {kb} KiB 的專案。',
      badFile: '專案格式無效，請選擇由 IsoSprout 儲存的 JSON 檔。',
      badVersion: '不支援此專案版本，請開啟版本為 {version} 的檔案。',
      badGrid: '格線大小有誤，專案需要 {n} × {n} 個格子。',
      badCell: '格子資料有誤，高度應為 0–{limit}，材質編號應為 0–{last}。',
      changed: '讀取時小島已變更，未匯入。請重新開啟專案。',
    },
    ja: {
      language: '言語',
      auto: '自動',
      garden: 'ブロックの庭',
      title: 'ブロックで島づくり',
      intro: '素材を選んで上の面をタップすると、1 段高くなります。Shift を押しながらクリックすると、1 段低くなります。',
      grid: '島のマス目',
      tools: '島の編集ツール',
      colors: '素材',
      modes: '編集モード',
      grass: '草地', sand: '砂地', rock: '岩', sea: '浅瀬', coral: 'サンゴ', snow: '雪',
      raise: '積む', lower: '下げる', paint: '塗る',
      undo: '元に戻す', redo: 'やり直す', rotate: '回転',
      demo: '見本の島', empty: '海に戻す',
      saveProject: 'プロジェクトを保存', openProject: 'プロジェクトを開く', exportSvg: 'SVG を書き出す',
      files: 'プロジェクトは JSON 形式（上限 {kb} KiB）です。ファイルはこの端末内でのみ処理されます。',
      cell: '{x} 列目、{y} 行目 · {material} · 高さ {h} 段',
      block: 'ブロック', blocks: 'ブロック',
      status: '{n} × {n}  /  {count} {unit} · 高さの上限 {limit} 段',
      keys: 'Tab でマス目へ · 矢印キーで移動 · Enter またはスペースで編集 · Shift を押しながら編集で下げる',
      reading: 'プロジェクトを開いています…',
      opened: 'プロジェクトを開きました。「元に戻す」で前の島に戻れます。',
      unchanged: '現在の島と同じプロジェクトです。',
      saved: 'ダウンロードを開始しました。次回は JSON ファイルを開いて編集を続けられます。',
      exported: 'SVG のダウンロードを開始しました。編集を続けるにはプロジェクトも保存してください。',
      saveFailed: 'ダウンロードできません。ブラウザーの設定を確認してもう一度お試しください。',
      readFailed: '読み込めません。UTF-8 の JSON ファイルを選んでください。',
      tooLarge: 'ファイルが大きすぎます。{kb} KiB 以下のプロジェクトを選んでください。',
      badFile: '形式が正しくありません。IsoSprout で保存した JSON ファイルを選んでください。',
      badVersion: 'このバージョンには対応していません。バージョン {version} のファイルを開いてください。',
      badGrid: 'マス目の数が正しくありません。{n} × {n} のプロジェクトを選んでください。',
      badCell: 'マスのデータに誤りがあります。高さは 0～{limit}、素材番号は 0～{last} で指定してください。',
      changed: '読み込み中に島が変更されました。取り込むにはもう一度開いてください。',
    },
    ko: {
      language: '언어',
      auto: '자동',
      garden: '블록 정원',
      title: '한 블록씩 쌓아 만드는 섬',
      intro: '재질을 선택하고 윗면을 누르면 한 층 높아집니다. Shift를 누른 채 클릭하면 한 층 낮아집니다.',
      grid: '섬 격자',
      tools: '섬 편집 도구',
      colors: '재질',
      modes: '편집 모드',
      grass: '잔디', sand: '모래', rock: '바위', sea: '얕은 바다', coral: '산호', snow: '눈',
      raise: '쌓기', lower: '낮추기', paint: '칠하기',
      undo: '실행 취소', redo: '다시 실행', rotate: '회전',
      demo: '예시 섬', empty: '바다로 초기화',
      saveProject: '프로젝트 저장', openProject: '프로젝트 열기', exportSvg: 'SVG 내보내기',
      files: '프로젝트는 최대 {kb} KiB의 JSON 파일입니다. 모든 파일은 이 기기에서만 처리됩니다.',
      cell: '{x}열 {y}행 · {material} · 높이 {h}층',
      block: '블록', blocks: '블록',
      status: '{n} × {n}  /  {unit} {count}개 · 최대 높이 {limit}층',
      keys: 'Tab으로 격자 선택 · 방향키로 이동 · Enter 또는 스페이스바로 편집 · Shift를 누른 채 편집하면 한 층 낮아집니다',
      reading: '프로젝트를 여는 중…',
      opened: '프로젝트를 열었습니다. 실행 취소를 누르면 이전 섬으로 돌아갑니다.',
      unchanged: '현재 섬과 같은 프로젝트입니다.',
      saved: '다운로드가 시작되었습니다. JSON 파일을 열면 편집을 이어갈 수 있습니다.',
      exported: 'SVG 다운로드가 시작되었습니다. 계속 편집하려면 프로젝트도 저장하세요.',
      saveFailed: '다운로드를 시작할 수 없습니다. 브라우저 설정을 확인하고 다시 시도하세요.',
      readFailed: '파일을 읽을 수 없습니다. UTF-8로 인코딩된 JSON 파일을 선택하세요.',
      tooLarge: '파일이 너무 큽니다. {kb} KiB 이하의 프로젝트를 선택하세요.',
      badFile: '잘못된 프로젝트입니다. IsoSprout에서 저장한 JSON 파일을 선택하세요.',
      badVersion: '지원하지 않는 버전입니다. 버전 {version} 파일을 여세요.',
      badGrid: '격자 크기가 잘못되었습니다. {n} × {n} 격자가 필요합니다.',
      badCell: '칸 데이터가 잘못되었습니다. 높이는 0~{limit}, 재질 번호는 0~{last} 사이여야 합니다.',
      changed: '파일을 읽는 동안 섬이 변경되었습니다. 가져오려면 프로젝트를 다시 여세요.',
    },
    es: {
      language: 'Idioma',
      auto: 'Automático',
      garden: 'Jardín de bloques',
      title: 'Una isla, bloque a bloque.',
      intro: 'Elige un material y toca la cara superior. Para bajar una columna, haz clic con Mayús pulsada.',
      grid: 'Cuadrícula de la isla',
      tools: 'Herramientas de edición',
      colors: 'Materiales',
      modes: 'Modo de edición',
      grass: 'Hierba', sand: 'Arena', rock: 'Roca', sea: 'Mar', coral: 'Coral', snow: 'Nieve',
      raise: 'Elevar', lower: 'Bajar', paint: 'Pintar',
      undo: 'Deshacer', redo: 'Rehacer', rotate: 'Girar',
      demo: 'Isla de ejemplo', empty: 'Solo mar',
      saveProject: 'Guardar proyecto', openProject: 'Abrir proyecto', exportSvg: 'Exportar SVG',
      files: 'Proyectos en JSON (máx. {kb} KiB). Los archivos se procesan en tu dispositivo.',
      cell: 'Columna {x}, fila {y} · {material} · altura {h}',
      block: 'bloque', blocks: 'bloques',
      status: '{n} × {n}  /  {count} {unit} · altura máxima {limit}',
      keys: 'Tab para entrar · Flechas para moverte · Intro o Espacio para editar · Mayús para bajar',
      reading: 'Abriendo el proyecto…',
      opened: 'Proyecto abierto. Pulsa Deshacer para recuperar la isla anterior.',
      unchanged: 'Este proyecto es idéntico a tu isla.',
      saved: 'Se inició la descarga. Abre el archivo JSON para seguir editando.',
      exported: 'Se inició la descarga del SVG. Guarda el proyecto para seguir editando.',
      saveFailed: 'No se pudo iniciar la descarga. Revisa los ajustes del navegador e inténtalo de nuevo.',
      readFailed: 'No se pudo leer el archivo. Elige un JSON con codificación UTF-8.',
      tooLarge: 'El archivo es demasiado grande. Elige un proyecto de hasta {kb} KiB.',
      badFile: 'Proyecto no válido. Elige un archivo JSON guardado en IsoSprout.',
      badVersion: 'Versión incompatible. Abre un archivo de la versión {version}.',
      badGrid: 'Tamaño incorrecto. La cuadrícula debe ser de {n} × {n}.',
      badCell: 'Casilla no válida. La altura debe estar entre 0 y {limit} y el material entre 0 y {last}.',
      changed: 'La isla cambió durante la lectura. Vuelve a abrir el proyecto para importarlo.',
    },
  }

  function detect(languages = [], language) {
    for (const tag of [...languages, language]) {
      if (typeof tag !== 'string') continue
      const [base, ...parts] = tag.toLowerCase().split(/[-_]/)
      if (base === 'zh') {
        if (parts[0] === 'hans') return 'zh-Hans'
        if (parts[0] === 'hant') return 'zh-Hant'
        return ['tw', 'hk', 'mo'].includes(parts[0]) ? 'zh-Hant' : 'zh-Hans'
      }
      if (Object.hasOwn(messages, base)) return base
    }
    return 'en'
  }

  function preference() {
    try {
      const choice = localStorage.getItem(preferenceKey)
      if (Object.hasOwn(messages, choice)) return choice
    } catch {
      // Storage may be blocked, including on file: pages.
    }
    return 'auto'
  }

  function remember(choice) {
    try {
      if (choice === 'auto') localStorage.removeItem(preferenceKey)
      else if (Object.hasOwn(messages, choice)) localStorage.setItem(preferenceKey, choice)
    } catch {
      // The select still holds the user's choice for this session.
    }
  }

  function translate(lang, key, values = {}) {
    return messages[lang][key].replace(/\{(\w+)\}/g, (_, name) => values[name])
  }

  return { messages, detect, preference, remember, translate }
})()

if (typeof module !== 'undefined') module.exports = IsoLanguages
