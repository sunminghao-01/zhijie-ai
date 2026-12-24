# 应用内技能与关系 · 第四阶段

以下目录来自 data/phase4/skills/v1.ts，仅用于本应用。31 个节点中有 24 个接入分项规则，另有 7 个可浏览。学生完成节点对应的操作且规则实际检查到这一项，才可能留下有效记录。

学科 | 稳定 ID | 显示名称 | 可观察的动作 | 适用范围
---|---|---|---|---
地理 | chart.point | 读出单点数值 | 选中一个点，按纵轴读出带单位的数值。 | 规则检查
地理 | chart.interval | 选择比较区间 | 在横轴上选出题目要求的两个端点。 | 规则检查
地理 | chart.delta | 计算相邻变化量 | 用相邻端点的读数求题目要求的差。 | 规则检查
地理 | chart.compare | 比较各区间变化量 | 比较相邻区间的变化，选出符合要求的一段。 | 规则检查
数学 | chart.math.point | 读出单点数值 | 选中一个点，按纵轴读出带单位的数值。 | 规则检查
数学 | chart.math.interval | 选择比较区间 | 在横轴上选出题目要求的两个端点。 | 规则检查
数学 | chart.math.delta | 计算相邻变化量 | 用相邻端点的读数求题目要求的差。 | 规则检查
数学 | chart.math.compare | 比较各区间变化量 | 比较相邻区间的变化，选出符合要求的一段。 | 规则检查
语文 | evidence.locate | 定位引文 | 在原文中划出对应的文字，区分相同文字出现的位置。 | 规则检查
语文 | evidence.claim | 提取观点 | 用自己的话写出需要证实的判断。 | 仅浏览
语文 | evidence.select | 选择相关证据 | 按照问题限定的证据类型选择细节。 | 规则检查
语文 | evidence.link | 说明证据与观点的关联 | 解释引文中的细节怎样支持观点。 | 仅浏览
英语 | evidence.english.locate | 定位英文引文 | 圈出英文原文片段，核对其起止位置。 | 规则检查
历史 | evidence.history.locate | 定位史料引文 | 圈出原材料中记载事件的文字。 | 规则检查
历史 | evidence.history.order | 按年份排列事件 | 将带有明确年份的史料按时间先后排列。 | 规则检查
物理 | forces.target | 选定研究对象 | 选中题目要求分析的受力物体。 | 规则检查
物理 | forces.identify | 识别实际受力 | 检查各支力箭头是否对应不同的真实相互作用。 | 规则检查
物理 | forces.direction | 判断力的方向 | 根据力的种类和接触面调整箭头。 | 规则检查
物理 | forces.component | 区分力与分量 | 检查实际受力图中是否额外画入了分量。 | 规则检查
数学 | geometry.perpendicular | 识别垂直关系 | 标出两条直角边相交的顶点。 | 规则检查
数学 | geometry.triangle | 构造直角三角形 | 在同一个面内选取组成直角三角形的三条线段。 | 规则检查
数学 | geometry.face | 计算面对角线 | 根据两条相邻棱计算矩形面的对角线长。 | 仅浏览
数学 | geometry.space | 计算体对角线 | 在空间直角三角形中计算体对角线长，核对单位。 | 规则检查
化学 | balance.formula | 读取化学式 | 找出元素符号和每个下标。 | 仅浏览
化学 | balance.count | 计算原子数 | 用计量数和下标算出各元素的原子总数。 | 仅浏览
化学 | balance.conserve | 比较两侧守恒 | 调整计量数，使各元素左右两侧的总数相等。 | 规则检查
化学 | balance.simplify | 化简计量数 | 把已经守恒的计量数约成最简整数比。 | 规则检查
生物 | membrane.polarity | 读膜电位正负 | 根据膜电位相对零线的位置选出内外电位高低。 | 规则检查
生物 | membrane.charge | 识别离子电性 | 从离子符号识别电荷正负。 | 仅浏览
生物 | membrane.direction | 判断电场力方向 | 根据电位差和离子电荷选出电场力方向。 | 规则检查
生物 | membrane.flux | 区分驱动力与通量 | 说明判断净流向还需哪些条件。 | 仅浏览

## 检查器边界

共用 server/phase2/rules 下的六类检查器。server/phase4/checks.ts 核对学科，shared/phase4-engine/mapTaskToSkill.ts 按任务、小问、版本、答案格式和来源引用核验。自动识别且没有可用学科时，按模板默认学科进入。若明确学科没有对应的注册项，保留原批改。

- chart 只对可核对的数值和选点生成依据。单选最高点且填写其读数，可记录用单点代替变化量。地理和数学分别记账。
- evidence 分开核实引文起止位置、证据类型和年份顺序。选到人物话语却要求动作时可指出类型不符。开放解释不自动推断正确。
- geometry 检查共面线段、直角顶点与体对角线。只画出三角形不推断已算出面对角线。
- forces 核对对象、实际力与方向，分量画成额外实际力只支持该项判断。没有检查运动方程就没有加速度结论。
- membrane 核对已检查到的电位符号和电场力方向。缺少离子条件时不给方向判定。
- balance 根据系数核对各元素守恒，再检验最简比。不能凭最终系数认定每一步原子计数。

## 关系清单（24 条）

前置从基础指向依赖项，从属从子项指向分类，应用从方法指向使用场景。相关边双向去重。图只用于导航，邻居间不传递成绩。加载目录时 validateGraph 检查悬空引用、重复、自环、别名和两种有向环。

来源 | 类型 | 目标 | 为什么关联
---|---|---|---
chart.point | 前置 | chart.delta | 求差前要分别读出两个点的数值。
chart.interval | 前置 | chart.delta | 先选准相邻端点，才能确定用哪两个数求差。
chart.delta | 应用 | chart.compare | 逐段计算变化量后，就能比较哪一段变化最大。
chart.math.point | 前置 | chart.math.delta | 求差前要分别读出两个点的数值。
chart.math.interval | 前置 | chart.math.delta | 先选准相邻端点，才能确定用哪两个数求差。
chart.math.delta | 应用 | chart.math.compare | 逐段计算变化量后，就能比较哪一段变化最大。
evidence.locate | 前置 | evidence.select | 定位原文后才能核对细节是否符合问题。
evidence.claim | 前置 | evidence.select | 先明确观点，才知道要找什么证据。
evidence.select | 应用 | evidence.link | 用选出的具体细节说明观点。
evidence.locate | 相关 | evidence.english.locate | 两种文本都可用原文位置区分重复引文。
evidence.locate | 相关 | evidence.history.locate | 阅读和史料分析都需要回到原文核对出处。
evidence.history.locate | 前置 | evidence.history.order | 先在史料中定位事件，再对照年份排列。
forces.target | 前置 | forces.identify | 先确定哪一个物体受到作用。
forces.identify | 前置 | forces.direction | 不同的相互作用有不同的方向依据。
forces.identify | 应用 | forces.component | 分解力时要先找出被分解的实际力。
geometry.perpendicular | 前置 | geometry.triangle | 两条垂直相交的边确定直角。
geometry.triangle | 前置 | geometry.face | 面内直角三角形的斜边就是面对角线。
geometry.face | 应用 | geometry.space | 面对角线可以作为空间直角三角形的一条直角边。
balance.formula | 前置 | balance.count | 下标表示每个化学式中对应的原子个数。
balance.count | 前置 | balance.conserve | 分别求出左右总数才能逐项比较。
balance.conserve | 前置 | balance.simplify | 在保持守恒的条件下约去公因数。
membrane.polarity | 前置 | membrane.direction | 内外电位的高低决定电场方向。
membrane.charge | 前置 | membrane.direction | 正负电荷受力与电场方向的关系不同。
membrane.direction | 应用 | membrane.flux | 电场力只是影响离子运动的因素之一。

## 添加一个技能

例如，要加入“核对变化量单位”，先在 nodes 的地理组单独加一项，保持仅浏览，避免误扩展到数学。以下片段分别并入 nodes、relations。

~~~ts
...group('地理','chart', [['unit','核对变化量单位','对照纵轴单位和填写的单位。','核对读数单位',false]]),
{ from:'chart.point', to:'chart.unit', kind:'prerequisite', rationale:'先读出纵轴单位，才能比对填写的单位。' },
~~~

在图校验和空记录测试通过后，再为相符、错误、未填、无单位、其他学科编写分项测试。只有实际规则能提供单位字段的独立核验时，才在 mapTaskToSkill 中增加映射，打开 assessable 并升级版本。历史合并须加显式迁移表并去重。用 npm.cmd run test:phase4:engine 和 npm.cmd run test:phase4:integration 复测。
