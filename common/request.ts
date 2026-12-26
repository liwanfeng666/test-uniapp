import { BASE_URL, TENANT_ID } from './config'

// 后端统一返回结构：code 为 0 表示成功
interface ApiResult<T> {
  code: number
  data: T | null
  msg?: string
}

// 请求失败时抛出的错误：message 可直接提示给用户，code 为后端业务码或 HTTP 状态码（网络异常时为 0）
export interface ApiError extends Error {
  code: number
}

// 账号未登录（或登录已失效）
export const CODE_UNAUTHORIZED = 401

interface RequestOptions {
  url: string
  method?: 'GET' | 'POST'
  data?: Record<string, unknown>
  /** 需要登录的接口传 accessToken */
  token?: string
  /** 超时时间，毫秒 */
  timeout?: number
}

const createError = (message: string, code: number): ApiError =>
  Object.assign(new Error(message), { code })

// 统一请求：自动带上 tenant-id 和 token；成功返回 data，失败抛出 ApiError
export const request = <T>({
  url,
  method = 'GET',
  data,
  token,
  timeout = 15000,
}: RequestOptions): Promise<T> =>
  new Promise((resolve, reject) => {
    const header: Record<string, string> = {
      'Content-Type': 'application/json',
      'tenant-id': TENANT_ID,
    }
    if (token) header.Authorization = `Bearer ${token}`

    uni.request({
      url: BASE_URL + url,
      method,
      header,
      data,
      timeout,
      success: (res) => {
        const statusCode = res.statusCode
        // 网关报错等情况下可能不是约定的 JSON 结构，所以下面仍逐项判断
        const result = res.data as ApiResult<T> | null | undefined
        // 业务失败时 HTTP 状态码仍是 200，需判断 code
        if (statusCode === 200 && result && result.code === 0) {
          resolve(result.data as T)
        } else {
          const code = (result && result.code) || statusCode
          reject(
            createError(
              (result && result.msg) || `请求失败（${statusCode}）`,
              code
            )
          )
        }
      },
      fail: () => reject(createError('网络异常，请稍后重试', 0)),
    })
  })
