import type { Skill, SkillEdge } from '../../../shared/phase4/contracts'

type Node = [id: string, title: string, observableAction: string, alias: string, assessable?: boolean]
function group(subject: string, prefix: string, rows: Node[]): Skill[] {
  return rows.map(([key, title, observableAction, alias, assessable = true]) => ({
    id: prefix + '.' + key,
    subject,
    stage: '应用内技能',
    group: prefix.split('.')[0],
    title,
    observableAction,
    aliases: [alias],
    assessable,
    version: 1,
  }))
}
const chartNodes: Node[] = [
  ['point', '读出单点数值', '选中一个点，按纵轴读出带单位的数值。', '单点读数'],
  ['interval', '选择比较区间', '在横轴上选出题目要求的两个端点。', '区间端点'],
  ['delta', '计算相邻变化量', '用相邻端点的读数求题目要求的差。', '相邻增量'],
  ['compare', '比较各区间变化量', '比较相邻区间的变化，选出符合要求的一段。', '区间变化比较'],
]
export const nodes: Skill[] = [
  ...group('地理', 'chart', chartNodes),
  ...group('数学', 'chart.math', chartNodes),
  ...group('语文', 'evidence', [
    ['locate', '定位引文', '在原文中划出对应的文字，区分相同文字出现的位置。', '定位证据'],
    ['claim', '提取观点', '用自己的话写出需要证实的判断。', '概括观点', false],
    ['select', '选择相关证据', '按照问题限定的证据类型选择细节。', '筛选引文'],
    ['link', '说明证据与观点的关联', '解释引文中的细节怎样支持观点。', '解释关联', false],
  ]),
  ...group('英语', 'evidence.english', [
    ['locate', '定位英文引文', '圈出英文原文片段，核对其起止位置。', '英文摘引'],
  ]),
  ...group('历史', 'evidence.history', [
    ['locate', '定位史料引文', '圈出原材料中记载事件的文字。', '引用史料'],
    ['order', '按年份排列事件', '将带有明确年份的史料按时间先后排列。', '事件排序'],
  ]),
  ...group('物理', 'forces', [
    ['target', '选定研究对象', '选中题目要求分析的受力物体。', '隔离物体'],
    ['identify', '识别实际受力', '检查各支力箭头是否对应不同的真实相互作用。', '辨认受力'],
    ['direction', '判断力的方向', '根据力的种类和接触面调整箭头。', '受力方向'],
    ['component', '区分力与分量', '检查实际受力图中是否额外画入了分量。', '分解力'],
  ]),
  ...group('数学', 'geometry', [
    ['perpendicular', '识别垂直关系', '标出两条直角边相交的顶点。', '标垂足'],
    ['triangle', '构造直角三角形', '在同一个面内选取组成直角三角形的三条线段。', '面内直角三角形'],
    ['face', '计算面对角线', '根据两条相邻棱计算矩形面的对角线长。', '面对角线长', false],
    ['space', '计算体对角线', '在空间直角三角形中计算体对角线长，核对单位。', '空间对角线'],
  ]),
  ...group('化学', 'balance', [
    ['formula', '读取化学式', '找出元素符号和每个下标。', '识别下标', false],
    ['count', '计算原子数', '用计量数和下标算出各元素的原子总数。', '原子计数', false],
    ['conserve', '比较两侧守恒', '调整计量数，使各元素左右两侧的总数相等。', '元素守恒'],
    ['simplify', '化简计量数', '把已经守恒的计量数约成最简整数比。', '最简整数比'],
  ]),
  ...group('生物', 'membrane', [
    ['polarity', '读膜电位正负', '根据膜电位相对零线的位置选出内外电位高低。', '内外电位'],
    ['charge', '识别离子电性', '从离子符号识别电荷正负。', '离子电荷', false],
    ['direction', '判断电场力方向', '根据电位差和离子电荷选出电场力方向。', '离子受力'],
    ['flux', '区分驱动力与通量', '说明判断净流向还需哪些条件。', '离子净流向', false],
  ]),
]
function edges(prefix: string, rows: [string, string, string, SkillEdge['kind']?][]): SkillEdge[] {
  return rows.map(([from, to, rationale, kind = 'prerequisite']) => ({
    from: prefix + '.' + from,
    to: prefix + '.' + to,
    kind,
    rationale,
  }))
}
function chart(prefix: string) {
  return edges(prefix, [
    ['point', 'delta', '求差前要分别读出两个点的数值。'],
    ['interval', 'delta', '先选准相邻端点，才能确定用哪两个数求差。'],
    ['delta', 'compare', '逐段计算变化量后，就能比较哪一段变化最大。', 'application'],
  ])
}
export const relations: SkillEdge[] = [
  ...chart('chart'),
  ...chart('chart.math'),
  ...edges('evidence', [
    ['locate', 'select', '定位原文后才能核对细节是否符合问题。'],
    ['claim', 'select', '先明确观点，才知道要找什么证据。'],
    ['select', 'link', '用选出的具体细节说明观点。', 'application'],
    ['locate', 'english.locate', '两种文本都可用原文位置区分重复引文。', 'related'],
    ['locate', 'history.locate', '阅读和史料分析都需要回到原文核对出处。', 'related'],
    ['history.locate', 'history.order', '先在史料中定位事件，再对照年份排列。'],
  ]),
  ...edges('forces', [
    ['target', 'identify', '先确定哪一个物体受到作用。'],
    ['identify', 'direction', '不同的相互作用有不同的方向依据。'],
    ['identify', 'component', '分解力时要先找出被分解的实际力。', 'application'],
  ]),
  ...edges('geometry', [
    ['perpendicular', 'triangle', '两条垂直相交的边确定直角。'],
    ['triangle', 'face', '面内直角三角形的斜边就是面对角线。'],
    ['face', 'space', '面对角线可以作为空间直角三角形的一条直角边。', 'application'],
  ]),
  ...edges('balance', [
    ['formula', 'count', '下标表示每个化学式中对应的原子个数。'],
    ['count', 'conserve', '分别求出左右总数才能逐项比较。'],
    ['conserve', 'simplify', '在保持守恒的条件下约去公因数。'],
  ]),
  ...edges('membrane', [
    ['polarity', 'direction', '内外电位的高低决定电场方向。'],
    ['charge', 'direction', '正负电荷受力与电场方向的关系不同。'],
    ['direction', 'flux', '电场力只是影响离子运动的因素之一。', 'application'],
  ]),
]
