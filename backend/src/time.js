const SHANGHAI = 'Asia/Shanghai'

function pad(value) {
  return String(value).padStart(2, '0')
}

export function shanghaiParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: SHANGHAI,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    weekday: 'short',
    hour12: false,
  }).formatToParts(date)
  const pick = (type) => parts.find((item) => item.type === type)?.value
  const hour = pick('hour') === '24' ? '00' : pick('hour')
  return {
    year: pick('year'),
    month: pick('month'),
    day: pick('day'),
    hour,
    minute: pick('minute'),
    weekday: pick('weekday'),
    minutes: Number(hour) * 60 + Number(pick('minute')),
  }
}

export function shanghaiIso(year, month, day, hour, minute) {
  return new Date(`${year}-${month}-${day}T${pad(hour)}:${pad(minute)}:00+08:00`).toISOString()
}

export function addShanghaiDays(parts, days) {
  const utc = Date.parse(`${parts.year}-${parts.month}-${parts.day}T12:00:00+08:00`) + days * 24 * 3600 * 1000
  return shanghaiParts(new Date(utc))
}

export function nextShanghaiSlot(hour, minute, { minLeadMinutes = 40 } = {}) {
  const now = shanghaiParts()
  const todaySlot = Number(hour) * 60 + Number(minute)
  const day = now.minutes + minLeadMinutes < todaySlot ? now : addShanghaiDays(now, 1)
  return shanghaiIso(day.year, day.month, day.day, hour, minute)
}

export function nextWeekendShanghaiSlot(hour, minute) {
  let day = shanghaiParts()
  for (let i = 0; i < 8; i += 1) {
    const candidate = i === 0 ? day : addShanghaiDays(shanghaiParts(), i)
    const weekend = candidate.weekday === 'Sat' || candidate.weekday === 'Sun'
    const slotMinutes = Number(hour) * 60 + Number(minute)
    const upcoming = i > 0 || candidate.minutes + 40 < slotMinutes
    if (weekend && upcoming) {
      return shanghaiIso(candidate.year, candidate.month, candidate.day, hour, minute)
    }
  }
  const fallback = addShanghaiDays(day, 1)
  return shanghaiIso(fallback.year, fallback.month, fallback.day, hour, minute)
}

export function nextSundayShanghaiSlot(hour, minute) {
  for (let i = 0; i < 8; i += 1) {
    const candidate = addShanghaiDays(shanghaiParts(), i)
    const slotMinutes = Number(hour) * 60 + Number(minute)
    const upcoming = i > 0 || candidate.minutes + 40 < slotMinutes
    if (candidate.weekday === 'Sun' && upcoming) {
      return shanghaiIso(candidate.year, candidate.month, candidate.day, hour, minute)
    }
  }
  const fallback = addShanghaiDays(shanghaiParts(), 7)
  return shanghaiIso(fallback.year, fallback.month, fallback.day, hour, minute)
}
