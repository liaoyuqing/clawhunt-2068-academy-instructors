import { INTRO_MAX_LENGTH, SKILL_TAG_MAX } from "./constants";
import type { CrmContact, FormErrors, InstructorFormValues } from "./types";

/** 计算表单错误。返回空对象表示可保存。 */
export function validateInstructorForm(
  values: InstructorFormValues,
  contacts: CrmContact[]
): FormErrors {
  const errors: FormErrors = {};

  if (values.type === "member") {
    if (!values.contactId) {
      errors.contactId = "请从 CRM 选择联系人";
    } else {
      const contact = contacts.find((item) => item.id === values.contactId);
      if (!contact) {
        errors.contactId = "所选联系人不存在，请重新选择";
      } else if (contact.employmentStatus === "resigned") {
        errors.contactId = "已离职联系人不可选择";
      }
    }
    if (!values.displayName.trim()) {
      errors.displayName = "请选择联系人并带出展示名";
    }
  } else if (!values.displayName.trim()) {
    errors.displayName = "请填写展示名";
  }

  if (values.intro.length > INTRO_MAX_LENGTH) {
    errors.intro = "简介不能超过 800 字";
  }
  if (values.skillTags.length > SKILL_TAG_MAX) {
    errors.skillTags = "擅长标签最多选择 5 个";
  }
  if (values.showCompanyCard && !values.consentAttachment) {
    errors.consentAttachment = "开启展示企业能力卡时，必须上传讲师同意确认附件";
  }

  return errors;
}

export function isFormValid(errors: FormErrors): boolean {
  return Object.keys(errors).length === 0;
}
