import {
  experienceLevelLabels,
  recruitmentTypeLabels,
  targetAudienceLabels,
  workModeLabels,
} from "@/lib/recruitment-labels";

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

function enumOptions(labels: Record<string, string>): FilterOption[] {
  return Object.entries(labels).map(([value, label]) => ({ value, label }));
}

export function FilterBar({ industries, companyTypes, statuses, defaults }: FilterBarProps) {
  const recruitmentTypes = enumOptions(recruitmentTypeLabels);
  const targetAudiences = enumOptions(targetAudienceLabels);
  const experienceLevels = enumOptions(experienceLevelLabels);
  const workModes = enumOptions(workModeLabels);

  return (
    <form className="filter-bar">
      <input
        name="q"
        placeholder="搜索企业、职位、专业关键词"
        defaultValue={defaults.q}
        aria-label="搜索企业、职位、专业关键词"
      />
      <select name="recruitmentType" defaultValue={defaults.recruitmentType ?? ""} aria-label="按招聘类型筛选">
        <option value="">全部招聘</option>
        {recruitmentTypes.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <select name="targetAudience" defaultValue={defaults.targetAudience ?? ""} aria-label="按目标人群筛选">
        <option value="">全部人群</option>
        {targetAudiences.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <select name="experienceLevel" defaultValue={defaults.experienceLevel ?? ""} aria-label="按经验要求筛选">
        <option value="">全部经验</option>
        {experienceLevels.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <select name="workMode" defaultValue={defaults.workMode ?? ""} aria-label="按工作方式筛选">
        <option value="">全部方式</option>
        {workModes.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <select name="industry" defaultValue={defaults.industry ?? ""} aria-label="按行业筛选">
        <option value="">全部行业</option>
        {industries.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <select name="companyType" defaultValue={defaults.companyType ?? ""} aria-label="按企业类型筛选">
        <option value="">全部类型</option>
        {companyTypes.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <select name="status" defaultValue={defaults.status ?? ""} aria-label="按招聘状态筛选">
        <option value="">全部状态</option>
        {statuses.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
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
