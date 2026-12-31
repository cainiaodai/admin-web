import MockAdapter from 'axios-mock-adapter'
import http from '@/api/http'
import { outputLogs } from '@/utils/outputLogs';
import { el } from 'element-plus/es/locales.mjs';

const mock = new MockAdapter(http);
// 认证与会话 用户登录
const mock_loginUrl = import.meta.env.VITE_API_URL + '/api/v1/auth/login'
// 认证与会话 获取用户rbac权限数据
const mock_rbacUrl = import.meta.env.VITE_API_URL + '/api/v1/auth/rbac'
// 组织结构 获取组织结构树数据
const mock_orgTree = import.meta.env.VITE_API_URL + '/api/v1/org/tree'
// 用户管理 获取用户列表
const mock_userList = import.meta.env.VITE_API_URL + '/api/v1/user/list'
// 用户管理 获取用户详情
const mock_userDetail = import.meta.env.VITE_API_URL + '/api/v1/user/detail'
// 组织结构 创建部门
const mock_createDepartment = import.meta.env.VITE_API_URL + '/api/v1/org/create'
// 组织结构 修改部门名称
const mock_orgNameUpdate = import.meta.env.VITE_API_URL + '/api/v1/org/name/update'
// 获取用户组数据
const mock_getUserGroup = import.meta.env.VITE_API_URL + '/api/v1/org/tree'


/**
 * URL : /api/v1/auth/login
 * 所属接口 : 认证与会话
 * 所属功能 : 用户登录
 * 作用 : 单用户以用户名密码登录时，返回该用户的信息
 */
mock.onPost(mock_loginUrl).reply((config) => {
    const { accountName, accountPassword } = JSON.parse(config.data)
    const authHeader = config.headers.Authorization || config.headers.authorization || '';
    const Token = authHeader.replace('Bearer ', '');
    
    if ( (accountName === 'root' && accountPassword === '123') || (Token === 'eyJhbGciOiJIUzI1NiIseyJhbGciOiJIUzI1NiIs')) {
    return [200, {
        "code": 200, // 操作状态码
        "message": "success", // 操作结果
        data: {
            "accountName": "root", // 账户名
            "token": "eyJhbGciOiJIUzI1NiIseyJhbGciOiJIUzI1NiIs", // token,用于标识客户端
            "expireTime": 7200,   // token过期时间,单位s
            "refreshToken": "dGhpcyBpcyBhIHJlZnJlc2gdGhpcyBpcyBhIHJlZnJlc2g", //refreshToken,用于请求新的token
            "email":"root@example.com", // email地址
            "lastLoginTime":"2026-07-30 15:30:00" //上一次登录的时间
        }
        }]
    }
    //错误的用户名或密码
    return [401, { code: 401, message: '登录失败' }]
})

/**
 * URL ： /api/v1/auth/rbac 
 * 所属接口 : 认证与会话
 * 所属API : 获取当前用户RBAC权限
 * 作用:获取当前用户的rbac权限
 */
mock.onPost(mock_rbacUrl).reply((config) => {
    const authHeader = config.headers.Authorization || config.headers.authorization || '';
    const Token = authHeader.replace('Bearer ', '');
    
    if ( (Token === 'eyJhbGciOiJIUzI1NiIseyJhbGciOiJIUzI1NiIs')) {
    return [200, {
        "code": 200, // 操作状态码
        "message": "success", // 操作结果
        datas:[
            "org",
            "org:manage",
            "org:group",
            "org:sync",
            "log",
            "log:audit",
            "sys",
            "sys:permission",
            "sys:password"
        ]
        }]
    }
    //错误的用户名或密码
    return [401, { code: 401, message: 'token无效' }]
})

/**
 * URL : /api/v1/org/tree
 * 所属接口 : 组织结构
 * 所属API : 查询部门树
 * 作用:返回组织结构的数据与用户信息的数据
 */
mock.onPost(mock_orgTree).reply((config) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            // 从请求头中获取 token
            const authHeader = config.headers.Authorization || config.headers.authorization || '';
            const token = authHeader.replace('Bearer ', '');

            // 校验 token
            if (token === 'eyJhbGciOiJIUzI1NiIseyJhbGciOiJIUzI1NiIs') {
                resolve([200, {
                    "code": 200,
                    "message": "success",
                    "data": [
                            {
                            "org_code": 0,
                            "org_name": "全局 (Global)",
                            "sort_order": 1,
                            "level": 1,
                            "children":[
                            {
                            "org_code": 1,
                            "org_name": "集团总部 (Headquarters)",
                            "sort_order": 1,
                            "level": 2,
                            "children": [
                            {
                                "org_code": 10,
                                "org_name": "董事会 (Board of Directors)",
                                "sort_order": 1,
                                "level": 3,
                                "children": [
                                { "org_code": 101, "org_name": "董事长办公室", "sort_order": 1, "level": 4,"children": [] },
                                { "org_code": 102, "org_name": "董事会秘书处", "sort_order": 2, "level": 4, "children": [] },
                                { "org_code": 103, "org_name": "审计委员会", "sort_order": 3, "level": 4, "children": [] },
                                { "org_code": 104, "org_name": "战略委员会", "sort_order": 4, "level": 4, "children": [] }
                                ]
                            },
                            {
                                "org_code": 20,
                                "org_name": "高层管理 (Executive)",
                                "sort_order": 2,
                                "level": 3,
                                "children": [
                                { "org_code": 201, "org_name": "CEO / 首席执行官", "sort_order": 1, "level": 4,"children": [] },
                                { "org_code": 202, "org_name": "CTO / 首席技术官", "sort_order": 2, "level": 4, "children": [] },
                                { "org_code": 203, "org_name": "CFO / 首席财务官", "sort_order": 3, "level": 4, "children": [] },
                                { "org_code": 204, "org_name": "COO / 首席运营官", "sort_order": 4, "level": 4, "children": [] },
                                { "org_code": 205, "org_name": "CHRO / 首席人力官", "sort_order": 5, "level": 4, "children": [] },
                                { "org_code": 206, "org_name": "CMO / 首席营销官", "sort_order": 6, "level": 4, "children": [] },
                                { "org_code": 207, "org_name": "CIO / 首席信息官", "sort_order": 7, "level": 4, "children": [] },
                                { "org_code": 208, "org_name": "CSO / 首席安全官", "sort_order": 8, "level": 4, "children": [] }
                                ]
                            },
                            {
                                "org_code": 30,
                                "org_name": "职能中心 (Functions)",
                                "sort_order": 3,
                                "level": 3,
                                "children": [
                                {
                                    "org_code": 301,
                                    "org_name": "人力资源中心 (HR)",
                                    "sort_order": 1,
                                    "level": 4,
                                    "children": [
                                    { "org_code": 3011, "org_name": "招聘部", "sort_order": 1, "level": 5,"children": [] },
                                    { "org_code": 3012, "org_name": "薪酬绩效部", "sort_order": 2, "level": 5, "children": [] },
                                    { "org_code": 3013, "org_name": "员工关系部", "sort_order": 3, "level": 5, "children": [] },
                                    { "org_code": 3014, "org_name": "培训发展部 (TD/LD)", "sort_order": 4, "level": 5, "children": [] },
                                    { "org_code": 3015, "org_name": "组织发展部 (OD)", "sort_order": 5, "level": 5, "children": [] },
                                    { "org_code": 3016, "org_name": "HRBP 团队", "sort_order": 6, "level": 5, "children": [] }
                                    ]
                                },
                                {
                                    "org_code": 302,
                                    "org_name": "财务中心 (Finance)",
                                    "sort_order": 2,
                                    "level": 4,
                                    "children": [
                                    { "org_code": 3021, "org_name": "会计核算部", "sort_order": 1, "level": 5, "children": [] },
                                    { "org_code": 3022, "org_name": "税务管理部", "sort_order": 2, "level": 5, "children": [] },
                                    { "org_code": 3023, "org_name": "资金管理部", "sort_order": 3, "level": 5, "children": [] },
                                    { "org_code": 3024, "org_name": "预算分析部 (FP&A)", "sort_order": 4, "level": 5, "children": [] },
                                    { "org_code": 3025, "org_name": "内部审计部", "sort_order": 5, "level": 5, "children": [] },
                                    { "org_code": 3026, "org_name": "财务共享中心 (FSSC)", "sort_order": 6, "level": 5, "children": [] }
                                    ]
                                },
                                {
                                    "org_code": 303,
                                    "org_name": "行政与综合管理中心",
                                    "sort_order": 3,
                                    "level": 4,
                                    "children": [
                                    { "org_code": 3031, "org_name": "行政管理部", "sort_order": 1, "level": 5, "children": [] },
                                    { "org_code": 3032, "org_name": "后勤管理部", "sort_order": 2, "level": 5, "children": [] },
                                    { "org_code": 3033, "org_name": "资产管理部", "sort_order": 3, "level": 5, "children": [] },
                                    { "org_code": 3034, "org_name": "档案与印章管理", "sort_order": 4, "level": 5, "children": [] }
                                    ]
                                },
                                {
                                    "org_code": 304,
                                    "org_name": "法务与合规中心 (Legal)",
                                    "sort_order": 4,
                                    "level": 4,
                                    "children": [
                                    { "org_code": 3041, "org_name": "合同管理部", "sort_order": 1, "level": 5, "children": [] },
                                    { "org_code": 3042, "org_name": "知识产权部", "sort_order": 2, "level": 5, "children": [] },
                                    { "org_code": 3043, "org_name": "合规与风控部", "sort_order": 3, "level": 5, "children": [] },
                                    { "org_code": 3044, "org_name": "诉讼与仲裁部", "sort_order": 4, "level": 5, "children": [] }
                                    ]
                                },
                                {
                                    "org_code": 305,
                                    "org_name": "公共关系与品牌中心 (PR)",
                                    "sort_order": 5,
                                    "level": 4,
                                    "children": [
                                    { "org_code": 3051, "org_name": "品牌管理部", "sort_order": 1, "level": 5, "children": [] },
                                    { "org_code": 3052, "org_name": "政府关系部 (GR)", "sort_order": 2, "level": 5, "children": [] },
                                    { "org_code": 3053, "org_name": "企业社会责任 (CSR/ESG)", "sort_order": 3, "level": 5, "children": [] },
                                    { "org_code": 3054, "org_name": "媒体与舆情监控", "sort_order": 4, "level": 5, "children": [] }
                                    ]
                                },
                                {
                                    "org_code": 306,
                                    "org_name": "战略与投资中心 (Strategy)",
                                    "sort_order": 6,
                                    "level": 4,
                                    "children": [
                                    { "org_code": 3061, "org_name": "战略规划部", "sort_order": 1, "level": 5, "children": [] },
                                    { "org_code": 3062, "org_name": "投资并购部 (M&A)", "sort_order": 2, "level": 5, "children": [] },
                                    { "org_code": 3063, "org_name": "行业研究部", "sort_order": 3, "level": 5, "children": [] },
                                    { "org_code": 3064, "org_name": "投后管理部", "sort_order": 4, "level": 5, "children": [] }
                                    ]
                                }
                                ]
                            },
                            {
                                "org_code": 40,
                                "org_name": "业务中心 (Business Units)",
                                "sort_order": 4,
                                "level": 3,
                                "children": [
                                {
                                    "org_code": 401,
                                    "org_name": "研发中心 (R&D)",
                                    "sort_order": 1,
                                    "level": 4,
                                    "children": [
                                    { "org_code": 4011, "org_name": "前端开发部", "sort_order": 1, "level": 5, "children": [] },
                                    { "org_code": 4012, "org_name": "后端开发部", "sort_order": 2, "level": 5, "children": [] },
                                    { "org_code": 4013, "org_name": "移动端开发部", "sort_order": 3, "level": 5, "children": [] },
                                    { "org_code": 4014, "org_name": "测试与质量保障部 (QA)", "sort_order": 4, "level": 5, "children": [] },
                                    { "org_code": 4015, "org_name": "基础架构部 (SRE/Infra)", "sort_order": 5, "level": 5, "children": [] },
                                    { "org_code": 4016, "org_name": "大数据与AI部", "sort_order": 6, "level": 5, "children": [] },
                                    { "org_code": 4017, "org_name": "技术中台部", "sort_order": 7, "level": 5, "children": [] },
                                    { "org_code": 4018, "org_name": "运维与DevOps部", "sort_order": 8, "level": 5, "children": [] }
                                    ]
                                },
                                {
                                    "org_code": 402,
                                    "org_name": "产品中心 (Product)",
                                    "sort_order": 2,
                                    "level": 4,
                                    "children": [
                                    { "org_code": 4021, "org_name": "产品设计部 (UI/UX)", "sort_order": 1, "level": 5, "children": [] },
                                    { "org_code": 4022, "org_name": "产品经理部", "sort_order": 2, "level": 5, "children": [] },
                                    { "org_code": 4023, "org_name": "用户研究部 (UR)", "sort_order": 3, "level": 5, "children": [] },
                                    { "org_code": 4024, "org_name": "项目管理部 (PMO)", "sort_order": 4, "level": 5, "children": [] }
                                    ]
                                },
                                {
                                    "org_code": 403,
                                    "org_name": "市场营销中心 (Marketing)",
                                    "sort_order": 3,
                                    "level": 4,
                                    "children": [
                                    { "org_code": 4031, "org_name": "数字营销部 (Digital)", "sort_order": 1, "level": 5, "children": [] },
                                    { "org_code": 4032, "org_name": "内容运营部", "sort_order": 2, "level": 5, "children": [] },
                                    { "org_code": 4033, "org_name": "活动策划部", "sort_order": 3, "level": 5, "children": [] },
                                    { "org_code": 4034, "org_name": "渠道合作部 (BD)", "sort_order": 4, "level": 5, "children": [] },
                                    { "org_code": 4035, "org_name": "市场调研部", "sort_order": 5, "level": 5, "children": [] },
                                    { "org_code": 4036, "org_name": "SEO/SEM 团队", "sort_order": 6, "level": 5, "children": [] }
                                    ]
                                },
                                {
                                    "org_code": 404,
                                    "org_name": "销售中心 (Sales)",
                                    "sort_order": 4,
                                    "level": 4,
                                    "children": [
                                    { "org_code": 4041, "org_name": "大客户销售部 (KA)", "sort_order": 1, "level": 5, "children": [] },
                                    { "org_code": 4042, "org_name": "渠道销售部", "sort_order": 2, "level": 5, "children": [] },
                                    { "org_code": 4043, "org_name": "电话销售部 (Telesales)", "sort_order": 3, "level": 5, "children": [] },
                                    { "org_code": 4044, "org_name": "销售运营部 (Sales Ops)", "sort_order": 4, "level": 5, "children": [] },
                                    { "org_code": 4045, "org_name": "售前解决方案部 (Pre-sales)", "sort_order": 5, "level": 5, "children": [] },
                                    { "org_code": 4046, "org_name": "区域销售一部 (华北)", "sort_order": 6, "level": 5, "children": [] },
                                    { "org_code": 4047, "org_name": "区域销售二部 (华东)", "sort_order": 7, "level": 5, "children": [] },
                                    { "org_code": 4048, "org_name": "区域销售三部 (华南)", "sort_order": 8, "level": 5, "children": [] },
                                    { "org_code": 4049, "org_name": "区域销售四部 (海外)", "sort_order": 9, "level": 5, "children": [] }
                                    ]
                                },
                                {
                                    "org_code": 405,
                                    "org_name": "客户成功中心 (CSM)",
                                    "sort_order": 5,
                                    "level": 4,
                                    "children": [
                                    { "org_code": 4051, "org_name": "客户实施部", "sort_order": 1, "level": 5, "children": [] },
                                    { "org_code": 4052, "org_name": "客户培训部", "sort_order": 2, "level": 5, "children": [] },
                                    { "org_code": 4053, "org_name": "客户续约部", "sort_order": 3, "level": 5, "children": [] },
                                    { "org_code": 4054, "org_name": "客户支持部 (Support)", "sort_order": 4, "level": 5, "children": [] }
                                    ]
                                },
                                {
                                    "org_code": 406,
                                    "org_name": "供应链与运营中心",
                                    "sort_order": 6,
                                    "level": 4,
                                    "children": [
                                    { "org_code": 4061, "org_name": "采购管理部", "sort_order": 1, "level": 5, "children": [] },
                                    { "org_code": 4062, "org_name": "供应商管理部 (SRM)", "sort_order": 2, "level": 5, "children": [] },
                                    { "org_code": 4063, "org_name": "仓储物流部 (WMS)", "sort_order": 3, "level": 5, "children": [] },
                                    { "org_code": 4064, "org_name": "生产计划部 (PMC)", "sort_order": 4, "level": 5, "children": [] },
                                    { "org_code": 4065, "org_name": "质量管理部 (QC/QM)", "sort_order": 5, "level": 5, "children": [] },
                                    { "org_code": 4066, "org_name": "订单履约部", "sort_order": 6, "level": 5, "children": [] }
                                    ]
                                }
                                ]
                            },
                            {
                                "org_code": 50,
                                "org_name": "信息技术中心 (IT)",
                                "sort_order": 5,
                                "level": 3,
                                "children": [
                                {
                                    "org_code": 501,
                                    "org_name": "企业信息化部",
                                    "sort_order": 1,
                                    "level": 4,
                                    "children": [
                                    { "org_code": 5011, "org_name": "ERP 系统组", "sort_order": 1, "level": 5, "children": [] },
                                    { "org_code": 5012, "org_name": "OA 系统组", "sort_order": 2, "level": 5, "children": [] },
                                    { "org_code": 5013, "org_name": "CRM 系统组", "sort_order": 3, "level": 5, "children": [] },
                                    { "org_code": 5014, "org_name": "HRIS 系统组", "sort_order": 4, "level": 5, "children": [] }
                                    ]
                                },
                                {
                                    "org_code": 502,
                                    "org_name": "信息安全部 (InfoSec)",
                                    "sort_order": 2,
                                    "level": 4,
                                    "children": [
                                    { "org_code": 5021, "org_name": "安全运营中心 (SOC)", "sort_order": 1, "level": 5, "children": [] },
                                    { "org_code": 5022, "org_name": "数据安全与隐私 (DPO)", "sort_order": 2, "level": 5, "children": [] },
                                    { "org_code": 5023, "org_name": "安全合规与审计", "sort_order": 3, "level": 5, "children": [] }
                                    ]
                                },
                                {
                                    "org_code": 503,
                                    "org_name": "IT 运维与桌面支持",
                                    "sort_order": 3,
                                    "level": 4,
                                    "children": [
                                    { "org_code": 5031, "org_name": "网络与基础设施", "sort_order": 1, "level": 5, "children": [] },
                                    { "org_code": 5032, "org_name": "Helpdesk 支持", "sort_order": 2, "level": 5, "children": [] }
                                    ]
                                }
                                ]
                            },
                            {
                                "org_code": 60,
                                "org_name": "子公司/分支机构 (Subsidiaries)",
                                "sort_order": 6,
                                "level": 3,
                                "children": [
                                {
                                    "org_code": 601,
                                    "org_name": "北京分公司",
                                    "sort_order": 1,
                                    "level": 4,
                                    "children": [
                                    { "org_code": 6011, "org_name": "北京-销售部", "sort_order": 1, "level": 5, "children": [] },
                                    { "org_code": 6012, "org_name": "北京-技术部", "sort_order": 2, "level": 5, "children": [] },
                                    { "org_code": 6013, "org_name": "北京-行政人事部", "sort_order": 3, "level": 5, "children": [] }
                                    ]
                                },
                                {
                                    "org_code": 602,
                                    "org_name": "上海分公司",
                                    "sort_order": 2,
                                    "level": 4,
                                    "children": [
                                    { "org_code": 6021, "org_name": "上海-研发中心", "sort_order": 1, "level": 5, "children": [] },
                                    { "org_code": 6022, "org_name": "上海-市场部", "sort_order": 2, "level": 5, "children": [] }
                                    ]
                                },
                                {
                                    "org_code": 603,
                                    "org_name": "深圳分公司",
                                    "sort_order": 3,
                                    "level": 4,
                                    "children": [
                                    { "org_code": 6031, "org_name": "深圳-供应链中心", "sort_order": 1, "level": 5, "children": [] },
                                    { "org_code": 6032, "org_name": "深圳-生产制造部", "sort_order": 2, "level": 5, "children": [] }
                                    ]
                                },
                                {
                                    "org_code": 604,
                                    "org_name": "海外分部 (Overseas)",
                                    "sort_order": 4,
                                    "level": 4,
                                    "children": [
                                    { "org_code": 6041, "org_name": "新加坡办事处", "sort_order": 1, "level": 5, "children": [] },
                                    { "org_code": 6042, "org_name": "欧洲办事处 (阿姆斯特丹)", "sort_order": 2, "level": 5, "children": [] },
                                    { "org_code": 6043, "org_name": "北美办事处 (旧金山)", "sort_order": 3, "level": 5, "children": [] }
                                    ]
                                }
                                ]
                            }
                            ]
                        }
                        ]
                            }     
                    ]
                }]);
            } else {
                // token 无效
                resolve([401, { code: 401, message: 'Token 无效或已过期' }]);
            }
        }, 1000); // 1s = 1000毫秒
    });
});

/**
 * URL : /api/v1/user/detail
 * 所属接口 : 用户管理
 * 所属API :获取用户详情
 * 作用 : 通过账户名称，获取指定账户的详情信息。
 *      注意：只支持账户为root的测试
 */
mock.onPost(mock_userDetail).reply((config) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            // 从请求头中获取 token
            const { AccountName} = JSON.parse(config.data)
            const authHeader = config.headers.Authorization || config.headers.authorization || '';
            const token = authHeader.replace('Bearer ', '');

            // 校验 token
            if (token === 'eyJhbGciOiJIUzI1NiIseyJhbGciOiJIUzI1NiIs' && AccountName === 'root') {
                resolve([200, {
                    "code": 200,
                    "message": "success",
                    "data": {
                        "accountName": 'root',
                        "realName": 'SuperAdmin',
                        "gender": '未知',
                        "orgName": '全局 (Global)',
                        "employee_id": '',
                        "position": 'SuperAdmin',
                        "email": '1016678533@qq.com',
                        "phone": '18043731011',
                        "birthday": ''
                    },
                    "timestamp": 1724505600000,
                    "request_id": "550e8400-e29b-41d4-a716-446655440000"
                }]);
            } else {
                // token 无效
                resolve([401, { code: 401, message: 'Token 无效或已过期' }]);
            }
        }, 100); // 0.1秒 = 100毫秒
    });
});

/**
 * URL : /api/v1/user/list
 * 所属接口: 用户管理
 * 所属功能:获取用户列表
 * 作用:返回用户列表
 */
mock.onPost(mock_userList).reply((config) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            // 从请求头中获取 token
            const authHeader = config.headers.Authorization || config.headers.authorization || '';
            const token = authHeader.replace('Bearer ', '');

            // 校验 token
            if (token === 'eyJhbGciOiJIUzI1NiIseyJhbGciOiJIUzI1NiIs') {
                resolve([200, {
                    "code": 200,
                    "message": "success",
                    "Data":[
                        {
                            accountName: "root", //用户名
                            status: "1",         //账户状态 0 禁用，1 启用，2 锁定
                            role: "User",        //角色
                            realName: "SuperAdmin",  // 姓名
                            email: "1016678533@qq.com", //email地址
                            lastLogin: "2026-12-4 17:05:37", //最近一次登录时间
                            department: "全局 (Global)", //所属部门
                            position: "SuperAdmin" //职务
                        },
                        {
                            accountName: "Global_A",
                            status: "0",
                            role: "User",
                            realName: "Alice Garcia",
                            email: "1958682846@qq.com",
                            lastLogin: "2026-12-4 17:05:37",
                            department: "全局 (Global)",
                            position: "tester"
                        },
                        {
                            accountName: "Global_B",
                            status: "2",
                            role: "User",
                            realName: "Alice Johnson",
                            email: "9703905715@qq.com",
                            lastLogin: "2026-4-23 17:26:14",
                            department: "全局 (Global)",
                            position: "designer"
                        },
                        {
                            accountName: "Headquarters_A",
                            status: "1",
                            role: "User",
                            realName: "Linda Martinez",
                            email: "6756332150@qq.com",
                            lastLogin: "2026-3-7 14:06:05",
                            department: "集团总部 (Headquarters)",
                            position: "developer"
                        },
                        {
                            accountName: "Headquarters_B",
                            status: "0",
                            role: "User",
                            realName: "Jason Robinson",
                            email: "4466589567@qq.com",
                            lastLogin: "2026-12-15 17:07:59",
                            department: "集团总部 (Headquarters)",
                            position: "developer"
                        },
                        {
                            accountName: "BoardofDirectors_A",
                            status: "0",
                            role: "User",
                            realName: "John Anderson",
                            email: "4026113008@qq.com",
                            lastLogin: "2026-1-22 12:49:18",
                            department: "董事会 (Board of Directors)",
                            position: "specialist"
                        },
                        {
                            accountName: "BoardofDirectors_B",
                            status: "0",
                            role: "User",
                            realName: "David Jackson",
                            email: "2566942273@qq.com",
                            lastLogin: "2026-6-12 12:42:17",
                            department: "董事会 (Board of Directors)",
                            position: "specialist"
                        },
                        {
                            accountName: "Org3_A",
                            status: "1",
                            role: "User",
                            realName: "John Garcia",
                            email: "7280359794@qq.com",
                            lastLogin: "2026-5-21 17:14:43",
                            department: "董事长办公室",
                            position: "network"
                        },
                        {
                            accountName: "Org3_B",
                            status: "2",
                            role: "User",
                            realName: "Ryan Robinson",
                            email: "7017956955@qq.com",
                            lastLogin: "2026-2-7 14:13:41",
                            department: "董事长办公室",
                            position: "product"
                        },
                        {
                            accountName: "Org4_A",
                            status: "0",
                            role: "User",
                            realName: "Helen Brown",
                            email: "7805745017@qq.com",
                            lastLogin: "2026-10-13 14:14:08",
                            department: "董事会秘书处",
                            position: "marketing"
                        },
                        {
                            accountName: "Org4_B",
                            status: "1",
                            role: "User",
                            realName: "Anna Martinez",
                            email: "8217611860@qq.com",
                            lastLogin: "2026-10-3 15:24:38",
                            department: "董事会秘书处",
                            position: "designer"
                        },
                        {
                            accountName: "Org5_A",
                            status: "1",
                            role: "User",
                            realName: "Emily Robinson",
                            email: "8047877267@qq.com",
                            lastLogin: "2026-2-10 15:10:29",
                            department: "审计委员会",
                            position: "engineer"
                        },
                        {
                            accountName: "Org5_B",
                            status: "2",
                            role: "User",
                            realName: "Rachel Martinez",
                            email: "3615507143@qq.com",
                            lastLogin: "2026-3-12 11:34:49",
                            department: "审计委员会",
                            position: "marketing"
                        },
                        {
                            accountName: "Org6_A",
                            status: "0",
                            role: "User",
                            realName: "Paul Thomas",
                            email: "8760038701@qq.com",
                            lastLogin: "2026-4-2 12:56:36",
                            department: "战略委员会",
                            position: "specialist"
                        },
                        {
                            accountName: "Org6_B",
                            status: "1",
                            role: "User",
                            realName: "Daniel Robinson",
                            email: "3361388464@qq.com",
                            lastLogin: "2026-5-17 15:13:59",
                            department: "战略委员会",
                            position: "sales"
                        },
                        {
                            accountName: "Executive_A",
                            status: "0",
                            role: "User",
                            realName: "Tony Jackson",
                            email: "2939118223@qq.com",
                            lastLogin: "2026-4-8 10:21:01",
                            department: "高层管理 (Executive)",
                            position: "support"
                        },
                        {
                            accountName: "Executive_B",
                            status: "1",
                            role: "User",
                            realName: "Mark Taylor",
                            email: "1252860896@qq.com",
                            lastLogin: "2026-2-2 14:04:32",
                            department: "高层管理 (Executive)",
                            position: "administrator"
                        },
                        {
                            accountName: "CEO_A",
                            status: "1",
                            role: "User",
                            realName: "Jenny Taylor",
                            email: "2748309234@qq.com",
                            lastLogin: "2026-2-4 15:22:27",
                            department: "CEO / 首席执行官",
                            position: "tester"
                        },
                        {
                            accountName: "CEO_B",
                            status: "1",
                            role: "User",
                            realName: "Mary Thompson",
                            email: "4700855390@qq.com",
                            lastLogin: "2026-4-7 12:34:28",
                            department: "CEO / 首席执行官",
                            position: "coordinator"
                        },
                        {
                            accountName: "CTO_A",
                            status: "0",
                            role: "User",
                            realName: "Emma Anderson",
                            email: "5618742930@qq.com",
                            lastLogin: "2026-9-4 09:41:34",
                            department: "CTO / 首席技术官",
                            position: "engineer"
                        },
                        {
                            accountName: "CTO_B",
                            status: "0",
                            role: "User",
                            realName: "Ryan Brown",
                            email: "3067418686@qq.com",
                            lastLogin: "2026-7-2 11:24:00",
                            department: "CTO / 首席技术官",
                            position: "developer"
                        },
                        {
                            accountName: "CFO_A",
                            status: "0",
                            role: "User",
                            realName: "Helen Anderson",
                            email: "1664847319@qq.com",
                            lastLogin: "2026-5-7 09:37:47",
                            department: "CFO / 首席财务官",
                            position: "sales"
                        },
                        {
                            accountName: "CFO_B",
                            status: "1",
                            role: "User",
                            realName: "Herman Smith",
                            email: "1676168421@qq.com",
                            lastLogin: "2026-9-3 11:04:38",
                            department: "CFO / 首席财务官",
                            position: "specialist"
                        },
                        {
                            accountName: "COO_A",
                            status: "1",
                            role: "User",
                            realName: "Steve Johnson",
                            email: "3660223333@qq.com",
                            lastLogin: "2026-7-22 17:20:59",
                            department: "COO / 首席运营官",
                            position: "supervisor"
                        },
                        {
                            accountName: "COO_B",
                            status: "0",
                            role: "User",
                            realName: "Herman Taylor",
                            email: "8067372072@qq.com",
                            lastLogin: "2026-8-11 10:00:29",
                            department: "COO / 首席运营官",
                            position: "support"
                        },
                        {
                            accountName: "CHRO_A",
                            status: "1",
                            role: "User",
                            realName: "Bob Harris",
                            email: "6344160868@qq.com",
                            lastLogin: "2026-5-6 16:53:34",
                            department: "CHRO / 首席人力官",
                            position: "associate"
                        },
                        {
                            accountName: "CHRO_B",
                            status: "1",
                            role: "User",
                            realName: "John Anderson",
                            email: "2135872495@qq.com",
                            lastLogin: "2026-2-24 17:09:17",
                            department: "CHRO / 首席人力官",
                            position: "associate"
                        },
                        {
                            accountName: "CMO_A",
                            status: "0",
                            role: "User",
                            realName: "Herman Taylor",
                            email: "1218179599@qq.com",
                            lastLogin: "2026-11-14 13:02:00",
                            department: "CMO / 首席营销官",
                            position: "network"
                        },
                        {
                            accountName: "CMO_B",
                            status: "0",
                            role: "User",
                            realName: "Eric Brown",
                            email: "3409076656@qq.com",
                            lastLogin: "2026-2-3 11:34:02",
                            department: "CMO / 首席营销官",
                            position: "recruit"
                        },
                        {
                            accountName: "CIO_A",
                            status: "1",
                            role: "User",
                            realName: "Mike Brown",
                            email: "2536778950@qq.com",
                            lastLogin: "2026-11-8 10:22:49",
                            department: "CIO / 首席信息官",
                            position: "sales"
                        },
                        {
                            accountName: "CIO_B",
                            status: "1",
                            role: "User",
                            realName: "Ruby Garcia",
                            email: "4713453204@qq.com",
                            lastLogin: "2026-3-14 09:11:47",
                            department: "CIO / 首席信息官",
                            position: "network"
                        },
                        {
                            accountName: "CSO_A",
                            status: "1",
                            role: "User",
                            realName: "Lucy Anderson",
                            email: "3021598245@qq.com",
                            lastLogin: "2026-4-27 16:22:19",
                            department: "CSO / 首席安全官",
                            position: "administrator"
                        },
                        {
                            accountName: "CSO_B",
                            status: "1",
                            role: "User",
                            realName: "Alice Thompson",
                            email: "6704841644@qq.com",
                            lastLogin: "2026-2-25 13:22:41",
                            department: "CSO / 首席安全官",
                            position: "marketing"
                        },
                        {
                            accountName: "Functions_A",
                            status: "1",
                            role: "User",
                            realName: "Emily Thomas",
                            email: "2121910732@qq.com",
                            lastLogin: "2026-10-9 09:06:38",
                            department: "职能中心 (Functions)",
                            position: "tester"
                        },
                        {
                            accountName: "Functions_B",
                            status: "1",
                            role: "User",
                            realName: "Kate Jackson",
                            email: "6111349421@qq.com",
                            lastLogin: "2026-1-23 15:00:33",
                            department: "职能中心 (Functions)",
                            position: "sales"
                        },
                        {
                            accountName: "HR_A",
                            status: "1",
                            role: "User",
                            realName: "Jason Jackson",
                            email: "7971399399@qq.com",
                            lastLogin: "2026-11-28 10:46:57",
                            department: "人力资源中心 (HR)",
                            position: "associate"
                        },
                        {
                            accountName: "HR_B",
                            status: "0",
                            role: "User",
                            realName: "Diana Thomas",
                            email: "3381183483@qq.com",
                            lastLogin: "2026-4-14 15:43:47",
                            department: "人力资源中心 (HR)",
                            position: "director"
                        },
                        {
                            accountName: "Org18_A",
                            status: "1",
                            role: "User",
                            realName: "Nancy Harris",
                            email: "2232285036@qq.com",
                            lastLogin: "2026-7-26 14:29:28",
                            department: "招聘部",
                            position: "designer"
                        },
                        {
                            accountName: "Org18_B",
                            status: "1",
                            role: "User",
                            realName: "James White",
                            email: "7954672204@qq.com",
                            lastLogin: "2026-2-27 12:43:19",
                            department: "招聘部",
                            position: "administrator"
                        },
                        {
                            accountName: "Org19_A",
                            status: "1",
                            role: "User",
                            realName: "Jack Smith",
                            email: "9520940324@qq.com",
                            lastLogin: "2026-10-28 10:29:26",
                            department: "薪酬绩效部",
                            position: "support"
                        },
                        {
                            accountName: "Org19_B",
                            status: "0",
                            role: "User",
                            realName: "Steve White",
                            email: "3953315788@qq.com",
                            lastLogin: "2026-2-25 15:14:11",
                            department: "薪酬绩效部",
                            position: "marketing"
                        },
                        {
                            accountName: "Org20_A",
                            status: "1",
                            role: "User",
                            realName: "Mary Harris",
                            email: "2960488639@qq.com",
                            lastLogin: "2026-8-22 17:35:38",
                            department: "员工关系部",
                            position: "network"
                        },
                        {
                            accountName: "Org20_B",
                            status: "0",
                            role: "User",
                            realName: "Ruby Robinson",
                            email: "4853479481@qq.com",
                            lastLogin: "2026-12-28 16:28:16",
                            department: "员工关系部",
                            position: "administrator"
                        },
                        {
                            accountName: "TDLD_A",
                            status: "1",
                            role: "User",
                            realName: "Rachel White",
                            email: "2889238423@qq.com",
                            lastLogin: "2026-12-10 12:17:21",
                            department: "培训发展部 (TD/LD)",
                            position: "network"
                        },
                        {
                            accountName: "TDLD_B",
                            status: "1",
                            role: "User",
                            realName: "Jack Brown",
                            email: "3980491761@qq.com",
                            lastLogin: "2026-12-7 10:26:26",
                            department: "培训发展部 (TD/LD)",
                            position: "network"
                        },
                        {
                            accountName: "OD_A",
                            status: "1",
                            role: "User",
                            realName: "Diana Smith",
                            email: "7767538527@qq.com",
                            lastLogin: "2026-8-1 14:19:48",
                            department: "组织发展部 (OD)",
                            position: "developer"
                        },
                        {
                            accountName: "OD_B",
                            status: "1",
                            role: "User",
                            realName: "Emily Garcia",
                            email: "6237376063@qq.com",
                            lastLogin: "2026-7-16 09:24:21",
                            department: "组织发展部 (OD)",
                            position: "developer"
                        },
                        {
                            accountName: "HRBP_A",
                            status: "1",
                            role: "User",
                            realName: "Chris Clark",
                            email: "9190197115@qq.com",
                            lastLogin: "2026-10-19 09:05:41",
                            department: "HRBP 团队",
                            position: "tester"
                        },
                        {
                            accountName: "HRBP_B",
                            status: "1",
                            role: "User",
                            realName: "Chris Brown",
                            email: "6923206003@qq.com",
                            lastLogin: "2026-4-15 14:21:48",
                            department: "HRBP 团队",
                            position: "developer"
                        },
                        {
                            accountName: "Finance_A",
                            status: "1",
                            role: "User",
                            realName: "Diana Anderson",
                            email: "9673185158@qq.com",
                            lastLogin: "2026-9-2 14:14:41",
                            department: "财务中心 (Finance)",
                            position: "specialist"
                        },
                        {
                            accountName: "Finance_B",
                            status: "1",
                            role: "User",
                            realName: "Alice Taylor",
                            email: "3668616333@qq.com",
                            lastLogin: "2026-4-5 16:42:07",
                            department: "财务中心 (Finance)",
                            position: "support"
                        },
                        {
                            accountName: "Org25_A",
                            status: "0",
                            role: "User",
                            realName: "Chris Garcia",
                            email: "4518871744@qq.com",
                            lastLogin: "2026-5-4 09:59:19",
                            department: "会计核算部",
                            position: "support"
                        },
                        {
                            accountName: "Org25_B",
                            status: "1",
                            role: "User",
                            realName: "Nancy Garcia",
                            email: "2043030161@qq.com",
                            lastLogin: "2026-12-25 13:54:43",
                            department: "会计核算部",
                            position: "analyst"
                        },
                        {
                            accountName: "Org26_A",
                            status: "0",
                            role: "User",
                            realName: "Jason Harris",
                            email: "9886101513@qq.com",
                            lastLogin: "2026-11-11 09:54:26",
                            department: "税务管理部",
                            position: "product"
                        },
                        {
                            accountName: "Org26_B",
                            status: "0",
                            role: "User",
                            realName: "Mike Thomas",
                            email: "2870403050@qq.com",
                            lastLogin: "2026-12-17 13:39:51",
                            department: "税务管理部",
                            position: "sales"
                        },
                        {
                            accountName: "Org27_A",
                            status: "0",
                            role: "User",
                            realName: "Helen Jackson",
                            email: "4658080160@qq.com",
                            lastLogin: "2026-2-9 16:15:48",
                            department: "资金管理部",
                            position: "designer"
                        },
                        {
                            accountName: "Org27_B",
                            status: "0",
                            role: "User",
                            realName: "Kate Smith",
                            email: "6075963527@qq.com",
                            lastLogin: "2026-4-12 13:21:17",
                            department: "资金管理部",
                            position: "supervisor"
                        },
                        {
                            accountName: "FPA_A",
                            status: "1",
                            role: "User",
                            realName: "James Taylor",
                            email: "8387664437@qq.com",
                            lastLogin: "2026-8-18 12:44:30",
                            department: "预算分析部 (FP&A)",
                            position: "product"
                        },
                        {
                            accountName: "FPA_B",
                            status: "0",
                            role: "User",
                            realName: "Linda Johnson",
                            email: "6339955011@qq.com",
                            lastLogin: "2026-11-19 14:30:35",
                            department: "预算分析部 (FP&A)",
                            position: "marketing"
                        },
                        {
                            accountName: "Org29_A",
                            status: "0",
                            role: "User",
                            realName: "Diana Garcia",
                            email: "8313706299@qq.com",
                            lastLogin: "2026-5-10 13:14:07",
                            department: "内部审计部",
                            position: "consultant"
                        },
                        {
                            accountName: "Org29_B",
                            status: "1",
                            role: "User",
                            realName: "Lisa Garcia",
                            email: "7374584386@qq.com",
                            lastLogin: "2026-12-19 17:38:18",
                            department: "内部审计部",
                            position: "analyst"
                        },
                        {
                            accountName: "FSSC_A",
                            status: "0",
                            role: "User",
                            realName: "Tony Taylor",
                            email: "2298229437@qq.com",
                            lastLogin: "2026-12-18 11:17:02",
                            department: "财务共享中心 (FSSC)",
                            position: "manager"
                        },
                        {
                            accountName: "FSSC_B",
                            status: "0",
                            role: "User",
                            realName: "Sarah Thompson",
                            email: "4748302739@qq.com",
                            lastLogin: "2026-10-10 16:30:28",
                            department: "财务共享中心 (FSSC)",
                            position: "network"
                        },
                        {
                            accountName: "Org31_A",
                            status: "0",
                            role: "User",
                            realName: "Tom Anderson",
                            email: "4530959836@qq.com",
                            lastLogin: "2026-7-16 10:36:40",
                            department: "行政与综合管理中心",
                            position: "manager"
                        },
                        {
                            accountName: "Org31_B",
                            status: "0",
                            role: "User",
                            realName: "Jack Martinez",
                            email: "5268845844@qq.com",
                            lastLogin: "2026-2-18 15:38:38",
                            department: "行政与综合管理中心",
                            position: "administrator"
                        },
                        {
                            accountName: "Org32_A",
                            status: "0",
                            role: "User",
                            realName: "Helen Clark",
                            email: "9547119184@qq.com",
                            lastLogin: "2026-5-19 09:39:47",
                            department: "行政管理部",
                            position: "analyst"
                        },
                        {
                            accountName: "Org32_B",
                            status: "1",
                            role: "User",
                            realName: "Leo Anderson",
                            email: "2030213097@qq.com",
                            lastLogin: "2026-9-3 11:00:26",
                            department: "行政管理部",
                            position: "designer"
                        },
                        {
                            accountName: "Org33_A",
                            status: "1",
                            role: "User",
                            realName: "Sophia Smith",
                            email: "8331319481@qq.com",
                            lastLogin: "2026-12-28 16:04:43",
                            department: "后勤管理部",
                            position: "administrator"
                        },
                        {
                            accountName: "Org33_B",
                            status: "1",
                            role: "User",
                            realName: "Claire Thompson",
                            email: "1610900200@qq.com",
                            lastLogin: "2026-1-6 13:38:47",
                            department: "后勤管理部",
                            position: "support"
                        },
                        {
                            accountName: "Org34_A",
                            status: "0",
                            role: "User",
                            realName: "Helen Johnson",
                            email: "8300300577@qq.com",
                            lastLogin: "2026-5-17 17:31:28",
                            department: "资产管理部",
                            position: "specialist"
                        },
                        {
                            accountName: "Org34_B",
                            status: "0",
                            role: "User",
                            realName: "Mike Garcia",
                            email: "1111088881@qq.com",
                            lastLogin: "2026-4-22 09:48:43",
                            department: "资产管理部",
                            position: "supervisor"
                        },
                        {
                            accountName: "Org35_A",
                            status: "0",
                            role: "User",
                            realName: "Kevin White",
                            email: "7808938880@qq.com",
                            lastLogin: "2026-11-27 16:05:30",
                            department: "档案与印章管理",
                            position: "recruit"
                        },
                        {
                            accountName: "Org35_B",
                            status: "1",
                            role: "User",
                            realName: "Kate Thomas",
                            email: "6711463258@qq.com",
                            lastLogin: "2026-12-16 13:42:25",
                            department: "档案与印章管理",
                            position: "sales"
                        },
                        {
                            accountName: "Legal_A",
                            status: "0",
                            role: "User",
                            realName: "Chris Johnson",
                            email: "2388450337@qq.com",
                            lastLogin: "2026-7-28 17:52:00",
                            department: "法务与合规中心 (Legal)",
                            position: "sales"
                        },
                        {
                            accountName: "Legal_B",
                            status: "1",
                            role: "User",
                            realName: "Diana Smith",
                            email: "1221670908@qq.com",
                            lastLogin: "2026-5-18 11:59:18",
                            department: "法务与合规中心 (Legal)",
                            position: "designer"
                        },
                        {
                            accountName: "Org37_A",
                            status: "1",
                            role: "User",
                            realName: "Lisa Smith",
                            email: "9648665968@qq.com",
                            lastLogin: "2026-7-3 12:53:58",
                            department: "合同管理部",
                            position: "analyst"
                        },
                        {
                            accountName: "Org37_B",
                            status: "1",
                            role: "User",
                            realName: "Lisa Thompson",
                            email: "8324687182@qq.com",
                            lastLogin: "2026-7-27 16:30:15",
                            department: "合同管理部",
                            position: "designer"
                        },
                        {
                            accountName: "Org38_A",
                            status: "1",
                            role: "User",
                            realName: "Steve Taylor",
                            email: "7077131430@qq.com",
                            lastLogin: "2026-9-9 09:18:46",
                            department: "知识产权部",
                            position: "associate"
                        },
                        {
                            accountName: "Org38_B",
                            status: "0",
                            role: "User",
                            realName: "Sarah White",
                            email: "6915072151@qq.com",
                            lastLogin: "2026-6-28 12:44:15",
                            department: "知识产权部",
                            position: "support"
                        },
                        {
                            accountName: "Org39_A",
                            status: "0",
                            role: "User",
                            realName: "Lucy Robinson",
                            email: "6932342612@qq.com",
                            lastLogin: "2026-11-26 11:31:02",
                            department: "合规与风控部",
                            position: "coordinator"
                        },
                        {
                            accountName: "Org39_B",
                            status: "0",
                            role: "User",
                            realName: "Lisa Robinson",
                            email: "2962491159@qq.com",
                            lastLogin: "2026-12-5 15:55:41",
                            department: "合规与风控部",
                            position: "coordinator"
                        },
                        {
                            accountName: "Org40_A",
                            status: "0",
                            role: "User",
                            realName: "Daniel Martinez",
                            email: "7586857685@qq.com",
                            lastLogin: "2026-6-21 16:55:34",
                            department: "诉讼与仲裁部",
                            position: "manager"
                        },
                        {
                            accountName: "Org40_B",
                            status: "0",
                            role: "User",
                            realName: "Ryan Thompson",
                            email: "4207337120@qq.com",
                            lastLogin: "2026-7-4 10:28:10",
                            department: "诉讼与仲裁部",
                            position: "associate"
                        },
                        {
                            accountName: "PR_A",
                            status: "1",
                            role: "User",
                            realName: "Tom Thomas",
                            email: "6834555633@qq.com",
                            lastLogin: "2026-7-5 12:33:26",
                            department: "公共关系与品牌中心 (PR)",
                            position: "support"
                        },
                        {
                            accountName: "PR_B",
                            status: "1",
                            role: "User",
                            realName: "Kevin Brown",
                            email: "6329323383@qq.com",
                            lastLogin: "2026-10-5 12:29:40",
                            department: "公共关系与品牌中心 (PR)",
                            position: "supervisor"
                        },
                        {
                            accountName: "Org42_A",
                            status: "1",
                            role: "User",
                            realName: "Grace Thompson",
                            email: "9165632300@qq.com",
                            lastLogin: "2026-11-18 11:04:28",
                            department: "品牌管理部",
                            position: "recruit"
                        },
                        {
                            accountName: "Org42_B",
                            status: "0",
                            role: "User",
                            realName: "Diana Garcia",
                            email: "8925520026@qq.com",
                            lastLogin: "2026-4-13 16:06:15",
                            department: "品牌管理部",
                            position: "developer"
                        },
                        {
                            accountName: "GR_A",
                            status: "0",
                            role: "User",
                            realName: "Claire Anderson",
                            email: "8122042835@qq.com",
                            lastLogin: "2026-5-1 09:58:38",
                            department: "政府关系部 (GR)",
                            position: "product"
                        },
                        {
                            accountName: "GR_B",
                            status: "0",
                            role: "User",
                            realName: "Lucy Martin",
                            email: "3734252963@qq.com",
                            lastLogin: "2026-10-9 11:40:06",
                            department: "政府关系部 (GR)",
                            position: "manager"
                        },
                        {
                            accountName: "CSRESG_A",
                            status: "0",
                            role: "User",
                            realName: "Helen Smith",
                            email: "6562457052@qq.com",
                            lastLogin: "2026-12-14 11:12:08",
                            department: "企业社会责任 (CSR/ESG)",
                            position: "sales"
                        },
                        {
                            accountName: "CSRESG_B",
                            status: "0",
                            role: "User",
                            realName: "Rachel Harris",
                            email: "8758809005@qq.com",
                            lastLogin: "2026-12-28 14:51:07",
                            department: "企业社会责任 (CSR/ESG)",
                            position: "designer"
                        },
                        {
                            accountName: "Org45_A",
                            status: "1",
                            role: "User",
                            realName: "Jack Martinez",
                            email: "2570991899@qq.com",
                            lastLogin: "2026-7-1 13:34:07",
                            department: "媒体与舆情监控",
                            position: "designer"
                        },
                        {
                            accountName: "Org45_B",
                            status: "0",
                            role: "User",
                            realName: "Grace Martin",
                            email: "6299224734@qq.com",
                            lastLogin: "2026-1-20 17:20:58",
                            department: "媒体与舆情监控",
                            position: "administrator"
                        },
                        {
                            accountName: "Strategy_A",
                            status: "0",
                            role: "User",
                            realName: "Chris Clark",
                            email: "1501119337@qq.com",
                            lastLogin: "2026-1-2 13:31:07",
                            department: "战略与投资中心 (Strategy)",
                            position: "analyst"
                        },
                        {
                            accountName: "Strategy_B",
                            status: "0",
                            role: "User",
                            realName: "John Brown",
                            email: "7615076397@qq.com",
                            lastLogin: "2026-10-24 11:56:26",
                            department: "战略与投资中心 (Strategy)",
                            position: "analyst"
                        },
                        {
                            accountName: "Org47_A",
                            status: "0",
                            role: "User",
                            realName: "Ruby Jackson",
                            email: "8259700175@qq.com",
                            lastLogin: "2026-4-15 16:15:54",
                            department: "战略规划部",
                            position: "recruit"
                        },
                        {
                            accountName: "Org47_B",
                            status: "0",
                            role: "User",
                            realName: "Jason Harris",
                            email: "7004964045@qq.com",
                            lastLogin: "2026-4-4 16:05:42",
                            department: "战略规划部",
                            position: "consultant"
                        },
                        {
                            accountName: "MA_A",
                            status: "0",
                            role: "User",
                            realName: "Tom Martinez",
                            email: "5246953455@qq.com",
                            lastLogin: "2026-10-7 10:53:48",
                            department: "投资并购部 (M&A)",
                            position: "sales"
                        },
                        {
                            accountName: "MA_B",
                            status: "1",
                            role: "User",
                            realName: "Mark Taylor",
                            email: "4325887726@qq.com",
                            lastLogin: "2026-10-1 13:54:09",
                            department: "投资并购部 (M&A)",
                            position: "coordinator"
                        },
                        {
                            accountName: "Org49_A",
                            status: "1",
                            role: "User",
                            realName: "Emma Johnson",
                            email: "5358791907@qq.com",
                            lastLogin: "2026-4-19 14:01:11",
                            department: "行业研究部",
                            position: "supervisor"
                        },
                        {
                            accountName: "Org49_B",
                            status: "0",
                            role: "User",
                            realName: "Jack Garcia",
                            email: "4202607993@qq.com",
                            lastLogin: "2026-8-15 14:32:37",
                            department: "行业研究部",
                            position: "analyst"
                        },
                        {
                            accountName: "Org50_A",
                            status: "1",
                            role: "User",
                            realName: "Rachel Taylor",
                            email: "5140460939@qq.com",
                            lastLogin: "2026-1-16 15:27:43",
                            department: "投后管理部",
                            position: "analyst"
                        },
                        {
                            accountName: "Org50_B",
                            status: "1",
                            role: "User",
                            realName: "Helen Johnson",
                            email: "3612617557@qq.com",
                            lastLogin: "2026-2-5 13:39:40",
                            department: "投后管理部",
                            position: "support"
                        },
                        {
                            accountName: "BusinessUnits_A",
                            status: "0",
                            role: "User",
                            realName: "Nancy Martin",
                            email: "2847692041@qq.com",
                            lastLogin: "2026-12-4 17:46:55",
                            department: "业务中心 (Business Units)",
                            position: "consultant"
                        },
                        {
                            accountName: "BusinessUnits_B",
                            status: "1",
                            role: "User",
                            realName: "Helen Clark",
                            email: "7242730249@qq.com",
                            lastLogin: "2026-7-24 10:20:27",
                            department: "业务中心 (Business Units)",
                            position: "network"
                        },
                        {
                            accountName: "RD_A",
                            status: "0",
                            role: "User",
                            realName: "Julia Brown",
                            email: "1366637148@qq.com",
                            lastLogin: "2026-7-4 14:51:08",
                            department: "研发中心 (R&D)",
                            position: "sales"
                        },
                        {
                            accountName: "RD_B",
                            status: "0",
                            role: "User",
                            realName: "Mark Harris",
                            email: "7059376953@qq.com",
                            lastLogin: "2026-11-25 15:55:58",
                            department: "研发中心 (R&D)",
                            position: "manager"
                        },
                        {
                            accountName: "Org53_A",
                            status: "0",
                            role: "User",
                            realName: "Ruby Anderson",
                            email: "1913706213@qq.com",
                            lastLogin: "2026-11-16 12:54:06",
                            department: "前端开发部",
                            position: "recruit"
                        },
                        {
                            accountName: "Org53_B",
                            status: "0",
                            role: "User",
                            realName: "Lisa Martinez",
                            email: "8761956684@qq.com",
                            lastLogin: "2026-9-25 17:01:38",
                            department: "前端开发部",
                            position: "supervisor"
                        },
                        {
                            accountName: "Org54_A",
                            status: "0",
                            role: "User",
                            realName: "Kevin Anderson",
                            email: "2507634128@qq.com",
                            lastLogin: "2026-3-28 11:36:42",
                            department: "后端开发部",
                            position: "developer"
                        },
                        {
                            accountName: "Org54_B",
                            status: "1",
                            role: "User",
                            realName: "Jack Garcia",
                            email: "6218955985@qq.com",
                            lastLogin: "2026-7-15 14:10:23",
                            department: "后端开发部",
                            position: "associate"
                        },
                        {
                            accountName: "Org55_A",
                            status: "1",
                            role: "User",
                            realName: "Claire Martin",
                            email: "1668210614@qq.com",
                            lastLogin: "2026-10-2 10:17:28",
                            department: "移动端开发部",
                            position: "tester"
                        },
                        {
                            accountName: "Org55_B",
                            status: "0",
                            role: "User",
                            realName: "Ruby White",
                            email: "3200510647@qq.com",
                            lastLogin: "2026-6-14 10:18:43",
                            department: "移动端开发部",
                            position: "support"
                        },
                        {
                            accountName: "QA_A",
                            status: "0",
                            role: "User",
                            realName: "Rachel Thompson",
                            email: "6242086783@qq.com",
                            lastLogin: "2026-10-2 09:13:19",
                            department: "测试与质量保障部 (QA)",
                            position: "consultant"
                        },
                        {
                            accountName: "QA_B",
                            status: "0",
                            role: "User",
                            realName: "Eric Anderson",
                            email: "5328166990@qq.com",
                            lastLogin: "2026-12-14 11:08:24",
                            department: "测试与质量保障部 (QA)",
                            position: "sales"
                        },
                        {
                            accountName: "SREInfra_A",
                            status: "0",
                            role: "User",
                            narealNameme: "James Harris",
                            email: "4187043237@qq.com",
                            lastLogin: "2026-7-1 16:58:04",
                            department: "基础架构部 (SRE/Infra)",
                            position: "network"
                        },
                        {
                            accountName: "SREInfra_B",
                            status: "0",
                            role: "User",
                            realName: "Claire Jackson",
                            email: "5789633176@qq.com",
                            lastLogin: "2026-1-11 11:51:39",
                            department: "基础架构部 (SRE/Infra)",
                            position: "designer"
                        },
                        {
                            accountName: "AI_A",
                            status: "1",
                            role: "User",
                            realName: "Anna Jackson",
                            email: "5632753983@qq.com",
                            lastLogin: "2026-5-24 14:14:21",
                            department: "大数据与AI部",
                            position: "director"
                        },
                        {
                            accountName: "AI_B",
                            status: "1",
                            role: "User",
                            realName: "James Thompson",
                            email: "6795522649@qq.com",
                            lastLogin: "2026-12-27 11:15:06",
                            department: "大数据与AI部",
                            position: "coordinator"
                        },
                        {
                            accountName: "Org59_A",
                            status: "1",
                            role: "User",
                            realName: "Amy Brown",
                            email: "7417183769@qq.com",
                            lastLogin: "2026-10-25 16:43:59",
                            department: "技术中台部",
                            position: "support"
                        },
                        {
                            accountName: "Org59_B",
                            status: "0",
                            role: "User",
                            realName: "Kate Brown",
                            email: "7308968023@qq.com",
                            lastLogin: "2026-11-10 13:37:03",
                            department: "技术中台部",
                            position: "recruit"
                        },
                        {
                            accountName: "DevOps_A",
                            status: "0",
                            role: "User",
                            realName: "Tony White",
                            email: "5539308214@qq.com",
                            lastLogin: "2026-5-3 10:39:38",
                            department: "运维与DevOps部",
                            position: "marketing"
                        },
                        {
                            accountName: "DevOps_B",
                            status: "1",
                            role: "User",
                            realName: "Helen Martin",
                            email: "6103449651@qq.com",
                            lastLogin: "2026-10-16 17:09:03",
                            department: "运维与DevOps部",
                            position: "designer"
                        },
                        {
                            accountName: "Product_A",
                            status: "1",
                            role: "User",
                            realName: "Herman Garcia",
                            email: "1168114160@qq.com",
                            lastLogin: "2026-12-15 16:33:33",
                            department: "产品中心 (Product)",
                            position: "director"
                        },
                        {
                            accountName: "Product_B",
                            status: "0",
                            role: "User",
                            realName: "Julia Clark",
                            email: "3567900251@qq.com",
                            lastLogin: "2026-11-21 14:04:21",
                            department: "产品中心 (Product)",
                            position: "analyst"
                        },
                        {
                            accountName: "UIUX_A",
                            status: "1",
                            role: "User",
                            realName: "Sophia Anderson",
                            email: "9939982945@qq.com",
                            lastLogin: "2026-11-5 14:19:41",
                            department: "产品设计部 (UI/UX)",
                            position: "developer"
                        },
                        {
                            accountName: "UIUX_B",
                            status: "1",
                            role: "User",
                            realName: "Paul Garcia",
                            email: "7695519305@qq.com",
                            lastLogin: "2026-11-26 14:52:08",
                            department: "产品设计部 (UI/UX)",
                            position: "marketing"
                        },
                        {
                            accountName: "Org63_A",
                            status: "0",
                            role: "User",
                            realName: "Mike Harris",
                            email: "6852312425@qq.com",
                            lastLogin: "2026-3-7 14:49:31",
                            department: "产品经理部",
                            position: "consultant"
                        },
                        {
                            accountName: "Org63_B",
                            status: "1",
                            role: "User",
                            realName: "Jack Brown",
                            email: "9752058817@qq.com",
                            lastLogin: "2026-6-25 11:38:24",
                            department: "产品经理部",
                            position: "coordinator"
                        },
                        {
                            accountName: "UR_A",
                            status: "1",
                            role: "User",
                            realName: "Kevin Robinson",
                            email: "5482624860@qq.com",
                            lastLogin: "2026-6-22 12:28:39",
                            department: "用户研究部 (UR)",
                            position: "associate"
                        },
                        {
                            accountName: "UR_B",
                            status: "1",
                            role: "User",
                            realName: "Lucy Harris",
                            email: "8663811838@qq.com",
                            lastLogin: "2026-4-12 16:29:49",
                            department: "用户研究部 (UR)",
                            position: "associate"
                        },
                        {
                            accountName: "PMO_A",
                            status: "0",
                            role: "User",
                            realName: "Rachel Harris",
                            email: "4508521152@qq.com",
                            lastLogin: "2026-10-5 13:03:41",
                            department: "项目管理部 (PMO)",
                            position: "product"
                        },
                        {
                            accountName: "PMO_B",
                            status: "1",
                            role: "User",
                            realName: "Emily Clark",
                            email: "2224336336@qq.com",
                            lastLogin: "2026-3-9 16:57:32",
                            department: "项目管理部 (PMO)",
                            position: "coordinator"
                        },
                        {
                            accountName: "Marketing_A",
                            status: "1",
                            role: "User",
                            realName: "Anna Clark",
                            email: "9094423237@qq.com",
                            lastLogin: "2026-1-14 09:25:32",
                            department: "市场营销中心 (Marketing)",
                            position: "recruit"
                        },
                        {
                            accountName: "Marketing_B",
                            status: "0",
                            role: "User",
                            realName: "Steve Johnson",
                            email: "5416031878@qq.com",
                            lastLogin: "2026-2-27 14:50:09",
                            department: "市场营销中心 (Marketing)",
                            position: "coordinator"
                        },
                        {
                            accountName: "Digital_A",
                            status: "0",
                            role: "User",
                            realName: "Tony Clark",
                            email: "7309779967@qq.com",
                            lastLogin: "2026-10-1 10:01:16",
                            department: "数字营销部 (Digital)",
                            position: "consultant"
                        },
                        {
                            accountName: "Digital_B",
                            status: "0",
                            role: "User",
                            realName: "John Garcia",
                            email: "8628603366@qq.com",
                            lastLogin: "2026-4-10 10:03:15",
                            department: "数字营销部 (Digital)",
                            position: "tester"
                        },
                        {
                            accountName: "Org68_A",
                            status: "0",
                            role: "User",
                            realName: "Anna Johnson",
                            email: "3469810046@qq.com",
                            lastLogin: "2026-12-5 13:27:00",
                            department: "内容运营部",
                            position: "recruit"
                        },
                        {
                            accountName: "Org68_B",
                            status: "1",
                            role: "User",
                            realName: "Mark Jackson",
                            email: "2548781344@qq.com",
                            lastLogin: "2026-9-18 17:50:32",
                            department: "内容运营部",
                            position: "sales"
                        },
                        {
                            accountName: "Org69_A",
                            status: "0",
                            role: "User",
                            realName: "Steve Robinson",
                            email: "8025152555@qq.com",
                            lastLogin: "2026-6-9 09:22:50",
                            department: "活动策划部",
                            position: "specialist"
                        },
                        {
                            accountName: "Org69_B",
                            status: "1",
                            role: "User",
                            realName: "Lucy Garcia",
                            email: "1572989855@qq.com",
                            lastLogin: "2026-6-18 14:52:41",
                            department: "活动策划部",
                            position: "director"
                        },
                        {
                            accountName: "BD_A",
                            status: "1",
                            role: "User",
                            realName: "Jenny Thompson",
                            email: "9860949331@qq.com",
                            lastLogin: "2026-8-2 13:12:02",
                            department: "渠道合作部 (BD)",
                            position: "consultant"
                        },
                        {
                            accountName: "BD_B",
                            status: "0",
                            role: "User",
                            realName: "Herman Clark",
                            email: "7627266377@qq.com",
                            lastLogin: "2026-5-2 12:18:22",
                            department: "渠道合作部 (BD)",
                            position: "manager"
                        },
                        {
                            accountName: "Org71_A",
                            status: "0",
                            role: "User",
                            realName: "Grace Johnson",
                            email: "9115282784@qq.com",
                            lastLogin: "2026-12-15 15:21:11",
                            department: "市场调研部",
                            position: "product"
                        },
                        {
                            accountName: "Org71_B",
                            status: "0",
                            role: "User",
                            realName: "Julia Clark",
                            email: "8417757797@qq.com",
                            lastLogin: "2026-2-14 11:34:18",
                            department: "市场调研部",
                            position: "network"
                        },
                        {
                            accountName: "SEOSEM_A",
                            status: "0",
                            role: "User",
                            realName: "Bob Thomas",
                            email: "8377306021@qq.com",
                            lastLogin: "2026-3-23 16:22:28",
                            department: "SEO/SEM 团队",
                            position: "manager"
                        },
                        {
                            accountName: "SEOSEM_B",
                            status: "0",
                            role: "User",
                            realName: "Ruby Jackson",
                            email: "9912233947@qq.com",
                            lastLogin: "2026-11-13 14:32:51",
                            department: "SEO/SEM 团队",
                            position: "director"
                        },
                        {
                            accountName: "Sales_A",
                            status: "0",
                            role: "User",
                            realName: "Jack Robinson",
                            email: "1542153826@qq.com",
                            lastLogin: "2026-4-25 14:23:24",
                            department: "销售中心 (Sales)",
                            position: "support"
                        },
                        {
                            accountName: "Sales_B",
                            status: "0",
                            role: "User",
                            realName: "Paul Brown",
                            email: "6892752604@qq.com",
                            lastLogin: "2026-2-19 11:33:23",
                            department: "销售中心 (Sales)",
                            position: "developer"
                        },
                        {
                            accountName: "KA_A",
                            status: "1",
                            role: "User",
                            realName: "Grace Taylor",
                            email: "4159699467@qq.com",
                            lastLogin: "2026-8-17 15:58:35",
                            department: "大客户销售部 (KA)",
                            position: "analyst"
                        },
                        {
                            accountName: "KA_B",
                            status: "0",
                            role: "User",
                            realName: "Grace Garcia",
                            email: "3109688769@qq.com",
                            lastLogin: "2026-2-5 10:28:11",
                            department: "大客户销售部 (KA)",
                            position: "designer"
                        },
                        {
                            accountName: "Org75_A",
                            status: "0",
                            role: "User",
                            realName: "Herman Thompson",
                            email: "1963110410@qq.com",
                            lastLogin: "2026-4-26 11:15:50",
                            department: "渠道销售部",
                            position: "product"
                        },
                        {
                            accountName: "Org75_B",
                            status: "0",
                            role: "User",
                            realName: "Jason Harris",
                            email: "3369305560@qq.com",
                            lastLogin: "2026-10-3 10:19:25",
                            department: "渠道销售部",
                            position: "product"
                        },
                        {
                            accountName: "Telesales_A",
                            status: "1",
                            role: "User",
                            realName: "Diana Robinson",
                            email: "9471306442@qq.com",
                            lastLogin: "2026-11-3 16:29:43",
                            department: "电话销售部 (Telesales)",
                            position: "marketing"
                        },
                        {
                            accountName: "Telesales_B",
                            status: "1",
                            role: "User",
                            realName: "Sarah Clark",
                            email: "5952163720@qq.com",
                            lastLogin: "2026-3-6 14:59:45",
                            department: "电话销售部 (Telesales)",
                            position: "administrator"
                        },
                        {
                            accountName: "SalesOps_A",
                            status: "0",
                            role: "User",
                            realName: "Rachel Clark",
                            email: "2076341629@qq.com",
                            lastLogin: "2026-11-18 13:08:40",
                            department: "销售运营部 (Sales Ops)",
                            position: "associate"
                        },
                        {
                            accountName: "SalesOps_B",
                            status: "1",
                            role: "User",
                            realName: "James Thompson",
                            email: "4709911999@qq.com",
                            lastLogin: "2026-2-2 13:41:13",
                            department: "销售运营部 (Sales Ops)",
                            position: "support"
                        },
                        {
                            accountName: "Presales_A",
                            status: "1",
                            role: "User",
                            realName: "Ruby Thompson",
                            email: "7638204740@qq.com",
                            lastLogin: "2026-11-10 16:15:51",
                            department: "售前解决方案部 (Pre-sales)",
                            position: "developer"
                        },
                        {
                            accountName: "Presales_B",
                            status: "1",
                            role: "User",
                            realName: "Helen Johnson",
                            email: "7183058541@qq.com",
                            lastLogin: "2026-8-15 12:21:38",
                            department: "售前解决方案部 (Pre-sales)",
                            position: "coordinator"
                        },
                        {
                            accountName: "Org79_A",
                            status: "0",
                            role: "User",
                            realName: "Kate Garcia",
                            email: "3412273600@qq.com",
                            lastLogin: "2026-6-8 16:07:17",
                            department: "区域销售一部 (华北)",
                            position: "designer"
                        },
                        {
                            accountName: "Org79_B",
                            status: "1",
                            role: "User",
                            realName: "Jack Johnson",
                            email: "9355364489@qq.com",
                            lastLogin: "2026-10-14 12:55:57",
                            department: "区域销售一部 (华北)",
                            position: "director"
                        },
                        {
                            accountName: "Org80_A",
                            status: "0",
                            role: "User",
                            realName: "Claire Garcia",
                            email: "4277581356@qq.com",
                            lastLogin: "2026-8-17 16:31:56",
                            department: "区域销售二部 (华东)",
                            position: "associate"
                        },
                        {
                            accountName: "Org80_B",
                            status: "0",
                            role: "User",
                            realName: "Linda Johnson",
                            email: "5151887478@qq.com",
                            lastLogin: "2026-4-19 14:03:03",
                            department: "区域销售二部 (华东)",
                            position: "associate"
                        },
                        {
                            accountName: "Org81_A",
                            status: "0",
                            role: "User",
                            realName: "Ruby Clark",
                            email: "3305069227@qq.com",
                            lastLogin: "2026-2-14 11:56:16",
                            department: "区域销售三部 (华南)",
                            position: "recruit"
                        },
                        {
                            accountName: "Org81_B",
                            status: "0",
                            role: "User",
                            realName: "Julia Smith",
                            email: "6131005449@qq.com",
                            lastLogin: "2026-9-10 10:24:32",
                            department: "区域销售三部 (华南)",
                            position: "designer"
                        },
                        {
                            accountName: "Org82_A",
                            status: "1",
                            role: "User",
                            realName: "Ruby Thompson",
                            email: "5187948804@qq.com",
                            lastLogin: "2026-7-12 14:35:23",
                            department: "区域销售四部 (海外)",
                            position: "coordinator"
                        },
                        {
                            accountName: "Org82_B",
                            status: "0",
                            role: "User",
                            realName: "Paul Harris",
                            email: "1194576436@qq.com",
                            lastLogin: "2026-3-23 14:51:30",
                            department: "区域销售四部 (海外)",
                            position: "marketing"
                        },
                        {
                            accountName: "CSM_A",
                            status: "1",
                            role: "User",
                            realName: "Sarah Martin",
                            email: "2368076065@qq.com",
                            lastLogin: "2026-7-20 13:37:21",
                            department: "客户成功中心 (CSM)",
                            position: "marketing"
                        },
                        {
                            accountName: "CSM_B",
                            status: "0",
                            role: "User",
                            realName: "Claire Anderson",
                            email: "6877052039@qq.com",
                            lastLogin: "2026-11-4 15:37:19",
                            department: "客户成功中心 (CSM)",
                            position: "engineer"
                        },
                        {
                            accountName: "Org84_A",
                            status: "1",
                            role: "User",
                            realName: "Grace Thompson",
                            email: "7801180691@qq.com",
                            lastLogin: "2026-3-17 15:09:52",
                            department: "客户实施部",
                            position: "administrator"
                        },
                        {
                            accountName: "Org84_B",
                            status: "1",
                            role: "User",
                            realName: "Mark Garcia",
                            email: "5376302686@qq.com",
                            lastLogin: "2026-6-14 11:26:44",
                            department: "客户实施部",
                            position: "consultant"
                        },
                        {
                            accountName: "Org85_A",
                            status: "0",
                            role: "User",
                            realName: "Rachel Martinez",
                            email: "4031281545@qq.com",
                            lastLogin: "2026-9-7 17:20:42",
                            department: "客户培训部",
                            position: "product"
                        },
                        {
                            accountName: "Org85_B",
                            status: "0",
                            role: "User",
                            realName: "Kate Brown",
                            email: "7641192909@qq.com",
                            lastLogin: "2026-11-25 13:39:30",
                            department: "客户培训部",
                            position: "consultant"
                        },
                        {
                            accountName: "Org86_A",
                            status: "0",
                            role: "User",
                            realName: "Eric Harris",
                            email: "9513743139@qq.com",
                            lastLogin: "2026-5-23 12:44:45",
                            department: "客户续约部",
                            position: "product"
                        },
                        {
                            accountName: "Org86_B",
                            status: "0",
                            role: "User",
                            realName: "Jenny Thomas",
                            email: "9504724761@qq.com",
                            lastLogin: "2026-6-25 11:18:02",
                            department: "客户续约部",
                            position: "associate"
                        },
                        {
                            accountName: "Support_A",
                            status: "0",
                            role: "User",
                            realName: "Jason Clark",
                            email: "8504761698@qq.com",
                            lastLogin: "2026-4-7 17:17:59",
                            department: "客户支持部 (Support)",
                            position: "sales"
                        },
                        {
                            accountName: "Support_B",
                            status: "1",
                            role: "User",
                            realName: "Sarah Johnson",
                            email: "9807970435@qq.com",
                            lastLogin: "2026-9-8 12:03:06",
                            department: "客户支持部 (Support)",
                            position: "tester"
                        },
                        {
                            accountName: "Org88_A",
                            status: "1",
                            role: "User",
                            realName: "Jenny Johnson",
                            email: "5973319056@qq.com",
                            lastLogin: "2026-11-16 16:41:12",
                            department: "供应链与运营中心",
                            position: "associate"
                        },
                        {
                            accountName: "Org88_B",
                            status: "1",
                            role: "User",
                            realName: "Sophia Thompson",
                            email: "4957687327@qq.com",
                            lastLogin: "2026-7-27 11:59:58",
                            department: "供应链与运营中心",
                            position: "manager"
                        },
                        {
                            accountName: "Org89_A",
                            status: "0",
                            role: "User",
                            realName: "Jenny Brown",
                            email: "5334769475@qq.com",
                            lastLogin: "2026-10-20 10:59:21",
                            department: "采购管理部",
                            position: "associate"
                        },
                        {
                            accountName: "Org89_B",
                            status: "0",
                            role: "User",
                            realName: "Emily Harris",
                            email: "7305101214@qq.com",
                            lastLogin: "2026-4-26 10:21:10",
                            department: "采购管理部",
                            position: "designer"
                        },
                        {
                            accountName: "SRM_A",
                            status: "0",
                            role: "User",
                            realName: "Emma Smith",
                            email: "4252504650@qq.com",
                            lastLogin: "2026-3-20 15:52:27",
                            department: "供应商管理部 (SRM)",
                            position: "marketing"
                        },
                        {
                            accountName: "SRM_B",
                            status: "1",
                            role: "User",
                            realName: "Anna Jackson",
                            email: "5216305802@qq.com",
                            lastLogin: "2026-8-11 12:00:16",
                            department: "供应商管理部 (SRM)",
                            position: "developer"
                        },
                        {
                            accountName: "WMS_A",
                            status: "0",
                            role: "User",
                            realName: "Chris Martinez",
                            email: "5344083406@qq.com",
                            lastLogin: "2026-11-12 12:03:42",
                            department: "仓储物流部 (WMS)",
                            position: "analyst"
                        },
                        {
                            accountName: "WMS_B",
                            status: "0",
                            role: "User",
                            realName: "Sophia Brown",
                            email: "3964774623@qq.com",
                            lastLogin: "2026-11-10 14:39:14",
                            department: "仓储物流部 (WMS)",
                            position: "administrator"
                        },
                        {
                            accountName: "PMC_A",
                            status: "0",
                            role: "User",
                            realName: "Daniel Brown",
                            email: "9941564880@qq.com",
                            lastLogin: "2026-8-17 14:04:58",
                            department: "生产计划部 (PMC)",
                            position: "support"
                        },
                        {
                            accountName: "PMC_B",
                            status: "1",
                            role: "User",
                            realName: "Tom Robinson",
                            email: "6001648993@qq.com",
                            lastLogin: "2026-9-15 10:43:13",
                            department: "生产计划部 (PMC)",
                            position: "support"
                        },
                        {
                            accountName: "QCQM_A",
                            status: "0",
                            role: "User",
                            realName: "Anna Clark",
                            email: "2947476917@qq.com",
                            lastLogin: "2026-9-14 16:36:03",
                            department: "质量管理部 (QC/QM)",
                            position: "sales"
                        },
                        {
                            accountName: "QCQM_B",
                            status: "1",
                            role: "User",
                            realName: "Sophia Garcia",
                            email: "9602885936@qq.com",
                            lastLogin: "2026-4-19 10:02:27",
                            department: "质量管理部 (QC/QM)",
                            position: "recruit"
                        },
                        {
                            accountName: "Org94_A",
                            status: "1",
                            role: "User",
                            realName: "John Smith",
                            email: "5431267548@qq.com",
                            lastLogin: "2026-7-6 11:49:41",
                            department: "订单履约部",
                            position: "tester"
                        },
                        {
                            accountName: "Org94_B",
                            status: "0",
                            role: "User",
                            realName: "Nancy White",
                            email: "9934605686@qq.com",
                            lastLogin: "2026-11-28 17:08:41",
                            department: "订单履约部",
                            position: "recruit"
                        },
                        {
                            accountName: "IT_A",
                            status: "0",
                            role: "User",
                            realName: "Kevin Harris",
                            email: "6576426590@qq.com",
                            lastLogin: "2026-11-24 17:27:34",
                            department: "信息技术中心 (IT)",
                            position: "developer"
                        },
                        {
                            accountName: "IT_B",
                            status: "0",
                            role: "User",
                            realName: "Ryan White",
                            email: "2183906581@qq.com",
                            lastLogin: "2026-12-25 10:02:51",
                            department: "信息技术中心 (IT)",
                            position: "tester"
                        },
                        {
                            accountName: "Org96_A",
                            status: "1",
                            role: "User",
                            realName: "Ryan Taylor",
                            email: "3550970716@qq.com",
                            lastLogin: "2026-8-20 09:15:47",
                            department: "企业信息化部",
                            position: "manager"
                        },
                        {
                            accountName: "Org96_B",
                            status: "1",
                            role: "User",
                            realName: "Helen Taylor",
                            email: "9561946187@qq.com",
                            lastLogin: "2026-4-27 14:36:38",
                            department: "企业信息化部",
                            position: "network"
                        },
                        {
                            accountName: "ERP_A",
                            status: "1",
                            role: "User",
                            realName: "Tony Clark",
                            email: "7071194857@qq.com",
                            lastLogin: "2026-5-2 17:37:56",
                            department: "ERP 系统组",
                            position: "director"
                        },
                        {
                            accountName: "ERP_B",
                            status: "1",
                            role: "User",
                            realName: "Emily White",
                            email: "8178361487@qq.com",
                            lastLogin: "2026-9-11 15:26:09",
                            department: "ERP 系统组",
                            position: "associate"
                        },
                        {
                            accountName: "OA_A",
                            status: "0",
                            role: "User",
                            realName: "Emma Martinez",
                            email: "4647891535@qq.com",
                            lastLogin: "2026-5-28 11:51:29",
                            department: "OA 系统组",
                            position: "manager"
                        },
                        {
                            accountName: "OA_B",
                            status: "1",
                            role: "User",
                            realName: "Diana Harris",
                            email: "6338036681@qq.com",
                            lastLogin: "2026-4-11 10:59:28",
                            department: "OA 系统组",
                            position: "recruit"
                        },
                        {
                            accountName: "CRM_A",
                            status: "1",
                            role: "User",
                            realName: "John Garcia",
                            email: "6448001026@qq.com",
                            lastLogin: "2026-11-20 09:55:04",
                            department: "CRM 系统组",
                            position: "consultant"
                        },
                        {
                            accountName: "CRM_B",
                            status: "0",
                            role: "User",
                            realName: "Daniel Taylor",
                            email: "1065857791@qq.com",
                            lastLogin: "2026-4-24 10:47:48",
                            department: "CRM 系统组",
                            position: "product"
                        },
                        {
                            accountName: "HRIS_A",
                            status: "1",
                            role: "User",
                            realName: "Paul Garcia",
                            email: "4930438209@qq.com",
                            lastLogin: "2026-9-11 13:24:29",
                            department: "HRIS 系统组",
                            position: "sales"
                        },
                        {
                            accountName: "HRIS_B",
                            status: "0",
                            role: "User",
                            realName: "Sophia Anderson",
                            email: "3001472250@qq.com",
                            lastLogin: "2026-12-16 14:58:13",
                            department: "HRIS 系统组",
                            position: "recruit"
                        },
                        {
                            accountName: "InfoSec_A",
                            status: "1",
                            role: "User",
                            realName: "Diana Smith",
                            email: "5364631241@qq.com",
                            lastLogin: "2026-9-19 15:18:09",
                            department: "信息安全部 (InfoSec)",
                            position: "consultant"
                        },
                        {
                            accountName: "InfoSec_B",
                            status: "1",
                            role: "User",
                            realName: "Lucy Jackson",
                            email: "6744794855@qq.com",
                            lastLogin: "2026-8-24 16:29:10",
                            department: "信息安全部 (InfoSec)",
                            position: "recruit"
                        },
                        {
                            accountName: "SOC_A",
                            status: "0",
                            role: "User",
                            realName: "Jack Garcia",
                            email: "9842186844@qq.com",
                            lastLogin: "2026-1-27 10:52:42",
                            department: "安全运营中心 (SOC)",
                            position: "manager"
                        },
                        {
                            accountName: "SOC_B",
                            status: "1",
                            role: "User",
                            realName: "Mike Brown",
                            email: "4037270171@qq.com",
                            lastLogin: "2026-1-7 17:29:23",
                            department: "安全运营中心 (SOC)",
                            position: "manager"
                        },
                        {
                            accountName: "DPO_A",
                            status: "1",
                            role: "User",
                            realName: "Jenny Smith",
                            email: "1050899550@qq.com",
                            lastLogin: "2026-9-24 13:34:18",
                            department: "数据安全与隐私 (DPO)",
                            position: "engineer"
                        },
                        {
                            accountName: "DPO_B",
                            status: "1",
                            role: "User",
                            realName: "Emma Johnson",
                            email: "2034953269@qq.com",
                            lastLogin: "2026-10-17 13:52:22",
                            department: "数据安全与隐私 (DPO)",
                            position: "supervisor"
                        },
                        {
                            accountName: "Org104_A",
                            status: "0",
                            role: "User",
                            realName: "Anna Thomas",
                            email: "3426665919@qq.com",
                            lastLogin: "2026-12-8 13:43:52",
                            department: "安全合规与审计",
                            position: "specialist"
                        },
                        {
                            accountName: "Org104_B",
                            status: "0",
                            role: "User",
                            realName: "Bob Jackson",
                            email: "7668801906@qq.com",
                            lastLogin: "2026-1-21 09:44:10",
                            department: "安全合规与审计",
                            position: "specialist"
                        },
                        {
                            accountName: "IT_A",
                            status: "0",
                            role: "User",
                            realName: "Diana Thompson",
                            email: "4947728706@qq.com",
                            lastLogin: "2026-4-7 16:17:02",
                            department: "IT 运维与桌面支持",
                            position: "specialist"
                        },
                        {
                            accountName: "IT_B",
                            status: "1",
                            role: "User",
                            realName: "Emily Martin",
                            email: "2350701477@qq.com",
                            lastLogin: "2026-4-19 11:48:52",
                            department: "IT 运维与桌面支持",
                            position: "developer"
                        },
                        {
                            accountName: "Org106_A",
                            status: "1",
                            role: "User",
                            realName: "Tony Brown",
                            email: "7616665277@qq.com",
                            lastLogin: "2026-7-25 11:50:44",
                            department: "网络与基础设施",
                            position: "specialist"
                        },
                        {
                            accountName: "Org106_B",
                            status: "0",
                            role: "User",
                            realName: "Mary Johnson",
                            email: "4602080228@qq.com",
                            lastLogin: "2026-6-20 15:49:20",
                            department: "网络与基础设施",
                            position: "engineer"
                        },
                        {
                            accountName: "Helpdesk_A",
                            status: "1",
                            role: "User",
                            realName: "Helen White",
                            email: "6907413963@qq.com",
                            lastLogin: "2026-3-22 15:05:49",
                            department: "Helpdesk 支持",
                            position: "associate"
                        },
                        {
                            accountName: "Helpdesk_B",
                            status: "0",
                            role: "User",
                            realName: "Bob Johnson",
                            email: "6968380957@qq.com",
                            lastLogin: "2026-6-4 10:00:19",
                            department: "Helpdesk 支持",
                            position: "designer"
                        },
                        {
                            accountName: "Subsidiaries_A",
                            status: "1",
                            role: "User",
                            realName: "Grace Johnson",
                            email: "6099808894@qq.com",
                            lastLogin: "2026-8-18 17:32:26",
                            department: "子公司/分支机构 (Subsidiaries)",
                            position: "analyst"
                        },
                        {
                            accountName: "Subsidiaries_B",
                            status: "1",
                            role: "User",
                            realName: "Bob Thomas",
                            email: "9004608615@qq.com",
                            lastLogin: "2026-1-10 15:24:49",
                            department: "子公司/分支机构 (Subsidiaries)",
                            position: "specialist"
                        },
                        {
                            accountName: "Org109_A",
                            status: "1",
                            role: "User",
                            realName: "Mark Harris",
                            email: "1728004476@qq.com",
                            lastLogin: "2026-5-10 13:31:09",
                            department: "北京分公司",
                            position: "specialist"
                        },
                        {
                            accountName: "Org109_B",
                            status: "0",
                            role: "User",
                            realName: "Mike Anderson",
                            email: "5625342041@qq.com",
                            lastLogin: "2026-5-8 16:38:39",
                            department: "北京分公司",
                            position: "consultant"
                        },
                        {
                            accountName: "Org110_A",
                            status: "0",
                            role: "User",
                            realName: "Lisa Brown",
                            email: "9370133032@qq.com",
                            lastLogin: "2026-6-27 15:51:55",
                            department: "北京-销售部",
                            position: "network"
                        },
                        {
                            accountName: "Org110_B",
                            status: "1",
                            role: "User",
                            realName: "Kate Jackson",
                            email: "6157617867@qq.com",
                            lastLogin: "2026-6-6 15:20:18",
                            department: "北京-销售部",
                            position: "product"
                        },
                        {
                            accountName: "Org111_A",
                            status: "0",
                            role: "User",
                            realName: "Herman Jackson",
                            email: "2567729816@qq.com",
                            lastLogin: "2026-10-7 17:11:43",
                            department: "北京-技术部",
                            position: "sales"
                        },
                        {
                            accountName: "Org111_B",
                            status: "1",
                            role: "User",
                            realName: "Chris Garcia",
                            email: "8721000527@qq.com",
                            lastLogin: "2026-12-3 15:43:31",
                            department: "北京-技术部",
                            position: "coordinator"
                        },
                        {
                            accountName: "Org112_A",
                            status: "1",
                            role: "User",
                            realName: "Lucy Anderson",
                            email: "8684026200@qq.com",
                            lastLogin: "2026-2-15 16:37:25",
                            department: "北京-行政人事部",
                            position: "sales"
                        },
                        {
                            accountName: "Org112_B",
                            status: "0",
                            role: "User",
                            realName: "Emily Smith",
                            email: "8149805821@qq.com",
                            lastLogin: "2026-3-21 09:36:41",
                            department: "北京-行政人事部",
                            position: "developer"
                        },
                        {
                            accountName: "Org113_A",
                            status: "1",
                            role: "User",
                            realName: "Diana Johnson",
                            email: "2111272861@qq.com",
                            lastLogin: "2026-9-24 17:35:37",
                            department: "上海分公司",
                            position: "support"
                        },
                        {
                            accountName: "Org113_B",
                            status: "0",
                            role: "User",
                            realName: "Chris Thomas",
                            email: "3149484176@qq.com",
                            lastLogin: "2026-6-1 16:06:18",
                            department: "上海分公司",
                            position: "tester"
                        },
                        {
                            accountName: "Org114_A",
                            status: "1",
                            role: "User",
                            realName: "David Robinson",
                            email: "6634526139@qq.com",
                            lastLogin: "2026-8-26 12:33:30",
                            department: "上海-研发中心",
                            position: "recruit"
                        },
                        {
                            accountName: "Org114_B",
                            status: "0",
                            role: "User",
                            realName: "Lisa White",
                            email: "5583478908@qq.com",
                            lastLogin: "2026-1-26 10:01:54",
                            department: "上海-研发中心",
                            position: "network"
                        },
                        {
                            accountName: "Org115_A",
                            status: "1",
                            role: "User",
                            realName: "Kevin Clark",
                            email: "3370436671@qq.com",
                            lastLogin: "2026-6-18 15:29:14",
                            department: "上海-市场部",
                            position: "developer"
                        },
                        {
                            accountName: "Org115_B",
                            status: "0",
                            role: "User",
                            realName: "Kevin Thompson",
                            email: "9715314442@qq.com",
                            lastLogin: "2026-10-7 16:37:27",
                            department: "上海-市场部",
                            position: "developer"
                        },
                        {
                            accountName: "Org116_A",
                            status: "0",
                            role: "User",
                            realName: "Leo Taylor",
                            email: "3479690385@qq.com",
                            lastLogin: "2026-9-6 14:20:12",
                            department: "深圳分公司",
                            position: "designer"
                        },
                        {
                            accountName: "Org116_B",
                            status: "0",
                            role: "User",
                            realName: "Eric Thompson",
                            email: "7858937483@qq.com",
                            lastLogin: "2026-10-13 10:22:22",
                            department: "深圳分公司",
                            position: "designer"
                        },
                        {
                            accountName: "Org117_A",
                            status: "1",
                            role: "User",
                            realName: "Tony Clark",
                            email: "2345122542@qq.com",
                            lastLogin: "2026-4-10 10:11:23",
                            department: "深圳-供应链中心",
                            position: "coordinator"
                        },
                        {
                            accountName: "Org117_B",
                            status: "1",
                            role: "User",
                            realName: "Diana Martin",
                            email: "2816937739@qq.com",
                            lastLogin: "2026-8-21 17:44:58",
                            department: "深圳-供应链中心",
                            position: "director"
                        },
                        {
                            accountName: "Org118_A",
                            status: "1",
                            role: "User",
                            realName: "Daniel Anderson",
                            email: "5336127859@qq.com",
                            lastLogin: "2026-3-7 15:35:32",
                            department: "深圳-生产制造部",
                            position: "product"
                        },
                        {
                            accountName: "Org118_B",
                            status: "0",
                            role: "User",
                            realName: "Jenny Jackson",
                            email: "1718348264@qq.com",
                            lastLogin: "2026-10-1 12:18:02",
                            department: "深圳-生产制造部",
                            position: "supervisor"
                        },
                        {
                            accountName: "Overseas_A",
                            status: "1",
                            role: "User",
                            realName: "John Anderson",
                            email: "3193894984@qq.com",
                            lastLogin: "2026-10-4 13:49:34",
                            department: "海外分部 (Overseas)",
                            position: "recruit"
                        },
                        {
                            accountName: "Overseas_B",
                            status: "1",
                            role: "User",
                            realName: "Chris Harris",
                            email: "4227004325@qq.com",
                            lastLogin: "2026-5-28 09:28:16",
                            department: "海外分部 (Overseas)",
                            position: "recruit"
                        },
                        {
                            accountName: "Org120_A",
                            status: "1",
                            role: "User",
                            realName: "Chris Robinson",
                            email: "8254773516@qq.com",
                            lastLogin: "2026-12-20 15:10:39",
                            department: "新加坡办事处",
                            position: "coordinator"
                        },
                        {
                            accountName: "Org120_B",
                            status: "1",
                            role: "User",
                            realName: "Leo Martinez",
                            email: "7581095906@qq.com",
                            lastLogin: "2026-10-18 11:20:45",
                            department: "新加坡办事处",
                            position: "associate"
                        },
                        {
                            accountName: "Org121_A",
                            status: "1",
                            role: "User",
                            realName: "Claire Anderson",
                            email: "8669484644@qq.com",
                            lastLogin: "2026-1-9 11:44:55",
                            department: "欧洲办事处 (阿姆斯特丹)",
                            position: "coordinator"
                        },
                        {
                            accountName: "Org121_B",
                            status: "0",
                            role: "User",
                            realName: "Jack Garcia",
                            email: "8199372599@qq.com",
                            lastLogin: "2026-8-5 13:40:26",
                            department: "欧洲办事处 (阿姆斯特丹)",
                            position: "developer"
                        },
                        {
                            accountName: "Org122_A",
                            status: "1",
                            role: "User",
                            realName: "Anna Thompson",
                            email: "6880115912@qq.com",
                            lastLogin: "2026-8-11 09:55:49",
                            department: "北美办事处 (旧金山)",
                            position: "specialist"
                        },
                        {
                            accountName: "Org122_B",
                            status: "1",
                            role: "User",
                            realName: "Julia Robinson",
                            email: "6204862411@qq.com",
                            lastLogin: "2026-5-11 13:21:35",
                            department: "北美办事处 (旧金山)",
                            position: "support"
                        }
                    ]
                }]);
            } else {
                // token 无效
                resolve([401, { code: 401, message: 'Token 无效或已过期' }]);
            }
        }, 1000); // 1s = 1000毫秒
    });
});

/**
 * URL : /api/v1/org/name/update
 * 所属接口: 组织结构
 * 所属功能:修改部门名称
 * 作用: 修改部门名称
 */
mock.onPost(mock_orgNameUpdate).reply((config) => {
    // 从请求头中获取 token
    const authHeader = config.headers.Authorization || config.headers.authorization || '';
    const token = authHeader.replace('Bearer ', '');
    
    // 校验 token
    if (token === 'eyJhbGciOiJIUzI1NiIseyJhbGciOiJIUzI1NiIs') {
        return [200, {
            "code": 200, //操作成功状态码
            "message": "success", //
            "timestamp": 1724505600000,
            "request_id": "550e8400-e29b-41d4-a716-446655440000"
        }];
    }
    
    // token 无效
    return [401, { code: 401, message: 'Token 无效或已过期' }];
});

/**
 * URL : /api/v1/org/create 
 * 所属接口: 组织结构
 * 所属功能:创建部门
 * 作用: 创建部门
 */
mock.onPost("mock_createDepartment").reply((config) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            // 从请求头中获取 token
            const authHeader = config.headers.Authorization || config.headers.authorization || '';
            const token = authHeader.replace('Bearer ', '');
            // 获取用户参数
            const { parentName, newName, sortOrder } = JSON.parse(config.data)
            // 校验 token
            if (token === 'eyJhbGciOiJIUzI1NiIseyJhbGciOiJIUzI1NiIs') {
                console.log("已获取客户端请求参数: (parentName : " + parentName + ", newName : " + newName + ", sortOrder : " + sortOrder );
                resolve([200, {
                    "code": 200,
                    "message": "success",
                }]);
            } else {
                // token 无效
                resolve([401, { code: 401, message: 'Token 无效或已过期' }]);
            }
        }, 4000); // 4秒 = 4000毫秒
    });
});

mock.onPost().reply();


/**
 * URL : 
 * 所属接口: 
 * 所属功能:
 * 作用: 
 */
mock.onPost("mock_model").reply((config) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            // 从请求头中获取 token
            const authHeader = config.headers.Authorization || config.headers.authorization || '';
            const token = authHeader.replace('Bearer ', '');

            // 校验 token
            if (token === 'eyJhbGciOiJIUzI1NiIseyJhbGciOiJIUzI1NiIs') {
                resolve([200, {
                    "code": 200,
                    "message": "success",
                    "Data":[
                        {
                            accountName: "root", //用户名
                            status: "1",         //账户状态 0 禁用，1 启用，2 锁定
                            role: "User",        //角色
                            realName: "SuperAdmin",  // 姓名
                            email: "1016678533@qq.com", //email地址
                            lastLogin: "2026-12-4 17:05:37", //最近一次登录时间
                            department: "全局 (Global)", //所属部门
                            position: "SuperAdmin" //职务
                        }
                    ]
                }]);
            } else {
                // token 无效
                resolve([401, { code: 401, message: 'Token 无效或已过期' }]);
            }
        }, 4000); // 4秒 = 4000毫秒
    });
});

