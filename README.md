# App_lover

アプリ 6 本の紹介ページ。https://jumpei-apps.github.io/

- 新しいアプリを出したら `index.html` の一覧に 1 つ、`home/toys.js` の `make` と `wide`・`tall` に立体を 1 つ足し、下の 2 つを走らせる
  1. `esbuild home/toys.js --bundle --minify --format=iife --outfile=home/toys.min.js`（`three` が要る）
  2. `CHROME=<Chrome の場所> node home/make-drop.mjs`（最初に落ちてくる絵を書き出す）
- 開いた時は、軽い絵が先に上から落ちて、落ち終わったら同じ姿の動く立体に替わる
- 貼る場所ごとに `?from=x` のように付けると、App Store の計測の `ct` が `apploverx` のように分かれる（付けなければ `applover`＝TikTok）
