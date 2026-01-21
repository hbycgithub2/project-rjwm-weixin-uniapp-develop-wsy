/**
 * 支付页面WebSocket集成模块
 * 用于在支付页面集成WebSocket，实现支付成功后自动跳转
 */

import OrderWebSocket from './websocket.js'

class PaymentWebSocket {
  constructor() {
    this.ws = null
    this.userId = null
    this.orderId = null
    this.paymentTimeout = null
    this.onPaymentSuccess = null
  }

  /**
   * 初始化WebSocket连接
   * @param {Number} userId 用户ID
   * @param {Number} orderId 订单ID
   * @param {Function} onSuccess 支付成功回调
   */
  init(userId, orderId, onSuccess) {
    console.log('[支付WebSocket] 初始化，用户ID:', userId, '订单ID:', orderId)
    
    this.userId = userId
    this.orderId = orderId
    this.onPaymentSuccess = onSuccess

    // 创建WebSocket实例
    this.ws = new OrderWebSocket(userId)
    
    // 建立连接
    this.ws.connect()
    
    // 监听连接成功
    this.ws.on('connected', () => {
      console.log('[支付WebSocket] 连接成功')
    })
    
    // 监听支付成功消息
    this.ws.on('PAYMENT_SUCCESS', (message) => {
      console.log('[支付WebSocket] 收到支付成功消息:', message)
      this.handlePaymentSuccess(message)
    })
    
    // 监听连接错误
    this.ws.on('error', (error) => {
      console.error('[支付WebSocket] 连接错误:', error)
    })
    
    // 监听连接关闭
    this.ws.on('close', () => {
      console.log('[支付WebSocket] 连接关闭')
    })
  }

  /**
   * 开始等待支付结果
   * @param {Number} timeout 超时时间（毫秒），默认10秒
   */
  waitForPayment(timeout = 10000) {
    console.log('[支付WebSocket] 开始等待支付结果，超时时间:', timeout, 'ms')
    
    // 显示加载提示
    uni.showLoading({
      title: '支付处理中...',
      mask: true
    })
    
    // 设置超时处理
    this.paymentTimeout = setTimeout(() => {
      console.warn('[支付WebSocket] 支付超时')
      uni.hideLoading()
      
      uni.showModal({
        title: '提示',
        content: '支付处理超时，请刷新页面或查看订单状态',
        confirmText: '查看订单',
        success: (res) => {
          if (res.confirm) {
            uni.redirectTo({
              url: '/pages/details/index?orderId=' + this.orderId
            })
          }
        }
      })
    }, timeout)
  }

  /**
   * 处理支付成功
   */
  handlePaymentSuccess(message) {
    // 清除超时定时器
    if (this.paymentTimeout) {
      clearTimeout(this.paymentTimeout)
      this.paymentTimeout = null
    }
    
    // 关闭加载提示
    uni.hideLoading()
    
    // 显示成功提示
    uni.showToast({
      title: '支付成功',
      icon: 'success',
      duration: 1500
    })
    
    // 调用回调函数
    if (this.onPaymentSuccess) {
      this.onPaymentSuccess(message)
    }
    
    // 1.5秒后跳转到成功页
    setTimeout(() => {
      uni.redirectTo({
        url: '/pages/success/index?orderId=' + this.orderId
      })
    }, 1500)
  }

  /**
   * 清理资源
   */
  destroy() {
    console.log('[支付WebSocket] 清理资源')
    
    // 清除定时器
    if (this.paymentTimeout) {
      clearTimeout(this.paymentTimeout)
      this.paymentTimeout = null
    }
    
    // 断开WebSocket连接
    if (this.ws) {
      this.ws.close()
      this.ws = null
    }
  }
}

// 导出单例
let instance = null

export default {
  /**
   * 获取实例
   */
  getInstance() {
    if (!instance) {
      instance = new PaymentWebSocket()
    }
    return instance
  },
  
  /**
   * 销毁实例
   */
  destroyInstance() {
    if (instance) {
      instance.destroy()
      instance = null
    }
  }
}
