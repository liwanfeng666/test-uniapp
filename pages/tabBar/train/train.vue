<template>
	<view class="train-page">
		<!-- 头部：标题 + 课程数量 -->
		<view class="header">
			<text class="header-title">训练与课程</text>
			<view class="header-count">
				<text class="header-count-text">共 </text>
				<text class="header-count-num">{{ filteredCourses.length }}</text>
				<text class="header-count-text"> 门精选</text>
			</view>
		</view>

		<!-- 分类筛选：内置组件 scroll-view，横向滚动的胶囊按钮 -->
		<scroll-view class="filter-scroll" scroll-x :show-scrollbar="false" enable-flex>
			<view class="filter-list">
				<view
					v-for="item in categories"
					:key="item"
					class="filter-chip"
					:class="{ 'filter-chip--active': activeCategory === item }"
					@click="activeCategory = item"
				>
					<text class="filter-chip-text" :class="{ 'filter-chip-text--active': activeCategory === item }">{{ item }}</text>
				</view>
			</view>
		</scroll-view>

		<!-- 课程列表 -->
		<view class="course-list">
			<view
				v-for="course in filteredCourses"
				:key="course.id"
				class="course-card"
				@click="startCourse(course)"
			>
				<view class="course-main">
					<!-- 分类标签 + 难度 -->
					<view class="course-tags">
						<!-- 项目组件 uni-tag（uni_modules/uni-tag）：用 custom-style 覆盖为深色半透明配色 -->
						<uni-tag
							:text="course.category"
							size="small"
							:custom-style="tagStyle(course.category)"
						/>
						<text class="course-level">{{ course.level }}</text>
					</view>

					<text class="course-title">{{ course.title }}</text>

					<!-- 时长 / 热量 / 动作组数 -->
					<view class="course-meta">
						<view class="meta-item">
							<!-- uni-icons 没有时钟图标，这里用纯 CSS 画一个 -->
							<view class="icon-clock"></view>
							<text class="meta-text">{{ course.duration }}分钟</text>
						</view>
						<view class="meta-item">
							<!-- 项目组件 uni-icons（uni_modules/uni-icons）：fire-filled 火焰图标 -->
							<uni-icons type="fire-filled" size="16" color="#FF6B3D" />
							<text class="meta-text">{{ course.kcal }} kcal</text>
						</view>
						<view class="meta-item">
							<!-- 项目组件 uni-icons：list 列表图标 -->
							<uni-icons type="list" size="16" color="#22C7E8" />
							<text class="meta-text">{{ course.groups }} 组动作</text>
						</view>
					</view>
				</view>

				<!-- 播放按钮（CSS 三角形） -->
				<view class="play-btn" @click.stop="startCourse(course)">
					<view class="play-triangle"></view>
				</view>
			</view>

			<!-- 空状态 -->
			<view v-if="filteredCourses.length === 0" class="empty">
				<text class="empty-text">该分类暂无课程</text>
			</view>
		</view>
	</view>
</template>

<script setup>
	import { ref, computed } from 'vue'
	import { courses as courseData } from '@/common/fitness-courses.js'

	// 分类
	const categories = ['全部', '减脂', '增肌', '瑜伽', '居家自重', '器械']
	const activeCategory = ref('全部')

	// 课程数据：放在 common/fitness-courses.js，与跟练页共用
	// groups（动作组数）由 exercises 数量得出
	const courses = ref(courseData.map(c => ({ ...c, groups: c.exercises.length })))

	const filteredCourses = computed(() =>
		activeCategory.value === '全部'
			? courses.value
			: courses.value.filter(c => c.category === activeCategory.value)
	)

	// 分类标签配色：文字色 + 低透明度背景
	const tagColors = {
		'减脂': '#FF6B3D',
		'增肌': '#C6F432',
		'瑜伽': '#22D3EE',
		'居家自重': '#C6F432',
		'器械': '#FF6B3D'
	}
	const hexToRgba = (hex, a) => {
		const n = parseInt(hex.slice(1), 16)
		return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`
	}
	// uni-tag 的 customStyle 只接收字符串
	const tagStyle = (category) => {
		const c = tagColors[category] || '#C6F432'
		return `background-color:${hexToRgba(c, 0.16)};border-color:transparent;color:${c};` +
			`border-radius:999px;padding:3px 10px;font-size:12px;font-weight:600;`
	}

	const startCourse = (course) => {
		// 跳转到跟练页，传课程 id
		uni.navigateTo({ url: `/pages/train-play/train-play?id=${course.id}` })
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

	.train-page {
		min-height: 100vh;
		background-color: $bg;
		padding: 24rpx 24rpx 40rpx;
		box-sizing: border-box;
	}

	/* 头部 */
	.header {
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 28rpx;
	}

	.header-title {
		font-size: 48rpx;
		font-weight: 700;
		color: $text-main;
	}

	.header-count {
		display: flex;
		flex-direction: row;
		align-items: baseline;
	}

	.header-count-text {
		font-size: 28rpx;
		color: $text-sub;
	}

	.header-count-num {
		font-size: 30rpx;
		font-weight: 700;
		color: $text-main;
	}

	/* 分类筛选 */
	.filter-scroll {
		width: 100%;
		white-space: nowrap;
		margin-bottom: 36rpx;
	}

	.filter-list {
		display: flex;
		flex-direction: row;
	}

	.filter-chip {
		flex-shrink: 0;
		height: 76rpx;
		padding: 0 38rpx;
		margin-right: 20rpx;
		border-radius: 999rpx;
		background-color: $card-bg;
		border: 2rpx solid $card-border;
		display: flex;
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
	}

	.filter-chip--active {
		background-color: $accent;
		border-color: $accent;
	}

	.filter-chip-text {
		font-size: 28rpx;
		color: $text-sub;
	}

	.filter-chip-text--active {
		color: #0B0B0B;
		font-weight: 700;
	}

	/* 课程卡片 */
	.course-card {
		display: flex;
		flex-direction: row;
		align-items: center;
		background-color: $card-bg;
		border: 2rpx solid $card-border;
		border-radius: 40rpx;
		padding: 40rpx 40rpx 40rpx 48rpx;
		margin-bottom: 36rpx;
	}

	.course-card:active {
		opacity: 0.85;
	}

	.course-main {
		flex: 1;
		min-width: 0;
	}

	.course-tags {
		display: flex;
		flex-direction: row;
		align-items: center;
		margin-bottom: 16rpx;
	}

	.course-level {
		margin-left: 20rpx;
		font-size: 24rpx;
		color: $text-sub;
	}

	.course-title {
		display: block;
		font-size: 34rpx;
		font-weight: 700;
		color: $text-main;
		margin-bottom: 16rpx;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
	}

	.course-meta {
		display: flex;
		flex-direction: row;
		align-items: center;
		flex-wrap: wrap;
	}

	.meta-item {
		display: flex;
		flex-direction: row;
		align-items: center;
		margin-right: 28rpx;
	}

	.meta-text {
		margin-left: 8rpx;
		font-size: 26rpx;
		color: $text-sub;
	}

	/* CSS 时钟图标 */
	.icon-clock {
		position: relative;
		width: 26rpx;
		height: 26rpx;
		border: 4rpx solid $text-sub;
		border-radius: 50%;
		box-sizing: border-box;

		&::before,
		&::after {
			content: '';
			position: absolute;
			left: 50%;
			top: 50%;
			background-color: $text-sub;
			border-radius: 2rpx;
		}

		&::before { /* 时针（竖） */
			width: 3rpx;
			height: 9rpx;
			transform: translate(-50%, -100%);
		}

		&::after { /* 分针（横） */
			width: 7rpx;
			height: 3rpx;
			transform: translate(0, -50%);
		}
	}

	/* 播放按钮 */
	.play-btn {
		flex-shrink: 0;
		width: 120rpx;
		height: 120rpx;
		margin-left: 24rpx;
		border-radius: 32rpx;
		background-color: #0E0E0F;
		border: 2rpx solid $card-border;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.play-triangle {
		width: 0;
		height: 0;
		margin-left: 6rpx;
		border-top: 14rpx solid transparent;
		border-bottom: 14rpx solid transparent;
		border-left: 24rpx solid $accent;
	}

	/* 空状态 */
	.empty {
		padding: 120rpx 0;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.empty-text {
		font-size: 28rpx;
		color: $text-sub;
	}
</style>
