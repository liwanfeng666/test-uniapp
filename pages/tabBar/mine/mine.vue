<template>
	<view class="mine-page">
		<template v-if="profile">
			<!-- 头像、昵称、角色 -->
			<view class="card user-card">
				<image v-if="profile.avatar && !avatarFailed" class="avatar" :src="profile.avatar" mode="aspectFill"
					@error="avatarFailed = true" />
				<view v-else class="avatar avatar--empty">
					<!-- 项目组件 uni-icons（uni_modules/uni-icons）：没有头像或加载失败时的占位 -->
					<uni-icons type="person-filled" size="36" color="#9A9A9E" />
				</view>
				<view class="user-main">
					<text class="nickname">{{ profile.nickname || profile.username }}</text>
					<view class="role-list" v-if="profile.roles && profile.roles.length">
						<view class="role" v-for="role in profile.roles" :key="role.id">
							<text class="role-text">{{ role.name }}</text>
						</view>
					</view>
				</view>
			</view>

			<!-- 详细信息 -->
			<view class="card">
				<view class="info-item" v-for="item in infoList" :key="item.label">
					<text class="info-label">{{ item.label }}</text>
					<text class="info-value" selectable>{{ item.value }}</text>
				</view>
			</view>
		</template>

		<!-- 首次加载中 / 加载失败 -->
		<view v-else class="card state-card">
			<!-- 项目组件 uni-load-more（uni_modules/uni-load-more）：加载动画 -->
			<uni-load-more v-if="!errorText" status="loading" color="#9A9A9E" :show-text="false" />
			<template v-else>
				<text class="state-text">{{ errorText }}</text>
				<view class="retry-btn" @click="loadProfile">
					<text class="retry-text">重新加载</text>
				</view>
			</template>
		</view>

		<!-- 加载失败时也能退出，避免卡在当前账号 -->
		<button class="logout-btn" :loading="loggingOut" :disabled="loggingOut" @click="confirmLogout">退出登录</button>
	</view>
</template>

<script setup lang="ts">
	import { ref, computed } from 'vue'
	import { onShow } from '@dcloudio/uni-app'
	import { isLoggedIn, logout, backToLogin } from '@/common/auth'
	import { getUserProfile, type UserProfile } from '@/common/user'
	import { CODE_UNAUTHORIZED, type ApiError } from '@/common/request'

	const profile = ref<UserProfile | null>(null)
	const errorText = ref('')
	const avatarFailed = ref(false)
	const loggingOut = ref(false)

	// ---------- 展示内容 ----------
	const EMPTY = '未填写'
	const SEX_TEXT: Record<number, string> = { 1: '男', 2: '女' }

	const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`)
	const formatTime = (time?: number | null) => {
		if (!time) return '-'
		const d = new Date(time)
		return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
	}

	const infoList = computed(() => {
		const p = profile.value
		if (!p) return []
		return [
			{ label: '用户名', value: p.username },
			{ label: '手机号', value: p.mobile || EMPTY },
			{ label: '邮箱', value: p.email || EMPTY },
			{ label: '性别', value: SEX_TEXT[p.sex || 0] || '未知' },
			{ label: '部门', value: p.dept?.name || '-' },
			{ label: '岗位', value: (p.posts || []).map(item => item.name).join('、') || '-' },
			{ label: '最近登录', value: formatTime(p.loginDate) },
			{ label: '登录 IP', value: p.loginIp || '-' },
			{ label: '注册时间', value: formatTime(p.createTime) }
		]
	})

	// ---------- 加载用户信息 ----------
	const loadProfile = async () => {
		errorText.value = ''
		try {
			const data = await getUserProfile()
			// 正在退出时忽略晚到的结果
			if (loggingOut.value) return
			profile.value = data
			avatarFailed.value = false
		} catch (e) {
			if (loggingOut.value) return
			const { code, message } = e as ApiError
			// 账号未登录或登录已失效
			if (code === CODE_UNAUTHORIZED) {
				uni.showToast({ title: '登录已失效，请重新登录', icon: 'none' })
				backToLogin()
				return
			}
			// 已有数据时保留旧数据，只提示
			if (profile.value) uni.showToast({ title: message, icon: 'none' })
			else errorText.value = message
		}
	}

	// 每次切换到该 tab 都刷新
	onShow(() => {
		if (!isLoggedIn()) return backToLogin()
		loadProfile()
	})

	// ---------- 退出登录 ----------
	const confirmLogout = () => {
		uni.showModal({
			title: '退出登录',
			content: '确定要退出当前账号吗？',
			success: async (res) => {
				if (!res.confirm || loggingOut.value) return
				loggingOut.value = true
				await logout()
				loggingOut.value = false
			}
		})
	}
</script>

<style lang="scss">
	$bg: #0B0B0B;
	$card-bg: #1A1A1C;
	$card-border: #2A2A2D;
	$accent: #C6F432;
	$danger: #FF6B3D;
	$text-main: #FFFFFF;
	$text-sub: #9A9A9E;

	page {
		background-color: $bg;
	}

	.mine-page {
		min-height: 100vh;
		background-color: $bg;
		padding: 24rpx 24rpx 40rpx;
		box-sizing: border-box;
	}

	.card {
		margin-bottom: 24rpx;
		padding: 8rpx 32rpx;
		border-radius: 32rpx;
		background-color: $card-bg;
		border: 2rpx solid $card-border;
	}

	/* 头像、昵称、角色 */
	.user-card {
		display: flex;
		flex-direction: row;
		align-items: center;
		padding: 40rpx 32rpx;
	}

	.avatar {
		flex-shrink: 0;
		width: 128rpx;
		height: 128rpx;
		border-radius: 50%;
		background-color: $card-border;
	}

	.avatar--empty {
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.user-main {
		flex: 1;
		min-width: 0;
		margin-left: 28rpx;
	}

	.nickname {
		display: block;
		font-size: 40rpx;
		font-weight: 700;
		color: $text-main;
		word-break: break-all;
	}

	.role-list {
		display: flex;
		flex-direction: row;
		flex-wrap: wrap;
		margin-top: 8rpx;
	}

	.role {
		margin: 8rpx 12rpx 0 0;
		padding: 4rpx 18rpx;
		border-radius: 999rpx;
		background-color: rgba(198, 244, 50, 0.16);
	}

	.role-text {
		font-size: 24rpx;
		color: $accent;
	}

	/* 详细信息 */
	.info-item {
		display: flex;
		flex-direction: row;
		justify-content: space-between;
		padding: 28rpx 0;
		border-bottom: 1px solid $card-border;

		&:last-child {
			border-bottom: none;
		}
	}

	.info-label {
		flex-shrink: 0;
		margin-right: 32rpx;
		font-size: 28rpx;
		color: $text-sub;
	}

	.info-value {
		min-width: 0;
		font-size: 28rpx;
		color: $text-main;
		text-align: right;
		word-break: break-all;
	}

	/* 加载中 / 失败 */
	.state-card {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 80rpx 32rpx;
	}

	.state-text {
		font-size: 28rpx;
		color: $text-sub;
	}

	.retry-btn {
		margin-top: 32rpx;
		padding: 16rpx 48rpx;
		border-radius: 999rpx;
		background-color: $accent;
	}

	.retry-text {
		font-size: 28rpx;
		font-weight: 700;
		color: #0B0B0B;
	}

	.logout-btn {
		margin-top: 48rpx;
		height: 96rpx;
		line-height: 96rpx;
		border-radius: 999rpx;
		font-size: 30rpx;
		font-weight: 700;

		&::after {
			border: none;
		}
	}

	/* 双类名：覆盖 button 组件的默认 / disabled 配色 */
	.mine-page .logout-btn,
	.mine-page .logout-btn[disabled] {
		background-color: $card-bg;
		color: $danger;
	}
</style>
