<script>
import { request } from './utils/request.js'
import { getToken, setSession } from './utils/session.js'

export default {
  onLaunch() {
    this.bootstrap()
  },
  methods: {
    async bootstrap() {
      if (getToken()) return
      try {
        const data = await request('/auth/demo', { method: 'POST', data: { userId: 1 } })
        setSession(data)
      } catch (err) {
        console.warn('demo login skipped', err.message)
      }
    },
  },
}
</script>

<style>
page {
  background: #fff6ee;
  color: #3a2a22;
  font-family: "PingFang SC", "Noto Sans SC", sans-serif;
}

.nz-page {
  min-height: 100vh;
  padding-bottom: 40rpx;
  box-sizing: border-box;
}

.nz-card {
  background: #fffdfb;
  border-radius: 28rpx;
  box-shadow: 0 12rpx 32rpx rgba(122, 74, 46, 0.08);
}

.nz-btn {
  height: 88rpx;
  border-radius: 999rpx;
  background: #e36b3a;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30rpx;
  font-weight: 600;
}

.nz-btn.ghost {
  background: #fff;
  color: #e36b3a;
  border: 2rpx solid #f0c2ae;
}

.nz-btn.muted {
  background: #f3e6dc;
  color: #8a7368;
}

.nz-muted {
  color: #8a7368;
}

.nz-empty {
  padding: 80rpx 40rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #8a7368;
}

.nz-empty image {
  width: 240rpx;
  height: 240rpx;
  margin-bottom: 20rpx;
  border-radius: 32rpx;
}
</style>
