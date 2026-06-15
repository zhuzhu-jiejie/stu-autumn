import { redirect } from "next/navigation";

export default async function ProfileOnboardingPage({ searchParams }: { searchParams: Promise<{ userId?: string; new?: string }> }) {
  const { userId, new: isNewUser } = await searchParams;

  if (!userId) {
    redirect("/auth#continue");
  }

  return (
    <div className="page-shell onboarding-shell">
      <section className="page-heading onboarding-heading">
        <div>
          <p className="eyebrow">{isNewUser ? "New account" : "Personalization"}</p>
          <h1>完善个人画像</h1>
          <p>先补充几项会直接影响推荐质量的信息。密码可以现在设置，也可以之后再补。</p>
        </div>
      </section>

      <form className="editor-form auth-form onboarding-form" action="/api/onboarding/profile" method="post">
        <input type="hidden" name="userId" value={userId} />
        <fieldset className="form-section">
          <legend>基础画像</legend>
          <label>
            学校
            <input name="school" required placeholder="例如：示例大学" />
          </label>
          <label>
            学历
            <select name="degree" required defaultValue="本科">
              <option value="本科">本科</option>
              <option value="硕士">硕士</option>
              <option value="博士">博士</option>
            </select>
          </label>
          <label>
            年级
            <select name="grade" required defaultValue="大三">
              <option value="大一">大一</option>
              <option value="大二">大二</option>
              <option value="大三">大三</option>
              <option value="大四">大四</option>
              <option value="研一">研一</option>
              <option value="研二">研二</option>
              <option value="研三">研三</option>
            </select>
          </label>
          <label>
            专业
            <input name="major" required placeholder="例如：软件工程" />
          </label>
          <label>
            目标毕业年份
            <input name="graduationYear" inputMode="numeric" required placeholder="例如：2027" />
          </label>
        </fieldset>

        <fieldset className="form-section">
          <legend>求职偏好</legend>
          <label>
            意向行业
            <input name="targetIndustries" placeholder="多个用逗号分隔，例如：互联网/软件, 金融/银行/证券" />
          </label>
          <label>
            意向城市
            <input name="targetCities" placeholder="多个用逗号分隔，例如：上海, 深圳" />
          </label>
          <label>
            技能标签
            <input name="skills" placeholder="多个用逗号分隔，例如：Java, React, 数据库" />
          </label>
        </fieldset>

        <fieldset className="form-section">
          <legend>设置密码</legend>
          <p className="form-section-note">首次验证码登录已经创建账号。设置密码后，之后可以使用验证码或密码登录。</p>
          <label>
            密码
            <input name="password" type="password" autoComplete="new-password" minLength={8} placeholder="至少 8 位，包含字母和数字" />
          </label>
          <label>
            确认密码
            <input name="confirmPassword" type="password" autoComplete="new-password" minLength={8} />
          </label>
        </fieldset>

        <button type="submit">保存画像，进入平台</button>
      </form>
    </div>
  );
}
