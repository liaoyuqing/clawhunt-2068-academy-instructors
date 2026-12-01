import { describe, expect, it } from "vitest";
import { computeSquareCrop } from "../src/domain/avatar";
import { INTRO_MAX_LENGTH, SKILL_TAG_MAX } from "../src/domain/constants";
import { isFormValid, validateInstructorForm } from "../src/domain/validation";
import type { CrmContact, InstructorFormValues } from "../src/domain/types";

const CONTACTS: CrmContact[] = [
  { id: "crm-001", name: "陈立群", company: "星辰智造", employmentStatus: "active" },
  { id: "crm-002", name: "周牧之", company: "云岚物流", employmentStatus: "resigned" }
];

const baseValues: InstructorFormValues = {
  type: "external",
  contactId: "",
  displayName: "周牧之",
  title: "外部专家",
  company: "",
  skillTags: [],
  showCompanyCard: false,
  avatar: "",
  intro: "",
  consentAttachment: null
};

describe("computeSquareCrop（头像 1:1 裁剪）", () => {
  it("宽图按高度居中裁切", () => {
    expect(computeSquareCrop(400, 200)).toEqual({ x: 100, y: 0, size: 200 });
  });

  it("高图按宽度居中裁切", () => {
    expect(computeSquareCrop(200, 400)).toEqual({ x: 0, y: 100, size: 200 });
  });

  it("正方形原样返回", () => {
    expect(computeSquareCrop(256, 256)).toEqual({ x: 0, y: 0, size: 256 });
  });

  it("非法尺寸返回空裁切", () => {
    expect(computeSquareCrop(0, 100)).toEqual({ x: 0, y: 0, size: 0 });
    expect(computeSquareCrop(-1, 100)).toEqual({ x: 0, y: 0, size: 0 });
  });
});

describe("validateInstructorForm", () => {
  it("外部专家只需展示名", () => {
    expect(validateInstructorForm(baseValues, CONTACTS)).toEqual({});
    expect(isFormValid(validateInstructorForm(baseValues, CONTACTS))).toBe(true);
  });

  it("外部专家缺少展示名时报错", () => {
    const errors = validateInstructorForm({ ...baseValues, displayName: "" }, CONTACTS);
    expect(errors.displayName).toBeTruthy();
    expect(isFormValid(errors)).toBe(false);
  });

  it("会员讲师未选择联系人时报错", () => {
    const errors = validateInstructorForm(
      { ...baseValues, type: "member", contactId: "", displayName: "" },
      CONTACTS
    );
    expect(errors.contactId).toBe("请从 CRM 选择联系人");
    expect(errors.displayName).toBeTruthy();
  });

  it("已离职联系人不可选择", () => {
    const errors = validateInstructorForm(
      { ...baseValues, type: "member", contactId: "crm-002", displayName: "周牧之" },
      CONTACTS
    );
    expect(errors.contactId).toBe("已离职联系人不可选择");
  });

  it("简介超过 800 字报错", () => {
    const errors = validateInstructorForm(
      { ...baseValues, intro: "字".repeat(INTRO_MAX_LENGTH + 1) },
      CONTACTS
    );
    expect(errors.intro).toBe("简介不能超过 800 字");
  });

  it("擅长标签超过 5 个报错", () => {
    const errors = validateInstructorForm(
      { ...baseValues, skillTags: Array.from({ length: SKILL_TAG_MAX + 1 }, (_, i) => "标签" + i) },
      CONTACTS
    );
    expect(errors.skillTags).toBe("擅长标签最多选择 5 个");
  });

  it("开启展示企业能力卡但未上传附件时报错", () => {
    const errors = validateInstructorForm(
      { ...baseValues, showCompanyCard: true, consentAttachment: null },
      CONTACTS
    );
    expect(errors.consentAttachment).toContain("必须上传讲师同意确认附件");
    expect(isFormValid(errors)).toBe(false);
  });

  it("开启展示企业能力卡且已上传附件时可保存", () => {
    const errors = validateInstructorForm(
      { ...baseValues, showCompanyCard: true, consentAttachment: "同意书.pdf" },
      CONTACTS
    );
    expect(isFormValid(errors)).toBe(true);
  });
});
