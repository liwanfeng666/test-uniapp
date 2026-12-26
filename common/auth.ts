import { request } from './request'

// 登录信息（登录接口返回的 data）
export interface AuthInfo {
  userId: number
  accessToken: string
  refreshToken: string
  /** 过期时间，毫秒时间戳 */
  expiresTime: number
}

// 登录信息的本地存储 key，内容见 AuthInfo
export const AUTH_KEY = 'authInfo'

const LOGIN_PAGE = '/pages/login/login'

// 读取登录信息；未登录时各端返回空字符串或空值，统一转为 null
const getAuthInfo = (): AuthInfo | null =>
  (uni.getStorageSync(AUTH_KEY) as AuthInfo | '' | null | undefined) || null

// 当前 token，未登录时为空字符串
export const getToken = (): string => getAuthInfo()?.accessToken || ''

// 是否已登录：有 token 且未过期（expiresTime 为毫秒时间戳；不是数字时只判断 token）
export const isLoggedIn = (): boolean => {
  const info = getAuthInfo()
  if (!info || !info.accessToken) return false
  const expires = Number(info.expiresTime)
  return !expires || expires > Date.now()
}

// 登录：成功后保存 token 并返回登录信息，失败抛出带提示文案的 ApiError
export const login = async (
  username: string,
  password: string
): Promise<AuthInfo> => {
  const info = await request<AuthInfo | null>({
    url: '/admin-api/system/auth/login',
    method: 'POST',
    data: { username, password },
  })
  if (!info || !info.accessToken) throw new Error('登录失败，请稍后重试')
  uni.setStorageSync(AUTH_KEY, info)
  return info
}

// 清除本地登录信息，并关闭所有页面回到登录页（退出登录、登录失效时使用）
export const backToLogin = (): void => {
  uni.removeStorageSync(AUTH_KEY)
  uni.reLaunch({ url: LOGIN_PAGE })
}

// 退出登录：通知后端注销 token。无论接口是否成功都会退出本地登录，避免断网或 token 已失效时无法退出
export const logout = async (): Promise<void> => {
  try {
    await request<boolean>({
      url: '/admin-api/system/auth/logout',
      method: 'POST',
      token: getToken(),
      timeout: 5000,
    })
  } catch (e) {
    console.warn('退出登录接口调用失败，仅清除本地登录信息', e)
  }
  backToLogin()
}
