// アプリの EXAM_ITEMS から A4 1枚の評価用紙を作る（印刷用）
(function () {
  const short = (t) => t.replace(/（[^）]*）/g, (m) => (m.length > 14 ? '' : m));
  const tagText = (it) => it.tags.filter((t) => t !== 'WFNS').join('・');
  let n = 0;
  const body = EXAM_DOMAINS.map(([dom, name]) => {
    const items = EXAM_ITEMS.filter((it) => it.dom === dom);
    return `<section><h2>${name}</h2>${items
      .map((it) => {
        n++;
        const opts = it.opts
          .map(([p, d]) => {
            const badge = it.id === 'aph' ? '' : `<b>${optBadge(it.id, p)}</b>`;
            const txt = it.id.startsWith('br_') ? d.replace(/^[IV]+：/, '') : d;
            return `<span class="o">□${badge}${short(txt)}</span>`;
          })
          .join('');
        const cond = it.when ? '<i>開眼時のみ</i>' : '';
        return `<div class="it"><div class="t"><span class="no">${n}</span>${it.title}${cond}<span class="tg">${tagText(it)}</span></div><div class="os">${opts}</div></div>`;
      })
      .join('')}</section>`;
  }).join('');

  const html = `
<div class="page">
  <header>
    <h1>脳卒中 評価用紙 <small>（早期離床プログラム「項目別評価」と同じ順番）</small></h1>
    <div class="meta">
      <span>ID・氏名：<u></u></span><span>評価日：<u class="s"></u>年<u class="xs"></u>月<u class="xs"></u>日</span>
      <span>評価者：<u class="s"></u></span><span>病型：脳梗塞・脳出血・SAH</span><span>麻痺側：右・左</span>
    </div>
  </header>
  <div class="cols">${body}
    <section class="other"><h2>⑩ その他の評価（数値で入力）</h2>
      <table>
        <tr><td>TCT</td><td>　　/100</td><td>BBS</td><td>　　/56</td></tr>
        <tr><td>FAC</td><td>0・1・2・3・4・5</td><td>mRS</td><td>0・1・2・3・4・5・6</td></tr>
        <tr><td>10m歩行</td><td>　　秒</td><td>TUG</td><td>　　秒</td></tr>
        <tr><td>BI</td><td>　　/100</td><td>麻痺側握力</td><td>　　kg<span class="ref">参考</span></td></tr>
        <tr><td>FIM運動</td><td>　　/91</td><td>FIM認知</td><td>　　/35</td></tr>
      </table>
    </section>
    <section class="sum"><h2>結果（アプリで自動計算）</h2>
      <table>
        <tr><td>NIHSS</td><td>　　/42</td><td>GCS</td><td>E　V　M　=　</td></tr>
        <tr><td>JCS</td><td></td><td>WFNS</td><td>I・II・III・IV・V</td></tr>
        <tr><td>SIAS</td><td>　　/76</td><td>Brunnstrom</td><td>上肢　手指　下肢</td></tr>
      </table>
    </section>
  </div>
  <footer>□の数字＝点数。SIASは麻痺側を評価（健側の握力・大腿四頭筋は非麻痺側）。NIHSS 1a は開眼・運動反応から決まる（アプリでは自動）。UN＝評価不能（合計に入れない）。失語は1回の判定で NIHSS 9 と SIAS 言語の両方に入る。</footer>
</div>`;

  const css = `
@page{size:A4;margin:6mm}
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:#fff;color:#111;font-family:"Hiragino Sans","Hiragino Kaku Gothic ProN",sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{width:198mm}
header h1{font-size:11pt;font-weight:800}
header h1 small{font-size:6.5pt;font-weight:400;color:#555}
.meta{display:flex;flex-wrap:wrap;gap:3mm 5mm;font-size:7pt;margin:1.2mm 0 1.5mm;padding-bottom:1.2mm;border-bottom:1.2px solid #111}
.meta u{display:inline-block;width:30mm;border-bottom:.6px solid #111;text-decoration:none}
.meta u.s{width:16mm}.meta u.xs{width:7mm}
.cols{column-count:3;column-gap:3mm;column-rule:.4px solid #ccc}
section{margin-bottom:1.2mm}
h2{font-size:7pt;font-weight:800;background:#1e293b;color:#fff;padding:.4mm 1.2mm;border-radius:1mm;margin-bottom:.6mm;break-after:avoid}
.it{break-inside:avoid;border-bottom:.3px solid #ddd;padding:.45mm 0 .55mm}
.t{font-size:7.2pt;font-weight:800;line-height:1.25}
.t .no{display:inline-block;min-width:3.4mm;color:#64748b;font-weight:700}
.t i{font-style:normal;font-weight:400;color:#b45309;margin-left:1mm;font-size:5.4pt}
.t .tg{font-weight:600;color:#6d28d9;font-size:5.2pt;margin-left:1mm}
.os{font-size:6.7pt;line-height:1.32;padding-left:3.4mm}
.o{margin-right:1.6mm;white-space:normal}
.o b{display:inline-block;min-width:2.6mm;margin:0 .4mm 0 .2mm;color:#1d4ed8}
table{width:100%;border-collapse:collapse;font-size:6.2pt}
td{border:.4px solid #999;padding:.7mm 1mm}
td:nth-child(odd){font-weight:800;background:#f1f5f9;white-space:nowrap}
.ref{font-size:5pt;color:#b45309;margin-left:1mm}
.sum,.other{break-inside:avoid}
footer{font-size:5.4pt;color:#444;margin-top:1mm;border-top:.6px solid #999;padding-top:.8mm;line-height:1.4}`;

  document.head.innerHTML = `<meta charset="utf-8"><title>脳卒中 評価用紙</title><style>${css}</style>`;
  document.body.innerHTML = html;
  document.body.className = '';
})();
