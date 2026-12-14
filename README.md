# えいごクッキングパーティー
英検4級・3級をめざすミニゲーム集（画像ファイルなし・ビルド不要）。

## GitHub Pages で公開
1. リポジトリを作成し、このフォルダの中身（index.html / style.css / js/）をそのまま置く
2. Settings → Pages → Branch を main / (root) にして Save
3. 表示された https://〜.github.io/〜/ を iPhone の Safari で開く（ホーム画面に追加すると全画面で遊べる）

## ゲームを追加するには
js/ に新しいファイルを作り `EK.register({no: 11, ...})` を書いて index.html に script を1行足す。
no は js/data.js の ROAD（60本の一覧）の番号と対応。
