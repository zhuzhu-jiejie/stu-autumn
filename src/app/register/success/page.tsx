import Link from "next/link";

export default function RegisterSuccessPage() {
  return (
    <div className="page-shell">
      <section className="page-heading">
        <div>
          <p className="eyebrow">Ready</p>
          <h1>画像已保存</h1>
          <p>账号和个人画像已经写入数据库。现在可以开始浏览岗位推荐、企业信息和秋招经验。</p>
        </div>
      </section>
      <div className="panel auth-success-panel">
        <Link className="link-button" href="/jobs">查看岗位推荐</Link>
        <Link className="link-button secondary-link" href="/companies">浏览企业汇总</Link>
      </div>
    </div>
  );
}
