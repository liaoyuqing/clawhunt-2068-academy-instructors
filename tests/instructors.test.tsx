import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { InstructorLibraryPage } from "../src/pages/InstructorLibraryPage";

function testidEl(id: string): HTMLElement {
  const el = document.querySelector(`[data-testid="${id}"]`);
  if (!el) throw new Error(`Missing element with data-testid=${id}`);
  return el as HTMLElement;
}

/** TDesign Input/Textarea 把 data-testid 放在外层包裹上，取内层可聚焦元素。 */
function innerField(id: string): HTMLElement {
  const el = testidEl(id);
  return (el.querySelector("input, textarea") ?? el) as HTMLElement;
}

/** TDesign Select 不转发 data-testid，取触发器（内层 input 才能展开下拉）。 */
function selectTrigger(id: string): HTMLElement {
  const el = testidEl(id);
  return (el.querySelector(".t-select input") ?? el.querySelector(".t-select") ?? el) as HTMLElement;
}

function selectOptions(): HTMLElement[] {
  return Array.from(document.querySelectorAll(".t-select-option"));
}

function switchEl(id: string): HTMLElement {
  return testidEl(id);
}

function isChecked(id: string): boolean {
  const el = switchEl(id);
  return el.className.includes("t-is-checked") || el.getAttribute("aria-checked") === "true";
}

function isDisabled(locator: HTMLElement): boolean {
  const className = locator.getAttribute("class") ?? "";
  const attr = locator.getAttribute("disabled");
  const aria = locator.getAttribute("aria-disabled");
  return className.includes("t-is-disabled") || attr !== null || aria === "true";
}

function setDemoScenario(demo: string) {
  window.history.replaceState({}, "", "/?demo=" + demo);
}

async function waitForTable() {
  await screen.findByTestId("instructor-table");
  await waitFor(() => expect(screen.getAllByTestId(/^btn-edit-/).length).toBeGreaterThan(0));
}

beforeEach(() => {
  window.history.replaceState({}, "", "/");
});

afterEach(() => {
  cleanup();
});

describe("讲师库列表与筛选", () => {
  it("渲染列表全部列并显示讲师数据", async () => {
    render(<InstructorLibraryPage />);
    await waitForTable();

    for (const header of ["头像", "展示名", "头衔", "类型", "所在企业", "擅长标签", "授课门数", "平均评分", "展示企业能力卡", "状态", "操作"]) {
      expect(screen.getAllByText(header).length).toBeGreaterThan(0);
    }
    expect(screen.getByText("陈立群")).toBeInTheDocument();
    expect(screen.getByText("星辰智造")).toBeInTheDocument();
    expect(screen.getByTestId("status-tag-ins-0005")).toHaveTextContent("停用");
  });

  it("按类型筛选只返回对应类型的讲师", async () => {
    const user = userEvent.setup();
    render(<InstructorLibraryPage />);
    await waitForTable();

    await user.click(selectTrigger("filter-type"));
    const option = selectOptions().find((el) => el.textContent?.includes("会员讲师"));
    await user.click(option!);

    await waitFor(() => expect(screen.getAllByTestId(/^btn-edit-/).length).toBe(3));
    expect(screen.getByText("陈立群")).toBeInTheDocument();
    expect(screen.queryByText("周牧之")).not.toBeInTheDocument();
  });

  it("按关键词筛选讲师", async () => {
    const user = userEvent.setup();
    render(<InstructorLibraryPage />);
    await waitForTable();

    await user.type(innerField("filter-keyword"), "陈立群");
    await user.click(screen.getByTestId("btn-search"));

    await waitFor(() => expect(screen.getAllByTestId(/^btn-edit-/).length).toBe(1));
    expect(screen.getByText("陈立群")).toBeInTheDocument();
  });

  it("点击行后详情侧栏展示授课历史", async () => {
    render(<InstructorLibraryPage />);
    await waitForTable();

    fireEvent.click(screen.getByTestId("instructor-table").querySelector("tbody tr")!);

    await waitFor(() => expect(screen.getByTestId("detail-display-name")).toBeInTheDocument());
    expect(screen.getByTestId("detail-course-count")).toBeInTheDocument();
    expect(screen.getByTestId("teaching-history-table")).toBeInTheDocument();
  });

  it("页面不展示任何讲师联系方式", async () => {
    render(<InstructorLibraryPage />);
    await waitForTable();
    const text = document.body.textContent ?? "";
    expect(text).not.toMatch(/1[3-9]\d{9}/);
    expect(text).not.toMatch(/\S+@\S+\.\S+/);
    expect(screen.queryByText(/电话|手机号|邮箱|联系方式/)).not.toBeInTheDocument();
  });
});

describe("AC1 会员讲师与外部专家两种表单形态", () => {
  it("会员讲师形态显示「从 CRM 选择联系人」搜索选择器", async () => {
    setDemoScenario("member-form");
    render(<InstructorLibraryPage />);

    await screen.findByTestId("crm-contact-selector");
    expect(screen.getByTestId("crm-search-input")).toBeInTheDocument();
    expect(screen.getByTestId("crm-contact-list")).toBeInTheDocument();
    expect(screen.queryByTestId("field-display-name")).not.toBeInTheDocument();
    expect(screen.getByTestId("field-company")).toBeInTheDocument();
    expect(innerField("field-company")).toBeDisabled();
  });

  it("外部专家形态手动填写展示名，不显示 CRM 选择器", async () => {
    setDemoScenario("external-form");
    render(<InstructorLibraryPage />);

    await screen.findByTestId("field-display-name");
    expect(screen.queryByTestId("crm-contact-selector")).not.toBeInTheDocument();
    expect(screen.queryByTestId("field-company")).not.toBeInTheDocument();
  });

  it("手动新建时可在两种形态之间切换", async () => {
    const user = userEvent.setup();
    render(<InstructorLibraryPage />);
    await waitForTable();

    await user.click(screen.getByTestId("btn-create-instructor"));
    await screen.findByTestId("crm-contact-selector");

    await user.click(selectTrigger("field-type"));
    const option = selectOptions().find((el) => el.textContent?.includes("外部专家"));
    await user.click(option!);

    await waitFor(() => expect(screen.getByTestId("field-display-name")).toBeInTheDocument());
    expect(screen.queryByTestId("crm-contact-selector")).not.toBeInTheDocument();
  });
});

describe("AC2 开启展示企业能力卡但未上传附件时保存不可用", () => {
  it("开关打开且无附件时保存按钮禁用，并给出提示", async () => {
    setDemoScenario("card-switch");
    render(<InstructorLibraryPage />);

    await screen.findByTestId("field-show-company-card");
    await waitFor(() => expect(isChecked("field-show-company-card")).toBe(true));

    await waitFor(() => expect(isDisabled(screen.getByTestId("btn-drawer-save"))).toBe(true));
    expect(screen.getByTestId("error-consent")).toHaveTextContent("必须上传讲师同意确认附件");
    expect(screen.getByTestId("consent-required-hint")).toBeInTheDocument();
  });

  it("上传附件后保存按钮恢复可用", async () => {
    setDemoScenario("card-switch");
    render(<InstructorLibraryPage />);

    await screen.findByTestId("field-show-company-card");
    await waitFor(() => expect(isChecked("field-show-company-card")).toBe(true));

    const file = new File(["同意书内容"], "讲师同意确认书-演示.pdf", { type: "application/pdf" });
    fireEvent.change(screen.getByTestId("consent-file-input"), { target: { files: [file] } });

    await screen.findByTestId("consent-file-tag");
    await waitFor(() => expect(isDisabled(screen.getByTestId("btn-drawer-save"))).toBe(false));
  });

  it("关闭开关后无需附件即可保存（外部专家）", async () => {
    const user = userEvent.setup();
    setDemoScenario("external-form");
    render(<InstructorLibraryPage />);

    await screen.findByTestId("field-display-name");
    await user.type(innerField("field-display-name"), "演示讲师");

    await waitFor(() => expect(isDisabled(screen.getByTestId("btn-drawer-save"))).toBe(false));
  });
});

describe("AC3 已离职联系人在选择器中显示为禁用", () => {
  it("已离职联系人的选择按钮为禁用态并标注已离职", async () => {
    setDemoScenario("resigned-disabled");
    render(<InstructorLibraryPage />);

    await screen.findByTestId("crm-contact-selector");
    await screen.findByTestId("crm-contact-crm-002");

    const resignedItem = screen.getByTestId("crm-contact-crm-002");
    expect(resignedItem.getAttribute("data-resigned")).toBe("true");
    expect(screen.getByTestId("crm-tag-crm-002")).toHaveTextContent("已离职");

    expect(isDisabled(screen.getByTestId("crm-select-crm-002"))).toBe(true);
    expect(isDisabled(screen.getByTestId("crm-select-crm-001"))).toBe(false);
  });

  it("点击已离职联系人不会选中，点击在职联系人自动带出企业", async () => {
    const user = userEvent.setup();
    setDemoScenario("resigned-disabled");
    render(<InstructorLibraryPage />);

    await screen.findByTestId("crm-contact-selector");
    await screen.findByTestId("crm-select-crm-001");

    await user.click(screen.getByTestId("crm-select-crm-002"));
    expect(screen.getByTestId("crm-contact-crm-002").getAttribute("data-selected")).toBe("false");

    await user.click(screen.getByTestId("crm-select-crm-001"));
    await waitFor(() =>
      expect(screen.getByTestId("crm-contact-crm-001").getAttribute("data-selected")).toBe("true")
    );
    expect((innerField("field-company") as HTMLInputElement).value).toBe("星辰智造");
    expect(screen.queryByTestId("field-display-name")).not.toBeInTheDocument();
  });

  it("搜索已离职联系人时仍显示并禁用", async () => {
    const user = userEvent.setup();
    setDemoScenario("resigned-disabled");
    render(<InstructorLibraryPage />);

    await screen.findByTestId("crm-search-input");
    await user.type(innerField("crm-search-input"), "周牧之");

    await screen.findByTestId("crm-contact-crm-002");
    await waitFor(() => expect(screen.queryByTestId("crm-contact-crm-001")).not.toBeInTheDocument());
    expect(isDisabled(screen.getByTestId("crm-select-crm-002"))).toBe(true);
  });
});

describe("表单规则", () => {
  it("简介超过 800 字时保存禁用", async () => {
    setDemoScenario("intro-too-long");
    render(<InstructorLibraryPage />);

    await screen.findByTestId("field-display-name");
    await waitFor(() => expect(screen.getByTestId("error-intro")).toBeInTheDocument());
    expect(screen.getByTestId("error-intro")).toHaveTextContent("简介不能超过 800 字");
    await waitFor(() => expect(isDisabled(screen.getByTestId("btn-drawer-save"))).toBe(true));
  });

  it("擅长标签最多选择 5 个", async () => {
    const user = userEvent.setup();
    setDemoScenario("external-form");
    render(<InstructorLibraryPage />);

    await screen.findByTestId("field-display-name");
    await user.type(innerField("field-display-name"), "演示讲师");

    await user.click(selectTrigger("field-skill-tags"));
    await waitFor(() => expect(selectOptions().length).toBeGreaterThan(5));
    for (let i = 0; i < 5; i += 1) {
      const enabled = selectOptions().filter((el) => !isDisabled(el));
      await user.click(enabled[i]);
    }
    await waitFor(() => expect(isDisabled(screen.getByTestId("btn-drawer-save"))).toBe(false));

    // 达到上限后，剩余选项被禁用，无法超过 5 个。
    await waitFor(() => {
      const disabled = selectOptions().filter(isDisabled);
      expect(disabled.length).toBeGreaterThan(0);
    });
  });

  it("保存会员讲师后出现在列表中", async () => {
    const user = userEvent.setup();
    setDemoScenario("resigned-disabled");
    render(<InstructorLibraryPage />);

    await screen.findByTestId("crm-contact-selector");
    await screen.findByTestId("crm-select-crm-003");
    await user.click(screen.getByTestId("crm-select-crm-003"));
    await user.type(innerField("field-title"), "产业顾问");

    await waitFor(() => expect(isDisabled(screen.getByTestId("btn-drawer-save"))).toBe(false));
    await user.click(screen.getByTestId("btn-drawer-save"));

    await waitFor(() =>
      expect(screen.getByTestId("instructor-table").textContent).toContain("苏晚晴")
    );
  });
});
