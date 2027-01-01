import { db, nowIso } from './db.js'
import { nextShanghaiSlot, nextSundayShanghaiSlot, nextWeekendShanghaiSlot } from './time.js'

const force = process.argv.includes('--force')

export function seedIfNeeded({ reset = false } = {}) {
  const count = db.prepare('SELECT COUNT(*) AS n FROM users').get().n
  if (count > 0 && !reset && !force) return false

  db.exec(`
    DELETE FROM messages;
    DELETE FROM members;
    DELETE FROM gatherings;
    DELETE FROM venues;
    DELETE FROM users;
    DELETE FROM sqlite_sequence;
  `)

  const insertUser = db.prepare(`
    INSERT INTO users (nickname, avatar, bio, city, district, tastes, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `)
  const users = [
    ['暖暖', '/static/img/avatar-nuan.jpg', '下班想找人吃顿热乎的。', '上海', '静安', ['火锅', '家常', '咖啡']],
    ['阿茶', '/static/img/avatar-cha.jpg', '火锅爱好者，能吃辣。', '上海', '静安', ['火锅', '烧烤']],
    ['小林', '/static/img/avatar-lin.jpg', '喜欢慢慢吃饭，不赶时间。', '上海', '徐汇', ['烧烤', '日料']],
    ['米粒', '/static/img/avatar-mi.jpg', '新来上海，想认识饭搭子。', '上海', '黄浦', ['日料', '咖啡']],
    ['周周', '/static/img/avatar-zhou.jpg', '周末会做饭，也爱出门拼桌。', '上海', '长宁', ['家常', '早午餐']],
    ['阿南', '/static/img/avatar-nan.jpg', '夜猫子，夜宵局常驻。', '上海', '杨浦', ['夜宵', '烧烤']],
  ]
  const created = nowIso()
  for (const row of users) {
    insertUser.run(row[0], row[1], row[2], row[3], row[4], JSON.stringify(row[5]), created)
  }

  const insertVenue = db.prepare(`
    INSERT INTO venues (name, cuisine, district, address, distance_km, cover)
    VALUES (?, ?, ?, ?, ?, ?)
  `)
  const venues = [
    ['铜锅里', '火锅', '静安', '愚园路 218 号', 0.8, '/static/img/cover-hotpot.jpg'],
    ['炭火巷', '烧烤', '徐汇', '永康路 66 号', 2.4, '/static/img/cover-bbq.jpg'],
    ['夜半食堂', '日料', '黄浦', '进贤路 19 号', 3.1, '/static/img/cover-japanese.jpg'],
    ['家门口小馆', '家常', '长宁', '安西路 45 号', 4.0, '/static/img/cover-home.jpg'],
    ['窗边咖啡', '咖啡', '静安', '巨鹿路 801 号', 1.1, '/static/img/cover-cafe.jpg'],
    ['巷口面铺', '夜宵', '杨浦', '大学路 120 号', 6.2, '/static/img/cover-night.jpg'],
    ['周日桌子', '早午餐', '徐汇', '安福路 233 号', 2.8, '/static/img/cover-brunch.jpg'],
    ['暖锅小院', '火锅', '长宁', '定西路 710 号', 3.6, '/static/img/cover-hotpot.jpg'],
  ]
  for (const row of venues) insertVenue.run(...row)

  const insertGathering = db.prepare(`
    INSERT INTO gatherings (title, cuisine, venue_id, host_id, start_at, seats, budget, note, cover, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)
  const insertMember = db.prepare(`
    INSERT INTO members (gathering_id, user_id, role, joined_at) VALUES (?, ?, ?, ?)
  `)
  const insertMessage = db.prepare(`
    INSERT INTO messages (gathering_id, user_id, content, created_at) VALUES (?, ?, ?, ?)
  `)

  const gatherings = [
    ['铜锅小聚，还差两双筷子', '火锅', 1, 2, nextShanghaiSlot(18, 30), 4, 98, '微辣鸳鸯锅，能吃香菜。到了直接入座。', '/static/img/cover-hotpot.jpg', 'recruiting', [2, 3]],
    ['下班去炭火巷烤一会儿', '烧烤', 2, 3, nextShanghaiSlot(19, 0), 5, 80, '想找不劝酒的朋友，烤串配酸梅汤。', '/static/img/cover-bbq.jpg', 'recruiting', [3]],
    ['一个人也想吃寿司', '日料', 3, 4, nextShanghaiSlot(12, 0), 3, 120, '安静一点，边吃边聊最近看的电影。', '/static/img/cover-japanese.jpg', 'recruiting', [4, 6]],
    ['周末家常菜拼一桌', '家常', 4, 5, nextWeekendShanghaiSlot(12, 0), 6, 60, '老板会做糖醋排骨，适合慢慢吃。', '/static/img/cover-home.jpg', 'recruiting', [5, 1]],
    ['窗边咖啡，不谈工作', '咖啡', 5, 6, nextShanghaiSlot(12, 30), 4, 45, '带本书也行，主要是有人一起坐坐。', '/static/img/cover-cafe.jpg', 'recruiting', [6]],
    ['夜里去吃一碗热汤面', '夜宵', 6, 6, nextShanghaiSlot(21, 30), 4, 35, '加班结束来一碗，不赶最后一班地铁也没关系。', '/static/img/cover-night.jpg', 'recruiting', [6, 2]],
    ['周末早午餐，晒晒太阳', '早午餐', 7, 2, nextSundayShanghaiSlot(11, 0), 4, 70, '靠窗位，适合拍照也适合发呆。', '/static/img/cover-brunch.jpg', 'recruiting', [2, 4, 5]],
    ['小院火锅已经坐满', '火锅', 8, 5, nextShanghaiSlot(18, 30), 4, 90, '这桌已经满员，可以看看别的局。', '/static/img/cover-hotpot.jpg', 'full', [5, 1, 3, 4]],
  ]

  gatherings.forEach((g, index) => {
    const [title, cuisine, venueId, hostId, startAt, seats, budget, note, cover, status, memberIds] = g
    const result = insertGathering.run(title, cuisine, venueId, hostId, startAt, seats, budget, note, cover, status, created)
    const gatheringId = Number(result.lastInsertRowid)
    memberIds.forEach((uid) => {
      insertMember.run(gatheringId, uid, uid === hostId ? 'host' : 'guest', created)
    })
    insertMessage.run(gatheringId, hostId, '我先订好位置了，到了跟我说一声。', created)
    if (memberIds[1]) {
      insertMessage.run(gatheringId, memberIds[1], '收到，我会准时到。', created)
    }
    if (index === 0) {
      insertMessage.run(gatheringId, 3, '我可以带一盒水果。', created)
    }
  })

  return true
}

if (import.meta.url === `file://${process.argv[1]}`) {
  seedIfNeeded({ reset: force })
  console.log('seed complete')
}
