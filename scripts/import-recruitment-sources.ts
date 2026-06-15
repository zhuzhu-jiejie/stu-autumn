import { recruitmentSourceRegistry } from "../src/data/recruitment-sources";
import { importRecruitmentSources } from "../src/lib/recruitment-source-importer";
import { prisma } from "../src/lib/prisma";

async function main() {
  const limitArg = process.argv.find((arg) => arg.startsWith("--limit="));
  const limit = limitArg ? Number(limitArg.split("=")[1]) : undefined;

  const summary = await importRecruitmentSources({
    entries: recruitmentSourceRegistry,
    limit: Number.isFinite(limit) ? limit : undefined
  });

  console.log(JSON.stringify(summary, null, 2));
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
