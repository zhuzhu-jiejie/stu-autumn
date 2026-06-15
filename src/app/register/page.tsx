import Link from "next/link";

export default function RegisterPage() {
  return (
    <div className="page-shell">
      <section className="page-heading">
        <div>
          <p className="eyebrow">Account</p>
          <h1>注册账号</h1>
          <p>填写基础求职画像后，系统可以按专业、城市、行业和技能推荐更合适的岗位。</p>
        </div>
      </section>

      <form className="editor-form auth-form" action="/api/register" method="post">
        <label>
          邮箱
          <input name="email" type="email" autoComplete="email" required placeholder="student@example.com" />
        </label>
        <label>
          昵称
          <input name="nickname" autoComplete="nickname" required placeholder="例如：秋招同学" />
        </label>
        <label>
          密码
          <input name="password" type="password" autoComplete="new-password" required minLength={8} placeholder="至少 8 位，包含字母和数字" />
        </label>
        <label>
          确认密码
          <input name="confirmPassword" type="password" autoComplete="new-password" required minLength={8} />
        </label>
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
        <label>
          意向行业
          <input name="targetIndustries" placeholder="多个用逗号分隔，例如：互联网 / 软件, 金融 / 银行 / 证券" />
        </label>
        <label>
          意向城市
          <input name="targetCities" placeholder="多个用逗号分隔，例如：上海, 深圳" />
        </label>
        <label>
          技能标签
          <input name="skills" placeholder="多个用逗号分隔，例如：Java, React, 数据库" />
        </label>
        <button type="submit">创建账号</button>
      </form>

      <p className="form-note">已有账号登录会在下一阶段接入。现在注册会先把用户画像安全写入数据库。</p>
      <p className="form-note">
        <Link href="/">返回首页</Link>
      </p>
    </div>
  );
}
