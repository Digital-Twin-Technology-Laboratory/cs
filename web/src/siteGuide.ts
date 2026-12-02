import type { User } from './types';

export interface GuideModule {
  path: string;
  title: string;
  details: string[];
  inHeader?: false;
  submodules?: GuideModule[];
}

const adminModules: GuideModule[] = [
  { path: '/admin', title: '概览', details: ['查看大纲进度、全站统计、队列状态和最近检查，处理 AI 配置与注册审核提醒。'] },
  { path: '/admin/users', title: '用户管理', details: ['导入教工名单、新建账号、审核注册、启停账号、重置密码、设置角色和监督权限，或追加当天检查次数。'] },
  { path: '/admin/records', title: '文件与检查记录', details: ['筛选全站课程与大纲上传记录，批量查看或下载原文件、Word 报告，重跑失败检查或删除记录。'] },
  { path: '/admin/checklists', title: '检查清单管理', details: ['导入或在线编辑大纲检查清单，维护版本并设为生效。已使用的版本修改时另存为新版本。'] },
  { path: '/admin/templates', title: '大纲模板管理', details: ['预览、下载或更换教务处大纲模板，维护人工智能导论示例大纲。'] },
  { path: '/admin/plans', title: '培养方案管理', details: ['按专业、培养类型和年级维护方案，支持公共合订本，可下载原件、重新提取或修订提取文本。'] },
  { path: '/admin/ai', title: 'AI 配置', details: ['获取模型和测试连接，维护多套接口、模型、参数与提示词，切换新检查使用的配置。'] },
  { path: '/admin/settings', title: '系统设置', details: ['设置网站名称、注册方式、培养类型和单文件大小上限，下载完整数据备份。'] },
  { path: '/admin/logs', title: '操作日志', details: ['查看操作人员、时间、操作和对象，追溯关键变更。'] },
];

export function getGuideModules(user: User): GuideModule[] {
  const admin = user.role === 'admin';
  const college = admin || user.college_role === 'teaching';
  const program = user.program_scopes.length > 0;
  const group = user.led_groups.length > 0;
  const supervisionViews: GuideModule[] = [
    ...(college ? [{ path: '/supervision?view=college', title: '全院总览', details: ['查看全院应交大纲与进度，或进入「全院检查记录」查看云清单之外的上传。'] }] : []),
    ...(program || user.college_role === 'program' ? [{ path: '/supervision?view=program', title: '专业总览', details: [program
      ? '查看已授权审核专业的大纲进度。' : '当前未配置负责专业，此视图暂不显示课程数据。'] }] : []),
    ...(group ? [{ path: '/supervision?view=group', title: '课程组总览', details: ['查看负责课程组的大纲进度，对已完成的最新检查执行「组长最终确认」。确认不改变检查结论，无需教师再次确认。'] }] : []),
  ];

  return [
    { path: '/overview', title: '个人总览', details: [
      '查看指定你为执笔人的应交课程，以及最新上传、通过和最终确认进度。平行班合并统计，进度不限于本人上传。',
      ...(admin ? ['可手工修正统计显示值，也可一键恢复自动统计。'] : []),
    ] },
    { path: '/upload', title: '大纲专项检查', details: [
      '送检前可预览大纲模板，下载模板、示例大纲、检查清单和对应培养方案。选择方案年级，批量添加 .docx 或 .pdf，逐份核对课程名称、学生年级和专业后提交。',
      '专项只检查大纲本身和培养方案的一致性。「公共」课程按大纲适用专业定位方案章节；缺少对应方案时仍可送检，比对项会标为需核实。',
    ] },
    { path: '/materials', title: '全套材料检查', details: [
      '在「上传材料并检查」中新建送检档案，选择学期，按类型上传整套或部分材料。课程检查可同时复查历史问题。',
      '支持 .docx、.xls/.xlsx、.pptx、.pdf 和 JPG/PNG。图片识别需启用支持图片的模型，并在送检时确认。',
      '查看网页整改报告或下载 Word，核对跨材料差异、待补材料和待核实事项。自己的档案可编辑、删除，也可校对成绩识别值后再检查。',
      ...(college ? ['可在全院范围查看、管理送检档案，创建专业、课程组或学院复核；可整表导入往期问题。'] : [
        ...(program ? ['可查看授权专业的送检档案并开展「专业复核」。'] : []),
        ...(group ? ['可查看负责课程组的送检档案并开展「教研室／课程组复核」。'] : []),
      ]),
      college ? '「查询历史问题」支持按课程或任课教师查询全院记录，无需上传材料。' : '「查询历史问题」可查本人任课关联的往期反馈及本人上传的大纲问题，无需上传材料。',
    ] },
    { path: '/submissions', title: '上传记录', details: [
      '按课程、检查或提交状态等筛选大纲记录，查看或批量下载原文件与 Word 报告。详情支持复制、打印结果，检查失败可重试。',
      '大纲和全套材料检查完成后，可在结果页右下角询问 AI 检查依据和整改建议。',
      '核对 AI 意见后可「确认提交」，提交不等于通过。本人已确认的上传可撤回并重新确认；重新上传后需确认新结果。',
      ...(college ? ['切换到「全院检查记录」查看、批量下载全院上传，可校正记录信息和结论，并在详情对照上传人的历史大纲检查。'] : []),
    ] },
    { path: '/issue-archive', title: '问题记录汇总', details: [
      '按人员集中查看大纲检查、往期反馈和全套材料问题，可搜索姓名、工号、课程或问题，点击人员查看明细和历次变化。',
      ...(college ? ['查看全院人员档案；可通过在线表格链接或本地文件预览并导入历史问题，管理已导入来源。'] : [program || group
        ? '可查看本人及已授权范围内的人员问题记录。' : '仅查看本人相关的问题记录。']),
    ] },
    ...(supervisionViews.length ? [{ path: '/supervision', title: supervisionViews[0].title, details: [
      ...(college || program || group ? ['按课程或执笔人查看进度，筛选后可批量查看、下载有权限的课程最新附件。'] : []),
      ...(supervisionViews.length > 1 ? ['通过页面的「监督视图」下拉切换已授权的视图。'] : []),
      ...(admin ? ['可手工修正统计显示值，或一键恢复自动统计。'] : []),
      ...(supervisionViews.length === 1 ? supervisionViews[0].details : []),
    ], submodules: supervisionViews.length > 1 ? supervisionViews : undefined }] : []),
    ...(admin || user.supervision_manager ? [{ path: '/view-management', title: '视图与大纲配置', details: [
      '同步腾讯云文档或导入 Excel / CSV 大纲清单；设置监督身份、负责专业和课程组，指定执笔人和审核专业。调整执笔人不清空已有进度。',
      ...(admin ? ['可授予或收回其他账号的视图配置权限。'] : []),
    ] }] : []),
    ...(admin ? [{ path: '/admin', title: '管理后台', details: [], submodules: adminModules }] : []),
    { path: '/courses', title: '我的课程', details: ['按课程查找历次大纲上传和检查。也可在本人上传记录的详情中点击课程名进入。'], inHeader: false },
    { path: '/profile', title: '个人设置', details: ['也可从右上角账号菜单进入，修改姓名、院系和密码。'], inHeader: false },
  ];
}
