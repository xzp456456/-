<template>
  <view class="nz-page">
    <view class="tabs">
      <view class="tab" :class="{ on: tab === 'hosted' }" @click="tab = 'hosted'">我发起的</view>
      <view class="tab" :class="{ on: tab === 'joined' }" @click="tab = 'joined'">我加入的</view>
    </view>

    <view v-if="loading" class="nz-empty">正在整理你的桌子…</view>
    <view v-else-if="!list.length" class="nz-empty">
      <image src="/static/img/empty-table.jpg" mode="aspectFill" />
      <text>{{ tab === 'hosted' ? '还没有开过桌，去发起一局吧' : '还没有加入别人的桌子' }}</text>
    </view>
    <GatheringCard
      v-for="item in list"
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
    return {
      tab: 'hosted',
      hosted: [],
      joined: [],
      loading: true,
    }
  },
  computed: {
    list() {
      return this.tab === 'hosted' ? this.hosted : this.joined
    },
  },
  onShow() {
    this.load()
  },
  methods: {
    async load() {
      this.loading = true
      try {
        const data = await request('/me/gatherings')
        this.hosted = data.hosted || []
        this.joined = data.joined || []
      } catch (err) {
        toast(err.message)
      } finally {
        this.loading = false
      }
    },
    openDetail(id) {
      uni.navigateTo({ url: `/pages/detail/index?id=${id}` })
    },
  },
}
</script>

<style scoped>
.tabs {
  display: flex;
  margin: 24rpx 28rpx;
  background: #fff;
  border-radius: 999rpx;
  padding: 8rpx;
}
.tab {
  flex: 1;
  text-align: center;
  padding: 16rpx 0;
  border-radius: 999rpx;
  color: #8a7368;
}
.tab.on {
  background: #e36b3a;
  color: #fff;
}
</style>
