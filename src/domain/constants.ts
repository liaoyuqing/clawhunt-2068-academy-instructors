import type { InstructorType, InstructorStatus } from "./types";

export const INSTRUCTOR_TYPE_LABELS: Record<InstructorType, string> = {
  member: "会员讲师",
  external: "外部专家",
  employee: "客户员工"
};

export const INSTRUCTOR_STATUS_LABELS: Record<InstructorStatus, string> = {
  active: "启用",
  disabled: "停用"
};

export const INSTRUCTOR_TYPE_OPTIONS = (
  Object.keys(INSTRUCTOR_TYPE_LABELS) as InstructorType[]
).map((value) => ({ value, label: INSTRUCTOR_TYPE_LABELS[value] }));

export const INSTRUCTOR_STATUS_OPTIONS = (
  Object.keys(INSTRUCTOR_STATUS_LABELS) as InstructorStatus[]
).map((value) => ({ value, label: INSTRUCTOR_STATUS_LABELS[value] }));

/** 擅长标签字典（字典多选，最多 5 个）。 */
export const SKILL_TAG_OPTIONS: string[] = [
  "战略管理",
  "组织发展",
  "财务财税",
  "市场营销",
  "供应链",
  "数字化转型",
  "人力资源",
  "研发创新",
  "合规风控",
  "精益生产"
];

export const SKILL_TAG_MAX = 5;
export const INTRO_MAX_LENGTH = 800;
