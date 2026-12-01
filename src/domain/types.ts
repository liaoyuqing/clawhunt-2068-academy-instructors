/** 领域模型：讲师库页涉及的核心类型。
 *  业务表统一约定：id(UUID)、org_id、site_id、created_at、created_by、updated_at、deleted_at（软删除）。
 *  金额一律以「分」存整数（本单讲师数据无金额字段，若后续涉及课酬仍按分存整数）。
 *  页面不展示任何讲师联系方式，故模型中不含电话/邮箱/手机号字段。
 */

export type InstructorType = "member" | "external" | "employee";

export type InstructorStatus = "active" | "disabled";

export type ContactEmploymentStatus = "active" | "resigned";

/** 授课历史条目（讲师详情侧栏：课程、课期、评分）。 */
export interface TeachingRecord {
  id: string;
  courseName: string;
  term: string;
  rating: number;
}

export interface Instructor {
  id: string;
  orgId: string;
  siteId: string;
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  deletedAt: string | null;
  displayName: string;
  title: string;
  type: InstructorType;
  company: string;
  /** 会员讲师对应的 CRM 联系人 id；非会员讲师为 null。 */
  contactId: string | null;
  skillTags: string[];
  courseCount: number;
  avgRating: number;
  showCompanyCard: boolean;
  status: InstructorStatus;
  avatar: string;
  intro: string;
  /** 讲师同意确认附件文件名；未上传为 null。 */
  consentAttachment: string | null;
  history: TeachingRecord[];
}

/** CRM 联系人（来自 S2-CRM 工单，本单用 mock 数据桩）。 */
export interface CrmContact {
  id: string;
  name: string;
  company: string;
  employmentStatus: ContactEmploymentStatus;
}

export interface InstructorListQuery {
  type?: InstructorType | "";
  status?: InstructorStatus | "";
  keyword?: string;
}

export interface InstructorFormValues {
  type: InstructorType;
  /** 会员讲师：选中的 CRM 联系人 id。 */
  contactId: string;
  displayName: string;
  title: string;
  company: string;
  skillTags: string[];
  showCompanyCard: boolean;
  avatar: string;
  intro: string;
  consentAttachment: string | null;
}

export interface FormErrors {
  displayName?: string;
  contactId?: string;
  intro?: string;
  skillTags?: string;
  consentAttachment?: string;
}
