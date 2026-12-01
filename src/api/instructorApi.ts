/**
 * 讲师库页接口层。本单不连数据库，全部以 mock 实现（接口桩先行）。
 * 对接点说明：S2-CRM（联系人）、S2-IAM（身份与数据范围）、S2-WB（工作台前端框架）
 * 均为其它工单交付，本单用本地 mock 数据桩替代，接入真实服务时替换本文件即可。
 */
import type { CrmContact, Instructor, InstructorFormValues, InstructorListQuery, InstructorStatus } from "../domain/types";
import { MOCK_CRM_CONTACTS, MOCK_INSTRUCTORS, ORG_ID, SITE_ID, CURRENT_USER } from "./mockData";

function delay<T>(value: T, ms = 120): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

let store: Instructor[] = MOCK_INSTRUCTORS.map((item) => ({ ...item, history: [...item.history] }));

function clone(item: Instructor): Instructor {
  return { ...item, skillTags: [...item.skillTags], history: [...item.history] };
}

function matches(item: Instructor, query: InstructorListQuery): boolean {
  if (query.type && item.type !== query.type) return false;
  if (query.status && item.status !== query.status) return false;
  const keyword = query.keyword?.trim().toLowerCase() ?? "";
  if (!keyword) return true;
  return (
    item.displayName.toLowerCase().includes(keyword) ||
    item.title.toLowerCase().includes(keyword) ||
    item.company.toLowerCase().includes(keyword) ||
    item.skillTags.some((tag) => tag.toLowerCase().includes(keyword))
  );
}

export function listInstructors(query: InstructorListQuery = {}): Promise<Instructor[]> {
  const result = store.filter((item) => !item.deletedAt && matches(item, query)).map(clone);
  return delay(result);
}

export function getInstructor(id: string): Promise<Instructor | null> {
  const found = store.find((item) => item.id === id && !item.deletedAt);
  return delay(found ? clone(found) : null);
}

export function createInstructor(values: InstructorFormValues): Promise<Instructor> {
  const nowIso = new Date().toISOString();
  const created: Instructor = {
    id: `ins-${String(store.length + 1).padStart(4, "0")}-${Date.now().toString(36)}`,
    orgId: ORG_ID,
    siteId: SITE_ID,
    createdAt: nowIso,
    createdBy: CURRENT_USER,
    updatedAt: nowIso,
    deletedAt: null,
    displayName: values.displayName,
    title: values.title,
    type: values.type,
    contactId: values.type === "member" ? values.contactId : null,
    company: values.type === "member" ? values.company : "",
    skillTags: [...values.skillTags],
    courseCount: 0,
    avgRating: 0,
    showCompanyCard: values.showCompanyCard,
    status: "active",
    avatar: values.avatar,
    intro: values.intro,
    consentAttachment: values.consentAttachment,
    history: []
  };
  store = [created, ...store];
  return delay(clone(created), 200);
}

export function updateInstructor(id: string, values: InstructorFormValues): Promise<Instructor | null> {
  const index = store.findIndex((item) => item.id === id && !item.deletedAt);
  if (index < 0) return delay(null);
  const updated: Instructor = {
    ...store[index],
    displayName: values.displayName,
    title: values.title,
    type: values.type,
    contactId: values.type === "member" ? values.contactId : null,
    company: values.type === "member" ? values.company : "",
    skillTags: [...values.skillTags],
    showCompanyCard: values.showCompanyCard,
    avatar: values.avatar,
    intro: values.intro,
    consentAttachment: values.consentAttachment,
    updatedAt: new Date().toISOString()
  };
  store[index] = updated;
  return delay(clone(updated), 200);
}

export function setInstructorStatus(id: string, status: InstructorStatus): Promise<Instructor | null> {
  const index = store.findIndex((item) => item.id === id && !item.deletedAt);
  if (index < 0) return delay(null);
  store[index] = { ...store[index], status, updatedAt: new Date().toISOString() };
  return delay(clone(store[index]), 150);
}

/** 按姓名或企业搜索 CRM 联系人（S2-CRM 接口桩）。 */
export function searchCrmContacts(keyword: string): Promise<CrmContact[]> {
  const kw = keyword.trim().toLowerCase();
  const result = kw
    ? MOCK_CRM_CONTACTS.filter(
        (item) => item.name.toLowerCase().includes(kw) || item.company.toLowerCase().includes(kw)
      )
    : MOCK_CRM_CONTACTS;
  return delay(result, 150);
}

export function getCrmContact(id: string): Promise<CrmContact | null> {
  return delay(MOCK_CRM_CONTACTS.find((item) => item.id === id) ?? null, 80);
}
