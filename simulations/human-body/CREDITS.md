# 見える人体の3Dモデルと専用の表示モジュール

[教材を開く](https://mieru-biology.github.io/simulations/human-body/) · [出典と利用条件](https://mieru-biology.github.io/simulations/human-body/#credits)

編集・教材化　見える生物学（伊藤 輝）

## 利用条件

このディレクトリの `model/` の編集済み3Dデータ一式、3D模型の描画画像および専用の表示・操作モジュール `anatomy.js` は [Creative Commons 表示・継承 4.0 国際](https://creativecommons.org/licenses/by-sa/4.0/deed.ja)（[ライセンス全文](https://creativecommons.org/licenses/by-sa/4.0/legalcode.ja)）で公開しています。クレジットとライセンスを表示し、改変した場合はその内容を記してください。改変物を共有する際にも同じライセンスで提供してください。追加の制限は課せません。

独立した模式図アニメーション（`physiology.js`）、サイト共通機能、他の教材はこの表示の対象外です。外部ライブラリは各著作者が付したライセンスに従います。

## 原データと変更履歴

- [Marrow](https://marrow-atlas.netlify.app/downloads/) · [Credits and licences](https://marrow-atlas.netlify.app/credits/) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Derived from Z-Anatomy (Gauthier Kervyn and contributors) and BodyParts3D, © The Database Center for Life Science. Converted to glTF, renamed, merged, simplified and compressed by Marrow.
- [Z-Anatomy](https://www.z-anatomy.com/) · [Original attribution instructions](https://github.com/LluisV/Z-Anatomy/blob/PC-Version/Resources/Models/License.txt)
  - Z-Anatomy - The open source atlas of anatomy - [CC-BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
  - BodyParts3D - The Database Center for Life Science - [CC-BY-SA 2.1 Japan](https://creativecommons.org/licenses/by-sa/2.1/jp/)
- 上記の原モデルに記載された 2.1 Japan と区別し、今回 [BodyParts3D 4.0](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html) から直接利用した素材の[現行ライセンス](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html)を次に記します。
  - BodyParts3D, © The Database Center for Life Science licensed under [CC Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/).
- 上流の帰属情報には “Brainder” と “White matter” (University of Washington)、 “Cranial Nerves and Foramina” (University of Dundee, CAHID) が挙げられています。関連資料に [Brain for Blender](https://brainder.org/research/brain-for-blender/) by Anderson Winkler, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) があります。今回の公開版では、Marrow の脳・脳神経・腎臓モデル、および Z-Anatomy の内耳モデルを使用していません。脊髄・脊髄神経は Marrow 由来です。
- 見える生物学では部位を選択・分類し、名称の日本語化、座標と形状の調整、簡略化、左右の分割、色・陰影の付与、圧縮を行いました。リンパ節を位置に基づいて模式化し、主要リンパ管と迷走神経の模式経路を加えました。形状と位置には個人差があります。

## モデルファイル

`model/manifest.json` に各ファイルの構成を収録しています。各メッシュの配列は順に部位ID、系統、頂点数、インデックス数、座標・法線・インデックスの圧縮後バイト数です。各バイナリはこの順序で並びます。meshoptimizer で展開する処理と座標変換は `anatomy.js` の `decode` を参照してください。

## BodyParts3D から直接組み込んだ部位（FJ番号）


- cerebral-white-matter.l　FJ1758, FJ1750
- cerebral-white-matter.r　FJ1806, FJ1751
- cerebral-white-matter　FJ1742
- optic-nerve.l　FJ1772, FJ1771
- optic-nerve.r　FJ1819, FJ1818
- oculomotor-nerve.l　FJ1293, FJ1321
- oculomotor-nerve.r　FJ1344, FJ1372
- trochlear-nerve.l　FJ1330
- trochlear-nerve.r　FJ1381
- trigeminal-nerve.l　FJ1283, FJ1290, FJ1296, FJ1300, FJ1310, FJ1312, FJ1315, FJ1318, FJ1325, FJ1326
- trigeminal-nerve.r　FJ1333, FJ1341, FJ1347, FJ1351, FJ1361, FJ1363, FJ1366, FJ1369, FJ1376, FJ1377
- frontal-lobe.l　FJ1744, FJ1787, FJ1793, FJ1800, FJ1833
- frontal-lobe.r　FJ1745, FJ1788, FJ1794, FJ1801, FJ1834
- temporal-lobe.l　FJ1746, FJ1783, FJ1789, FJ1837, FJ1839
- temporal-lobe.r　FJ1747, FJ1784, FJ1790, FJ1838, FJ1840
- parietal-lobe.l　FJ1732, FJ1797, FJ1835, FJ1841
- parietal-lobe.r　FJ1733, FJ1798, FJ1836, FJ1842
- occipital-lobe.l　FJ1791
- occipital-lobe.r　FJ1792
- limbic-lobe.l　FJ1739, FJ1785
- limbic-lobe.r　FJ1740, FJ1786
- insula.l　FJ1748
- insula.r　FJ1749
- hippocampus.l　FJ1759, FJ1756
- hippocampus.r　FJ1807, FJ1804
- amygdala.l　FJ1753
- amygdala.r　FJ1829
- basal-ganglia.l　FJ1754, FJ1757, FJ1776
- basal-ganglia.r　FJ1802, FJ1805, FJ1823
- cerebellum.l　FJ1781
- cerebellum.r　FJ1830
- medulla-oblongata.l　FJ1769
- medulla-oblongata.r　FJ1831
- midbrain.l　FJ1770, FJ1774, FJ1779, FJ1762, FJ1761, FJ1735
- midbrain.r　FJ1817, FJ1821, FJ1826, FJ1810, FJ1809, FJ1736
- pons.l　FJ1775
- pons.r　FJ1822
- thalamus.l　FJ1782, FJ1766, FJ1777
- thalamus.r　FJ1827, FJ1813, FJ1824
- hypothalamus　FJ1760, FJ1808, FJ1768, FJ1815, FJ1780, FJ1828
- pineal-gland　FJ1795
- pituitary-gland　FJ1796
- kidney.l　FJ3145
- kidney.r　FJ3147
- 気管・気管支　FJ2441–FJ2541
- renal-arteries　FJ2038, FJ2042, FJ2043, FJ2045, FJ2046, FJ2049, FJ2052, FJ2053, FJ2054
- renal-veins　FJ3477, FJ3478, FJ3577, FJ3578
- leg-veins　FJ2097, FJ2117, FJ2118, FJ2132, FJ2171, FJ2173, FJ2183, FJ2193
- arm-veins　FJ2217, FJ2244, FJ2260, FJ2269, FJ2296, FJ2312, FJ2313, FJ2341

## 外部ライブラリ

Three.js

The MIT License

Copyright © 2010-2023 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.


meshoptimizer

MIT License

Copyright (c) 2016-2025 Arseny Kapoulkine

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
