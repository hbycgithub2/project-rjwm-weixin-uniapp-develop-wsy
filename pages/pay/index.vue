<!--购买页-->
<template>
  <view class="customer-box">
    <view class="wrap">
      <view class="contion">
        <view class="orderPay">
          <view>
            <view v-if="timeout">订单已超时</view>
            <view v-else
              >支付剩余时间<text>{{ rocallTime }}</text></view
            >
          </view>
          <view class="money"
            >￥<text>{{ orderDataInfo.orderAmount }}</text></view
          >
          <view>{{ shopInfo().shopName }}-{{ orderDataInfo.orderNumber }}</view>
        </view>
      </view>
      <view class="box payBox">
        <view class="contion">
          <view class="example-body">
            <radio-group class="uni-list" @change="styleChange">
              <view class="uni-list-item">
                <view
                  class="uni-list-item__container"
                  v-for="(item, index) in payMethodList"
                  :key="item"
                >
                  <view class="uni-list-item__content">
                    <icon class="wechatIcon"></icon
                    ><text class="uni-list-item__content-title">{{
                      item
                    }}</text>
                  </view>
                  <view class="uni-list-item__extra">
                    <radio
                      :value="item"
                      color="#FFC200"
                      :checked="index == activeRadio"
                      class="radioIcon"
                    />
                  </view>
                </view>
              </view>
            </radio-group>
          </view>
        </view>
      </view>
      <view class="bottomBox btnBox">
        <button class="add_btn" type="primary" plain="true" @click="handleSave">
          确认支付
        </button>
      </view>
    </view>
  </view>
</template>

<script>
import { mapState } from "vuex";
import { paymentOrder, cancelOrder } from "@/pages/api/api.js";
import PaymentWebSocket from "@/utils/payment-websocket.js";
import { getUserIdFromToken } from "@/utils/jwt-util.js";

export default {
  data() {
    return {
      timeout: false,
      rocallTime: "",
      orderId: null,
      orderDataInfo: {},
      activeRadio: 0,
      payMethodList: ["微信支付"],
      times: null,
      paymentWS: null, // WebSocket实例
    };
  },
  created() {
    this.orderDataInfo = this.orderData();
  },
  mounted() {
    this.runTimeBack();
  },
  onLoad(options) {
    this.orderId = options.orderId;
    
    // 从store中获取token
    const token = this.$store.state.token;
    console.log('[支付页面] 当前token:', token);
    
    if (token) {
      // 从token中解析userId
      const userId = getUserIdFromToken(token);
      console.log('[支付页面] 解析到用户ID:', userId);
      
      if (userId) {
        // 初始化WebSocket连接
        this.initWebSocket(userId);
      } else {
        console.error('[支付页面] 无法从token中获取userId');
      }
    } else {
      console.error('[支付页面] token不存在');
    }
  },
  onUnload() {
    // 页面卸载时清理WebSocket资源
    PaymentWebSocket.destroyInstance();
  },
  methods: {
    ...mapState(["orderData", "shopInfo"]),
    
    /**
     * 初始化WebSocket连接
     */
    initWebSocket(userId) {
      console.log('[支付页面] 初始化WebSocket，用户ID:', userId, '订单ID:', this.orderId);
      
      // 获取WebSocket实例
      this.paymentWS = PaymentWebSocket.getInstance();
      
      // 初始化连接
      this.paymentWS.init(userId, this.orderId, (message) => {
        console.log('[支付页面] 支付成功回调:', message);
      });
    },
    
    // 支付详情
    handleSave() {
      if (this.timeout) {
        cancelOrder(this.orderId).then((res) => {});
        uni.redirectTo({
          url: "/pages/details/index?orderId=" + this.orderId,
        });
      } else {
        // 【模拟支付模式】使用WebSocket等待支付结果
        clearTimeout(this.times);
        const params = {
          orderNumber: this.orderDataInfo.orderNumber,
          payMethod: this.activeRadio === 0 ? 1 : 2,
        };
        
        // 调用支付接口
        paymentOrder(params).then(async (res) => {
          if (res.code === 1) {
            console.log('[支付页面] 支付接口调用成功，等待WebSocket推送支付结果');
            
            // 不再调用wx.requestPayment，而是等待WebSocket推送支付成功消息
            // 模拟支付会在3秒后自动触发支付成功，并通过WebSocket推送
            if (this.paymentWS) {
              this.paymentWS.waitForPayment(10000); // 等待10秒
            } else {
              // 如果WebSocket未初始化，显示错误提示
              uni.showToast({
                title: 'WebSocket未连接',
                icon: 'error',
                duration: 2000
              });
              
              setTimeout(() => {
                uni.redirectTo({
                  url: "/pages/details/index?orderId=" + this.orderId,
                });
              }, 2000);
            }
          } else {
            uni.showToast({
              title: res.msg,
              duration: 1000,
              icon: "none",
            });
          }
        }).catch((error) => {
          console.error('[支付页面] 支付接口调用失败:', error);
          uni.showToast({
            title: '支付请求失败',
            icon: 'error',
            duration: 2000
          });
        });
      }
    },
    // // 订单倒计时
    runTimeBack() {
      const end = Date.parse(this.orderDataInfo.orderTime.replace(/-/g, "/"));
      const now = Date.parse(new Date());
      const m15 = 15 * 60 * 1000;
      const msec = m15 - (now - end);
      if (msec < 0) {
        this.timeout = true;
        clearTimeout(this.times);
      } else {
        let min = parseInt((msec / 1000 / 60) % 60);
        let sec = parseInt((msec / 1000) % 60);
        if (min < 10) {
          min = "0" + min;
        } else {
          min = min;
        }
        if (sec < 10) {
          sec = "0" + sec;
        } else {
          sec = sec;
        }
        this.rocallTime = min + ":" + sec;
        let that = this;
        if (min >= 0 && sec >= 0) {
          if (min === 0 && sec === 0) {
            this.timeout = true;
            clearTimeout(this.times);
            return;
          }
          this.times = setTimeout(function () {
            that.runTimeBack();
          }, 1000);
        }
      }
    },
  },
};
</script>
<style src="./../common/Navbar/navbar.scss" lang="scss" scoped></style>
<style src="./../order/style.scss" lang="scss"></style>
<style>
</style>
