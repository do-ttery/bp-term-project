// Firestore Security Rules 실제 검증 스크립트
// 화면(UI)을 거치지 않고 Firestore REST API로 직접 요청을 보내, 규칙이 허용/거절하는지 확인한다.
// (화면에서 버튼을 숨겨도, 직접 요청은 DB 단계에서 거절되어야 한다는 요건 검증)
//
// 실행: RULES_A_EMAIL=... RULES_A_PASSWORD=... RULES_B_EMAIL=... RULES_B_PASSWORD=... npm run verify:rules
// 결과: 콘솔 표 + docs/rules-verification-result.md (비밀번호는 기록하지 않음)
import { readFileSync, writeFileSync } from 'node:fs'

function loadEnv(path) {
  try {
    return Object.fromEntries(
      readFileSync(path, 'utf8')
        .split('\n')
        .filter((l) => l.includes('=') && !l.trim().startsWith('#'))
        .map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]),
    )
  } catch {
    return {}
  }
}

const env = { ...loadEnv('.env.local'), ...process.env }
const API_KEY = env.VITE_FIREBASE_API_KEY
const PROJECT = env.VITE_FIREBASE_PROJECT_ID
const need = ['RULES_A_EMAIL', 'RULES_A_PASSWORD', 'RULES_B_EMAIL', 'RULES_B_PASSWORD']
if (!API_KEY || !PROJECT || need.some((k) => !env[k])) {
  console.error('필요한 값: .env.local 의 VITE_FIREBASE_* 와 환경변수', need.join(', '))
  process.exit(2)
}

const DOCS = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`

async function signIn(email, password) {
  const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, returnSecureToken: true }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(`로그인 실패(${email}): ${data.error?.message}`)
  return { uid: data.localId, token: data.idToken, email }
}

// JS 값 -> Firestore REST 필드 형식
function toFields(obj) {
  const conv = (v) => {
    if (v === null) return { nullValue: null }
    if (v instanceof Date) return { timestampValue: v.toISOString() }
    return { stringValue: String(v) }
  }
  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, conv(v)]))
}

async function call(user, method, path, body) {
  const headers = { 'Content-Type': 'application/json' }
  if (user) headers.Authorization = `Bearer ${user.token}`
  const res = await fetch(`${DOCS}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined })
  const text = await res.text()
  let json = null
  try {
    json = text ? JSON.parse(text) : null
  } catch {
    /* 응답이 JSON이 아닌 경우 무시 */
  }
  return { status: res.status, json }
}

const create = (user, data) => call(user, 'POST', '/plans', { fields: toFields(data) })
const get = (user, id) => call(user, 'GET', `/plans/${id}`)
const patch = (user, id, data) => {
  const mask = Object.keys(data).map((k) => `updateMask.fieldPaths=${k}`).join('&')
  return call(user, 'PATCH', `/plans/${id}?${mask}`, { fields: toFields(data) })
}
const remove = (user, id) => call(user, 'DELETE', `/plans/${id}`)
const listByOwner = (user, ownerId) =>
  call(user, 'POST', ':runQuery', {
    structuredQuery: {
      from: [{ collectionId: 'plans' }],
      where: { fieldFilter: { field: { fieldPath: 'ownerId' }, op: 'EQUAL', value: { stringValue: ownerId } } },
    },
  })

const results = []
function record(id, who, action, expect, res, note = '') {
  const actual = res.status === 200 ? '허용' : res.status === 403 ? '거절' : `기타(${res.status})`
  const pass = actual === expect
  results.push({ id, who, action, expect, actual, status: res.status, pass, note })
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${id}  ${who.padEnd(6)} ${action}  → 예상 ${expect} / 실제 ${actual} (HTTP ${res.status}) ${note}`)
}

const A = await signIn(env.RULES_A_EMAIL, env.RULES_A_PASSWORD)
const B = await signIn(env.RULES_B_EMAIL, env.RULES_B_PASSWORD)
const NONE = null
const now = new Date()
const base = { ownerId: A.uid, title: '[권한검증] A의 계획', memo: '', status: 'todo', dueDate: '2099-12-31', createdAt: now, updatedAt: now, completedAt: null }

// 준비: A가 자기 계획 생성
const created = await create(A, base)
record('R00', 'A', 'A가 본인 계획 생성', '허용', created)
const id = created.json?.name?.split('/').pop()
if (!id) {
  console.error('준비 단계 실패: 문서를 만들 수 없음', created.json)
  process.exit(1)
}
const titleOf = async () => (await get(A, id)).json?.fields?.title?.stringValue

record('R01', '비로그인', 'A의 계획 읽기', '거절', await get(NONE, id))
record('R02', '비로그인', '계획 생성', '거절', await create(NONE, base))
record('R03a', 'A', '본인 계획 읽기', '허용', await get(A, id))
record('R03b', 'A', '본인 계획 제목 수정', '허용', await patch(A, id, { title: '[권한검증] A의 계획(수정)', updatedAt: new Date() }))
record('R04a', 'B', 'A의 계획 읽기(문서 직접)', '거절', await get(B, id))
record('R04b', 'B', 'A의 계획 목록 조회(ownerId=A)', '거절', await listByOwner(B, A.uid))
const r05 = await patch(B, id, { title: 'B가 바꿈', updatedAt: new Date() })
record('R05', 'B', 'A의 계획 제목 수정', '거절', r05, `→ 수정 후 A의 제목: "${await titleOf()}"`)
const r06 = await remove(B, id)
record('R06', 'B', 'A의 계획 삭제', '거절', r06, `→ 삭제 시도 후 문서 존재: ${(await get(A, id)).status === 200}`)
record('R07', 'B', 'ownerId를 A로 위조해 생성', '거절', await create(B, base))
record('R07b', 'A', '시작 상태를 done으로 생성(규칙 위반)', '거절', await create(A, { ...base, status: 'done' }))
record('R08a', 'A', '본인 계획을 완료(done)로 변경', '허용', await patch(A, id, { status: 'done', completedAt: new Date(), updatedAt: new Date() }))
record('R08b', 'A', '완료된 계획 제목 수정(화면 우회)', '거절', await patch(A, id, { title: '완료 후 수정 시도', updatedAt: new Date() }))
record('R09', 'A', "완료 → '다시 진행'(상태만 변경)", '허용', await patch(A, id, { status: 'in_progress', completedAt: null, updatedAt: new Date() }))
record('R10', 'A', '본인 계획 삭제(정리)', '허용', await remove(A, id))

const passed = results.filter((r) => r.pass).length
console.log(`\n${passed}/${results.length} 통과`)

const md = [
  '# Firestore Security Rules 검증 결과',
  '',
  `- 실행 시각: ${new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' })} (KST)`,
  `- 대상: Firestore \`plans\` 컬렉션 (프로젝트 ${PROJECT}), 배포된 실제 규칙`,
  `- 계정: A = ${A.email}, B = ${B.email}, 비로그인 = 인증 토큰 없음`,
  '- 방법: 화면을 거치지 않고 Firestore REST API로 직접 요청 (`npm run verify:rules`, scripts/verify-rules.mjs)',
  '- 판정: HTTP 200 = 허용, 403 PERMISSION_DENIED = 거절',
  '',
  '| # | 요청자 | 동작 | 예상 | 실제 | HTTP | 결과 | 비고 |',
  '|---|---|---|---|---|---|---|---|',
  ...results.map((r) => `| ${r.id} | ${r.who} | ${r.action} | ${r.expect} | ${r.actual} | ${r.status} | ${r.pass ? '✅ PASS' : '❌ FAIL'} | ${r.note} |`),
  '',
  `**${passed}/${results.length} 통과**`,
  '',
]
writeFileSync('docs/rules-verification-result.md', md.join('\n'))
console.log('결과 저장: docs/rules-verification-result.md')
process.exit(passed === results.length ? 0 : 1)
