<template>
  <view class="nz-page">
    <view class="bar">
      <input v-model="q" confirm-type="search" placeholder="搜标题、菜系或备注" @confirm="load" />
      <view class="go" @click="load">搜索</view>
    </view>
    <view v-if="!gatherings.length" class="nz-empty">
      <image src="/static/img/empty-table.jpg" mode="aspectFill" />
      <text>没有找到相关的桌子</text>
    </view>
    <GatheringCard
      v-for="item in gatherings"
      :key="item.id"
      :gathering="item"
      @open="openDetail"
    />
  </view>
</template>

<script>
import GatheringCard from '../../components/GatheringCard.vue'
import { request, toast } from '../../utils/request.js'

export default {
  components: { GatheringCard },
  data() {
    return { q: '', gatherings: [] }
  },
  onLoad() {
    this.load()
  },
  methods: {
    async load() {
      try {
        const query = this.q ? `?q=${encodeURIComponent(this.q)}` : ''
        const data = await request(`/gatherings${query}`)
        this.gatherings = data.gatherings || []
      } catch (err) {
        toast(err.message)
      }
    },
    openDetail(id) {
      uni.navigateTo({ url: `/pages/detail/index?id=${id}` })
    },
  },
}
</script>

<style scoped>
.bar {
  display: flex;
  gap: 12rpx;
  margin: 24rpx 28rpx;
}
.bar input {
  flex: 1;
  background: #fff;
  border-radius: 999rpx;
  padding: 16rpx 24rpx;
}
.go {
  background: #e36b3a;
  color: #fff;
  border-radius: 999rpx;
  padding: 16rpx 24rpx;
}
</style>
