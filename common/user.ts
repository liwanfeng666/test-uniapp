import { request } from './request'
import { getToken } from './auth'

interface NamedItem {
	id: number
	name: string
}

// 用户信息；未填写的字段后端可能返回 null 或空字符串
export interface UserProfile {
	id: number
	username: string
	nickname: string
	email?: string | null
	mobile?: string | null
	/** 0 未知，1 男，2 女 */
	sex?: number | null
	avatar?: string | null
	loginIp?: string | null
	/** 最近登录时间，毫秒时间戳 */
	loginDate?: number | null
	/** 注册时间，毫秒时间戳 */
	createTime?: number | null
	roles?: NamedItem[] | null
	dept?: (NamedItem & { parentId?: number }) | null
	posts?: NamedItem[] | null
}

// 获取当前登录用户的信息；未登录时抛出 code 为 401 的 ApiError
export const getUserProfile = (): Promise<UserProfile> =>
	request<UserProfile>({ url: '/admin-api/system/user/profile/get', token: getToken() })
