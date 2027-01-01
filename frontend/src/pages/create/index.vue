<template>
  <view class="nz-page">
    <view class="banner">
      <image class="banner-bg" src="/static/img/bg-create.jpg" mode="aspectFill" />
      <view class="banner-mask" />
      <view class="banner-copy">
        <text class="banner-title">开一桌，等人来</text>
        <text class="banner-sub">选好地点、时间和人数，附近的人就能看见。</text>
      </view>
    </view>

    <view class="form nz-card">
      <text class="label">这桌叫什么</text>
      <input class="input" v-model="title" maxlength="24" placeholder="比如：周五火锅，还差两双筷子" />

      <text class="label">想吃什么</text>
      <view class="chips">
        <view
          v-for="item in cuisines"
          :key="item"
          class="chip"
          :class="{ on: cuisine === item }"
          @click="pickCuisine(item)"
        >{{ item }}</view>
      </view>

      <text class="label">去哪里吃</text>
      <view
        v-for="venue in venues"
        :key="venue.id"
        class="venue"
        :class="{ on: venueId === venue.id }"
        @click="venueId = venue.id"
      >
        <image :src="venue.cover" mode="aspectFill" />
        <view>
          <text class="venue-name">{{ venue.name }}</text>
          <text class="venue-meta">{{ venue.district }} · {{ venue.address }} · {{ venue.distanceKm }}km</text>
        </view>
      </view>

      <text class="label">什么时候</text>
      <picker mode="date" :value="date" @change="date = $event.detail.value">
        <view class="picker">{{ date }}</view>
      </picker>
      <picker mode="time" :value="time" @change="time = $event.detail.value">
        <view class="picker">{{ time }}</view>
      </picker>

      <text class="label">几个人一桌</text>
      <view class="chips">
        <view v-for="n in [2,3,4,5,6,8]" :key="n" class="chip" :class="{ on: seats === n }" @click="seats = n">{{ n }} 人</view>
      </view>

      <text class="label">人均预算</text>
      <input class="input" type="number" v-model="budget" placeholder="例如 80" />

      <text class="label">想说的话</text>
      <textarea class="textarea" v-model="note" maxlength="120" placeholder="口味、是否能吃辣、希望怎样的饭友" />

      <view class="nz-btn" @click="submit">发布这桌</view>
    </view>
  </view>
</template>

<script>
import { request, toast } from '../../utils/request.js'
import { shanghaiNowPlus } from '../../utils/format.js'

export default {
  data() {
    const later = shanghaiNowPlus(3)
    return {
      title: '',
      cuisine: '火锅',
      cuisines: ['火锅', '烧烤', '日料', '家常', '咖啡', '夜宵', '早午餐'],
      venues: [],
      venueId: null,
      date: `${later.year}-${later.month}-${later.day}`,
      time: `${later.hour}:${later.minute}`,
      seats: 4,
      budget: '80',
      note: '',
      submitting: false,
    }
  },
  onShow() {
    this.loadVenues()
  },
  methods: {
    async loadVenues() {
      try {
        const data = await request(`/venues?cuisine=${encodeURIComponent(this.cuisine)}`)
        this.venues = data.venues || []
        if (!this.venues.find((item) => item.id === this.venueId)) {
          this.venueId = this.venues[0]?.id || null
        }
      } catch (err) {
        toast(err.message)
      }
    },
    pickCuisine(item) {
      this.cuisine = item
      this.loadVenues()
    },
    async submit() {
      if (this.submitting) return
      if (!this.title.trim()) return toast('先给这桌起个名字')
      if (!this.venueId) return toast('请选择吃饭的地方')
      this.submitting = true
      try {
        const startAt = new Date(`${this.date}T${this.time}:00+08:00`).toISOString()
        const data = await request('/gatherings', {
          method: 'POST',
          data: {
            title: this.title.trim(),
            cuisine: this.cuisine,
            venueId: this.venueId,
            startAt,
            seats: this.seats,
            budget: Number(this.budget) || 80,
            note: this.note,
          },
        })
        toast('这桌已经发出去了')
        this.title = ''
        this.note = ''
        uni.navigateTo({ url: `/pages/detail/index?id=${data.gathering.id}` })
      } catch (err) {
        toast(err.message)
      } finally {
        this.submitting = false
      }
    },
  },
}
</script>

<style scoped>
.banner {
  position: relative;
  height: 280rpx;
  margin: 24rpx 28rpx 0;
  border-radius: 28rpx;
  overflow: hidden;
}
.banner-bg,
.banner-mask {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.banner-mask {
  background: linear-gradient(180deg, rgba(58,42,34,0.1), rgba(58,42,34,0.62));
}
.banner-copy {
  position: relative;
  z-index: 1;
  padding: 48rpx 32rpx;
  color: #fff;
}
.banner-title {
  display: block;
  font-size: 40rpx;
  font-weight: 700;
}
.banner-sub {
  display: block;
  margin-top: 10rpx;
  font-size: 24rpx;
}
.form {
  margin: 24rpx 28rpx;
  padding: 28rpx;
}
.label {
  display: block;
  margin: 18rpx 0 12rpx;
  font-size: 26rpx;
  font-weight: 600;
}
.input,
.picker,
.textarea {
  background: #fff6ee;
  border-radius: 18rpx;
  padding: 18rpx 20rpx;
  font-size: 28rpx;
}
.textarea {
  width: 100%;
  min-height: 140rpx;
  box-sizing: border-box;
}
.picker {
  margin-bottom: 12rpx;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}
.chip {
  padding: 10rpx 20rpx;
  border-radius: 999rpx;
  background: #fff6ee;
  color: #8a7368;
  font-size: 24rpx;
}
.chip.on {
  background: #e36b3a;
  color: #fff;
}
.venue {
  display: flex;
  gap: 16rpx;
  padding: 14rpx;
  border-radius: 18rpx;
  margin-bottom: 12rpx;
  background: #fff6ee;
}
.venue.on {
  outline: 3rpx solid #e36b3a;
}
.venue image {
  width: 96rpx;
  height: 96rpx;
  border-radius: 16rpx;
}
.venue-name {
  display: block;
  font-weight: 600;
}
.venue-meta {
  display: block;
  margin-top: 8rpx;
  color: #8a7368;
  font-size: 22rpx;
}
.nz-btn {
  margin-top: 28rpx;
}
</style>
