/** 「从 CRM 选择联系人」搜索选择器：按姓名或企业搜索，已离职联系人显示为禁用。 */
import { useEffect, useState } from "react";
import { Button, Input, Tag } from "tdesign-react";
import { searchCrmContacts } from "../api/instructorApi";
import type { CrmContact } from "../domain/types";

export interface CrmContactSelectorProps {
  value: string;
  onChange: (contact: CrmContact) => void;
}

export function CrmContactSelector({ value, onChange }: CrmContactSelectorProps) {
  const [keyword, setKeyword] = useState("");
  const [contacts, setContacts] = useState<CrmContact[]>([]);
  const [searched, setSearched] = useState(false);

  async function runSearch(nextKeyword: string) {
    setKeyword(nextKeyword);
    const result = await searchCrmContacts(nextKeyword);
    setContacts(result);
    setSearched(true);
  }

  useEffect(() => {
    void runSearch("");
    // 挂载时先展示全部联系人，便于直接选择。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="crm-selector" data-testid="crm-contact-selector">
      <div className="crm-selector__search">
        <Input
          data-testid="crm-search-input"
          value={keyword}
          placeholder="按姓名或企业搜索联系人"
          clearable
          onChange={(next) => void runSearch(next)}
          onEnter={(value) => void runSearch(value)}
        />
      </div>
      <ul className="crm-selector__list" data-testid="crm-contact-list">
        {contacts.map((contact) => {
          const resigned = contact.employmentStatus === "resigned";
          const selected = contact.id === value;
          return (
            <li
              key={contact.id}
              data-testid={"crm-contact-" + contact.id}
              data-resigned={resigned ? "true" : "false"}
              data-selected={selected ? "true" : "false"}
              className={
                "crm-selector__item" +
                (resigned ? " is-resigned" : "") +
                (selected ? " is-selected" : "")
              }
            >
              <div className="crm-selector__info">
                <span className="crm-selector__name">{contact.name}</span>
                <span className="crm-selector__company">{contact.company}</span>
                {resigned ? (
                  <Tag data-testid={"crm-tag-" + contact.id} theme="warning" variant="light" size="small">
                    已离职
                  </Tag>
                ) : null}
              </div>
              <Button
                data-testid={"crm-select-" + contact.id}
                size="small"
                theme="primary"
                variant={selected ? "base" : "outline"}
                disabled={resigned}
                onClick={() => onChange(contact)}
              >
                {selected ? "已选择" : "选择"}
              </Button>
            </li>
          );
        })}
        {searched && contacts.length === 0 ? (
          <li className="crm-selector__empty" data-testid="crm-contact-empty">
            没有匹配的联系人
          </li>
        ) : null}
      </ul>
      <p className="crm-selector__hint">已离职联系人不可选择，选择后将自动带出所在企业。</p>
    </div>
  );
}
