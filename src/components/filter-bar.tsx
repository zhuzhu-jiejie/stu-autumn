type FilterOption = {
  label: string;
  value: string;
};

type FilterBarProps = {
  industries: FilterOption[];
  companyTypes: FilterOption[];
  statuses: FilterOption[];
  defaults: Record<string, string | undefined>;
};

export function FilterBar({ industries, companyTypes, statuses, defaults }: FilterBarProps) {
  return (
    <form className="filter-bar">
      <input name="q" placeholder="搜索企业、岗位、专业关键词" defaultValue={defaults.q} aria-label="搜索企业、岗位、专业关键词" />
      <select name="industry" defaultValue={defaults.industry ?? ""} aria-label="按行业筛选">
        <option value="">全部行业</option>
        {industries.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
      <select name="companyType" defaultValue={defaults.companyType ?? ""} aria-label="按企业类型筛选">
        <option value="">全部类型</option>
        {companyTypes.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
      <select name="status" defaultValue={defaults.status ?? ""} aria-label="按招聘状态筛选">
        <option value="">全部状态</option>
        {statuses.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
      <label className="checkbox-filter">
        <input name="undergraduate" type="checkbox" value="true" defaultChecked={defaults.undergraduate === "true"} />
        本科可投
      </label>
      <button type="submit">筛选</button>
    </form>
  );
}
