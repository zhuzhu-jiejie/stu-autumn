export type RecruitmentCompanyType =
  | "FOREIGN"
  | "STATE_OWNED"
  | "PRIVATE"
  | "PUBLIC_INSTITUTION"
  | "JOINT_VENTURE"
  | "LISTED";

export type RecruitmentSourceEntry = {
  name: string;
  industry: string;
  companyType: RecruitmentCompanyType;
  discoveryStatus: "READY" | "TODO";
  sourceConfidence: number;
  recruitmentUrl?: string;
  websiteUrl?: string;
  parentCompany?: string;
  note?: string;
};

const readySources: RecruitmentSourceEntry[] = [
  { name: "腾讯", industry: "互联网 / 软件", companyType: "PRIVATE", discoveryStatus: "READY", sourceConfidence: 96, recruitmentUrl: "https://join.qq.com/" },
  { name: "腾讯音乐娱乐集团", industry: "教育 / 传媒 / 文娱", companyType: "LISTED", discoveryStatus: "READY", sourceConfidence: 94, recruitmentUrl: "https://join.tencentmusic.com/campus/", parentCompany: "腾讯" },
  { name: "阿里巴巴", industry: "互联网 / 软件", companyType: "LISTED", discoveryStatus: "READY", sourceConfidence: 96, recruitmentUrl: "https://talent.alibaba.com/" },
  { name: "阿里云", industry: "互联网 / 软件", companyType: "PRIVATE", discoveryStatus: "READY", sourceConfidence: 94, recruitmentUrl: "https://careers.aliyun.com/campus/home", parentCompany: "阿里巴巴" },
  { name: "淘天集团", industry: "快消 / 零售 / 电商", companyType: "PRIVATE", discoveryStatus: "READY", sourceConfidence: 94, recruitmentUrl: "https://talent.taotian.com/campus/home", parentCompany: "阿里巴巴" },
  { name: "字节跳动", industry: "互联网 / 软件", companyType: "PRIVATE", discoveryStatus: "READY", sourceConfidence: 96, recruitmentUrl: "https://jobs.bytedance.com/campus" },
  { name: "华为", industry: "通信 / 半导体", companyType: "PRIVATE", discoveryStatus: "READY", sourceConfidence: 96, recruitmentUrl: "https://career.huawei.com/cn/campus-recruitment" },
  { name: "京东", industry: "快消 / 零售 / 电商", companyType: "LISTED", discoveryStatus: "READY", sourceConfidence: 94, recruitmentUrl: "https://campus.jd.com/" },
  { name: "美团", industry: "互联网 / 软件", companyType: "LISTED", discoveryStatus: "READY", sourceConfidence: 94, recruitmentUrl: "https://campus.meituan.com/" },
  { name: "网易", industry: "互联网 / 软件", companyType: "PRIVATE", discoveryStatus: "READY", sourceConfidence: 94, recruitmentUrl: "https://hr.163.com/campus/" },
  { name: "百度", industry: "互联网 / 软件", companyType: "LISTED", discoveryStatus: "READY", sourceConfidence: 92, recruitmentUrl: "https://talent.baidu.com/" },
  { name: "小米", industry: "智能制造 / 新能源", companyType: "LISTED", discoveryStatus: "READY", sourceConfidence: 92, recruitmentUrl: "https://hr.xiaomi.com/campus" },
  { name: "快手", industry: "互联网 / 软件", companyType: "LISTED", discoveryStatus: "READY", sourceConfidence: 92, recruitmentUrl: "https://campus.kuaishou.cn/" },
  { name: "拼多多", industry: "快消 / 零售 / 电商", companyType: "LISTED", discoveryStatus: "READY", sourceConfidence: 92, recruitmentUrl: "https://careers.pinduoduo.com/campus" },
  { name: "蚂蚁集团", industry: "金融 / 银行 / 证券", companyType: "PRIVATE", discoveryStatus: "READY", sourceConfidence: 92, recruitmentUrl: "https://talent.antgroup.com/" },
  { name: "携程集团", industry: "互联网 / 软件", companyType: "LISTED", discoveryStatus: "READY", sourceConfidence: 90, recruitmentUrl: "https://campus.ctrip.com/" },
  { name: "中兴通讯", industry: "通信 / 半导体", companyType: "LISTED", discoveryStatus: "READY", sourceConfidence: 92, recruitmentUrl: "https://job.zte.com.cn/" },
  { name: "海康威视", industry: "智能制造 / 新能源", companyType: "LISTED", discoveryStatus: "READY", sourceConfidence: 92, recruitmentUrl: "https://campus.hikvision.com/" },
  { name: "大疆", industry: "智能制造 / 新能源", companyType: "PRIVATE", discoveryStatus: "READY", sourceConfidence: 92, recruitmentUrl: "https://we.dji.com/zh-CN/campus" },
  { name: "OPPO", industry: "智能制造 / 新能源", companyType: "PRIVATE", discoveryStatus: "READY", sourceConfidence: 90, recruitmentUrl: "https://careers.oppo.com/campus" },
  { name: "vivo", industry: "智能制造 / 新能源", companyType: "PRIVATE", discoveryStatus: "READY", sourceConfidence: 90, recruitmentUrl: "https://hr.vivo.com/campus" },
  { name: "荣耀", industry: "智能制造 / 新能源", companyType: "PRIVATE", discoveryStatus: "READY", sourceConfidence: 90, recruitmentUrl: "https://career.hihonor.com/" },
  { name: "比亚迪", industry: "智能制造 / 新能源", companyType: "LISTED", discoveryStatus: "READY", sourceConfidence: 92, recruitmentUrl: "https://job.byd.com/" },
  { name: "宁德时代", industry: "智能制造 / 新能源", companyType: "LISTED", discoveryStatus: "READY", sourceConfidence: 92, recruitmentUrl: "https://catl.zhiye.com/campus" },
  { name: "蔚来", industry: "智能制造 / 新能源", companyType: "LISTED", discoveryStatus: "READY", sourceConfidence: 90, recruitmentUrl: "https://nio.jobs.feishu.cn/campus/" },
  { name: "小鹏汽车", industry: "智能制造 / 新能源", companyType: "LISTED", discoveryStatus: "READY", sourceConfidence: 90, recruitmentUrl: "https://xiaopeng.zhiye.com/campus" },
  { name: "联想集团", industry: "智能制造 / 新能源", companyType: "LISTED", discoveryStatus: "READY", sourceConfidence: 90, recruitmentUrl: "https://talent.lenovo.com.cn/" },
  { name: "国家电网", industry: "智能制造 / 新能源", companyType: "STATE_OWNED", discoveryStatus: "READY", sourceConfidence: 96, recruitmentUrl: "https://zhaopin.sgcc.com.cn/" },
  { name: "中国移动", industry: "通信 / 半导体", companyType: "STATE_OWNED", discoveryStatus: "READY", sourceConfidence: 94, recruitmentUrl: "https://job.10086.cn/" },
  { name: "中国建筑", industry: "建筑 / 地产 / 交通", companyType: "STATE_OWNED", discoveryStatus: "READY", sourceConfidence: 92, recruitmentUrl: "https://cscec.zhiye.com/" },
  { name: "招商银行", industry: "金融 / 银行 / 证券", companyType: "LISTED", discoveryStatus: "READY", sourceConfidence: 92, recruitmentUrl: "https://career.cmbchina.com/" },
  { name: "普华永道", industry: "咨询 / 审计 / 法律", companyType: "FOREIGN", discoveryStatus: "READY", sourceConfidence: 92, recruitmentUrl: "https://www.pwccn.com/zh/careers/students.html" },
  { name: "德勤中国", industry: "咨询 / 审计 / 法律", companyType: "FOREIGN", discoveryStatus: "READY", sourceConfidence: 92, recruitmentUrl: "https://www2.deloitte.com/cn/zh/careers/students.html" },
  { name: "安永中国", industry: "咨询 / 审计 / 法律", companyType: "FOREIGN", discoveryStatus: "READY", sourceConfidence: 90, recruitmentUrl: "https://www.ey.com/zh_cn/careers/students" },
  { name: "毕马威中国", industry: "咨询 / 审计 / 法律", companyType: "FOREIGN", discoveryStatus: "READY", sourceConfidence: 90, recruitmentUrl: "https://kpmg.com/cn/zh/home/careers/graduates.html" },
  { name: "宝洁中国", industry: "快消 / 零售 / 电商", companyType: "FOREIGN", discoveryStatus: "READY", sourceConfidence: 90, recruitmentUrl: "https://www.pgcareers.com/cn/zh/students" },
  { name: "联合利华中国", industry: "快消 / 零售 / 电商", companyType: "FOREIGN", discoveryStatus: "READY", sourceConfidence: 90, recruitmentUrl: "https://careers.unilever.com/china-students" },
  { name: "微软中国", industry: "互联网 / 软件", companyType: "FOREIGN", discoveryStatus: "READY", sourceConfidence: 90, recruitmentUrl: "https://careers.microsoft.com/students/us/en" },
  { name: "英特尔中国", industry: "通信 / 半导体", companyType: "FOREIGN", discoveryStatus: "READY", sourceConfidence: 90, recruitmentUrl: "https://jobs.intel.com/en/students" },
  { name: "特斯拉中国", industry: "智能制造 / 新能源", companyType: "FOREIGN", discoveryStatus: "READY", sourceConfidence: 90, recruitmentUrl: "https://www.tesla.com/careers" },
  { name: "中国石油天然气集团", industry: "智能制造 / 新能源", companyType: "STATE_OWNED", discoveryStatus: "READY", sourceConfidence: 90, recruitmentUrl: "https://zhaopin.cnpc.com.cn/" },
  { name: "中国石油化工集团", industry: "智能制造 / 新能源", companyType: "STATE_OWNED", discoveryStatus: "READY", sourceConfidence: 92, recruitmentUrl: "https://job.sinopec.com/" },
  { name: "国家能源投资集团", industry: "智能制造 / 新能源", companyType: "STATE_OWNED", discoveryStatus: "READY", sourceConfidence: 92, recruitmentUrl: "https://zhaopin.chnenergy.com.cn/" },
  { name: "中国电信集团", industry: "通信 / 半导体", companyType: "STATE_OWNED", discoveryStatus: "READY", sourceConfidence: 90, recruitmentUrl: "https://campus.chinatelecom.com.cn/" },
  { name: "中国交通建设集团", industry: "建筑 / 地产 / 交通", companyType: "STATE_OWNED", discoveryStatus: "READY", sourceConfidence: 92, recruitmentUrl: "https://zhaopin.ccccltd.cn/" },
  { name: "中国铁道建筑集团", industry: "建筑 / 地产 / 交通", companyType: "STATE_OWNED", discoveryStatus: "READY", sourceConfidence: 90, recruitmentUrl: "https://zhaopin.crcc.cn/" },
  { name: "中国工商银行", industry: "金融 / 银行 / 证券", companyType: "STATE_OWNED", discoveryStatus: "READY", sourceConfidence: 90, recruitmentUrl: "https://job.icbc.com.cn/" },
  { name: "中国农业银行", industry: "金融 / 银行 / 证券", companyType: "STATE_OWNED", discoveryStatus: "READY", sourceConfidence: 88, recruitmentUrl: "https://career.abchina.com/" },
  { name: "中国建设银行", industry: "金融 / 银行 / 证券", companyType: "STATE_OWNED", discoveryStatus: "READY", sourceConfidence: 92, recruitmentUrl: "https://job.ccb.com/cn/job/index.html" },
  { name: "交通银行", industry: "金融 / 银行 / 证券", companyType: "STATE_OWNED", discoveryStatus: "READY", sourceConfidence: 92, recruitmentUrl: "https://job.bankcomm.com/" },
  { name: "中信证券", industry: "金融 / 银行 / 证券", companyType: "LISTED", discoveryStatus: "READY", sourceConfidence: 88, recruitmentUrl: "https://campus.citics.com/" },
  { name: "华泰证券", industry: "金融 / 银行 / 证券", companyType: "LISTED", discoveryStatus: "READY", sourceConfidence: 88, recruitmentUrl: "https://job.htsc.com.cn/" },
  { name: "美的集团", industry: "智能制造 / 新能源", companyType: "LISTED", discoveryStatus: "READY", sourceConfidence: 88, recruitmentUrl: "https://careers.midea.com/schoolOut" },
  { name: "格力电器", industry: "智能制造 / 新能源", companyType: "LISTED", discoveryStatus: "READY", sourceConfidence: 86, recruitmentUrl: "https://gree.zhiye.com/campus" },
  { name: "科大讯飞", industry: "互联网 / 软件", companyType: "LISTED", discoveryStatus: "READY", sourceConfidence: 90, recruitmentUrl: "https://campus.iflytek.com/" },
  { name: "苹果中国", industry: "互联网 / 软件", companyType: "FOREIGN", discoveryStatus: "READY", sourceConfidence: 86, recruitmentUrl: "https://jobs.apple.com/zh-cn/search?team=students" },
  { name: "亚马逊中国", industry: "互联网 / 软件", companyType: "FOREIGN", discoveryStatus: "READY", sourceConfidence: 86, recruitmentUrl: "https://www.amazon.jobs/content/en/career-programs/student-programs" },
  { name: "SAP中国", industry: "互联网 / 软件", companyType: "FOREIGN", discoveryStatus: "READY", sourceConfidence: 86, recruitmentUrl: "https://jobs.sap.com/go/Students-and-Graduates/863801/" },
  { name: "英伟达中国", industry: "通信 / 半导体", companyType: "FOREIGN", discoveryStatus: "READY", sourceConfidence: 86, recruitmentUrl: "https://www.nvidia.com/en-us/about-nvidia/careers/university-recruiting/" },
  { name: "欧莱雅中国", industry: "快消 / 零售 / 电商", companyType: "FOREIGN", discoveryStatus: "READY", sourceConfidence: 86, recruitmentUrl: "https://careers.loreal.com/en_US/content/Students" },
  { name: "玛氏中国", industry: "快消 / 零售 / 电商", companyType: "FOREIGN", discoveryStatus: "READY", sourceConfidence: 86, recruitmentUrl: "https://careers.mars.com/global/en/students-graduates" }
];

const todoNames: Array<Omit<RecruitmentSourceEntry, "discoveryStatus" | "sourceConfidence">> = [
  ...[
    "中国核工业集团", "中国航天科技集团", "中国航天科工集团", "中国航空工业集团", "中国船舶集团", "中国兵器工业集团", "中国兵器装备集团", "中国电子科技集团", "中国航空发动机集团", "中国融通资产管理集团",
    "中国石油天然气集团", "中国石油化工集团", "中国海洋石油集团", "国家石油天然气管网集团", "国家电力投资集团", "中国华能集团", "中国大唐集团", "中国华电集团", "中国长江三峡集团", "国家能源投资集团",
    "中国电信集团", "中国联合网络通信集团", "中国卫星网络集团", "中国电子信息产业集团", "中国第一汽车集团", "东风汽车集团", "中国一重集团", "中国机械工业集团", "哈尔滨电气集团", "中国东方电气集团",
    "鞍钢集团", "中国宝武钢铁集团", "中国铝业集团", "中国远洋海运集团", "中国航空集团", "中国东方航空集团", "中国南方航空集团", "中国中化控股", "中粮集团", "中国五矿集团",
    "中国通用技术集团", "中国建筑集团", "中国储备粮管理集团", "国家开发投资集团", "招商局集团", "华润集团", "中国旅游集团", "中国商用飞机", "中国节能环保集团", "中国国际工程咨询",
    "中国诚通控股集团", "中国中煤能源集团", "中国煤炭科工集团", "中国机械科学研究总院集团", "中国中钢集团", "中国钢研科技集团", "中国化学工程集团", "中国盐业集团", "中国建材集团", "中国有色矿业集团",
    "有研科技集团", "矿冶科技集团", "中国国际技术智力合作集团", "中国建筑科学研究院", "中国中车集团", "中国铁路通信信号集团", "中国铁路工程集团", "中国铁道建筑集团", "中国交通建设集团", "中国信息通信科技集团",
    "中国农业发展集团", "中国林业集团", "中国医药集团", "中国保利集团", "中国建设科技集团", "中国冶金地质总局", "中国煤炭地质总局", "新兴际华集团", "中国民航信息集团", "中国航空油料集团",
    "中国航空器材集团", "中国电力建设集团", "中国能源建设集团", "中国安能建设集团", "中国黄金集团", "中国广核集团", "中国华录集团", "上海诺基亚贝尔", "华侨城集团", "南光集团",
    "中国西电集团", "中国铁路物资集团", "中国国新控股"
  ].map((name) => ({ name, industry: inferIndustry(name), companyType: "STATE_OWNED" as const })),
  ...[
    "中国工商银行", "中国农业银行", "中国银行", "中国建设银行", "交通银行", "邮储银行", "中信银行", "兴业银行", "浦发银行", "平安银行",
    "中信证券", "华泰证券", "国泰君安", "海通证券", "广发证券", "东方财富", "中国平安", "中国人寿", "中国太保", "泰康保险",
    "万科", "美的集团", "格力电器", "海尔智家", "顺丰控股", "圆通速递", "中通快递", "三一重工", "恒瑞医药", "药明康德",
    "迈瑞医疗", "隆基绿能", "阳光电源", "晶科能源", "紫光展锐", "寒武纪", "商汤科技", "旷视科技", "科大讯飞", "金山办公"
  ].map((name) => ({ name, industry: inferIndustry(name), companyType: "PRIVATE" as const })),
  ...[
    "苹果中国", "谷歌中国", "亚马逊中国", "甲骨文中国", "IBM中国", "SAP中国", "英伟达中国", "AMD中国", "高通中国", "博世中国",
    "西门子中国", "施耐德电气中国", "通用电气中国", "霍尼韦尔中国", "强生中国", "罗氏中国", "辉瑞中国", "诺华中国", "默沙东中国", "欧莱雅中国",
    "玛氏中国", "可口可乐中国", "百事中国", "宜家中国", "麦肯锡中国", "波士顿咨询中国", "贝恩中国", "摩根士丹利中国", "高盛中国", "汇丰中国"
  ].map((name) => ({ name, industry: inferIndustry(name), companyType: "FOREIGN" as const }))
];

const readySourceNames = new Set(readySources.map((item) => item.name));

const todoSources: RecruitmentSourceEntry[] = todoNames.filter((item) => !readySourceNames.has(item.name)).map((item) => ({
  ...item,
  discoveryStatus: "TODO",
  sourceConfidence: 40,
  note: "待补官方校招入口；每日任务不会抓取 TODO 项"
}));

export const recruitmentSourceRegistry: RecruitmentSourceEntry[] = [...readySources, ...todoSources];

function inferIndustry(name: string) {
  if (/银行|证券|保险|金融|财富|平安|人寿|太保|汇丰|高盛|摩根/.test(name)) {
    return "金融 / 银行 / 证券";
  }
  if (/电信|移动|联通|通信|电子|半导体|芯|英特尔|高通|英伟达|AMD|诺基亚/.test(name)) {
    return "通信 / 半导体";
  }
  if (/电力|能源|石油|石化|海油|核|煤|黄金|新能源|光伏|电气|电网/.test(name)) {
    return "智能制造 / 新能源";
  }
  if (/建筑|铁|交通|建设|地产|万科|华侨城/.test(name)) {
    return "建筑 / 地产 / 交通";
  }
  if (/医药|医疗|罗氏|辉瑞|诺华|默沙东|强生/.test(name)) {
    return "医药 / 生物 / 化工";
  }
  if (/咨询|审计|律师|麦肯锡|波士顿|贝恩/.test(name)) {
    return "咨询 / 审计 / 法律";
  }
  if (/快递|零售|可口|百事|欧莱雅|宝洁|玛氏|宜家|中粮/.test(name)) {
    return "快消 / 零售 / 电商";
  }
  return "互联网 / 软件";
}
