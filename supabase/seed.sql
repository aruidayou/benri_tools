-- AI (WebSearch) が調査した便利ソフト候補。すべて status='draft' で投入。
-- 管理画面 (/admin/dashboard) で一件ずつ内容を確認し、アイコンをアップロードのうえ
-- 「公開」に切り替えてください。ダウンロードURLは調査時点のものなので念のため
-- 実際にアクセスして正規サイトであることを確認してから公開することを推奨します。

insert into software
  (name, description, author, download_url, os_tags, category_tags, status, source_note)
values
(
  'Everything',
  'ファイル名をもとにPC内のファイルとフォルダを瞬時に検索できるツール。NTFSのマスターファイルテーブルを直接読み取ることで、入力と同時に結果を表示する高速な検索を実現している。完全無料で提供されている。',
  'voidtools',
  'https://www.voidtools.com/',
  ARRAY['Windows'],
  ARRAY['ファイル管理', 'システムユーティリティ'],
  'draft',
  'AI調査(要確認)'
),
(
  'Microsoft PowerToys',
  'Windows上級ユーザー向けにMicrosoftが公式に提供するユーティリティ集。ウィンドウの整列(FancyZones)、ファイル名一括変更、カラーピッカー、ランチャー(PowerToys Run)など複数のツールが一つのパッケージにまとめられている。オープンソースで開発されている。',
  'Microsoft',
  'https://learn.microsoft.com/windows/powertoys/',
  ARRAY['Windows'],
  ARRAY['システムユーティリティ', 'ウィンドウ管理'],
  'draft',
  'AI調査(要確認)。GitHubリリースページ: https://github.com/microsoft/PowerToys'
),
(
  'ShareX',
  '画面の任意の範囲をキャプチャしたり録画したりできる無料のオープンソースソフト。撮影した画像や動画に注釈を加えたり、多数のアップロード先(クラウドストレージ、画像共有サービスなど)に自動送信したりする機能を備える。広告や課金要素は一切ない。',
  'ShareX Team',
  'https://getsharex.com/',
  ARRAY['Windows'],
  ARRAY['スクリーンショット', '動画編集'],
  'draft',
  'AI調査(要確認)'
),
(
  'Flow Launcher',
  'キーボード操作でアプリの起動やファイル検索、簡単な計算などを素早く行えるオープンソースのランチャーソフト。プラグイン機構により機能を拡張でき、コミュニティ製プラグインが多数公開されている。',
  'Flow Launcher (OSSコミュニティ)',
  'https://www.flowlauncher.com/',
  ARRAY['Windows'],
  ARRAY['ランチャー'],
  'draft',
  'AI調査(要確認)'
),
(
  '7-Zip',
  '高い圧縮率を誇るファイルアーカイバ。独自の7z形式に加え、ZIPやRARなど主要な圧縮形式の展開にも対応する。オープンソースで無料で利用でき、近年はWindowsに加えLinuxとmacOS向けの公式ビルドも提供されている。',
  'Igor Pavlov',
  'https://www.7-zip.org/',
  ARRAY['Windows', 'Mac', 'Linux'],
  ARRAY['圧縮解凍'],
  'draft',
  'AI調査(要確認)。注意: 7-zip.com(.orgではない)は非公式のマルウェア配布サイトと報告されている。公開時は7-zip.orgであることを再確認すること。'
),
(
  'CopyQ',
  'コピーした履歴を保存・管理できる高機能クリップボードマネージャー。タブ分けやタグ付け、コマンドによる自動処理、スクリプトでの拡張など高度な編集機能を備える。GPLv3のオープンソースソフト。',
  'Lukas Holecek',
  'https://copyq.net/',
  ARRAY['Windows', 'Mac', 'Linux'],
  ARRAY['クリップボード拡張'],
  'draft',
  'AI調査(要確認)'
),
(
  'Ditto',
  'Windows標準のクリップボードを拡張し、コピーした項目の履歴を保存していつでも呼び出せるようにするツール。テキストだけでなく画像やカスタム形式のデータも保存でき、複数PC間での同期機能も持つ。オープンソースで無料。',
  'Scott Brogden',
  'https://github.com/sabrogden/Ditto',
  ARRAY['Windows'],
  ARRAY['クリップボード拡張'],
  'draft',
  'AI調査(要確認)'
),
(
  'WinDirStat',
  'ディスクの使用状況をツリーマップと呼ばれる色分けされた図で視覚化するツール。どのフォルダやファイルが容量を圧迫しているかを一目で把握でき、不要なファイルの整理に役立つ。無料・オープンソース。',
  'WinDirStat Contributors',
  'https://windirstat.net/',
  ARRAY['Windows'],
  ARRAY['ファイル管理', 'システムユーティリティ'],
  'draft',
  'AI調査(要確認)'
),
(
  'Greenshot',
  '画面の一部やウィンドウ全体を素早くキャプチャできる軽量なスクリーンショットツール。撮影後すぐに矢印やモザイクなどの注釈を加えたり、ファイル保存・印刷・メール添付などへ書き出したりできる。無料・オープンソース。',
  'Greenshot Project',
  'https://getgreenshot.org/',
  ARRAY['Windows'],
  ARRAY['スクリーンショット'],
  'draft',
  'AI調査(要確認)'
),
(
  'Rufus',
  'ISOファイルなどからUSBブートメディアを作成する軽量ツール。WindowsやLinuxのインストールメディアを手早く作成でき、動作が高速でインストール不要のポータブル版もある。無料・オープンソース。',
  'Pete Batard',
  'https://rufus.ie/',
  ARRAY['Windows'],
  ARRAY['システムユーティリティ', '変換ツール'],
  'draft',
  'AI調査(要確認)'
),
(
  'Notepad++',
  'Windows標準のメモ帳に代わる高機能テキストエディタ。多数のプログラミング言語のシンタックスハイライトに対応し、タブ表示やプラグインによる拡張が可能。無料・オープンソース。',
  'Don Ho',
  'https://notepad-plus-plus.org/',
  ARRAY['Windows'],
  ARRAY['テキスト/メモ', '開発/プログラミング'],
  'draft',
  'AI調査(要確認)'
),
(
  'AutoHotkey',
  'キーボードやマウスの操作を自動化するためのスクリプト言語およびその実行環境。独自のマクロを組んでホットキーの割り当てや定型作業の自動化、簡易ツールの作成などができる。無料・オープンソース。',
  'AutoHotkey Foundation',
  'https://www.autohotkey.com/',
  ARRAY['Windows'],
  ARRAY['自動化/スクリプト'],
  'draft',
  'AI調査(要確認)'
),
(
  'Voicemeeter',
  '複数の音声入力を自由にミックスしてルーティングできる仮想オーディオミキサー。マイクや音楽再生ソフトなど複数の音源を仮想デバイスとして扱い、配信や録音、通話アプリへの音声出力の調整に利用できる。ドネーションウェア(無料で利用可、任意の寄付制)。',
  'VB-Audio Software (Vincent Burel)',
  'https://voicemeeter.com/',
  ARRAY['Windows'],
  ARRAY['音声/オーディオ'],
  'draft',
  'AI調査(要確認)'
),
(
  'Obsidian',
  'ローカルのMarkdownファイルを基盤としたノートアプリ。ノート同士をリンクでつなげて知識を整理する使い方ができ、プラグインによる機能拡張にも対応する。基本機能は無料で、データは自分のPC内に保存される。',
  'Obsidian.md',
  'https://obsidian.md/',
  ARRAY['Windows', 'Mac', 'Linux', 'iOS', 'Android'],
  ARRAY['テキスト/メモ'],
  'draft',
  'AI調査(要確認)'
),
(
  'Raycast',
  'Mac用のランチャー兼生産性向上ツール。アプリ起動やファイル検索、クリップボード履歴、計算、拡張機能(Extension)による多様な操作をキーボード中心で行える。無料版に加え、AI機能などを含む有料プランもある。',
  'Raycast Technologies Ltd.',
  'https://www.raycast.com/',
  ARRAY['Mac'],
  ARRAY['ランチャー', 'クリップボード拡張'],
  'draft',
  'AI調査(要確認)。Windows版はベータ提供、iOS用のコンパニオンアプリもあり(要確認のうえOSタグ追加を検討)'
),
(
  'Rectangle',
  'キーボードショートカットやウィンドウのドラッグ操作でmacOSのウィンドウを画面の半分・四分の一などに整列できるウィンドウ管理ツール。無料・オープンソースで、有料の上位版Rectangle Proも存在する。',
  'Rectangle (OSSコミュニティ)',
  'https://rectangleapp.com/',
  ARRAY['Mac'],
  ARRAY['ウィンドウ管理'],
  'draft',
  'AI調査(要確認)'
),
(
  'AltTab',
  'macOSにWindows風の「Alt+Tab」ウィンドウ切り替え機能を追加するツール。開いている全ウィンドウをサムネイル表示し、タイトルやアプリ名で絞り込んで素早く切り替えられる。無料・オープンソース。',
  'lwouis',
  'https://alt-tab-macos.netlify.app/',
  ARRAY['Mac'],
  ARRAY['ウィンドウ管理'],
  'draft',
  'AI調査(要確認)'
),
(
  'balenaEtcher',
  'OSイメージファイル(ISOやIMGなど)をSDカードやUSBドライブに書き込むためのツール。誤ったドライブへの書き込みを防ぐ確認機能を備え、シンプルな操作でブータブルメディアを作成できる。無料・オープンソース。',
  'Balena',
  'https://etcher.balena.io/',
  ARRAY['Windows', 'Mac', 'Linux'],
  ARRAY['変換ツール', 'システムユーティリティ'],
  'draft',
  'AI調査(要確認)。公式サイトが偽サイトによる注意喚起を出しているため、公開時はetcher.balena.ioからのリンクであることを再確認すること。'
),
(
  'TranslucentTB',
  'Windowsのタスクバーを半透明・透明にカスタマイズできる軽量ユーティリティ。ウィンドウの最大化状態やデスクトップ表示中かどうかに応じて自動で色や透明度を切り替えることもできる。無料・オープンソースで、Microsoft Storeからも入手可能。',
  'TranslucentTB Contributors',
  'https://github.com/TranslucentTB/TranslucentTB',
  ARRAY['Windows'],
  ARRAY['システムユーティリティ', 'ウィンドウ管理'],
  'draft',
  'AI調査(要確認)'
);
