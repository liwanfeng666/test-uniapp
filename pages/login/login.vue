<template>
	<!-- 已登录时会直接跳转首页，判断完成前只显示背景，避免表单闪现 -->
	<view class="login-page">
		<template v-if="showForm">
			<text class="title">欢迎登录</text>
			<text class="subtitle">登录后开始你的训练</text>

			<view class="field">
				<uni-icons type="person" size="20" color="#9A9A9E" />
				<input class="field-input" v-model="username" placeholder="请输入用户名"
					placeholder-style="color:#6A6A6E" :maxlength="50" confirm-type="next" />
			</view>
			<view class="field">
				<uni-icons type="locked" size="20" color="#9A9A9E" />
				<input class="field-input" v-model="password" :password="!showPassword" placeholder="请输入密码"
					placeholder-style="color:#6A6A6E" :maxlength="50" confirm-type="done" @confirm="submit" />
				<view class="eye" @click="showPassword = !showPassword">
					<uni-icons :type="showPassword ? 'eye' : 'eye-slash'" size="20" color="#9A9A9E" />
				</view>
			</view>

			<button class="login-btn" :class="{ 'login-btn--loading': loading }" :loading="loading"
				:disabled="loading" @click="submit">{{ loading ? '登录中' : '登录' }}</button>
		</template>
	</view>
</template>

<script setup lang="ts">
	import { ref } from 'vue'
	import { onLoad } from '@dcloudio/uni-app'
	import { login, isLoggedIn } from '@/common/auth'

	// 首页：底部第一个 tab
	const HOME_PAGE = '/pages/tabBar/train/train'

	const username = ref('')
	const password = ref('')
	const showPassword = ref(false)
	const loading = ref(false)
	const showForm = ref(false)

	onLoad(() => {
		if (!isLoggedIn()) {
			showForm.value = true
			return
		}
		// 跳转失败时回退为显示登录表单
		uni.switchTab({ url: HOME_PAGE, fail: () => { showForm.value = true } })
	})

	const toast = (title: string) => uni.showToast({ title, icon: 'none' })

	const submit = async () => {
		if (loading.value) return
		const name = username.value.trim()
		if (!name) return toast('请输入用户名')
		if (!password.value) return toast('请输入密码')

		uni.hideKeyboard()
		loading.value = true
		try {
			await login(name, password.value)
			// 首页是 tabBar 页面，只能用 switchTab（会同时关闭登录页）
			uni.switchTab({ url: HOME_PAGE })
		} catch (e) {
			toast(e instanceof Error ? e.message : '登录失败，请稍后重试')
		} finally {
			loading.value = false
		}
	}
</script>

<style lang="scss">
	$bg: #0B0B0B;
	$card-bg: #1A1A1C;
	$card-border: #2A2A2D;
	$accent: #C6F432;
	$text-main: #FFFFFF;
	$text-sub: #9A9A9E;

	page {
		background-color: $bg;
	}

	.login-page {
		min-height: 100vh;
		background-color: $bg;
		padding: 120rpx 48rpx 40rpx;
		box-sizing: border-box;
	}

	.title {
		display: block;
		font-size: 56rpx;
		font-weight: 700;
		color: $text-main;
	}

	.subtitle {
		display: block;
		margin: 16rpx 0 80rpx;
		font-size: 28rpx;
		color: $text-sub;
	}

	.field {
		display: flex;
		flex-direction: row;
		align-items: center;
		height: 104rpx;
		padding: 0 32rpx;
		margin-bottom: 32rpx;
		border-radius: 24rpx;
		background-color: $card-bg;
		border: 2rpx solid $card-border;
		box-sizing: border-box;
	}

	.field-input {
		flex: 1;
		min-width: 0;
		height: 100%;
		margin-left: 20rpx;
		font-size: 30rpx;
		color: $text-main;
		/* 部分 HBuilderX 版本（如 5.24）的 H5 会给 input 默认加白底，需显式设为透明 */
		background-color: transparent;
	}

	.eye {
		padding: 16rpx 0 16rpx 24rpx;
	}

	.login-btn {
		margin-top: 64rpx;
		height: 104rpx;
		line-height: 104rpx;
		border-radius: 999rpx;
		font-size: 32rpx;
		font-weight: 700;
	}

	/* 双类名：覆盖 button 组件的默认 / disabled 配色 */
	.login-page .login-btn,
	.login-page .login-btn[disabled] {
		background-color: $accent;
		color: #0B0B0B;
	}

	.login-page .login-btn--loading {
		opacity: 0.7;
	}
</style>
