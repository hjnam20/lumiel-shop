// .env.local의 키를 이 컴퓨터에서 Vercel 프로젝트로 바로 보냅니다. 화면에는 이름만 나옵니다.
// 사용법: node scripts/send-env.mjs
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";

const KEYS = {
  NEXT_PUBLIC_TOSS_CLIENT_KEY: "config",
  TOSS_SECRET_KEY: "secret",
  SUPABASE_URL: "config",
  SUPABASE_PUBLISHABLE_KEY: "config",
  SUPABASE_SECRET_KEY: "secret",
};

const env = parseEnv(readFileSync(new URL("../.env.local", import.meta.url), "utf8"));
let failed = 0;

for (const [name, type] of Object.entries(KEYS)) {
  const value = env[name]?.trim();
  if (!value) {
    console.log(`비어 있음: ${name}`);
    failed++;
    continue;
  }
  // 값은 명령어에 적지 않고 입력으로 넘겨서, 실행 기록에 남지 않게 합니다.
  const { status, stderr } = spawnSync(
    `vercel env add ${name} --environment production --type ${type} --force --yes`,
    { shell: true, input: value, encoding: "utf8", cwd: new URL("..", import.meta.url) },
  );
  if (status === 0) {
    console.log(`보냄: ${name}`);
  } else {
    console.log(`실패: ${name}\n${stderr.replaceAll(value, "(숨김)")}`);
    failed++;
  }
}

console.log(failed ? `\n${failed}개를 보내지 못했습니다.` : "\n키 5개를 모두 보냈습니다.");
process.exitCode = failed ? 1 : 0;
