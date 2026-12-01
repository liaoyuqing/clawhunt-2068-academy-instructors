/** 讲师库页 /academy/instructors：列表、筛选、新建/编辑抽屉、讲师详情侧栏。 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { Button, Input, MessagePlugin, PrimaryTableCellParams, PrimaryTableCol, Select, Table, Tag } from "tdesign-react";
import {
  listInstructors,
  setInstructorStatus
} from "../api/instructorApi";
import {
  INSTRUCTOR_STATUS_LABELS,
  INSTRUCTOR_STATUS_OPTIONS,
  INSTRUCTOR_TYPE_LABELS,
  INSTRUCTOR_TYPE_OPTIONS
} from "../domain/constants";
import type { Instructor, InstructorListQuery, InstructorStatus, InstructorType } from "../domain/types";
import { AvatarImage } from "../components/AvatarImage";
import { InstructorDetailSidebar } from "../components/InstructorDetailSidebar";
import { InstructorFormDrawer } from "../components/InstructorFormDrawer";

const TYPE_THEME: Record<InstructorType, "primary" | "success" | "warning"> = {
  member: "primary",
  external: "success",
  employee: "warning"
};

interface DrawerState {
  visible: boolean;
  mode: "create" | "edit";
  instructor: Instructor | null;
}

/** 演示场景（截图取证用）：通过 URL 查询参数预置抽屉状态，仍是真实运行的应用。 */
const DEMO_SCENARIOS: Record<
  string,
  { type: InstructorType; displayName?: string; showCompanyCard?: boolean; intro?: string }
> = {
  "member-form": { type: "member" },
  "external-form": { type: "external" },
  "card-switch": { type: "external", displayName: "演示讲师", showCompanyCard: true },
  "resigned-disabled": { type: "member" },
  "intro-too-long": { type: "external", displayName: "演示讲师", intro: "字".repeat(801) }
};

type TableRow = Instructor & { key: string };

function readDemoScenario(): string {
  if (typeof window === "undefined") return "";
  const params = new URLSearchParams(window.location.search);
  return params.get("demo") ?? "";
}

export function InstructorLibraryPage() {
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState<InstructorListQuery>({ type: "", status: "", keyword: "" });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [drawer, setDrawer] = useState<DrawerState>({
    visible: false,
    mode: "create",
    instructor: null
  });
  const [drawerKey, setDrawerKey] = useState("default");
  const demoKey = useMemo(() => readDemoScenario(), []);
  const demoPreset = demoKey ? DEMO_SCENARIOS[demoKey] : undefined;

  const load = useCallback(async (nextQuery: InstructorListQuery) => {
    setLoading(true);
    const data = await listInstructors(nextQuery);
    setInstructors(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load(query);
  }, [load, query]);

  // 演示场景：进入页面时直接打开抽屉并预置状态，便于截图取证。
  useEffect(() => {
    if (!demoKey || !DEMO_SCENARIOS[demoKey]) return;
    setDrawerKey(demoKey);
    setDrawer({ visible: true, mode: "create", instructor: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selected = useMemo(
    () => instructors.find((item) => item.id === selectedId) ?? null,
    [instructors, selectedId]
  );

  function openCreate() {
    setDrawerKey("create-" + Date.now());
    setDrawer({ visible: true, mode: "create", instructor: null });
  }

  function openEdit(instructor: Instructor) {
    setDrawerKey("edit-" + instructor.id + "-" + Date.now());
    setDrawer({ visible: true, mode: "edit", instructor });
  }

  function closeDrawer() {
    setDrawer({ visible: false, mode: "create", instructor: null });
  }

  async function handleSaved(saved: Instructor) {
    setInstructors((prev) => [saved, ...prev.filter((item) => item.id !== saved.id)]);
    closeDrawer();
  }

  async function handleToggleStatus(instructor: Instructor) {
    const nextStatus: InstructorStatus = instructor.status === "active" ? "disabled" : "active";
    const updated = await setInstructorStatus(instructor.id, nextStatus);
    if (!updated) {
      await MessagePlugin.error("操作失败，请重试");
      return;
    }
    setInstructors((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    await MessagePlugin.success(nextStatus === "disabled" ? "讲师已停用" : "讲师已启用");
  }

  const columns: PrimaryTableCol<TableRow>[] = [
    {
      colKey: "avatar",
      title: "头像",
      width: 72,
      cell: (props: PrimaryTableCellParams<TableRow>) => (
        <AvatarImage src={props.row.avatar} name={props.row.displayName} size={40} />
      )
    },
    { colKey: "displayName", title: "展示名", width: 90 },
    { colKey: "title", title: "头衔", width: 150 },
    {
      colKey: "type",
      title: "类型",
      width: 100,
      cell: (props: PrimaryTableCellParams<TableRow>) => (
        <Tag
          data-testid={"type-tag-" + props.row.id}
          theme={TYPE_THEME[props.row.type]}
          variant="light"
          size="small"
        >
          {INSTRUCTOR_TYPE_LABELS[props.row.type]}
        </Tag>
      )
    },
    {
      colKey: "company",
      title: "所在企业",
      width: 120,
      cell: (props: PrimaryTableCellParams<TableRow>) => props.row.company || "—"
    },
    {
      colKey: "skillTags",
      title: "擅长标签",
      width: 170,
      cell: (props: PrimaryTableCellParams<TableRow>) =>
        props.row.skillTags.length ? props.row.skillTags.join("、") : "—"
    },
    { colKey: "courseCount", title: "授课门数", width: 90, align: "center" as const },
    {
      colKey: "avgRating",
      title: "平均评分",
      width: 90,
      align: "center" as const,
      cell: (props: PrimaryTableCellParams<TableRow>) => props.row.avgRating.toFixed(1)
    },
    {
      colKey: "showCompanyCard",
      title: "展示企业能力卡",
      width: 130,
      align: "center" as const,
      cell: (props: PrimaryTableCellParams<TableRow>) => (
        <Tag
          data-testid={"card-tag-" + props.row.id}
          theme={props.row.showCompanyCard ? "success" : "default"}
          variant="light"
          size="small"
        >
          {props.row.showCompanyCard ? "展示" : "不展示"}
        </Tag>
      )
    },
    {
      colKey: "status",
      title: "状态",
      width: 90,
      align: "center" as const,
      cell: (props: PrimaryTableCellParams<TableRow>) => (
        <Tag
          data-testid={"status-tag-" + props.row.id}
          theme={props.row.status === "active" ? "success" : "default"}
          variant="light"
          size="small"
        >
          {INSTRUCTOR_STATUS_LABELS[props.row.status]}
        </Tag>
      )
    },
    {
      colKey: "operation",
      title: "操作",
      width: 130,
      align: "center" as const,
      cell: (props: PrimaryTableCellParams<TableRow>) => (
        <div className="table-operations">
          <Button
            data-testid={"btn-edit-" + props.row.id}
            size="small"
            variant="text"
            theme="primary"
            onClick={(event) => {
              event.stopPropagation();
              openEdit(props.row);
            }}
          >
            编辑
          </Button>
          <Button
            data-testid={"btn-toggle-" + props.row.id}
            size="small"
            variant="text"
            theme={props.row.status === "active" ? "warning" : "success"}
            onClick={(event) => {
              event.stopPropagation();
              void handleToggleStatus(props.row);
            }}
          >
            {props.row.status === "active" ? "停用" : "启用"}
          </Button>
        </div>
      )
    }
  ];

  const tableData: TableRow[] = instructors.map((row) => ({ key: row.id, ...row }));

  return (
    <div className="page" data-testid="instructor-library-page">
      <header className="page__header">
        <div>
          <h1 data-testid="page-title">讲师库</h1>
          <p className="page__subtitle">会员空间平台 · 工作台学院 · 讲师库与会员讲师选择</p>
        </div>
        <Button data-testid="btn-create-instructor" theme="primary" onClick={openCreate}>
          新建讲师
        </Button>
      </header>

      <section className="filters" data-testid="filter-bar">
        <div className="filters__item">
          <span className="filters__label">类型</span>
          <div data-testid="filter-type">
            <Select
              value={query.type}
              options={[{ label: "全部类型", value: "" }, ...INSTRUCTOR_TYPE_OPTIONS]}
              onChange={(value) =>
                setQuery((prev) => ({ ...prev, type: String(value) as InstructorType | "" }))}
            />
          </div>
        </div>
        <div className="filters__item">
          <span className="filters__label">状态</span>
          <Select
            data-testid="filter-status"
            value={query.status}
            options={[{ label: "全部状态", value: "" }, ...INSTRUCTOR_STATUS_OPTIONS]}
            onChange={(value) =>
              setQuery((prev) => ({ ...prev, status: String(value) as InstructorStatus | "" }))
            }
          />
        </div>
        <div className="filters__item filters__item--keyword">
          <span className="filters__label">关键词</span>
          <Input
            data-testid="filter-keyword"
            value={query.keyword}
            placeholder="按展示名 / 头衔 / 企业 / 标签搜索"
            clearable
            onChange={(value) => setQuery((prev) => ({ ...prev, keyword: String(value) }))}
            onEnter={(value) => setQuery((prev) => ({ ...prev, keyword: String(value) }))}
          />
        </div>
        <div className="filters__actions">
          <Button data-testid="btn-search" theme="primary" variant="outline" onClick={() => void load(query)}>
            搜索
          </Button>
          <Button
            data-testid="btn-reset-filter"
            theme="default"
            variant="outline"
            onClick={() => setQuery({ type: "", status: "", keyword: "" })}
          >
            重置
          </Button>
        </div>
      </section>

      <div className="content">
        <section className="content__main">
          <div data-testid="instructor-table">
            <Table
              data={tableData}
              columns={columns}
              rowKey="key"
              loading={loading}
              hover
              bordered={false}
              pagination={{ total: instructors.length, pageSize: 10, showJumper: false }}
              empty="暂无讲师数据"
              onRowClick={(rowParams) => {
                setSelectedId(rowParams.row.id);
              }}
            />
          </div>
        </section>
        <InstructorDetailSidebar instructor={selected} />
      </div>

      <InstructorFormDrawer
        key={drawerKey}
        visible={drawer.visible}
        mode={drawer.mode}
        instructor={drawer.instructor}
        initialValues={demoPreset}
        onClose={closeDrawer}
        onSaved={(instructor) => void handleSaved(instructor)}
      />
    </div>
  );
}
