/** 新建/编辑讲师抽屉：会员讲师走 CRM 选择器，外部专家与客户员工手动填写展示名。 */
import { useEffect, useMemo, useRef, useState } from "react";
import { Button, Input, MessagePlugin, Select, Switch, Tag, Textarea } from "tdesign-react";
import {
  createInstructor,
  searchCrmContacts,
  updateInstructor
} from "../api/instructorApi";
import {
  INSTRUCTOR_TYPE_OPTIONS,
  INTRO_MAX_LENGTH,
  SKILL_TAG_MAX,
  SKILL_TAG_OPTIONS
} from "../domain/constants";
import { isFormValid, validateInstructorForm } from "../domain/validation";
import type { CrmContact, FormErrors, Instructor, InstructorFormValues, InstructorType } from "../domain/types";
import { AvatarUpload } from "./AvatarUpload";
import { CrmContactSelector } from "./CrmContactSelector";

export interface InstructorFormDrawerProps {
  visible: boolean;
  mode: "create" | "edit";
  instructor: Instructor | null;
  /** 新建时的初始值（演示场景使用），编辑时忽略。 */
  initialValues?: Partial<InstructorFormValues>;
  onClose: () => void;
  onSaved: (instructor: Instructor) => void;
}

const EMPTY_VALUES: InstructorFormValues = {
  type: "member",
  contactId: "",
  displayName: "",
  title: "",
  company: "",
  skillTags: [],
  showCompanyCard: false,
  avatar: "",
  intro: "",
  consentAttachment: null
};

function toValues(instructor: Instructor): InstructorFormValues {
  return {
    type: instructor.type,
    contactId: instructor.contactId ?? "",
    displayName: instructor.displayName,
    title: instructor.title,
    company: instructor.company,
    skillTags: [...instructor.skillTags],
    showCompanyCard: instructor.showCompanyCard,
    avatar: instructor.avatar,
    intro: instructor.intro,
    consentAttachment: instructor.consentAttachment
  };
}

export function InstructorFormDrawer({
  visible,
  mode,
  instructor,
  initialValues,
  onClose,
  onSaved
}: InstructorFormDrawerProps) {
  const [values, setValues] = useState<InstructorFormValues>(EMPTY_VALUES);
  const [submitting, setSubmitting] = useState(false);
  const [contacts, setContacts] = useState<CrmContact[]>([]);
  const consentInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!visible) return;
    if (instructor && mode === "edit") {
      setValues(toValues(instructor));
    } else {
      setValues({ ...EMPTY_VALUES, ...(initialValues ?? {}) });
    }
    setSubmitting(false);
    void searchCrmContacts("").then(setContacts);
  }, [visible, instructor, mode, initialValues]);

  const skillTagOptions = useMemo(
    () => SKILL_TAG_OPTIONS.map((tag) => ({ label: tag, value: tag })),
    []
  );

  const validationErrors: FormErrors = useMemo(
    () => validateInstructorForm(values, contacts),
    [values, contacts]
  );

  const canSave = isFormValid(validationErrors);

  function patch(partial: Partial<InstructorFormValues>) {
    setValues((prev) => ({ ...prev, ...partial }));
  }

  function handleTypeChange(type: string) {
    const nextType = type as InstructorType;
    if (nextType === "member") {
      patch({ type: nextType, contactId: "", company: "", displayName: "" });
    } else {
      patch({ type: nextType, contactId: "", company: "" });
    }
  }

  async function handleSave() {
    if (!canSave || submitting) return;
    setSubmitting(true);
    try {
      const saved =
        mode === "edit" && instructor
          ? await updateInstructor(instructor.id, values)
          : await createInstructor(values);
      if (!saved) {
        await MessagePlugin.error("保存失败，请重试");
        return;
      }
      await MessagePlugin.success(mode === "edit" ? "讲师已更新" : "讲师已创建");
      onSaved(saved);
    } catch {
      await MessagePlugin.error("保存失败，请重试");
    } finally {
      setSubmitting(false);
    }
  }

  if (!visible) return null;

  return (
    <div className="instructor-drawer" data-testid="instructor-drawer">
      <div className="instructor-drawer__panel" role="dialog" aria-label="讲师信息">
        <header className="instructor-drawer__header">
          <h2 data-testid="drawer-title">{mode === "edit" ? "编辑讲师" : "新建讲师"}</h2>
        </header>

        <div className="instructor-drawer__body">
          <div className="form-item">
            <label className="form-item__label" >
              类型 <span className="required">*</span>
            </label>
            <div data-testid="field-type">
              <Select
                value={values.type}
                options={INSTRUCTOR_TYPE_OPTIONS}
                onChange={(value) => handleTypeChange(String(value))}
              />
            </div>
          </div>

          {values.type === "member" ? (
            <div className="form-item">
              <label className="form-item__label" >
                联系人（从 CRM 选择） <span className="required">*</span>
              </label>
              <CrmContactSelector
                value={values.contactId}
                onChange={(contact) =>
                  patch({
                    contactId: contact.id,
                    displayName: contact.name,
                    company: contact.company
                  })
                }
              />
              {validationErrors.contactId ? (
                <p className="form-item__error" data-testid="error-contact">
                  {validationErrors.contactId}
                </p>
              ) : null}
            </div>
          ) : (
            <div className="form-item">
              <label className="form-item__label" >
                展示名 <span className="required">*</span>
              </label>
              <Input
                data-testid="field-display-name"
                value={values.displayName}
                placeholder="请输入展示名"
                onChange={(value) => patch({ displayName: String(value) })}
              />
              {validationErrors.displayName ? (
                <p className="form-item__error" data-testid="error-display-name">
                  {validationErrors.displayName}
                </p>
              ) : null}
            </div>
          )}

          <div className="form-item">
            <label className="form-item__label" >
              头衔
            </label>
            <Input
              data-testid="field-title"
              value={values.title}
              placeholder="如：高级战略顾问"
              onChange={(value) => patch({ title: String(value) })}
            />
          </div>

          {values.type === "member" ? (
            <div className="form-item">
              <label className="form-item__label" >
                所在企业
              </label>
              <Input
                data-testid="field-company"
                value={values.company}
                placeholder="选择联系人后自动带出"
                disabled
              />
            </div>
          ) : null}

          <div className="form-item">
            <span className="form-item__label">头像</span>
            <AvatarUpload
              value={values.avatar}
              name={values.displayName}
              onChange={(dataUrl) => patch({ avatar: dataUrl })}
            />
          </div>

          <div className="form-item">
            <label className="form-item__label" >
              简介（不超过 800 字）
            </label>
            <Textarea
              data-testid="field-intro"
              value={values.intro}
              maxlength={INTRO_MAX_LENGTH}
              autosize={{ minRows: 4, maxRows: 8 }}
              placeholder="请输入讲师简介"
              onChange={(value) => patch({ intro: String(value) })}
            />
            {validationErrors.intro ? (
              <p className="form-item__error" data-testid="error-intro">
                {validationErrors.intro}
              </p>
            ) : null}
          </div>

          <div className="form-item">
            <label className="form-item__label" >
              擅长标签（最多 5 个）
            </label>
            <div data-testid="field-skill-tags">
              <Select
                multiple
                max={SKILL_TAG_MAX}
                value={values.skillTags}
                options={skillTagOptions}
                placeholder="请选择擅长标签"
                onChange={(value) =>
                  patch({ skillTags: Array.isArray(value) ? value.map(String) : [] })
                }
              />
            </div>
            {validationErrors.skillTags ? (
              <p className="form-item__error" data-testid="error-skill-tags">
                {validationErrors.skillTags}
              </p>
            ) : null}
          </div>

          <div className="form-item form-item--switch">
            <div className="form-item__label-row">
              <span className="form-item__label">展示企业能力卡</span>
              <Switch
                data-testid="field-show-company-card"
                value={values.showCompanyCard}
                onChange={(value) => patch({ showCompanyCard: Boolean(value) })}
              />
            </div>
            {values.showCompanyCard ? (
              <div className="consent-upload">
                <Button
                  data-testid="btn-consent-upload"
                  theme="primary"
                  variant="outline"
                  size="small"
                  onClick={() => consentInputRef.current?.click()}
                >
                  上传讲师同意确认附件
                </Button>
                {values.consentAttachment ? (
                  <Tag
                    data-testid="consent-file-tag"
                    theme="success"
                    variant="light"
                    onClose={() => patch({ consentAttachment: null })}
                  >
                    {values.consentAttachment}
                  </Tag>
                ) : (
                  <span className="consent-upload__required" data-testid="consent-required-hint">
                    开启后必须上传附件，否则无法保存
                  </span>
                )}
                <input
                  ref={consentInputRef}
                  data-testid="consent-file-input"
                  type="file"
                  hidden
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) patch({ consentAttachment: file.name });
                    event.target.value = "";
                  }}
                />
              </div>
            ) : null}
            {validationErrors.consentAttachment ? (
              <p className="form-item__error" data-testid="error-consent">
                {validationErrors.consentAttachment}
              </p>
            ) : null}
          </div>
        </div>

        <footer className="instructor-drawer__footer">
          <Button data-testid="btn-drawer-cancel" variant="outline" onClick={onClose}>
            取消
          </Button>
          <Button
            data-testid="btn-drawer-save"
            theme="primary"
            disabled={!canSave}
            loading={submitting}
            onClick={() => void handleSave()}
          >
            保存
          </Button>
        </footer>
      </div>
    </div>
  );
}
