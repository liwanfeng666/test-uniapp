<template>
	<view class="play-page" v-if="course">
		<!-- 自定义导航栏（pages.json 中设置了 navigationStyle: custom） -->
		<!-- 用 fixed + 占位块，避免部分 Android WebView 中 sticky 失效 -->
		<view class="nav" :style="{ paddingTop: statusBarHeight + 'px' }">
			<view class="nav-inner" :style="{ height: navHeight + 'px', paddingRight: capsuleGap + 'px' }">
				<view class="nav-btn" @click="goBack">
					<!-- 项目组件 uni-icons（uni_modules/uni-icons）：arrow-down 收起/返回 -->
					<uni-icons type="arrow-down" size="22" color="#FFFFFF" />
				</view>
				<view class="nav-title">
					<text class="nav-title-main">{{ course.title }}</text>
					<text class="nav-title-sub">第 {{ currentIndex + 1 }} / {{ total }} 组动作</text>
				</view>
				<view class="nav-btn" @click="favorite = !favorite">
					<!-- 项目组件 uni-icons：heart / heart-filled 收藏切换 -->
					<uni-icons :type="favorite ? 'heart-filled' : 'heart'" size="22" color="#22D3EE" />
				</view>
			</view>
		</view>

		<view :style="{ height: (statusBarHeight + navHeight) + 'px' }"></view>

		<view class="content">
			<!-- 实时训练计时 -->
			<view class="card timer-card">
				<text class="timer-label">{{ timerLabel }}</text>
				<text class="timer-value" :class="{ 'timer-value--warn': remaining <= 5 && remaining > 0, 'timer-value--done': remaining === 0 }">
					{{ timeText }}
				</text>
				<view class="timer-actions">
					<view class="reset-btn" @click="resetTimer">
						<!-- 项目组件 uni-icons：refreshempty 重置 -->
						<uni-icons type="refreshempty" size="24" color="#C9C9CD" />
					</view>
					<view class="start-btn" @click="toggleTimer">
						<!-- 播放 / 暂停图标用 CSS 绘制 -->
						<view v-if="running" class="icon-pause">
							<view class="bar"></view>
							<view class="bar"></view>
						</view>
						<view v-else class="icon-play"></view>
						<text class="start-btn-text">{{ running ? '暂停' : (remaining === 0 ? '再来' : (started ? '继续' : '开始')) }}</text>
					</view>
				</view>
			</view>

			<!-- 当前动作 -->
			<view class="card">
				<view class="row-between">
					<!-- 项目组件 uni-tag（uni_modules/uni-tag）：custom-style 改为深色青色配色 -->
					<uni-tag text="当前动作" size="small" :custom-style="currentTagStyle" />
					<text class="muted">目标肌群：{{ exercise.target }}</text>
				</view>
				<text class="exercise-name">{{ exercise.name }} ({{ exercise.en }})</text>
				<text class="exercise-desc">{{ exercise.desc }}</text>
			</view>

			<!-- 记录本组数据 -->
			<view class="card">
				<text class="section-title">记录本组训练数据</text>
				<view class="input-row">
					<view class="input-col">
						<text class="input-label">重量 (kg)</text>
						<!-- 项目组件 uni-number-box（uni_modules/uni-number-box）：
						     点 - / + 按步长调整，也可点中间数字用键盘手动输入（失焦时生效并按 min/max 校正）。
						     组件默认是浅色小尺寸，下方 .data-stepper 样式覆盖为深色大尺寸 -->
						<uni-number-box
							class="data-stepper"
							v-model="weight"
							:min="0"
							:max="500"
							:step="0.5"
							:width="stepperInputWidth"
							background="#0B0B0B"
							color="#FFFFFF"
						/>
					</view>
					<view class="input-col">
						<text class="input-label">次数 (次)</text>
						<uni-number-box
							class="data-stepper"
							v-model="reps"
							:min="0"
							:max="999"
							:step="1"
							:width="stepperInputWidth"
							background="#0B0B0B"
							color="#FFFFFF"
						/>
					</view>
				</view>
				<!-- 常用重量快捷设置（器械类动作才显示） -->
				<view class="quick-row" v-if="exercise.weight > 0">
					<view
						v-for="w in quickWeights"
						:key="w"
						class="quick-chip"
						:class="{ 'quick-chip--active': Number(weight) === w }"
						@click="weight = w"
					>
						<text class="quick-chip-text" :class="{ 'quick-chip-text--active': Number(weight) === w }">{{ w }}kg</text>
					</view>
				</view>
				<view class="finish-btn" @click="finishSet">
					<!-- 项目组件 uni-icons：checkmarkempty 对勾 -->
					<uni-icons type="checkmarkempty" size="20" color="#0B0B0B" />
					<text class="finish-btn-text">{{ isLast ? '完成本组并结束训练' : '完成本组并进入下一组' }}</text>
				</view>
			</view>

			<!-- 下一组动作 -->
			<view class="card next-card" @click="skipToNext">
				<view class="next-icon">
					<view class="icon-skip"><view class="tri"></view><view class="bar"></view></view>
				</view>
				<view class="next-info">
					<text class="muted next-label">下一组动作</text>
					<text class="next-name">{{ nextExercise ? `${nextExercise.name} (${nextExercise.en})` : '已是最后一组' }}</text>
				</view>
				<text class="next-status">{{ nextExercise ? '准备中' : '冲刺' }}</text>
			</view>

			<!-- 已完成记录 -->
			<view class="card" v-if="records.length">
				<text class="section-title">已完成 {{ records.length }} 组</text>
				<view class="record-item" v-for="(r, i) in records" :key="i">
					<text class="record-name">{{ i + 1 }}. {{ r.name }}</text>
					<text class="muted">{{ r.weight }} kg × {{ r.reps }} 次 · {{ r.usedSeconds }}秒</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script setup>
	import { ref, computed } from 'vue'
	import { onLoad, onUnload, onHide, onBackPress } from '@dcloudio/uni-app'
	import { getCourseById } from '@/common/fitness-courses.js'

	// ---------- 导航栏尺寸（适配状态栏和小程序胶囊按钮） ----------
	// 新版本优先用 getWindowInfo，老版本回退 getSystemInfoSync（Android / iOS 均可用）
	const sys = uni.getWindowInfo ? uni.getWindowInfo() : uni.getSystemInfoSync()
	const statusBarHeight = ref(sys.statusBarHeight || 0)
	console.log("手机状态栏的高度:",statusBarHeight);
	const navHeight = ref(52)
	const capsuleGap = ref(16)
	// #ifdef MP
	try {
		// 小程序（如微信小程序、抖音小程序等）开发里，“胶囊按钮”通常指的是小程序页面右上角固定悬浮的那个圆角矩形的系统按钮组
		// 因为它是系统强制渲染、固定在右上角且不能被隐藏或随意遮挡的，自定义导航栏（navigationStyle: "custom"）时，通常需要获取它的位置信息，来让自己的标题栏或搜索框和它垂直对齐、并且避免内容被它挡住：
		const menu = uni.getMenuButtonBoundingClientRect()		// menu:包含 top, bottom, left, right, width, height 的对象（单位 px）
		navHeight.value = (menu.top - statusBarHeight.value) * 2 + menu.height
		// sys.windowWidth:可使用窗口宽度
		capsuleGap.value = sys.windowWidth - menu.left + 8 // 右侧给胶囊留出位置
	} catch (e) {}
	// #endif

	// uni-number-box 的 width 只接受 px 数字，按屏幕宽度计算，保证小屏 Android 也不溢出
	// 屏宽 - 页面左右边距(24) - 卡片内边距(40) - 两列间距(14)，再减去两个按钮(36*2)和间隙
	// 上限 120：H5 宽屏时窗口宽度包含左侧窗口，不限制会超出卡片
	const stepperInputWidth = Math.min(120, Math.max(40, Math.floor((sys.windowWidth - 24 - 40 - 14) / 2 - 72 - 6)))

	// ---------- 课程与动作 ----------
	const course = ref(null)
	const favorite = ref(false)
	const currentIndex = ref(0)
	const total = computed(() => course.value ? course.value.exercises.length : 0)
	const exercise = computed(() => course.value.exercises[currentIndex.value])
	const nextExercise = computed(() => course.value.exercises[currentIndex.value + 1] || null)
	const isLast = computed(() => currentIndex.value >= total.value - 1)

	// ---------- 倒计时 ----------
	const remaining = ref(0) // 剩余秒数
	const running = ref(false)
	const started = ref(false)
	let timer = null
	let endAt = 0 // 结束时间戳，用时间戳计算避免 setInterval 误差累积

	const timeText = computed(() => {
		const m = Math.floor(remaining.value / 60)
		const s = remaining.value % 60
		return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
	})
	const timerLabel = computed(() => {
		if (remaining.value === 0) return '本组时间到'
		if (running.value) return '训练中 · 保持节奏'
		return started.value ? '已暂停' : '实时训练计时'
	})

	const clearTimer = () => {
		if (timer) { clearInterval(timer); timer = null }
	}
	// 定时调用tick实现倒计时
	const tick = () => {
		const left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000))
		remaining.value = left
		if (left === 0) {
			clearTimer()
			running.value = false
			uni.vibrateLong && uni.vibrateLong()
			uni.showToast({ title: '本组时间到，记录数据吧', icon: 'none' })
		}
	}
	const startTimer = () => {
		if (remaining.value === 0) remaining.value = exercise.value.seconds // 时间到后点“再来”
		endAt = Date.now() + remaining.value * 1000
		running.value = true
		started.value = true
		clearTimer()
		timer = setInterval(tick, 250)
	}
	const pauseTimer = () => {
		tick()
		clearTimer()
		running.value = false
	}
	const resetTimer = () => {
		clearTimer()
		running.value = false
		started.value = false
		remaining.value = exercise.value.seconds
	}
	const toggleTimer = () => (running.value ? pauseTimer() : startTimer())

	// ---------- 记录数据 ----------
	const weight = ref(0)
	const reps = ref(0)
	const records = ref([])
	const fillDefaults = () => {
		weight.value = exercise.value.weight
		reps.value = exercise.value.reps
	}
	// 以默认重量为中心给出几个常用值
	const quickWeights = computed(() => {
		const base = exercise.value.weight
		const step = base >= 20 ? 5 : 2
		return [base - step * 2, base - step, base, base + step, base + step * 2].filter(w => w > 0)
	})
	const currentTagStyle = 'background-color:rgba(34,211,238,0.14);border-color:transparent;color:#22D3EE;' +
		'border-radius:6px;padding:3px 10px;font-size:12px;font-weight:600;'

	const goToIndex = (i) => {
		currentIndex.value = i
		resetTimer()
		fillDefaults()
	}

	// uni-number-box 手动输入的值在失焦时才提交。
	// 键盘未收起时直接点按钮，iOS 上可能先触发 click 再 blur，所以先收键盘再延时读取
	const finishSet = () => {
		uni.hideKeyboard()
		setTimeout(doFinishSet, 120)
	}
	const doFinishSet = () => {
		const w = parseFloat(weight.value)
		const r = parseInt(reps.value, 10)
		if (isNaN(r) || r <= 0) {
			uni.showToast({ title: '请填写有效的次数', icon: 'none' })
			return
		}
		records.value.push({
			name: exercise.value.name,
			weight: isNaN(w) ? 0 : w,
			reps: r,
			usedSeconds: exercise.value.seconds - remaining.value
		})
		if (isLast.value) {
			finishWorkout()
		} else {
			goToIndex(currentIndex.value + 1)
			uni.showToast({ title: `下一组：${exercise.value.name}`, icon: 'none' })
		}
	}

	const skipToNext = () => {
		if (!nextExercise.value) return
		uni.showModal({
			title: '跳过本组？',
			content: `本组不记录数据，直接进入「${nextExercise.value.name}」`,
			success: (res) => res.confirm && goToIndex(currentIndex.value + 1)
		})
	}

	const finishWorkout = () => {
		clearTimer()
		running.value = false
		// 训练记录存到本地，key: trainRecords（可改为提交到接口）
		const history = uni.getStorageSync('trainRecords') || []
		history.unshift({ courseId: course.value.id, title: course.value.title, finishedAt: Date.now(), sets: records.value })
		uni.setStorageSync('trainRecords', history.slice(0, 50))

		const volume = records.value.reduce((sum, r) => sum + r.weight * r.reps, 0)
		uni.showModal({
			title: '训练完成 🎉',
			content: `共完成 ${records.value.length} 组动作` + (volume ? `，总训练量 ${volume} kg` : ''),
			showCancel: false,
			confirmText: '返回',
			success: () => leave()
		})
	}

	let leaving = false
	const inProgress = () => !leaving && (records.value.length > 0 || started.value)
	// H5 刷新或直接打开网址、小程序从分享进入时没有上一页，此时回到“训练” tab
	const leave = () => {
		leaving = true
		if (getCurrentPages().length > 1) uni.navigateBack()
		else uni.switchTab({ url: '/pages/tabBar/train/train' })
	}
	const goBack = () => {
		if (!inProgress()) return leave()
		uni.showModal({
			title: '退出训练？',
			content: '当前进度不会保存',
			success: (res) => res.confirm && leave()
		})
	}
	// Android 物理返回键 / 系统返回手势：训练中先确认
	// （iOS 侧滑返回不会触发 onBackPress，已在 pages.json 用 popGesture: none 关闭）
	onBackPress((options) => {
		// 当返回是由代码主动调用uni.navigateBack()触发时，直接放行（不拦截），避免与编程式返回产生递归或死循环
		if (options.from === 'navigateBack') return false
		if (inProgress()) {
			goBack()
			// 返回 true 阻止页面直接出栈销毁,表示“我已处理，别退页面”
			return true
		}
		// 不在 inProgress() 状态时放行，执行默认的页面返回逻辑
		return false
	})

	// H5 依赖浏览器的 Wake Lock（需 https 或 localhost），不支持时会失败；忽略失败，不影响训练
	const keepScreenOn = (on) => uni.setKeepScreenOn({ keepScreenOn: on, fail: () => {} })

	// ---------- 生命周期 ----------
	onLoad((query) => {
		course.value = getCourseById(query.id)
		if (!course.value) {
			uni.showToast({ title: '课程不存在', icon: 'none' })
			setTimeout(leave, 800)
			return
		}
		goToIndex(0)
		keepScreenOn(true) // 跟练时保持屏幕常亮
	})
	onHide(() => running.value && pauseTimer()) // 切到后台自动暂停（iOS 后台会挂起 JS 定时器）
	onUnload(() => {
		clearTimer()
		keepScreenOn(false)
	})
</script>

<style lang="scss">
	$bg: #0B0B0B;
	$card-bg: #1A1A1C;
	$card-border: #2A2A2D;
	$accent: #C6F432;
	$cyan: #22D3EE;
	$text-main: #FFFFFF;
	$text-sub: #9A9A9E;

	page {
		background-color: $bg;
	}

	.play-page {
		min-height: 100vh;
		background-color: $bg;
		padding-bottom: calc(40rpx + env(safe-area-inset-bottom));
	}

	/* 导航栏 */
	.nav {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		/* H5 的 fixed 相对整个浏览器窗口，宽屏时要避开顶部、左侧窗口 */
		/* #ifdef H5 */
		top: var(--top-window-height);
		left: var(--window-left);
		right: var(--window-right);
		/* #endif */
		z-index: 10;
		background-color: $bg;
		border-bottom: 1px solid #1F1F22;
	}

	.nav-inner {
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
		padding-left: 16rpx;
		box-sizing: border-box;
	}

	.nav-btn {
		flex-shrink: 0;
		width: 84rpx;
		height: 84rpx;
		border-radius: 50%;
		background-color: $card-bg;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.nav-title {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 0 16rpx;
	}

	.nav-title-main {
		max-width: 100%;
		font-size: 32rpx;
		font-weight: 700;
		color: $text-main;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
	}

	.nav-title-sub {
		margin-top: 4rpx;
		font-size: 22rpx;
		color: $accent;
	}

	.content {
		padding: 32rpx 24rpx 0;
	}

	/* 卡片 */
	.card {
		background-color: $card-bg;
		border: 2rpx solid $card-border;
		border-radius: 40rpx;
		padding: 40rpx;
		margin-bottom: 36rpx;
	}

	.row-between {
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
	}

	.muted {
		font-size: 26rpx;
		color: $text-sub;
	}

	/* 计时 */
	.timer-card {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 56rpx 40rpx;
	}

	.timer-label {
		font-size: 26rpx;
		font-weight: 600;
		color: $text-sub;
	}

	.timer-value {
		margin: 16rpx 0 36rpx;
		font-size: 128rpx;
		line-height: 1.1;
		font-weight: 700;
		letter-spacing: 6rpx;
		color: $accent;
		/* iOS: Menlo；Android: monospace（Roboto Mono / Droid Sans Mono） */
		font-family: Menlo, 'Roboto Mono', 'Droid Sans Mono', monospace;
		font-variant-numeric: tabular-nums;
	}

	.timer-value--warn {
		color: #FF6B3D;
	}

	.timer-value--done {
		color: $cyan;
	}

	.timer-actions {
		display: flex;
		flex-direction: row;
		align-items: center;
	}

	.reset-btn {
		width: 112rpx;
		height: 112rpx;
		border-radius: 50%;
		background-color: #0E0E0F;
		border: 2rpx solid $card-border;
		display: flex;
		align-items: center;
		justify-content: center;
		margin-right: 32rpx;
	}

	.start-btn {
		height: 112rpx;
		min-width: 280rpx;
		padding: 0 48rpx;
		border-radius: 999rpx;
		background-color: $accent;
		box-shadow: 0 12rpx 40rpx rgba(198, 244, 50, 0.3);
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
	}

	.start-btn:active,
	.reset-btn:active,
	.finish-btn:active,
	.nav-btn:active {
		opacity: 0.8;
	}

	.start-btn-text {
		margin-left: 16rpx;
		font-size: 34rpx;
		font-weight: 700;
		color: #0B0B0B;
	}

	.icon-play {
		width: 0;
		height: 0;
		border-top: 16rpx solid transparent;
		border-bottom: 16rpx solid transparent;
		border-left: 26rpx solid #0B0B0B;
	}

	.icon-pause {
		display: flex;
		flex-direction: row;

		.bar {
			width: 9rpx;
			height: 30rpx;
			border-radius: 3rpx;
			background-color: #0B0B0B;
			margin: 0 4rpx;
		}
	}

	/* 当前动作 */
	.exercise-name {
		display: block;
		margin: 28rpx 0 20rpx;
		font-size: 40rpx;
		font-weight: 700;
		color: $text-main;
	}

	.exercise-desc {
		display: block;
		font-size: 28rpx;
		line-height: 1.6;
		color: #BDBDC2;
	}

	/* 记录数据 */
	.section-title {
		display: block;
		font-size: 30rpx;
		font-weight: 700;
		color: $text-main;
	}

	.input-row {
		display: flex;
		flex-direction: row;
		margin: 28rpx 0 32rpx;
	}

	.input-col {
		flex: 1;

		& + .input-col {
			margin-left: 28rpx;
		}
	}

	.input-label {
		display: block;
		margin-bottom: 14rpx;
		font-size: 26rpx;
		color: $text-sub;
	}

	/* 覆盖 uni-number-box 默认样式：H5 / App 的页面样式默认隔离，需用 :deep() 才能作用到组件内部 */
	.data-stepper.uni-numbox,
	.data-stepper :deep(.uni-numbox) {
		height: 104rpx;
		border-radius: 24rpx;
		border: 2rpx solid $card-border;
		background-color: #0B0B0B;
		overflow: hidden;
		justify-content: space-between;
	}

	.data-stepper :deep(.uni-numbox-btns) {
		width: 36px;
		padding: 0;
	}

	.data-stepper :deep(.uni-numbox--text) {
		font-size: 26px;
		line-height: 26px;
		color: $accent !important;
	}

	.data-stepper :deep(.uni-numbox--disabled) {
		color: #3A3A3E !important;
	}

	.data-stepper :deep(.uni-numbox__value) {
		height: 100%;
		margin: 0;
		font-size: 18px;
		font-weight: 700;
	}

	.quick-row {
		display: flex;
		flex-direction: row;
		flex-wrap: wrap;
		margin: -8rpx 0 28rpx;
	}

	.quick-chip {
		padding: 10rpx 22rpx;
		margin: 0 16rpx 12rpx 0;
		border-radius: 999rpx;
		background-color: #0B0B0B;
		border: 2rpx solid $card-border;
	}

	.quick-chip--active {
		border-color: $accent;
	}

	.quick-chip-text {
		font-size: 24rpx;
		color: $text-sub;
	}

	.quick-chip-text--active {
		color: $accent;
	}

	.finish-btn {
		height: 112rpx;
		border-radius: 32rpx;
		background-image: linear-gradient(90deg, $accent 0%, #00E5FF 100%);
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: center;
	}

	.finish-btn-text {
		margin-left: 12rpx;
		font-size: 32rpx;
		font-weight: 700;
		color: #0B0B0B;
	}

	/* 下一组 */
	.next-card {
		display: flex;
		flex-direction: row;
		align-items: center;
		padding: 32rpx 40rpx;
	}

	.next-icon {
		flex-shrink: 0;
		width: 88rpx;
		height: 88rpx;
		border-radius: 20rpx;
		background-color: #232326;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.icon-skip {
		display: flex;
		flex-direction: row;
		align-items: center;

		.tri {
			width: 0;
			height: 0;
			border-top: 10rpx solid transparent;
			border-bottom: 10rpx solid transparent;
			border-left: 14rpx solid #6E6E73;
		}

		.bar {
			width: 5rpx;
			height: 20rpx;
			margin-left: 3rpx;
			background-color: #6E6E73;
		}
	}

	.next-info {
		flex: 1;
		min-width: 0;
		margin-left: 28rpx;
		display: flex;
		flex-direction: column;
	}

	.next-label {
		font-size: 24rpx;
	}

	.next-name {
		margin-top: 4rpx;
		font-size: 30rpx;
		font-weight: 700;
		color: $text-main;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
	}

	.next-status {
		flex-shrink: 0;
		margin-left: 16rpx;
		font-size: 24rpx;
		color: $accent;
	}

	/* 已完成记录 */
	.record-item {
		display: flex;
		flex-direction: row;
		justify-content: space-between;
		padding: 20rpx 0;
		border-bottom: 1px solid #242427;

		&:last-child {
			border-bottom: none;
		}
	}

	.record-name {
		font-size: 28rpx;
		color: $text-main;
	}
</style>
