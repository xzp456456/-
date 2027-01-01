<template>
  <view class="nz-page" v-if="gathering">
    <image class="cover" :src="gathering.cover" mode="aspectFill" />
    <view class="panel nz-card">
      <view class="row">
        <text class="cuisine">{{ gathering.cuisine }}</text>
        <text class="status">{{ statusText(gathering.status) }}</text>
      </view>
      <text class="title">{{ gathering.title }}</text>
      <text class="note">{{ gathering.note || '发起人还没写下备注。' }}</text>
      <view class="info">时间 {{ formatTime(gathering.startAt) }}</view>
      <view class="info">地点 {{ gathering.venue.name }} · {{ gathering.venue.address }}</view>
      <view class="info">距离 {{ gathering.venue.district }} · {{ gathering.venue.distanceKm }}km</view>
      <view class="info">人数 {{ gathering.memberCount }}/{{ gathering.seats }} · 人均 {{ gathering.budget }} 元</view>
    </view>

    <view class="panel nz-card">
      <text class="block-title">同桌的人</text>
      <view class="member" v-for="member in gathering.members" :key="member.id">
        <image :src="member.avatar" mode="aspectFill" />
        <view>
          <text class="member-name">{{ member.nickname }} {{ member.role === 'host' ? '· 发起人' : '' }}</text>
          <text class="member-bio">{{ member.bio }}</text>
        </view>
      </view>
    </view>

    <view class="panel nz-card">
      <text class="block-title">桌上留言</text>
      <view v-if="!messages.length" class="nz-muted">还没有留言</view>
      <view class="msg" v-for="item in messages" :key="item.id">
        <image :src="item.user.avatar" mode="aspectFill" />
        <view>
          <text class="member-name">{{ item.user.nickname }}</text>
          <text class="msg-text">{{ item.content }}</text>
        </view>
      </view>
      <view v-if="gathering.joined" class="composer">
        <input v-model="draft" maxlength="80" placeholder="说一句到店时间或口味" />
        <view class="send" @click="send">发送</view>
      </view>
    </view>

    <view class="actions">
      <view v-if="!gathering.joined && gathering.status === 'recruiting'" class="nz-btn" @click="join">加入这桌</view>
      <view v-else-if="gathering.joined && !gathering.isHost" class="nz-btn ghost" @click="leave">退出这桌</view>
      <view v-else-if="gathering.isHost && gathering.status !== 'cancelled'" class="nz-btn muted" @click="cancel">取消这桌</view>
      <view v-else class="nz-btn muted">这桌暂时不能加入</view>
    </view>
  </view>
</template>

<script>
import { request, toast } from '../../utils/request.js'
import { formatTime, statusText } from '../../utils/format.js'

export default {
  data() {
    return {
      id: null,
      gathering: null,
      messages: [],
      draft: '',
    }
  },
  onLoad(query) {
    this.id = query.id
    this.load()
  },
  methods: {
    formatTime,
    statusText,
    async load() {
      try {
        const data = await request(`/gatherings/${this.id}`)
        this.gathering = data.gathering
        this.messages = data.messages || []
      } catch (err) {
        toast(err.message)
      }
    },
    async join() {
      try {
        await request(`/gatherings/${this.id}/join`, { method: 'POST' })
        toast('已加入这桌')
        this.load()
      } catch (err) {
        toast(err.message)
      }
    },
    async leave() {
      try {
        await request(`/gatherings/${this.id}/leave`, { method: 'POST' })
        toast('已退出')
        this.load()
      } catch (err) {
        toast(err.message)
      }
    },
    async cancel() {
      try {
        await request(`/gatherings/${this.id}/cancel`, { method: 'POST' })
        toast('这桌已取消')
        this.load()
      } catch (err) {
        toast(err.message)
      }
    },
    async send() {
      if (!this.draft.trim()) return
      try {
        const data = await request(`/gatherings/${this.id}/messages`, {
          method: 'POST',
          data: { content: this.draft.trim() },
        })
        this.messages = data.messages
        this.draft = ''
      } catch (err) {
        toast(err.message)
      }
    },
  },
}
</script>

<style scoped>
.cover {
  width: 100%;
  height: 380rpx;
}
.panel {
  margin: 20rpx 28rpx 0;
  padding: 24rpx;
}
.row {
  display: flex;
  justify-content: space-between;
}
.cuisine {
  color: #e36b3a;
  background: #fff1e8;
  padding: 4rpx 14rpx;
  border-radius: 999rpx;
  font-size: 22rpx;
}
.status { color: #3d8b6e; font-size: 24rpx; }
.title {
  display: block;
  margin-top: 14rpx;
  font-size: 40rpx;
  font-weight: 700;
}
.note, .info {
  display: block;
  margin-top: 10rpx;
  color: #8a7368;
  font-size: 26rpx;
}
.block-title {
  display: block;
  font-weight: 700;
  margin-bottom: 16rpx;
}
.member, .msg {
  display: flex;
  gap: 16rpx;
  margin-bottom: 16rpx;
}
.member image, .msg image {
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
}
.member-name { display: block; font-weight: 600; }
.member-bio, .msg-text { display: block; color: #8a7368; font-size: 24rpx; margin-top: 4rpx; }
.composer {
  display: flex;
  gap: 12rpx;
  margin-top: 8rpx;
}
.composer input {
  flex: 1;
  background: #fff6ee;
  border-radius: 999rpx;
  padding: 14rpx 20rpx;
}
.send {
  background: #e36b3a;
  color: #fff;
  border-radius: 999rpx;
  padding: 14rpx 24rpx;
}
.actions {
  margin: 28rpx;
}
</style>
