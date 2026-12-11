# 史镜 · 跨时空人格志

React + TypeScript + Vite PWA，以六维性格向量匹配中外历史人物。评测、人物图鉴、对照报告、海报与历史记录均在浏览器运行。没有数据库、登录或服务端档案同步。

**AI 功能暂时关闭**：页面不再显示对话与 AI 手记入口，静态产物不包含 AI 面板或接口调用。原组件和服务端实现保留在源码中；本地 Express 的 `/api/ai/*` 也统一返回 503，即使设置 Key 也不会调用模型。

当前界面采用简洁的答题流程：选择快速版或完整版 → 每题选项确认后进入下一题。结果在新版白底墨绿界面上分为“人物登场、六维对照、生平片段、相近与不同、谢幕留念”五幕。打开就显示人物，没有等待序幕；可逐幕阅读或切换为完整阅读。保留轻微登场动效，并尊重系统的减少动态效果设置。旧版深色幕布、候场、人物独白组件不进入当前结果页。

分幕导航支持方向键移动焦点，Enter 确认切换；上一幕/下一幕按钮会将焦点移到新内容。人物资料加载失败时可以重新请求，不会把一次失败永久缓存。AI 对话仍关闭，120 张真实史料图与出处保持不变；海报保留简约白和墨绿色两种样式及完整署名。

2026-12-11 页面改版参考了 [16Personalities](https://www.16personalities.com/ch) 的入口层级、[Truity](https://www.truity.com/test/big-five-personality-test) 的分步答题结构与 [IDRlabs](https://www.idrlabs.com/cn/test.php) 的测试导航。页面不借用这些产品的准确率、用户量或品牌素材。18 道题的场景和选项文案重新对应编写；题目 ID、选项 ID、快速版范围、评分增量、匹配公式与人物向量均未改变，旧记录仍可回读。文案调整没有新增心理测量有效性的证据。

## 真实历史图像

120 位人物均已有本地图片，源于 Wikimedia Commons 的开放许可资源，逐张保留原文件内容、出处和授权信息。统一画框与等比留白展示，不生成、重绘或美化人物面孔。当前图片合计约 15.88 MiB，按需加载并缓存，不把全部 120 张图放进首屏预缓存。

- 31 张历史照片、30 张历史画像、36 张后世画像、10 张古代艺术品、8 张纪念雕像照片。
- 5 张相关史料替代图：黄道婆（织机史料）、墨子（《墨子闲诂》书影）、王贞仪（《畴人传》书影）、宋应星（《天工开物》插图）、徐霞客（游记书影）。页面明确说明它们并非本人肖像；王贞仪的配图也不声称是她的手稿。
- 历史画像不保证是生前写实肖像。后世想象图、纪念雕像和书影在图上、详情、来源页和海报中区分标注；原作归属以来源页记录为准。

页脚“图片来源”可检索全部 120 项；人物详情与剧场第一幕也提供来源链接。机器可读清单为 [credits.json](public/portraits/credits.json)，原始元数据和文件哈希在 [图像快照目录](data-src/portraits/)。这些图片采用各自的 Public domain、CC0、CC BY 或 CC BY-SA 许可，不能把整个图片目录视作同一许可。海报保留作者、原图与许可链接，使用 CC BY-SA 图像时注明相同许可。参见 [Wikimedia Commons 复用说明](https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia)。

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

本次发布保留已有分布诊断边界：`validate:monte-carlo` 的覆盖率和熵仍未达标，该独立统计验收未纳入静态站点发布作业；CI 构建通过不表示分布已通过。

## 本地启动

2026-12-11 已验证环境：Windows、Node.js 26.13.0、npm 11.20.0、Bun 1.4.5。仓库使用 `bun.lock` v2；本机原有 Bun 1.3.14 无法读取，不能用它执行冻结安装。请使用已验证的 Bun 1.4.5 或兼容版本；不需要改写锁文件。

```powershell
bun install --frozen-lockfile
if (!(Test-Path .env)) { Copy-Item .env.example .env }
npm run dev
```

使用示例环境配置时打开 <http://localhost:3107>；没有 `.env` 或 `PORT` 时默认端口为 3000。不需要 Gemini Key。前端由 Vite 热更新；修改 `server.ts` 或环境变量后需重启服务。若此前模拟子路径，先清除当前终端的 `BASE_PATH` 再恢复根路径开发。

若在 Windows 中出现“node/npm 不是内部或外部命令”，先检查当前进程的 PATH。本次调试中，在任务子进程内缩短 PATH 后 npm 脚本恢复正常；没有修改系统环境变量。可在专用 PowerShell 窗口临时运行（路径按本机安装位置调整）：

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
| `src/App.tsx` | 页面切换、评测状态、结果水合、档案与解锁记录 |
| `src/data/questions.ts`、`src/data/dimensions.ts` | 8 题快速版、18 题深度版与六维定义 |
| `src/utils/matching.ts` | 答案归一化、人物排序、东西方镜像及差异解读 |
| `src/data/figureStore.ts` | 首屏人物索引、详情分片按需加载与 16 人内置降级数据 |
| `data-src/figures/` | 120 位人物源数据（东方 60 / 西方 60） |
| `scripts/build-figures.mjs` | 从源数据生成公开索引和 8 个详情分片 |
| `src/components/ResultView.tsx` | 新版简洁五幕结果、东西方人物切换、六维条形对照与生平片段；`result/` 中旧剧场组件仅保留为历史代码，不由当前结果页导入 |
| `src/components/PosterModal.tsx` | 原生模态框与 900×1200 PNG 海报导出 |
| `public/portraits/`、`src/data/portraitAssets.ts` | 120 张审定图像、来源清单与首屏图片映射 |
| `src/utils/storage.ts`、`vite.config.ts` | 浏览器档案持久化与 PWA 缓存策略 |

数据修改后运行 `npm run build:figures`。不要只修改 `public/data/figures/` 生成物；`npm run build` 会重新生成它们。构建会刷新索引的 `generatedAt`，单纯时间戳变化不代表人物内容发生变化。

## 校验命令与本次结果

```powershell
npm run lint
npm test
npm run validate:questions
npm run validate:figures
npm run validate:monte-carlo
npm run build
```

`lint` 实际执行 TypeScript 类型检查，并非 ESLint。2026-12-11 本地调试基线：类型检查、原有 11 项单元测试、18 题结构与 120 人数据校验、生产构建通过；人物内容哈希为 `22cb0e25f0057357`。分布验收修订另有回归测试，已纳入 `npm test`。

浏览器已验证：8 题快速评测、18 题深度评测、120 人索引、详情分片按需加载、李清照/苏轼双人比较、900×1200 海报生成、刷新后的档案回读，以及生产 PWA 缓存完成后的断网首页和已访问报告回读。尚未验证真实手机安装及 Gemini 成功调用。

前轮修复首页测评模式按钮在窄屏上的横向溢出；320、375、390、768、1024、1440px 六档视口均复测通过。当前 AI 已整体关闭，覆盖此前的“缺少 Key 才降级”行为，所有本地 AI 请求统一返回 503。

Monte Carlo 输出现已拆分为 `randomAnswers` 和 `calibration`，两者的计数器、分母、覆盖率和熵完全独立，不再提供混合统计。随机样本固定为深度版 18 题、100,000 次独立等概率选项抽样、种子 `0x6d2b79f5`。门禁要求：零匹配人数为 0、最高单人物占比 ≤ 5%、归一化熵 ≥ 0.90；校准要求 120 个人物自身向量分别返回本人，错配会列出。低于 0.10% 的随机命中率单独预警，任何硬门禁不满足都返回退出码 1。

**当前分布验收确实失败**：随机覆盖 118/120，秋瑾与梵高未命中；最高占比 4.897% 通过，但归一化熵 0.866912 未达到 0.90。校准独立通过 120/120。此修订修正的是验收口径，没有调低阈值、增加校准样本来凑覆盖率，也没有调整匹配算法或人物向量。`npm run build` 目前不自动调用分布门禁，构建成功不代表分布验收成功。

`npm run diagnose:coverage` 可进一步枚举快速版和深度版的全部可达坐标，按实际答案组合数加权，并为秋瑾、梵高输出可回放的答案、精确模型概率和 10 万次理想独立抽样下的零命中概率。它复用应用的评分和排序实现；百万坐标枚举比普通单元测试慢，不纳入默认 `npm test`。推导、当前结果和验收边界见 [匹配分布验收与未命中诊断](docs/MATCHING_DISTRIBUTION.md)。

现有 [大型人物库蓝图](docs/LARGE_LIBRARY_BLUEPRINT.md) 和 [历史剩余工作审计](docs/REMAINING_WORK.md) 是设计及历史背景。后者关于全分片首屏加载、缺少双人比较的描述已不符合当前实现。人物内容的史实质量与测评有效性不由结构校验或本次功能调试证明。

## 原始竞品调研（保留，未在本次重新核实）

1. 最直接竞品：多维情境 × 历史人物匹配
产品名称	平台与形态	核心机制与维度	亮点与不足
HPTI: Mirror of History	iOS 原生 App	32 道情境题；自研 6 维模型（仁爱/谋略/自由/勇气/艺术/韧性 B-S-L-C-A-R）	亮点：同时匹配 1 位中国古人 + 1 位西方名人（共 64 人），本地运行、有「命运海报」和「名人图鉴收集」。
不足：仅限 iOS 下载，社交裂变门槛高；人物异同拆解偏静态模板。
FermatMind 历史人物测试	Web 网页	12 道日常/危机情境题；多维行为轴 + 向量平方差算法	亮点：免费免登录，覆盖 488 位中外历史人物（结合 Cox 传记估算与 MBTI），改变单个选项就会动态换人，提供下载肖像卡。
不足：偏向纯文本与工具页，缺乏人物生平故事的沉浸感与“你和他的分歧点”深度对比。
HISTORIO	Web 网页	沉浸式历史情境选择 + 数字博物馆式对比馆（Comparison Hall）	亮点：强调数据可视化与对比概念。
不足：偏英文语境，移动端轻量化分享与中文历史人物覆盖弱。
SMTI 历史原型 / Soultrace / PastSelfQuiz	轻量化 H5 / 网页	现代职场反差情境（如打工人 vs 历史狠人）或 4~6 轴心理模型	亮点：极易在小红书/微信传播，反差感强。
不足：偏娱乐整活，测评信效度感和历史人物真实传记厚度不足。
2. 学术 / 数据驱动型多维性格匹配
OpenPsychometrics（Statistical "Which Character"）：目前算法最硬核的标杆。通过 300 万+ 众包评分建立 2000+ 角色的多维形容词滑块空间，用推荐算法计算匹配度，甚至支持**“朋友他评版”和“情侣版”**。但 UI 极度原始、以虚构角色为主，几乎没有传记与异同解读。
IDRlabs 系列（哲学家测试 / 罗马皇帝 / 历史反派等）：基于大五人格（Big Five）+ 荣格八维，专业度背书强，但高度碎片化（每个主题一个独立页面），缺乏统一产品体验。
3. 泛人格百科与社区
PDB（Personality Database）：全球最大的众包人物人格库（MBTI + 九型 + 大五 + 荣格认知功能），几乎囊括所有中外历史名人并有激烈社区辩论。但它本质是“查别人的标签库”，不是“测自己并生成对比报告”的工具。
16Personalities：视觉与转化标杆，但仅在 16 型结果页附带几个静态名人头像，没有个体维度的细粒度比对。
4. 爆款裂变 H5 & AI 历史人物互动
网易哒哒《哲学气质测试》《荣格心理测试》：验证了中文市场最吃的一套公式——「高概念（哲学/历史文化）+ 低门槛现代情境题（10~15 题）+ 高审美极简海报」。
Hello History / Humy：主打 AI 模拟与历史名人聊天，互动新鲜感高，但因缺乏前置性格锚点、强付费墙及偶发历史幻觉导致留存受限。
