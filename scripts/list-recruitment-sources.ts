import { recruitmentSourceRegistry } from "../src/data/recruitment-sources";

const ready = recruitmentSourceRegistry.filter((item) => item.discoveryStatus === "READY");
const todo = recruitmentSourceRegistry.filter((item) => item.discoveryStatus === "TODO");

console.log(`总名单: ${recruitmentSourceRegistry.length}`);
console.log(`可抓取 READY: ${ready.length}`);
console.log(`待补链接 TODO: ${todo.length}`);
console.log("");
console.log("TODO 公司名单:");

for (const item of todo) {
  const parent = item.parentCompany ? ` / parent=${item.parentCompany}` : "";
  console.log(`- [ ] ${item.name} / ${item.companyType} / ${item.industry}${parent}`);
}
