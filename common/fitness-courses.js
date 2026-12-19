// 训练课程数据（列表页 train.vue 与跟练页 train-play.vue 共用）
// 示例数据，后续可替换为接口返回
// exercises: 每组动作；seconds 为该组倒计时秒数，reps 为默认次数，weight 为默认重量(kg)
export const courses = [
	{
		id: 1, category: '减脂', level: '进阶', title: 'HIIT 全身燃脂爆汗挑战', duration: 25, kcal: 320,
		exercises: [
			{ name: '开合跳', en: 'Jumping Jacks', target: '全身心肺', seconds: 45, reps: 20, weight: 0,
				desc: '核心收紧，双脚跳开同时双臂举过头顶，落地膝盖微屈缓冲。' },
			{ name: '高抬腿', en: 'High Knees', target: '下肢 · 心肺', seconds: 40, reps: 30, weight: 0,
				desc: '上身保持直立，交替快速抬膝至髋部高度，前脚掌着地。' },
			{ name: '波比跳', en: 'Burpees', target: '全身', seconds: 45, reps: 10, weight: 0,
				desc: '下蹲撑地后双脚后跳成俯撑，收腿起身并向上跳起，全程核心收紧。' },
			{ name: '登山跑', en: 'Mountain Climbers', target: '核心 · 肩部', seconds: 40, reps: 30, weight: 0,
				desc: '俯撑姿势，双膝交替快速向胸口方向提拉，臀部不要抬高。' }
		]
	},
	{
		id: 2, category: '增肌', level: '中级', title: '上肢推力塑形 · 哑铃专练', duration: 35, kcal: 280,
		exercises: [
			{ name: '哑铃卧推', en: 'Dumbbell Bench Press', target: '胸大肌', seconds: 60, reps: 12, weight: 10,
				desc: '肩胛后收下沉，哑铃下放至胸部两侧，发力推起时不要锁死肘关节。' },
			{ name: '哑铃推举', en: 'Dumbbell Shoulder Press', target: '三角肌', seconds: 60, reps: 12, weight: 8,
				desc: '坐姿挺胸，哑铃从耳侧推至头顶，下放时控制速度。' },
			{ name: '俯身臂屈伸', en: 'Triceps Kickback', target: '肱三头肌', seconds: 45, reps: 15, weight: 5,
				desc: '俯身大臂贴紧身体，仅小臂向后伸直，顶峰稍作停顿。' }
		]
	},
	{
		id: 3, category: '瑜伽', level: '新手', title: '睡前肩颈舒缓与核心拉伸', duration: 15, kcal: 85,
		exercises: [
			{ name: '猫牛式', en: 'Cat-Cow', target: '脊柱 · 肩颈', seconds: 60, reps: 10, weight: 0,
				desc: '四点跪姿，吸气塌腰抬头，呼气拱背低头，动作随呼吸缓慢进行。' },
			{ name: '婴儿式', en: "Child's Pose", target: '下背 · 肩部', seconds: 60, reps: 1, weight: 0,
				desc: '跪坐后臀部贴向脚跟，上身前趴，双臂向前延伸，均匀呼吸。' }
		]
	},
	{
		id: 4, category: '居家自重', level: '中级', title: '居家零器械腹肌撕裂者', duration: 18, kcal: 190,
		exercises: [
			{ name: '卷腹', en: 'Crunches', target: '腹直肌', seconds: 45, reps: 20, weight: 0,
				desc: '仰卧屈膝，下背贴地，用腹部力量卷起上背，避免用手拉头。' },
			{ name: '平板支撑', en: 'Plank', target: '核心', seconds: 60, reps: 1, weight: 0,
				desc: '肘部位于肩正下方，身体呈一条直线，收紧腹部与臀部。' }
		]
	},
	{
		id: 5, category: '器械', level: '进阶', title: '健身房下肢力量夯实计划', duration: 45, kcal: 410,
		exercises: [
			{ name: '杠铃深蹲', en: 'Barbell Squat', target: '股四头肌 · 臀部', seconds: 90, reps: 8, weight: 40,
				desc: '双脚与肩同宽，屈髋屈膝下蹲至大腿与地面平行，膝盖与脚尖方向一致。' },
			{ name: '罗马尼亚硬拉', en: 'Romanian Deadlift', target: '腘绳肌 · 臀部', seconds: 90, reps: 10, weight: 30,
				desc: '微屈膝，杠铃贴腿下滑，臀部向后推，背部始终保持平直。' }
		]
	}
]

export const getCourseById = (id) => courses.find(c => String(c.id) === String(id))
