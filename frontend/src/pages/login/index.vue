<template>
  <view class="nz-page login">
    <image class="bg" src="/static/img/banner-toast.jpg" mode="aspectFill" />
    <view class="mask" />
    <view class="panel nz-card">
      <image class="logo" src="/static/img/logo-mark.jpg" mode="aspectFill" />
      <text class="title">进入暖桌</text>
      <text class="sub">演示环境不用微信授权，选一个饭友身份即可。</text>
      <view
        v-for="item in users"
        :key="item.id"
        class="user"
        @click="loginAs(item.id)"
      >
        <image :src="item.avatar" mode="aspectFill" />
        <text>{{ item.nickname }}</text>
      </view>
      <input class="input" v-model="nickname" maxlength="12" placeholder="或者给自己起个新昵称" />
      <view class="nz-btn" @click="loginNew">用新昵称进入</view>
    </view>
  </view>
</template>

<script>
import { request, toast } from '../../utils/request.js'
import { setSession } from '../../utils/session.js'

export default {
  data() {
    return { users: [], nickname: '' }
  },
  onShow() {
    this.load()
  },
  methods: {
    async load() {
      try {
        const data = await request('/meta')
        this.users = data.demoUsers || []
      } catch (err) {
        toast(err.message)
      }
    },
    async loginAs(userId) {
      try {
        const data = await request('/auth/demo', { method: 'POST', data: { userId } })
        setSession(data)
        toast(`你好，${data.user.nickname}`)
        uni.switchTab({ url: '/pages/discover/index' })
      } catch (err) {
        toast(err.message)
      }
    },
    async loginNew() {
      if (!this.nickname.trim()) return toast('先写一个昵称')
      try {
        const data = await request('/auth/demo', { method: 'POST', data: { nickname: this.nickname.trim() } })
        setSession(data)
        uni.switchTab({ url: '/pages/discover/index' })
      } catch (err) {
        toast(err.message)
      }
    },
  },
}
</script>

<style scoped>
.login { position: relative; min-height: 100vh; }
.bg, .mask { position: absolute; inset: 0; width: 100%; height: 100%; }
.mask { background: rgba(58,42,34,0.45); }
.panel {
  position: relative;
  z-index: 1;
  margin: 80rpx 32rpx;
  padding: 36rpx 28rpx;
}
.logo {
  width: 112rpx;
  height: 112rpx;
  border-radius: 50%;
  display: block;
  margin: 0 auto 12rpx;
}
.title {
  display: block;
  text-align: center;
  font-size: 40rpx;
  font-weight: 700;
}
.sub {
  display: block;
  text-align: center;
  color: #8a7368;
  font-size: 24rpx;
  margin: 10rpx 0 24rpx;
}
.user {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 16rpx 8rpx;
  border-bottom: 1rpx solid #f3e6dc;
}
.user image {
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
}
.input {
  margin: 24rpx 0;
  background: #fff6ee;
  border-radius: 18rpx;
  padding: 18rpx 20rpx;
}
</style>
