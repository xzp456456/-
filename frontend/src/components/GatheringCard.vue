<template>
  <view class="card nz-card" @click="$emit('open', gathering.id)">
    <image class="cover" :src="gathering.cover" mode="aspectFill" />
    <view class="body">
      <view class="row">
        <text class="cuisine">{{ gathering.cuisine }}</text>
        <text class="status" :class="gathering.status">{{ statusText(gathering.status) }}</text>
      </view>
      <text class="title">{{ gathering.title }}</text>
      <text class="meta">{{ formatTime(gathering.startAt) }} · {{ gathering.venue.district }} · {{ gathering.venue.distanceKm }}km</text>
      <view class="foot">
        <view class="avatars">
          <image
            v-for="member in gathering.members.slice(0, 4)"
            :key="member.id"
            class="avatar"
            :src="member.avatar"
            mode="aspectFill"
          />
        </view>
        <text class="seats">{{ gathering.seatsLeft > 0 ? `还差 ${gathering.seatsLeft} 人` : '已坐满' }} · 人均 {{ gathering.budget }}</text>
      </view>
    </view>
  </view>
</template>

<script>
import { formatTime, statusText } from '../utils/format.js'

export default {
  name: 'GatheringCard',
  props: {
    gathering: { type: Object, required: true },
  },
  emits: ['open'],
  methods: { formatTime, statusText },
}
</script>

<style scoped>
.card {
  overflow: hidden;
  margin: 0 28rpx 24rpx;
}
.cover {
  width: 100%;
  height: 280rpx;
  display: block;
}
.body {
  padding: 22rpx 24rpx 26rpx;
}
.row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.cuisine {
  font-size: 22rpx;
  color: #e36b3a;
  background: #fff1e8;
  padding: 4rpx 14rpx;
  border-radius: 999rpx;
}
.status {
  font-size: 22rpx;
  color: #3d8b6e;
}
.status.full,
.status.ended,
.status.cancelled {
  color: #8a7368;
}
.title {
  display: block;
  margin-top: 12rpx;
  font-size: 34rpx;
  font-weight: 700;
}
.meta {
  display: block;
  margin-top: 8rpx;
  color: #8a7368;
  font-size: 24rpx;
}
.foot {
  margin-top: 18rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.avatars {
  display: flex;
}
.avatar {
  width: 48rpx;
  height: 48rpx;
  border-radius: 50%;
  margin-right: -10rpx;
  border: 3rpx solid #fff;
}
.seats {
  font-size: 22rpx;
  color: #8a7368;
}
</style>
