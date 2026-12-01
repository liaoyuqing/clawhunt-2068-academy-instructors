/** 讲师详情侧栏：展示讲师基本信息与授课历史（课程、课期、评分）。不展示任何联系方式。 */
import { Table, Tag } from "tdesign-react";
import { INSTRUCTOR_TYPE_LABELS } from "../domain/constants";
import type { Instructor } from "../domain/types";
import { AvatarImage } from "./AvatarImage";

export interface InstructorDetailSidebarProps {
  instructor: Instructor | null;
}

const historyColumns = [
  { colKey: "courseName", title: "课程", width: 150 },
  { colKey: "term", title: "课期", width: 110 },
  { colKey: "rating", title: "评分", width: 80, align: "center" as const }
];

export function InstructorDetailSidebar({ instructor }: InstructorDetailSidebarProps) {
  if (!instructor) {
    return (
      <aside className="detail-sidebar" data-testid="instructor-detail-sidebar">
        <div className="detail-sidebar__empty" data-testid="detail-sidebar-empty">
          请选择列表中的讲师查看授课历史
        </div>
      </aside>
    );
  }

  return (
    <aside className="detail-sidebar" data-testid="instructor-detail-sidebar">
      <div className="detail-sidebar__header">
        <AvatarImage src={instructor.avatar} name={instructor.displayName} size={64} />
        <div>
          <h3 data-testid="detail-display-name">{instructor.displayName}</h3>
          <p data-testid="detail-title">{instructor.title}</p>
          <Tag size="small" variant="light" data-testid="detail-type-tag">
            {INSTRUCTOR_TYPE_LABELS[instructor.type]}
          </Tag>
        </div>
      </div>

      <dl className="detail-sidebar__meta">
        <div>
          <dt>所在企业</dt>
          <dd data-testid="detail-company">{instructor.company || "—"}</dd>
        </div>
        <div>
          <dt>擅长标签</dt>
          <dd data-testid="detail-skill-tags">
            {instructor.skillTags.length ? instructor.skillTags.join("、") : "—"}
          </dd>
        </div>
        <div>
          <dt>授课门数</dt>
          <dd data-testid="detail-course-count">{instructor.courseCount}</dd>
        </div>
        <div>
          <dt>平均评分</dt>
          <dd data-testid="detail-avg-rating">{instructor.avgRating.toFixed(1)}</dd>
        </div>
        <div>
          <dt>企业能力卡</dt>
          <dd data-testid="detail-show-card">
            {instructor.showCompanyCard ? "展示" : "不展示"}
          </dd>
        </div>
        <div>
          <dt>简介</dt>
          <dd data-testid="detail-intro">{instructor.intro || "—"}</dd>
        </div>
      </dl>

      <h4 className="detail-sidebar__section-title">授课历史</h4>
      <div data-testid="teaching-history-table">
        <Table
          data={instructor.history}
          columns={historyColumns}
          rowKey="id"
          size="small"
          bordered={false}
          empty="暂无授课记录"
        />
      </div>
    </aside>
  );
}
