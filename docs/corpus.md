# 《观易》经传语料

在仓库根目录运行 `node scripts/export-corpus.cjs`，即可生成 UTF-8 文件 `exports/guanyi.json`。只需 Node.js，离线可用。加 `--stdout` 可将 JSON 直接交给其他程序，不写文件。

以下示例可在根目录的 Node.js 交互环境中运行。

```js
const { hexagrams } = require('./exports/guanyi.json')
const xian = hexagrams.find(h => h.name === '咸')
const line = xian.passages.find(p => p.id === '31.yao.2')
console.log(line.text)                // 咸其腓，凶，居吉。
console.log(line.modern.note.phrase)  // 躁动着走出去
console.log(line.modern.note.original) // 居吉
console.log(line.modern.note.category) // 补意

const zhongfu = hexagrams.find(h => h.name === '中孚')
console.log(zhongfu.shape.terms.map(t => [t.word, t.lines]))
// [ [ '柔在内', [3, 4] ], [ '刚得中', [2, 5] ] ]
```

## 如何读这些字段

`schemaVersion` 为 1。`hexagrams` 依通行本卦序排列。每卦的 `num` 从 1 起，`name` 为卦名，`bits` 是自初至上的六位字符串，1 阳 0 阴。地天泰为 `111000`。

- `passages` 共 964 段，含经 450 段、传 514 段。每段由 `layer` 标明经、传，`kind` 标明篇类，`label` 标明爻名或篇类。以 `id` 查找，勿依赖数组下标。卦号后接 `gua`、`tuan`、`xiang`、`yao.1` 至 `yao.6` 或 `extra`（乾用九、坤用六）。爻辞和用九、用六的 ID 追加 `.xiang` 即为对应小象。
- `text` 为本站校读文字，`sourceUrl` 指向中文维基文库《周易》相应篇目。52 条 `collation` 记录底本摘字、参校摘字、采用文字、校读建议和理由，另附《周易正义》链接、阮刻《周易注疏》及《周易本义》卷号。核对异文可运行 `node checks/collate.cjs`。
- 段中的 `modern.translation` 是今译。`modern.note` 取今译中的一处 `phrase`，对照经传中的 `original`，注明字义、句法、取象或补意，附简短说明。每卦另有 `modern`，含随文词解、提问与导读。
- `shape.passageId` 指向本卦中含 `quote` 的段落。`terms` 共 197 条，含原词、所指爻位数组和今人说明。爻位自下往上数，范围为 1 到 6。

导出的是本书收录的经、彖传、大小象及其读法，未收全套《十翼》。引用时请区分古籍原文、现代译注和编者校记，保留出处与相应授权说明。
