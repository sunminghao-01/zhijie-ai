# 六类互动模板与扩展

## 样例和入口

正常输入由 server/phase2/services/router.ts 按小问和所需动作匹配。样例在首页原有体验卡下方，由 src/phase2/Showcase.tsx 读取各模块 samples 和 shared/phase2/fixtures/index.ts 并去重。开发版运行 npm.cmd run dev 后在本地地址末尾加 /?templates=1 可展开开发预览。生产版隐藏此入口。

| 入口及 kind | 样例 | 可核对的内容 | 边界与降级 |
| --- | --- | --- | --- |
| 几何构造 geometry | 无单位 3、4、12 和带 cm 的 2、3、6 长方体 | 通过顶点、边、面、垂足及向量关系检验两组三边、共用面对角线与长度，允许不同底面 | 首版针对长方体，不覆盖任意立体证明。可旋转、缩放，或用编号列表 |
| 受力图 forces | 光滑斜面、光滑水平面 | 研究对象、力名、作用点、方向、分量重复、运动趋势及所求数值单位 | 只处理简化的固定光滑面。数值题需要给齐质量、角度、g 等条件。可用方向按钮 |
| 膜电位 membrane | 无精确刻度的 a 点和三个带单位的点 | 以膜内减膜外为准，检查电位、电荷、力的方向和理由。含 Na⁺、K⁺、Ca²⁺、Mg²⁺、H⁺、Cl⁻ | 每题一种受力离子，最多 10 个点。未给读数只显示相对位置。示意曲线不代表实测。无法据此推出通道开闭、净流量。无 WebGL 用二维图 |
| 化学配平 balance | 生成水、含括号的复分解 | 元素计数、正整数、守恒和最简比 | 需要给出反应物与生成物。常见分子式、括号及 Unicode 下标可解析。超范围记法可手填核对，不能自动判定 |
| 阅读证据 evidence | 重复引文、英语从句、事件排序、公共事务 | 原文切片、引文位置、覆盖、角色标注、明确年份排序、解释有无 | 开放关联与合理转述需语义复核。可按句选择或调整精确区间。旧版引文按旧内容回顾 |
| 读图推理 chart | 降水、产量增长率、温度表、有向流程 | 端点、单位、差值、百分比、因果依据及合法路径 | 使用题设能明确解析的数据序列、表格或有向边。缺值不按零处理，零基数不输出百分比。可用表格或节点列表 |

## 运行与数据流

前端 src/phase2/core/registry.ts 只动态加载列明的视图，服务端 server/phase2/registry.ts 持有检查器。两侧按 kind 和 templateVersion 对齐。每个模板均可从对应目录的 index.ts 查看导出和就近测试。已确认文字和题图区域建立任务，检查只提交作用域、版本、请求编号及当前操作。图片框换算到未旋转原图。文本坐标为原始字符串 UTF-16 半开区间。前端没有导入服务端检查器。

原记录中的 interaction 保存求解、演示和探索层、撤销与重做、历史快照、提示和帮助记录。服务端临时任务丢失时按已确认材料重新建任务，参数变化会要求重新确认。单步重练由服务端重新核验旧操作定位目标，顺序明确的检查器只需通过该目标。开放解释或不可拆分动作仍按对应规则复核。独立题再次解析验证后才会显示。

## 新增第七类

1. 在 shared/phase2/schemas.ts 的 Kind 增加稳定名称。复用现有 Answer 或增补受约束的语义动作，更新 references 和 core/session.ts 的摘要。补充 fixtures 与契约正反例。涉及不兼容结构时同步升级版本及存储迁移。
2. 在 src/phase2/templates/新名称 新建视图和 index.ts。导出 manifest、View、Fallback、validateParams、projectAnchors、samples，可选 describe。图元用 data-node 绑定稳定 ID。拖动仅在结束提交一次，取消时恢复。准备键盘操作、简明视图和至少两组可切换题。
3. 在 server/phase2/rules/新名称 新建检查器和 index.ts。实现 Rules 的 validateInputs、validateAnswers、check、buildHint、explain、buildVariant。无关题返回 null，缺条件返回 clarify，命中只给可见参数。生成的题须能再次通过输入校验。私有判据留在服务端。
4. 前后端注册表各加一项，更新 router.ts 的匹配顺序、server/index.ts 的知识点、core/api.ts 的名称和学科、Showcase.tsx 的入口。按需补充 core/anchors.ts 的来源映射和 services/drills.ts 的检查顺序。
5. 加入模块单元、HTTP 与 Playwright 测试。另取一组未展示输入，覆盖正确、错误、条件不足、提示、修改和新题。检查解锁前无泄题、三层状态隔离、版本变化、撤销与简明视图。运行 [项目测试](../../README.md#开发与测试)。