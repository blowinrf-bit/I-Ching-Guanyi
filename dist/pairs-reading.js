/* 卦序对读。原篇、连线与书签仍由 leaves 处理。 */
(() => {
  'use strict'
  // 「再读」另有所据，常与篇首所引的爻位不同。0 卦辞，7 大象，8 彖。
  const sources = [
    [1,1],[0,0],[3,6],[7,5],[0,0],[8,8],[0,2],[7,1],
    [2,1],[0,0],[8,6],[6,1],[3,7],[7,8],[8,3],[2,8],
    [6,6],[7,7],[7,6],[5,0],[0,2],[8,8],[3,5],[0,3],
    [1,1],[0,8],[4,4],[6,4],[7,7],[4,2],[2,0],[1,1]
  ]
  // 《彖》往往有数百字。只摘出与朱字对应的完整一句，笺注中仍可读全文。
  const cues = {
    13:'六二',14:'六五',31:'受什么触动',32:'各自长久',
    37:'父子',38:'天与地',59:'刚爻',60:'这条路'
  }
  const mounted = new WeakMap()
  function node(tag, cls, text) {
    const el = document.createElement(tag)
    el.className = cls
    if (text) el.textContent = text
    if (tag === 'button') el.type = 'button'
    return el
  }
  function label(n, s) {
    return window.BOOK[n - 1].name + window.Folio.label(n, s)
  }
  function vernacular(api, n, s) {
    const text = api.translation(n, s)
    const cue = s === 8 && cues[n]
    const excerpt = cue && text.match(/[^。！？]+[。！？]/g)?.find(t => t.includes(cue))
    const line = node('p', 'pr-translation')
    line.id = 'pr-translation-' + n
    line.append(node('span', '', excerpt ? '今译摘句' : '今译'), excerpt || text)
    return line
  }
  window.pairReading = function(root, pairNumber) {
    const page = root.matches('.lv-pairs') ? root : root.querySelector('.lv-pairs')
    const api = window.Jian, pair = window.PAIRS[pairNumber - 1]
    if (!page || !api || !pair) return
    if (mounted.has(page)) return mounted.get(page)
    const first = 2 * pairNumber - 1
    const columns = [...page.querySelectorAll('.lv-sides > article')]
    const notes = page.querySelector('.lv-comment')
    const toc = page.querySelector('.lv-list')
    if (columns.length !== 2 || !notes || !toc) return
    const controller = new AbortController()
    const options = {signal:controller.signal}
    const toggle = node('button', 'pr-toggle')
    toc.after(toggle)
    toggle.addEventListener('click', () => api.toggle(), options)
    function openNote(n, s, title) {
      const trigger = node('button', 'pr-note', title)
      if (title === '笺注') trigger.setAttribute('aria-label', '读' + label(n, s) + '的笺注')
      trigger.setAttribute('aria-haspopup', 'dialog')
      trigger.dataset.jian = n + '.' + s
      if (n === 5 && s === 3) trigger.dataset.xiang = ''
      return trigger
    }
    const lines = columns.map((column, i) => {
      const n = first + i, s = i ? pair.b : pair.a
      const line = vernacular(api, n, s)
      const actions = node('div', 'pr-actions')
      actions.append(openNote(n, s, '笺注'), column.querySelector('.lv-all'))
      column.append(line, actions)
      Reading.pair(column.querySelector(".lv-cite p"), line, n, s)
      return line
    })
    toggle.setAttribute('aria-controls', lines.map(el => el.id).join(' '))
    const extra = node('details', 'pr-more')
    const [left, right] = sources[pairNumber - 1]
    const same = left === pair.a && right === pair.b
    const summary = node('summary', '', '再读一层')
    const other = node('p', 'pr-other', api.data.comparisons[pairNumber - 1])
    extra.append(summary, other)
    if (!same) {
      const refs = node('div', 'pr-refs')
      const a = label(first, left) + (pairNumber === 3 ? '小象' : ''), b = label(first + 1, right)
      summary.append(node('span', '', a + ' · ' + b))
      refs.append(openNote(first, left, a + '笺注'), openNote(first + 1, right, b + '笺注'))
      extra.append(refs)
    }
    notes.append(extra)
    if (first === 11) {
      const exchange = node('div', 'pr-exchange')
      exchange.innerHTML = api.exchange(first)
      notes.after(exchange)
      extra.open = true
    }
    function sync() {
      const on = api.enabled()
      toggle.textContent = on ? '收起白话' : '显示白话'
      toggle.setAttribute('aria-expanded', String(on))
      lines.forEach(el => { if(!on)el.querySelector(".yx-key[aria-expanded=true]")?.click();el.hidden = !on })
    }
    sync()
    document.addEventListener('gy-reading', sync, options)
    function dispose() {
      controller.abort()
      observer.disconnect()
      mounted.delete(page)
    }
    const observer = new MutationObserver(() => {
      if (!page.isConnected) dispose()
    })
    // 路由一般会主动清理。兼容直接替换页面节点的嵌入方式。
    if (root.parentNode) observer.observe(root.parentNode, {childList:true})
    if (root !== page) observer.observe(root, {childList:true})
    mounted.set(page, dispose)
    return dispose
  }
})()
