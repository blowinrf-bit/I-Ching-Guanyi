[![观易 · 万物有辞。点图拔茅](docs/guanyi.svg)](https://guanyi-wanwu.amiablealto6.chatgpt.site/#grass)

[**拔茅**](https://guanyi-wanwu.amiablealto6.chatgpt.site/#grass)　·　[六十四卦](https://guanyi-wanwu.amiablealto6.chatgpt.site/#book)　·　[从乾读到未济](https://guanyi-wanwu.amiablealto6.chatgpt.site/#after/1)　·　[English](#guanyi)

《泰》和《否》的第一爻，都从拔茅草写起。

> 拔茅茹以其汇，**征**吉。　—— 泰，初九
> 拔茅茹以其汇，**贞**吉。亨。　—— 否，初六

在画里提起一株，根牵着根，旁边两株也跟着起来了。再点「换阴阳」，地天泰翻成天地否。草还是那几株，读到句末，却要在「征」和「贞」之间停一下。

## 另翻三处

| 翻到 | 动一下手 |
| --- | --- |
| [中孚的两种「中」](https://guanyi-wanwu.amiablealto6.chatgpt.site/#read/61/0/shape) | 交替点「柔在内」和「刚得中」。六画合看，居中的是三、四。分成两个三画卦，各自居中的却是二、五。 |
| [咸六二的两个字](https://guanyi-wanwu.amiablealto6.chatgpt.site/#read/31/2/plain) | 点白话里的「躁动着走出去」。经文里没有这几个字，译者从「居吉」推得这层意思，故标「补意」。 |
| [一只龟，两位收礼的人](https://guanyi-wanwu.amiablealto6.chatgpt.site/#fold/4) | 点「十朋之龟」，从损六五翻到益六二。再把两页摊开，读两处《小象》怎样说这份礼的来处。 |

想从头读，可以跟着[一粒谷子](https://guanyi-wanwu.amiablealto6.chatgpt.site/#after/1)走。每翻一页，先读《序卦传》的摘句，再读今人续写的故事。也可以[存一份到本机](https://guanyi-wanwu.amiablealto6.chatgpt.site/#download)，断网后用浏览器打开。查外部底本时需要联网。

## 拿六爻做一个小实验

从复到泰，二、三两爻都要变。先动哪一爻，有什么分别？在[两条路](https://guanyi-wanwu.amiablealto6.chatgpt.site/#river/24/11)里并排走一次，或在仓库根目录运行下面的 JavaScript。

```js
const Y = require('./dist/yijing.js')
const route = lines => Y.path(24, lines).map(h => h.name).join(' → ')

console.log(route([2, 3]))             // 复 → 临 → 泰
console.log(route([3, 2]))             // 复 → 明夷 → 泰
console.log(Y.select('1xxxx0').length) // 初爻为阳、上爻为阴，共 16 卦
```

[六爻运算](dist/yijing.js) 可独立使用，浏览器和 Node.js 共用一份代码。六位从初爻写到上爻，阳为 `1`，阴为 `0`。卦序从 1 起，爻位从 1 到 6。详见[函数和例子](docs/lines.md)。

[经传语料](docs/corpus.md) 可以导出为 JSON。每条保留卦序、原文、出处、白话和所指的原字。可据此做异文核对、语句检索或课堂对读。

## 本地运行

使用 Node.js 20 或更高版本，无需安装依赖。先运行 `node bundle.cjs`，再用浏览器打开 `dist/guanyi.html`。修改分篇源码后重新运行即可。部署静态站时将生成后的 `dist/` 作为站点根目录。

```sh
node bundle.cjs
node checks/yijing.cjs
node checks/reading.cjs
node checks/annotations.cjs
node checks/collate.cjs
node scripts/export-corpus.cjs
```

- [经传](dist/book64.js)与[校读记](dist/collation.js)保留了各卦的出处。古籍据中文维基文库[《周易》](https://zh.wikisource.org/zh-hans/周易)，参校《周易正义》《周易注疏》《周易本义》。电子录文的分行、标点和部分用字有调整，相关编辑贡献依来源页面所列许可使用。
- 程序、插图和文字整理使用了生成式 AI，选题、试读与取舍由创作者完成。白话、图解和故事均为今人读法。若有异议，欢迎在 [Issues](https://github.com/blowinrf-bit/I-Ching-Guanyi/issues) 写明卦名、爻位和所据版本。
- 保留 [Noto Serif SC](dist/song-OFL.txt) 和 [Ma Shan Zheng](dist/pen-OFL.txt) 的字体许可。仓库未对全部代码、插画和现代译注作统一的再授权。

## Guanyi

*Guanyi* is an interactive Chinese edition of the *I Ching*. [Pull a stalk of grass](https://guanyi-wanwu.amiablealto6.chatgpt.site/#grass) and watch its neighbours rise with it. The first lines of hexagrams 11 and 12 share that image. Their advice diverges in a single character.

[Try hexagram 61](https://guanyi-wanwu.amiablealto6.chatgpt.site/#read/61/0/shape). Tap the two phrases to see how the middle of six lines differs from the middle of each trigram. The reader, commentary and stories are in Chinese. The [line engine](dist/yijing.js) runs on its own in Node.js or a browser.
