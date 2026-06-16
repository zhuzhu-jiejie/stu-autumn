import { recruitmentSourceRegistry } from "../src/data/recruitment-sources";
import { importRecruitmentSources, syncRecruitmentCompanyRegistry } from "../src/lib/recruitment-source-importer";
import { prisma } from "../src/lib/prisma";

async function main() {
  const limit = readNumberOption("--limit");
  const concurrency = readNumberOption("--concurrency");
  const maxRetries = readNumberOption("--max-retries");
  const retryDelayMs = readNumberOption("--retry-delay-ms");
  const delayMs = readNumberOption("--delay-ms");

  const registry = await syncRecruitmentCompanyRegistry({
    entries: recruitmentSourceRegistry
  });

  const sources = await importRecruitmentSources({
    entries: recruitmentSourceRegistry,
    limit,
    concurrency,
    maxRetries,
    retryDelayMs,
    delayMs
  });

  console.log(JSON.stringify({ registry, sources }, null, 2));
}

function readNumberOption(name: string) {
  const arg = process.argv.find((value) => value.startsWith(`${name}=`));
  if (!arg) {
    return undefined;
  }
  const parsed = Number(arg.split("=")[1]);
  return Number.isFinite(parsed) ? parsed : undefined;
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
