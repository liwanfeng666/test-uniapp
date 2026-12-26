// 后端接口配置
// 真机 / 模拟器调试时 localhost 指向设备自身，需改为电脑的局域网 IP，如 http://192.168.1.10:48080
// export const BASE_URL: string = 'http://localhost:48080'
export const BASE_URL: string =
    'https://acid-mothers-powerseller-coral.trycloudflare.com'
// 租户编号：后端要求请求头携带 tenant-id，缺失会返回 code 400
export const TENANT_ID: string = '1'
