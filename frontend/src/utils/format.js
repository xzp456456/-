function shanghaiParts(date) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date)
  const pick = (type) => parts.find((item) => item.type === type)?.value
  return {
    year: pick('year'),
    month: pick('month'),
    day: pick('day'),
    hour: pick('hour') === '24' ? '00' : pick('hour'),
    minute: pick('minute'),
  }
}

export function shanghaiNowPlus(hours) {
  return shanghaiParts(new Date(Date.now() + hours * 3600 * 1000))
}

export function formatTime(iso) {
  const date = shanghaiParts(new Date(iso))
  const now = shanghaiParts(new Date())
  const tomorrow = shanghaiParts(new Date(Date.now() + 24 * 3600 * 1000))
  const hm = `${date.hour}:${date.minute}`
  if (date.year === now.year && date.month === now.month && date.day === now.day) return `今天 ${hm}`
  if (date.year === tomorrow.year && date.month === tomorrow.month && date.day === tomorrow.day) return `明天 ${hm}`
  return `${Number(date.month)}月${Number(date.day)}日 ${hm}`
}

export function statusText(status) {
  return {
    recruiting: '招募中',
    full: '已满员',
    ended: '已结束',
    cancelled: '已取消',
  }[status] || status
}

export function cuisineCover(cuisine) {
  return {
    火锅: '/static/img/cover-hotpot.jpg',
    烧烤: '/static/img/cover-bbq.jpg',
    日料: '/static/img/cover-japanese.jpg',
    家常: '/static/img/cover-home.jpg',
    咖啡: '/static/img/cover-cafe.jpg',
    夜宵: '/static/img/cover-night.jpg',
    早午餐: '/static/img/cover-brunch.jpg',
  }[cuisine] || '/static/img/cover-home.jpg'
}
