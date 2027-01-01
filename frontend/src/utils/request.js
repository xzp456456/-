import { API_BASE } from '../config.js'
import { getToken } from './session.js'

export function request(path, options = {}) {
  return new Promise((resolve, reject) => {
    uni.request({
      url: `${API_BASE}${path}`,
      method: options.method || 'GET',
      data: options.data,
      header: {
        'Content-Type': 'application/json',
        Authorization: getToken() ? `Bearer ${getToken()}` : '',
      },
      success: (res) => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data)
          return
        }
        const message = res.data?.error || `请求失败 (${res.statusCode})`
        reject(new Error(message))
      },
      fail: (err) => {
        reject(new Error(err.errMsg || '网络不可用，请确认后端已启动'))
      },
    })
  })
}

export function toast(title) {
  uni.showToast({ title, icon: 'none' })
}
