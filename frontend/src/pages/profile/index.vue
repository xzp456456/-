<template>
  <view class="nz-page">
    <view class="hero">
      <image class="hero-bg" src="/static/img/bg-profile.jpg" mode="aspectFill" />
      <view class="hero-mask" />
      <view class="hero-body" :style="{ paddingTop: statusBar + 24 + 'px' }">
        <image class="avatar" :src="user?.avatar || '/static/img/avatar-nuan.jpg'" mode="aspectFill" />
        <text class="name">{{ user?.nickname || '未登录' }}</text>
        <text class="bio">{{ user?.bio || '登录后就能开桌、加入和留言' }}</text>
        <text class="loc">{{ user ? `${user.city} · ${user.district}` : '上海 · 静安' }}</text>
      </view>
    </view>

    <view class="stats nz-card">
      <view class="stat">
        <text class="num">{{ hostedCount }}</text>
        <text class="lbl">发起</text>
      </view>
      <view class="stat">
        <text class="num">{{ joinedCount }}</text>
        <text class="lbl">加入</text>
      </view>
      <view class="stat">
        <text class="num">{{ (user?.tastes || []).length }}</text>
        <text class="lbl">口味</text>
      </view>
    </view>

    <view class="panel nz-card">
      <view class="taste-row">
        <text v-for="item in user?.tastes || []" :key="item" class="taste">{{ item }}</text>
      </view>
      <view class="item" @click="goEdit">编辑资料</view>
      <view class="item" @click="goLogin">切换演示账号</view>
      <view class="item" @click="about">关于暖桌</view>
    </view>
  </view>
</template>

<script>
import { request, toast } from '../../utils/request.js'
import { getUser, setSession, getToken } from '../../utils/session.js'

export default {
  data() {
    return {
      statusBar: 20,
      user: null,
      hostedCount: 0,
      joinedCount: 0,
    }
  },
  onShow() {
    this.statusBar = uni.getSystemInfoSync().statusBarHeight || 20
    this.load()
  },
  methods: {
    async load() {
      this.user = getUser()
      try {
        if (getToken()) {
          const me = await request('/auth/me')
          this.user = me.user
          setSession({ token: getToken(), user: me.user })
          const mine = await request('/me/gatherings')
          this.hostedCount = mine.hosted.length
          this.joinedCount = mine.joined.length
        }
      } catch (err) {
        toast(err.message)
      }
    },
    goEdit() {
      uni.navigateTo({ url: '/pages/edit-profile/index' })
    },
    goLogin() {
      uni.navigateTo({ url: '/pages/login/index' })
    },
    about() {
      uni.showModal({
        title: '暖桌',
        content: '暖桌是一个附近约饭组局演示。品牌、界面和文案均为原创，方便在没有微信登录凭证时完整体验。',
        showCancel: false,
      })
    },
  },
}
</script>

<style scoped>
.hero {
  position: relative;
  height: 460rpx;
}
.hero-bg,
.hero-mask {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.hero-mask {
  background: linear-gradient(180deg, rgba(58,42,34,0.15), rgba(58,42,34,0.7));
}
.hero-body {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #fff;
}
.avatar {
  width: 148rpx;
  height: 148rpx;
  border-radius: 50%;
  border: 6rpx solid rgba(255,255,255,0.8);
}
.name {
  margin-top: 16rpx;
  font-size: 40rpx;
  font-weight: 700;
}
.bio, .loc {
  margin-top: 8rpx;
  font-size: 24rpx;
}
.stats {
  margin: -48rpx 28rpx 24rpx;
  position: relative;
  z-index: 2;
  display: flex;
  padding: 28rpx 0;
}
.stat {
  flex: 1;
  text-align: center;
}
.num {
  display: block;
  font-size: 36rpx;
  font-weight: 700;
}
.lbl {
  color: #8a7368;
  font-size: 22rpx;
}
.panel {
  margin: 0 28rpx;
  padding: 12rpx 8rpx 8rpx;
}
.taste-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  padding: 16rpx 20rpx;
}
.taste {
  background: #fff1e8;
  color: #e36b3a;
  padding: 6rpx 16rpx;
  border-radius: 999rpx;
  font-size: 22rpx;
}
.item {
  padding: 28rpx 24rpx;
  border-top: 1rpx solid #f3e6dc;
  font-size: 28rpx;
}
</style>
