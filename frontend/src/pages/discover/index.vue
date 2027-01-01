<template>
  <view class="nz-page">
    <view class="hero">
      <image class="hero-bg" src="/static/img/hero-dinner.jpg" mode="aspectFill" />
      <view class="hero-mask" />
      <view class="hero-content" :style="{ paddingTop: statusBar + 12 + 'px' }">
        <view class="brand-row">
          <image class="logo" src="/static/img/logo-mark.jpg" mode="aspectFill" />
          <view>
            <text class="brand">暖桌</text>
            <text class="slogan">附近有人，正好一起吃饭</text>
          </view>
        </view>
        <view class="search" @click="goSearch">
          <text>搜火锅、咖啡或一句想说的话</text>
        </view>
        <view class="hero-actions">
          <text class="loc">上海 · 静安附近</text>
          <view class="match" @click="matchTable">帮我匹配</view>
        </view>
      </view>
    </view>

    <scroll-view class="chips" scroll-x>
      <view
        v-for="item in cuisines"
        :key="item"
        class="chip"
        :class="{ on: cuisine === item }"
        @click="changeCuisine(item)"
      >{{ item }}</view>
    </scroll-view>

    <view class="section-title">附近正在等人的桌子</view>

    <view v-if="loading" class="nz-empty">正在找附近的桌子…</view>
    <view v-else-if="!gatherings.length" class="nz-empty">
      <image src="/static/img/empty-table.jpg" mode="aspectFill" />
      <text>这一类暂时没有局，去开一桌吧</text>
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
    return {
      statusBar: 20,
      cuisine: '全部',
      cuisines: ['全部', '火锅', '烧烤', '日料', '家常', '咖啡', '夜宵', '早午餐'],
      gatherings: [],
      loading: true,
    }
  },
  onShow() {
    const sys = uni.getSystemInfoSync()
    this.statusBar = sys.statusBarHeight || 20
    this.load()
  },
  methods: {
    async load() {
      this.loading = true
      try {
        const query = this.cuisine === '全部' ? '' : `?cuisine=${encodeURIComponent(this.cuisine)}`
        const data = await request(`/gatherings${query}`)
        this.gatherings = data.gatherings || []
      } catch (err) {
        toast(err.message)
      } finally {
        this.loading = false
      }
    },
    changeCuisine(item) {
      this.cuisine = item
      this.load()
    },
    goSearch() {
      uni.navigateTo({ url: '/pages/search/index' })
    },
    openDetail(id) {
      uni.navigateTo({ url: `/pages/detail/index?id=${id}` })
    },
    async matchTable() {
      try {
        const data = await request('/gatherings/match')
        if (!data.gathering) {
          toast('暂时没有合适的空位，去开一桌吧')
          return
        }
        this.openDetail(data.gathering.id)
      } catch (err) {
        toast(err.message)
      }
    },
  },
}
</script>

<style scoped>
.hero {
  position: relative;
  height: 460rpx;
  overflow: hidden;
}
.hero-bg,
.hero-mask {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.hero-mask {
  background: linear-gradient(180deg, rgba(58, 42, 34, 0.18), rgba(58, 42, 34, 0.72));
}
.hero-content {
  position: relative;
  z-index: 1;
  padding: 24rpx 32rpx;
  color: #fff;
}
.brand-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
}
.logo {
  width: 84rpx;
  height: 84rpx;
  border-radius: 50%;
  background: #fff;
}
.brand {
  display: block;
  font-size: 44rpx;
  font-weight: 700;
}
.slogan {
  display: block;
  margin-top: 4rpx;
  font-size: 24rpx;
  opacity: 0.92;
}
.search {
  margin-top: 28rpx;
  background: rgba(255, 253, 251, 0.94);
  color: #8a7368;
  border-radius: 999rpx;
  padding: 20rpx 28rpx;
  font-size: 26rpx;
}
.hero-actions {
  margin-top: 22rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.loc {
  font-size: 24rpx;
}
.match {
  background: #e36b3a;
  padding: 10rpx 22rpx;
  border-radius: 999rpx;
  font-size: 24rpx;
}
.chips {
  white-space: nowrap;
  padding: 24rpx 20rpx 8rpx 20rpx;
}
.chips::after {
  content: '';
  display: inline-block;
  width: 24rpx;
}
.chip {
  display: inline-flex;
  margin: 0 8rpx;
  padding: 12rpx 24rpx;
  border-radius: 999rpx;
  background: #fff;
  color: #8a7368;
  font-size: 24rpx;
}
.chip.on {
  background: #e36b3a;
  color: #fff;
}
.section-title {
  padding: 12rpx 32rpx 20rpx;
  font-size: 30rpx;
  font-weight: 700;
}
</style>
