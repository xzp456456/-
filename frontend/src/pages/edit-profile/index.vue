<template>
  <view class="nz-page">
    <view class="form nz-card">
      <text class="label">昵称</text>
      <input class="input" v-model="nickname" maxlength="12" />
      <text class="label">介绍</text>
      <textarea class="textarea" v-model="bio" maxlength="80" />
      <text class="label">常出没</text>
      <input class="input" v-model="district" maxlength="12" />
      <text class="label">口味</text>
      <view class="chips">
        <view
          v-for="item in cuisines"
          :key="item"
          class="chip"
          :class="{ on: tastes.includes(item) }"
          @click="toggle(item)"
        >{{ item }}</view>
      </view>
      <view class="nz-btn" @click="save">保存</view>
    </view>
  </view>
</template>

<script>
import { request, toast } from '../../utils/request.js'
import { getToken, getUser, setSession } from '../../utils/session.js'

export default {
  data() {
    return {
      nickname: '',
      bio: '',
      district: '',
      tastes: [],
      cuisines: ['火锅', '烧烤', '日料', '家常', '咖啡', '夜宵', '早午餐'],
    }
  },
  onShow() {
    const user = getUser() || {}
    this.nickname = user.nickname || ''
    this.bio = user.bio || ''
    this.district = user.district || '静安'
    this.tastes = [...(user.tastes || [])]
  },
  methods: {
    toggle(item) {
      if (this.tastes.includes(item)) this.tastes = this.tastes.filter((x) => x !== item)
      else this.tastes = [...this.tastes, item]
    },
    async save() {
      try {
        const data = await request('/auth/me', {
          method: 'PATCH',
          data: {
            nickname: this.nickname,
            bio: this.bio,
            district: this.district,
            tastes: this.tastes,
          },
        })
        setSession({ token: getToken(), user: data.user })
        toast('资料已保存')
        uni.navigateBack()
      } catch (err) {
        toast(err.message)
      }
    },
  },
}
</script>

<style scoped>
.form { margin: 24rpx 28rpx; padding: 28rpx; }
.label { display: block; margin: 16rpx 0 10rpx; font-weight: 600; }
.input, .textarea {
  background: #fff6ee;
  border-radius: 18rpx;
  padding: 18rpx 20rpx;
}
.textarea { width: 100%; min-height: 140rpx; box-sizing: border-box; }
.chips { display: flex; flex-wrap: wrap; gap: 12rpx; }
.chip {
  padding: 10rpx 20rpx;
  border-radius: 999rpx;
  background: #fff6ee;
  color: #8a7368;
}
.chip.on { background: #e36b3a; color: #fff; }
.nz-btn { margin-top: 32rpx; }
</style>
