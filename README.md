# 史镜 · 跨时空人格志

React + TypeScript + Vite PWA，以六维性格向量匹配 120 位中外历史人物（东方 60 / 西方 60）。评测、人物馆藏、对照报告、海报导出与历史记录均在浏览器本地运行，无需注册、登录或服务端同步。

## 当前体验与交互流程

界面采用宣纸墨绿策展风格（暖宣纸底 `#FAF8F3`、墨绿主色 `#1E5B50`、琥珀金点缀 `#A66E38`），优先适配移动端单手浏览并兼顾桌面端体验：

- **六维性格模型**：思考方式（`reason`：事实分析 ↔ 直觉判断）、处事习惯（`order`：遵循规则 ↔ 尝试改变）、社交倾向（`social`：独立专注 ↔ 交流协作）、行动动力（`drive`：现实考量 ↔ 理想驱动）、情绪回应（`empathy`：问题优先 ↔ 感受优先）、冒险倾向（`risk`：谨慎稳妥 ↔ 探索尝试）。
- **入口与单手答题**：首页支持在**快速版（12 题，每维 2 题）**与**完整版（18 题，每维 3 题，代码中对应 `deep`）**间切换（亦支持 `?autostart=1` 直接开测，默认进入快速版，以及 `?from=<figureId>&match=<percent>` 好友邀测欢迎条）。答题页点击选项或按桌面数字键 `1–4` 后延迟 340ms（系统开启减少动态效果时为 60ms）自动进入下一题；最后一题需手动点击「揭晓历史镜像」防误触；答题进度自动暂存浏览器并拦截手机返回手势回到上一题。交卷后展示约 900ms 的匹配揭晓过场（减少动态效果时直接跳过）。
- **竖滑一镜到底结果页**：结果页采用单页纵向信息流，顶部提供东方 / 西方双镜像切换，依次呈现人物主卡（含名言、保存海报与一键复制邀友对照链接、可折叠的人物简介/图片来源）、核心异同双卡、双轨雷达图与带倾向百分比解读的六维条形对照、默认展开且手机端可横滑的生平三节点，以及底部保存海报（宣纸白 / 深墨绿双风格、支持手机长按保存、含完整署名）与按相似度探索人物库入口。人物详情分片加载失败时支持重试，不缓存失败状态。
- **人物馆藏与本地记录**：人物库支持文化/领域/关键词/已匹配筛选与按相似度排序，人物详情弹窗分为「人物志 / 双人并读（支持任选两位历史人物对照）」两个视图；「我的记录」保存在浏览器 `localStorage`，删除记录提供二次确认。题目 ID、选项 ID、评分增量和人物向量保持兼容，旧本地记录仍可回读。
- **当前边界（AI 功能关闭）**：页面不展示 AI 对话与手记入口，静态产物不包含 AI 面板或接口调用；原组件与服务端实现保留在源码中，本地 Express 的 `/api/ai/*` 统一返回 503，即使填写 Key 也不会调用模型。

## 真实历史图像

120 位人物均已有本地图片，源于 Wikimedia Commons 的开放许可资源，逐张保留原文件内容、出处和授权信息。统一画框与等比留白展示，不生成、重绘或美化人物面孔。当前图片合计约 15.88 MiB，按需加载并缓存，不把全部 120 张图放进首屏预缓存。

- 31 张历史照片、30 张历史画像、36 张后世画像、10 张古代艺术品、8 张纪念雕像照片。
- 5 张相关史料替代图：黄道婆（织机史料）、墨子（《墨子闲诂》书影）、王贞仪（《畴人传》书影）、宋应星（《天工开物》插图）、徐霞客（游记书影）。页面明确说明它们并非本人肖像；王贞仪的配图也不声称是她的手稿。
- 历史画像不保证是生前写实肖像。后世想象图、纪念雕像和书影在图上、详情、来源页和海报中区分标注；原作归属以来源页记录为准。

页脚“图片来源”可检索全部 120 项；人物详情弹窗与结果页主卡折叠区也提供来源链接。机器可读清单为 [credits.json](public/portraits/credits.json)，原始元数据和文件哈希在 [图像快照目录](data-src/portraits/)。这些图片采用各自的 Public domain、CC0、CC BY 或 CC BY-SA 许可，不能把整个图片目录视作同一许可。海报保留作者、原图与许可链接，使用 CC BY-SA 图像时注明相同许可。参见 [Wikimedia Commons 复用说明](https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia)。

`npm run validate:portraits` 核对 120/120 图片、SHA-256、许可、来源、史料替代说明和人物数据引用，已加入生产构建/CI。首屏内置 16 人也使用相同的真实图片，不会先闪现旧 AI 头像。旧生成素材不再复制到发布产物。

更新图像的人工流程见 [图片采集说明](scripts/portraits/README.md)。采集与复核在独立临时目录进行；日常构建不联网抓图，只验证和发布已经审定的快照。

## GitHub Pages 与自动发布

站点地址：<https://kongliuli.github.io/mirrorHistory/>。

[Pages 工作流](.github/workflows/pages.yml) 在推送 `main` 时构建发布，也支持 Actions 页面手动触发。PR 只执行检查和构建，不部署。使用 Node.js 26、Bun 1.4.5 冻结安装依赖，执行类型检查、全部单元测试、题库和人物结构校验，再将 `dist/` 通过官方 Pages artifact/deploy Actions 发布。没有部署 Express、环境文件或 API Key。

仓库的 Settings → Pages → Source 必须设为 **GitHub Actions**。Vite 的 `BASE_PATH` 从 Pages 配置读取；数据、图片、图标、manifest 与 Service Worker 均支持 `/mirrorHistory/` 子路径。后续推送 `main` 即自动更新站点，Actions 的 `deploy` 作业成功才代表该次发布完成。

本地模拟相同子路径：

```powershell
$env:BASE_PATH = '/mirrorHistory/'
npm run build
npm run preview -- --host 127.0.0.1 --port 3110
# 打开 http://127.0.0.1:3110/mirrorHistory/
```

本次发布保留已有分布诊断边界：`validate:monte-carlo` 是独立统计验收，未纳入静态站点发布作业。当前匹配公式已通过覆盖率、最高占比和归一化熵门禁；CI 构建通过也不替代单独的分布验收命令。

## 本地启动

已验证环境：Windows、Node.js 26.13.0、npm 11.20.0、Bun 1.4.5。仓库使用 `bun.lock` v2，需使用 **Bun ≥ 1.4.5** 执行冻结安装，无需改写锁文件。

```powershell
bun install --frozen-lockfile
if (!(Test-Path .env)) { Copy-Item .env.example .env }
npm run dev
```

使用示例环境配置时打开 <http://localhost:3107>；没有 `.env` 或 `PORT` 时默认端口为 3000。不需要 Gemini Key。前端由 Vite 热更新；修改 `server.ts` 或环境变量后需重启服务。若此前模拟子路径，先清除当前终端的 `BASE_PATH` 再恢复根路径开发。

若在 Windows 中出现“node/npm 不是内部或外部命令”，可在当前 PowerShell 会话临时精简 `PATH` 后运行（路径按本机安装位置调整）：

```powershell
$env:Path = 'C:\Program Files\nodejs;C:\Windows\System32;C:\Windows'
npm.cmd run dev
```

生产构建与 PWA 验证：

```powershell
npm run build
$env:NODE_ENV = 'production'
npm start
```

`npm start` 本身不设置生产模式；返回开发模式前清除当前终端的 `NODE_ENV`。`npm run preview` 仅预览 Vite 静态产物，不包含 `/api/ai/*` 接口。`clean` 脚本仍使用 POSIX `rm`，不适用于 Windows 默认 cmd；正常启动、校验和构建均不依赖它。

## 配置与数据边界

| 配置 | 用途 |
| --- | --- |
| `PORT` | Express 端口，未设置时为 3000；服务目前监听 `0.0.0.0` |
| `NODE_ENV=production` | 从 `dist/` 提供静态页面；其他值启用 Vite 中间件 |
| `BASE_PATH` | Vite 构建与预览路径，默认 `/`；Pages 工作流自动设置 |
| `GEMINI_API_KEY` | 为以后恢复 AI 保留，当前填写也不会启用 AI |
| `GEMINI_MODEL` | 为以后恢复 AI 保留，当前不调用任何模型 |

`.env` 已被 Git 忽略。旧环境示例中的 `APP_URL` 没有代码消费者，已移除。本地 Express 的 `GET /api/health` 当前固定报告 `aiReady: false`；Pages 是静态站点，不提供这个 API。将来恢复 AI 需要重新接入前端面板、开启 `server.ts` 的开关并部署可用后端，仅设置环境变量不够。

历史评测与解锁记录保存在当前浏览器、当前站点来源的 localStorage。更换域名或端口会使用另一份本地存储。PWA 缓存首页、脚本和人物索引；详情分片在访问后缓存，未访问的扩展人物不保证离线可读。

## 实现地图

| 入口 | 职责 |
| --- | --- |
| `server.ts` | Express、健康检查、AI 手记和对话代理、开发/生产页面服务 |
| `src/App.tsx` | 页面路由、评测状态、交卷揭晓过渡、`?autostart=1` 入口、档案管理与移动端底部导航 |
| `src/components/LandingView.tsx`、`QuizView.tsx` | 首页模式入口与单手自动切题答题流 |
| `src/data/questions.ts`、`src/data/dimensions.ts` | 快速版（12 题）、完整版（18 题，`deep`）与六维定义 |
| `src/utils/matching.ts` | 答案归一化、人物排序、东西方镜像及差异解读 |
| `src/data/figureStore.ts` | 首屏人物索引、详情分片按需加载与 16 人内置降级数据 |
| `data-src/figures/` | 120 位人物源数据（东方 60 / 西方 60） |
| `scripts/build-figures.mjs` | 从源数据生成公开索引和 8 个详情分片 |
| `src/components/ResultView.tsx` | 手机优先竖滑一镜到底结果页、东西方切换、详情按需水合、雷达与六维对照及折叠生平；`result/` 中旧剧场组件仅保留为历史代码，不由当前结果页导入 |
| `src/components/GalleryView.tsx`、`ArchiveView.tsx` | 120 人馆藏检索、相似度排序、人物志/双人并读弹窗与本地档案回看 |
| `src/components/PosterModal.tsx` | 原生模态框与 900×1200 PNG 海报导出 |
| `public/portraits/`、`src/data/portraitAssets.ts` | 120 张审定图像、来源清单与首屏图片映射 |
| `src/utils/storage.ts`、`vite.config.ts` | 浏览器档案持久化与 PWA 缓存策略 |

数据修改后运行 `npm run build:figures`。不要只修改 `public/data/figures/` 生成物；`npm run build` 会重新生成它们。构建会刷新索引的 `generatedAt`，单纯时间戳变化不代表人物内容发生变化。

## 校验命令与已知边界

```powershell
npm run lint
npm test
npm run validate:questions
npm run validate:figures
npm run validate:portraits
npm run validate:monte-carlo
npm run build
```

`lint` 执行 TypeScript 类型检查（`tsc --noEmit`）。当前基线：类型检查、28 项单元测试、18 题结构校验、120 人数据与史料图校验、生产构建均通过；人物内容哈希为 `22cb0e25f0057357`。尚未验证真实手机 PWA 安装及 Gemini 恢复调用。

Monte Carlo 输出现已拆分为 `randomAnswers` 和 `calibration`，两者的计数器、分母、覆盖率和熵完全独立，不再提供混合统计。随机样本固定为完整版（18 题，`deep`）、100,000 次独立等概率选项抽样、种子 `0x6d2b79f5`。门禁要求：零匹配人数为 0、最高单人物占比 ≤ 5%、归一化熵 ≥ 0.90；校准要求 120 个人物自身向量分别返回本人，错配会列出。低于 0.10% 的随机命中率单独预警，任何硬门禁不满足都返回退出码 1。

**当前分布验收已通过**：固定种子的深度随机样本覆盖 120/120，最高占比 3.954%，归一化熵 0.931514，低于 0.10% 的人物从 33 人降至 7 人；秋瑾命中 7 次，梵高命中 1 次。自身向量校准仍为 120/120。此次只调整已有匹配公式的距离/方向权重，没有调低阈值、混入校准样本或修改人物向量。`npm run build` 目前不自动调用分布门禁，仍需显式执行该命令。

`npm run diagnose:coverage` 可进一步枚举快速版和完整版（`deep`）的全部可达坐标，按实际答案组合数加权，并为秋瑾、梵高输出可回放的答案、精确模型概率和 10 万次理想独立抽样下的零命中概率。它复用应用的评分和排序实现；百万坐标枚举比普通单元测试慢，不纳入默认 `npm test`。推导、当前结果和验收边界见 [匹配分布验收与统计校准记录](docs/MATCHING_DISTRIBUTION.md)。

现有 [大型人物库蓝图](docs/LARGE_LIBRARY_BLUEPRINT.md) 和 [历史剩余工作审计](docs/REMAINING_WORK.md) 是设计及历史背景。后者为早期历史审计快照，多项状态描述已落后于当前实现，具体边界见该文顶部说明。人物内容的史实质量与测评有效性不由结构校验或功能调试证明。

## 原始竞品调研（历史参考，未重新核实）

| 产品名称 | 平台与形态 | 核心机制与维度 | 亮点与不足 |
| --- | --- | --- | --- |
| **HPTI: Mirror of History** | iOS 原生 App | 32 道情境题；自研 6 维（仁爱/谋略/自由/勇气/艺术/韧性 B-S-L-C-A-R） | 亮点：同时匹配 1 位中国古人 + 1 位西方名人（共 64 人），本地运行、有命运海报和收集墙。不足：仅限 iOS，裂变门槛高，异同拆解偏静态模板。 |
| **FermatMind 历史人物测试** | Web 网页 | 12 道日常/危机情境题；多维行为轴 + 向量平方差 | 亮点：免费免登录，覆盖 488 位人物，单题改动实时换人，支持肖像卡。不足：偏向纯文本工具页，缺乏人物生平沉浸感与分歧点对比。 |
| **HISTORIO** | Web 网页 | 沉浸式历史情境选择 + 数字博物馆对比馆 | 亮点：强调数据可视化与双人对比。不足：偏英文语境，中文人物覆盖与移动端轻分享弱。 |
| **SMTI / Soultrace / PastSelfQuiz** | 轻量化 H5 / 网页 | 现代职场反差情境或 4–6 轴模型 | 亮点：反差感强，易于社媒传播。不足：偏娱乐化，历史传记厚度不足。 |
| **OpenPsychometrics** | 学术开源 Web | 300 万+ 众包多维形容词滑块（2000+ 虚构角色） | 亮点：统计匹配严谨，支持他评版与情侣版。不足：界面简陋、以虚构角色为主、缺少传记与异同解读。 |
| **IDRlabs / PDB / 16Personalities** | 泛人格测试与百科 | Big Five / 荣格八维 / MBTI | 特点：专业或社区覆盖广，但或主题碎片化，或偏标签库而非个体历史人物细粒度对照。 |
| **网易哒哒 / Hello History** | H5 传播 / AI 对话 | 轻量情境题 + 极简海报 / AI 角色对话 | 特点：高审美海报利于传播；纯 AI 聊天若缺前置性格锚点与史实边界，留存与准确性易受限。 |
