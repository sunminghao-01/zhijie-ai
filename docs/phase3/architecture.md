# 从学生输入到可见场景

## 调用链

1. 首页输入、图片核对与分问沿用第一阶段。server/index.ts 的 analyze 识别学科和当前问题。第二阶段 POST /api/phase2/plan 根据材料、小问、轮次建立 Scope。server/phase3/access/rules.ts 先尝试新增的平抛或直棱柱，未命中回到原注册表。新增模型复用 forces、geometry 的任务外壳，在 params.scene 中只保存已确认的输入与提问类型。
2. 场景按钮通过 src/phase3/workbench/service.ts 调用 POST /api/phase3/plans。服务从第二阶段内存任务取回题目，重新核对引用、单位和已知量。返回 202，浏览器在最长 160 次的有界轮询中查询 GET /api/phase3/jobs/:id。间隔逐步增至 600 ms。DELETE 同一路径中止模型，切题与卸载停止更新。生成失败不替换上一份可用计划。
3. server/phase3/planner/planLesson.ts 读取当前问题和模板。无模型使用本地方案。有模型时给出可选步骤、引用、动作与关系，校验 JSON 和原文位置。仅允许一次结构修复。模型不能更改计算请求、事实、判定和权限。先在第二阶段返回缺条件提示或文字练习。模型明确要求补充或回退时，任务查询返回 422 和 clarify 或 fallback。上游故障返回 503。
4. server/phase3/compiler 依次做结构检查、引用绑定、单位核验、拓扑排序、调用 shared/models 的注册函数、复算和可见范围投影。PrivatePlan 留在内存。API 发布前再用 ScenePage.parse 校验 ID、角色、输入输出、源文本、图元、动作、时间、检查点、页面版本及 Scope。每页最多 80 个语义对象和 120 个镜头，曲线采样上限 500。大量模板标记可合并到模板容器。超出支持范围的结构拒绝发布。
5. src/phase3/registry.ts 按需加载 Director 与 Renderer。compileCues 将公开页编成局部镜头，evaluateFrame 从绝对讲解时间和可选物理时间直接得出当前对象、板书和字幕。单一播放控制器管理暂停、跳转、倍速和自动停止。平抛使用右向 x、向下 s 和同一物理采样源。棱柱使用正投影、拾取和二维回退。TemplateBridge 把旧模板接到同一镜头和作答管道。
6. 检查、提交、提示、追问和变式仍经过第二阶段接口。追问绑定公开板书 ID 与版本。观察、改写、回放和探索不提交学生答案。开发模式下可展开「场景检查器」查看去除原文的结构摘要，导出结果省略学生身份、自由文本和作答。生产环境仅发布 dist。

## 可见范围与失效

| 操作 | 服务器检查和结果 |
| --- | --- |
| predict | 只给题设和当前动作。平抛无运动时长、终点、完整曲线或标准结果 |
| advance → observe | 仅平抛。核对同任务同修订的预测提交 ID。时间上限取小于落地时间的离散窗口，最大 0.5 秒 |
| advance → explain | 必须主动查看。返回已开放推算值与讲解，设置 seen。切回作答不会抹掉记录 |
| rephrase、undo | 核对当前步骤与 baseVersion。只改目标镜头的板书、字幕和样式。其余字段逐项核对。保留上一版供一次撤销，版本递增 |
| explore | 完整解析后允许 h（米）、v（米每秒）或 height（厘米），单位与输入框和白名单绑定。重算独立副本，原题和答案不写回。旧模板由各自探索控件管理 |
| 失效和冲突 | 409 区分 expired 和 stale。已过期的任务重新核对原材料与参数，版本冲突停止旧操作。422 提示核对条件。模型不可用可重试或转本地 |

内存键包含本地会话和任务 ID。另核验题目版本、小问、attemptId、planId、planVersion、stepId、revision 与 requestId。相同请求复用结果，不同参数不复用同一 ID。每计划保留最多 50 份操作响应，完整计划 200 份，生成任务和请求索引分别最多 300 份。服务重启或容量淘汰后需要恢复。应用监听回环地址，使用本地会话标识，没有部署多用户认证系统。

IndexedDB 沿用原练习归档，首个会话认领 study-v1，之后其他会话使用独立键。当前公开页和位置嵌在对应 Attempt 的 interaction.scene 内，读取时校验本地所有者、组件版本、Scope 与游标边界。未命中时重新生成。原始数据没有场景字段也可迁移。探索页只在内存，恢复时回到原题。旧记录不自动播放。删除练习时随归档一起删除嵌入的页。

## 接入一个参数化模型

以下以本次已接入的 horizontalLaunch 为例。可用 [生成脚本](example/generate.ts) 从一组新值走完该链路。

1. 在 shared/phase3/capabilities.ts 声明操作符、版本、输入 h 和 v 和 g、单位 m 和 m/s 和 m/s²、正数范围、输出 time 和 range、允许视图与缺失提示。补齐 Problem 与 SceneNode 的约束。变更不兼容时提高组件或契约版本。
2. 在 shared/models/launch.ts 写无副作用的 solveHorizontalLaunch 和 motionAt，注册到 shared/models/index.ts。前者求 t = √(2h/g) 及 x = vt，后者只在已开放时刻采样。服务端的 verify 独立核对结果，避免沿用模型返回的数字。
3. 在 planner/readProblem.ts 提取带精度和证据位置的事实。validateSources.ts 中声明关系 horizontalLaunch(h,v,g) → time,range。缺失、冲突和不支持的受力分别交给 clarify 或 fallback。compilePlan.ts 选择检查点，projectVisibleStep.ts 创建图元、讲解及各层可见时长。
4. 在 access/rules.ts 接入 validateAnswers、check、分级提示与变式。数值输入按规定单位校验，本模型相对误差容许 0.05%。在 workbench/Actions.tsx 添加提交控件，并在 renderers/Renderer.tsx 挂接 SvgScene。不要在渲染器提交答案或擅自补算未开放的终点。
5. 先跑契约反例、求解器参数遍历与镜头边界，再跑 tests/phase3.integration.ts 和 tests/phase3.flow.spec.ts。最后在三种视口检查真实界面、无障碍标签和网络载荷。样例下的 server-only 目录只用于开发测试。

~~~powershell
node --import tsx docs/phase3/example/generate.ts
node --import tsx --test docs/phase3/example/animation.test.ts
~~~

示例公开页分别为 [预测](example/predict.json)、[局部观察](example/observe.json)、[主动解析](example/explain.json)。[输入](example/input.json) 可对照 [事实](example/facts.json)。私有夹具由脚本写入 example/server-only/private-plan.fixture.json，不作为浏览器数据源。
