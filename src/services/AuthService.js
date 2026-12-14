import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth'
import { ErrorFactory } from '../domain/errors.js'

// [Facade] Firebase Auth의 여러 함수를 앱에 필요한 4개 동작으로 단순화하고, 오류를 사용자 메시지로 바꾼다.
export class AuthService {
  constructor(auth) {
    this.auth = auth
  }

  // [Observer] 로그인 상태가 바뀔 때마다 listener 호출. 구독 해제 함수 반환.
  onChange(listener) {
    return onAuthStateChanged(this.auth, listener)
  }

  async signIn(email, password) {
    if (!email || !password) throw ErrorFactory.validation('이메일과 비밀번호를 입력하세요.')
    try {
      await signInWithEmailAndPassword(this.auth, email.trim(), password)
    } catch (err) {
      throw ErrorFactory.fromUnknown(err)
    }
  }

  async signUp(email, password, displayName) {
    if (!email || !password) throw ErrorFactory.validation('이메일과 비밀번호를 입력하세요.')
    try {
      const { user } = await createUserWithEmailAndPassword(this.auth, email.trim(), password)
      if (displayName?.trim()) await updateProfile(user, { displayName: displayName.trim() })
    } catch (err) {
      throw ErrorFactory.fromUnknown(err)
    }
  }

  async signOut() {
    await signOut(this.auth)
  }
}
