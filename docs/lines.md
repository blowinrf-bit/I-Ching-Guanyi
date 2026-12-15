# 六爻运算

在仓库根目录运行 `node` 后，可以逐行试下面的例子。只需 [yijing.js](../dist/yijing.js) 一个文件。浏览器用普通 script 标签加载，变量名为 `Yijing`。

```js
const Y = require('./dist/yijing.js')
Y.get(11).fullName                  // 地天泰
Y.fromBits('111000').name           // 泰
Y.combine('000', '111').name        // 泰，参数依次为上卦、下卦
Y.change(61, 2).name                // 益
Y.differences(24, 11)               // [2, 3]
Y.select('1xxxx0').map(h => h.name) // 16 个卦名
```

卦画的第一位是最下方的初爻。位串先下后上，卦名先上后下。返回的卦对象含 `num`、`name`、`fullName`、`bits`、`upper`、`lower`。上下卦各有 `bits`、`name`、`image`，例如兑的象为泽。

| 函数 | 一次运算 |
| --- | --- |
| `opposite(n)` 错 | 六爻阴阳互换 |
| `reverse(n)` 综 | 六爻次序倒转 |
| `swap(n)` 上下换 | 两个三画卦换位 |
| `nuclear(n)` 互 | 取二三四为下卦，三四五为上卦 |
| `path(n, lines)` 逐爻变 | 按给定顺序变爻，返回含起点在内的完整路径。重复两次同一个位置即复原。 |

下面把同一组运算施于六十四卦，找出四次运算各自从同一个起点出发、恰好得到同一结果的卦。

```js
const operations = [Y.opposite, Y.reverse, Y.swap, Y.nuclear]
const pairs = Y.all.filter(h =>
  new Set(operations.map(op => op(h.num).num)).size === 1
)
console.log(pairs.map(h => h.name)) // ['既济', '未济']
```

`sources` 给出结果各爻在原卦中的位置。以 `Y.sources.nuclear` 的 `[2,3,4,3,4,5]` 为例，原卦的三、四爻各取两次。对照[两卦](https://guanyi-wanwu.amiablealto6.chatgpt.site/#duo/63/63/1)，拨一下初爻再看。

输入卦序和爻位用整数；超出范围抛出 RangeError。位串和筛选串格式不符抛出 TypeError。
