# 历史人物图片采集与复核

当前快照 `2026-12-11-wikimedia-v1` 为 120 位人物提供真实历史图像，原始文件合计 16,648,615 字节。图片字节直接来自 Wikimedia Commons 提供的缩略图，不经生成式处理。页面仅等比缩放、统一留白，保留原作颜色和画面。

## 已固化的材料

- `public/portraits/`：120 个图片文件和 `credits.json`。
- `data-src/portraits/raw-metadata.json`：每个选定图像的 Commons imageinfo/extmetadata、原图 SHA-1、作者、许可、源文件时间与采集时间。
- `data-src/portraits/manifest.json`：元数据 SHA-256、每个发布文件的 SHA-256、字节数和来源页。
- `src/data/portraitAssets.ts`：生成的图片路径/类型映射，供首屏内置人物使用。
- `data-src/figures/*.json`：人物详情使用相同图片路径和图像类型标签。

快照由 Git 版本保存。`raw-metadata.json` 使用 UTF-8/LF 固定字节，`.gitattributes` 防止 Windows 换行转换破坏哈希。

## 人工更新流程

使用 Python 标准库，无额外 Python 依赖。先创建自己独占的临时工作目录，不在运行中的图像目录原位试验。

```powershell
$portraitWork = Join-Path $env:TEMP 'mirrorhistory-portrait-review'
python scripts/portraits/research.py $portraitWork
python scripts/portraits/prepare.py $portraitWork
```

`research.py` 读取人物列表，经英文维基百科条目和 Commons API 寻找候选图，记录原始响应。`prepare.py` 应用人工选择的文件及图像类别，只接受明确的 Public domain / CC0 / CC BY / CC BY-SA，下载至临时目录并记录 SHA-256。出现不存在的文件、未知许可、错误 MIME 或过大图片时失败，不用不明图片补位。

激活前必须逐图核对身份、画面和元数据。本次按 5 批、每批 24 张完整复核，修正了条目首图中的文字、经书、故居景物，以及现代想象画等不合适候选。人工选择和更正记录在 `prepare.py`、`activate.py` 中。缺少可信肖像时，须明确标识相关史料，不能把书影、场景画或现代纪念雕像称作生前肖像。

```powershell
python scripts/portraits/activate.py $portraitWork
npm run validate:portraits
npm test
npm run build
```

`activate.py` 先验证临时文件哈希和 120 人覆盖，再复制文件、写入图片引用、快照和首屏映射。它不改人物向量、题目或其他传记字段。每次更新后需比较这些非图片字段，重新验证浏览器加载、来源页、剧场和海报。

图片按各自许可复用。完整署名和许可链接随站点发布，海报也带来源与署名；CC BY-SA 图像的海报标注相同许可。若出处暂时不可读，海报不提供无署名下载。
