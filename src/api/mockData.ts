/**
 * 讲师库页 mock 数据。
 * 全部为虚构测试数据，不含任何真实个人信息或企业信息；页面不展示讲师联系方式，
 * 因此模型中不含电话/邮箱/手机号字段。
 */
import type { CrmContact, Instructor } from "../domain/types";

export const ORG_ID = "org-demo-0001";
export const SITE_ID = "site-demo-0001";
export const CURRENT_USER = "demo-admin";

export const MOCK_INSTRUCTORS: Instructor[] = [
  {
    id: "ins-0001",
    contactId: "crm-001",
    orgId: ORG_ID,
    siteId: SITE_ID,
    createdAt: "2026-09-12T02:10:00.000Z",
    createdBy: CURRENT_USER,
    updatedAt: "2026-11-02T07:20:00.000Z",
    deletedAt: null,
    displayName: "陈立群",
    title: "高级战略顾问",
    type: "member",
    company: "星辰智造",
    skillTags: ["战略管理", "组织发展"],
    courseCount: 12,
    avgRating: 4.8,
    showCompanyCard: true,
    status: "active",
    avatar: "",
    intro: "专注制造业战略升级与组织能力建设，长期服务会员企业的顶层规划与治理结构设计。",
    consentAttachment: "讲师同意确认书-陈立群.pdf",
    history: [
      { id: "th-0001", courseName: "会员企业战略破局", term: "2026 春季班", rating: 4.9 },
      { id: "th-0002", courseName: "组织能力诊断与落地", term: "2026 秋季班", rating: 4.7 },
      { id: "th-0003", courseName: "产业资源连接实务", term: "2025 年度班", rating: 4.8 }
    ]
  },
  {
    id: "ins-0002",
    contactId: null,
    orgId: ORG_ID,
    siteId: SITE_ID,
    createdAt: "2026-09-15T03:00:00.000Z",
    createdBy: CURRENT_USER,
    updatedAt: "2026-10-28T06:10:00.000Z",
    deletedAt: null,
    displayName: "周牧之",
    title: "数字化转型外部专家",
    type: "external",
    company: "",
    skillTags: ["数字化转型", "研发创新"],
    courseCount: 8,
    avgRating: 4.6,
    showCompanyCard: false,
    status: "active",
    avatar: "",
    intro: "外部专家，擅长以数据驱动的方式梳理企业数字化路径，覆盖流程、组织与系统三层改造。",
    consentAttachment: null,
    history: [
      { id: "th-0004", courseName: "数字化路径规划", term: "2026 春季班", rating: 4.7 },
      { id: "th-0005", courseName: "研发流程数字化", term: "2025 年度班", rating: 4.5 }
    ]
  },
  {
    id: "ins-0003",
    contactId: null,
    orgId: ORG_ID,
    siteId: SITE_ID,
    createdAt: "2026-09-20T01:30:00.000Z",
    createdBy: CURRENT_USER,
    updatedAt: "2026-11-05T08:40:00.000Z",
    deletedAt: null,
    displayName: "苏晚晴",
    title: "客户成功经理",
    type: "employee",
    company: "",
    skillTags: ["市场营销"],
    courseCount: 5,
    avgRating: 4.3,
    showCompanyCard: true,
    status: "active",
    avatar: "",
    intro: "客户员工，负责会员企业营销增长辅导，聚焦获客链路与转化效率提升。",
    consentAttachment: "讲师同意确认书-苏晚晴.pdf",
    history: [
      { id: "th-0006", courseName: "会员营销增长实战", term: "2026 秋季班", rating: 4.4 }
    ]
  },
  {
    id: "ins-0004",
    contactId: "crm-004",
    orgId: ORG_ID,
    siteId: SITE_ID,
    createdAt: "2026-09-25T02:40:00.000Z",
    createdBy: CURRENT_USER,
    updatedAt: "2026-10-18T05:15:00.000Z",
    deletedAt: null,
    displayName: "韩东篱",
    title: "供应链高级顾问",
    type: "member",
    company: "云岚物流",
    skillTags: ["供应链", "精益生产"],
    courseCount: 15,
    avgRating: 4.9,
    showCompanyCard: true,
    status: "active",
    avatar: "",
    intro: "深耕供应链与精益生产，帮助会员企业搭建可复制的降本增效体系。",
    consentAttachment: "讲师同意确认书-韩东篱.pdf",
    history: [
      { id: "th-0007", courseName: "供应链协同实战", term: "2026 春季班", rating: 5.0 },
      { id: "th-0008", courseName: "精益生产落地", term: "2026 秋季班", rating: 4.9 }
    ]
  },
  {
    id: "ins-0005",
    contactId: null,
    orgId: ORG_ID,
    siteId: SITE_ID,
    createdAt: "2026-10-01T02:00:00.000Z",
    createdBy: CURRENT_USER,
    updatedAt: "2026-11-01T04:30:00.000Z",
    deletedAt: null,
    displayName: "沈砚秋",
    title: "财税与合规专家",
    type: "external",
    company: "",
    skillTags: ["财务财税", "合规风控"],
    courseCount: 6,
    avgRating: 4.2,
    showCompanyCard: false,
    status: "disabled",
    avatar: "",
    intro: "外部专家，专注企业财税合规与风控体系建设，课程以案例驱动为主。",
    consentAttachment: null,
    history: [
      { id: "th-0009", courseName: "企业财税合规要点", term: "2025 年度班", rating: 4.2 }
    ]
  },
  {
    id: "ins-0006",
    contactId: null,
    orgId: ORG_ID,
    siteId: SITE_ID,
    createdAt: "2026-10-08T01:10:00.000Z",
    createdBy: CURRENT_USER,
    updatedAt: "2026-11-08T03:25:00.000Z",
    deletedAt: null,
    displayName: "林知远",
    title: "组织发展顾问",
    type: "employee",
    company: "",
    skillTags: ["人力资源", "组织发展"],
    courseCount: 4,
    avgRating: 4.5,
    showCompanyCard: false,
    status: "active",
    avatar: "",
    intro: "客户员工，聚焦组织架构与人才梯队建设，提供陪伴式辅导。",
    consentAttachment: null,
    history: [
      { id: "th-0010", courseName: "人才梯队建设", term: "2026 春季班", rating: 4.6 }
    ]
  },
  {
    id: "ins-0007",
    contactId: "crm-007",
    orgId: ORG_ID,
    siteId: SITE_ID,
    createdAt: "2026-10-15T02:20:00.000Z",
    createdBy: CURRENT_USER,
    updatedAt: "2026-11-10T06:50:00.000Z",
    deletedAt: null,
    displayName: "顾长风",
    title: "新材料研发顾问",
    type: "member",
    company: "瀚海新材料",
    skillTags: ["研发创新", "数字化转型"],
    courseCount: 9,
    avgRating: 4.7,
    showCompanyCard: true,
    status: "disabled",
    avatar: "",
    intro: "会员企业研发负责人，擅长研发体系搭建与创新项目管理。",
    consentAttachment: "讲师同意确认书-顾长风.pdf",
    history: [
      { id: "th-0011", courseName: "研发创新管理", term: "2026 春季班", rating: 4.8 }
    ]
  },
  {
    id: "ins-0008",
    contactId: null,
    orgId: ORG_ID,
    siteId: SITE_ID,
    createdAt: "2026-10-22T03:30:00.000Z",
    createdBy: CURRENT_USER,
    updatedAt: "2026-11-12T05:05:00.000Z",
    deletedAt: null,
    displayName: "白清和",
    title: "精益改善外部专家",
    type: "external",
    company: "",
    skillTags: ["精益生产", "供应链"],
    courseCount: 3,
    avgRating: 4.1,
    showCompanyCard: false,
    status: "active",
    avatar: "",
    intro: "外部专家，以现场改善为切入点，帮助会员企业打磨精益执行能力。",
    consentAttachment: null,
    history: [
      { id: "th-0012", courseName: "现场精益改善", term: "2026 秋季班", rating: 4.1 }
    ]
  }
];

/** CRM 联系人（S2-CRM 工单接口桩数据）。 */
export const MOCK_CRM_CONTACTS: CrmContact[] = [
  { id: "crm-001", name: "陈立群", company: "星辰智造", employmentStatus: "active" },
  { id: "crm-002", name: "周牧之", company: "云岚物流", employmentStatus: "resigned" },
  { id: "crm-003", name: "苏晚晴", company: "瀚海新材料", employmentStatus: "active" },
  { id: "crm-004", name: "韩东篱", company: "云岚物流", employmentStatus: "active" },
  { id: "crm-005", name: "沈砚秋", company: "星辰智造", employmentStatus: "resigned" },
  { id: "crm-006", name: "林知远", company: "瀚海新材料", employmentStatus: "active" },
  { id: "crm-007", name: "顾长风", company: "瀚海新材料", employmentStatus: "active" },
  { id: "crm-008", name: "白清和", company: "云岚物流", employmentStatus: "active" },
  { id: "crm-009", name: "孟怀瑾", company: "星辰智造", employmentStatus: "active" },
  { id: "crm-010", name: "郑文澜", company: "云岚物流", employmentStatus: "resigned" }
];
