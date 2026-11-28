#!/usr/bin/env python3
"""原本 ~/脳卒中_早期離床プログラム.html からスマホ用（PWA）の index.html を作る。

原本を直したら、このスクリプトを実行してから公開フォルダを更新する。
  python3 ~/stroke-rehab-pwa/build.py
患者データは含まれない（アプリのコードだけ）。データは各端末のIndexedDBにだけ保存される。
"""
import hashlib
import pathlib
import re

HERE = pathlib.Path(__file__).resolve().parent
SRC = pathlib.Path.home() / "脳卒中_早期離床プログラム.html"

html = SRC.read_text(encoding="utf-8")

# CSP：アプリ本体と同じ場所のファイル（sw.js・manifest・アイコン）だけ許可。外部通信は禁止のまま
old_csp = re.search(r'<meta http-equiv="Content-Security-Policy" content="[^"]*">', html).group(0)
new_csp = (
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; '
    "script-src 'self' 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data:; "
    "manifest-src 'self'; worker-src 'self'; connect-src 'none'; form-action 'none'\">"
)
html = html.replace(old_csp, new_csp, 1)

head_tags = """<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="icon" href="icon-192.png">
<meta name="theme-color" content="#0f172a">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black">
<meta name="apple-mobile-web-app-title" content="早期離床">
"""
html = html.replace("</head>", head_tags + "</head>", 1)

boot = """<script>
// オフライン用キャッシュ（https で開いたときだけ）
if('serviceWorker' in navigator && location.protocol==='https:'){
  navigator.serviceWorker.register('sw.js').catch(()=>{});
}
// 保存データがブラウザに自動削除されないよう依頼する
if(navigator.storage && navigator.storage.persist){ navigator.storage.persist().catch(()=>{}); }
</script>
</body>"""
html = html.replace("</body>", boot, 1)

(HERE / "index.html").write_text(html, encoding="utf-8")

# キャッシュ名に中身のハッシュを入れ、更新時に古いキャッシュを捨てる
version = hashlib.sha256(html.encode("utf-8")).hexdigest()[:10]
sw = (HERE / "src" / "sw.template.js").read_text(encoding="utf-8").replace("__VERSION__", version)
(HERE / "sw.js").write_text(sw, encoding="utf-8")

print(f"index.html と sw.js を作成しました（version {version}）")
