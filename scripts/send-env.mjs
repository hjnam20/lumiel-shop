// .env.local의 키를 이 컴퓨터에서 Vercel 프로젝트로 바로 보냅니다. 화면에는 이름만 나옵니다.
// 사용법: node scripts/send-env.mjs
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";

const KEYS = {
  NEXT_PUBLIC_TOSS_CLIENT_KEY: "config",
  TOSS_SECRET_KEY: "secret",
  SUPABASE_URL: "config",
  SUPABASE_PUBLISHABLE_KEY: "config",
  SUPABASE_SECRET_KEY: "secret",
};

// 설치돼 있지 않아도 되도록 npx로 실행합니다. 처음에는 내려받느라 1분쯤 걸립니다.
const VERCEL = "npx --yes vercel@69.10.0";
const cwd = fileURLToPath(new URL("..", import.meta.url));

console.log("Vercel 로그인을 확인합니다.");
if (spawnSync(`${VERCEL} whoami`, { shell: true, stdio: "inherit", cwd }).status !== 0) {
  console.log("\n로그인하지 못했습니다. 키는 보내지 않았습니다.");
  process.exit(1);
}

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
    `${VERCEL} env add ${name} --environment production --type ${type} --force --yes`,
    { shell: true, input: value, encoding: "utf8", cwd },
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
