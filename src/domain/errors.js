// 앱 전역에서 쓰는 오류 타입. 화면은 code 대신 message만 보여주면 된다.
export class AppError extends Error {
  constructor(code, message, cause) {
    super(message)
    this.name = 'AppError'
    this.code = code
    this.cause = cause
  }
}

// [Factory] Firebase/도메인 오류를 사용자용 AppError로 만든다.
// 호출하는 쪽은 Firebase 오류 코드 체계를 몰라도 된다.
const FIREBASE_MESSAGES = {
  'auth/invalid-credential': '이메일 또는 비밀번호가 올바르지 않습니다.',
  'auth/wrong-password': '이메일 또는 비밀번호가 올바르지 않습니다.',
  'auth/user-not-found': '이메일 또는 비밀번호가 올바르지 않습니다.',
  'auth/invalid-email': '이메일 형식이 올바르지 않습니다.',
  'auth/email-already-in-use': '이미 가입된 이메일입니다.',
  'auth/weak-password': '비밀번호는 6자 이상이어야 합니다.',
  'auth/too-many-requests': '시도가 너무 많습니다. 잠시 후 다시 시도하세요.',
  'auth/network-request-failed': '네트워크 연결을 확인하세요.',
  'permission-denied': '이 작업을 수행할 권한이 없습니다.',
  unavailable: '서버에 연결할 수 없습니다. 네트워크를 확인하세요.',
}

export const ErrorFactory = {
  validation(message) {
    return new AppError('validation', message)
  },
  rule(message) {
    return new AppError('rule', message)
  },
  fromUnknown(err) {
    if (err instanceof AppError) return err
    const code = err?.code ?? 'unknown'
    const message = FIREBASE_MESSAGES[code] ?? '요청을 처리하지 못했습니다. 다시 시도하세요.'
    return new AppError(code, message, err)
  },
}
