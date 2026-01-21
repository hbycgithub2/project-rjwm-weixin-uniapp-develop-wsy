/**
 * WebSocket工具类（小程序版本）
 * 用于管理WebSocket连接，支持自动重连和心跳检测
 */
class OrderWebSocket {
  constructor(userId) {
    this.userId = userId;
    this.ws = null;
    this.reconnectCount = 0;
    this.maxReconnect = 5;
    this.heartbeatTimer = null;
    this.isManualClose = false;
    this.messageHandlers = {};
    this.isConnected = false;
  }
  
  /**
   * 建立WebSocket连接
   */
  connect() {
    // WebSocket地址（根据实际情况修改）
    // 开发环境：使用localhost
    // 生产环境：使用实际域名
    const wsUrl = `ws://localhost:8080/ws/order/${this.userId}`;
    
    console.log('[WebSocket] 正在连接...', wsUrl);
    
    try {
      // 使用uni-app的WebSocket API
      uni.connectSocket({
        url: wsUrl,
        success: () => {
          console.log('[WebSocket] 连接请求已发送');
        },
        fail: (error) => {
          console.error('[WebSocket] 连接失败:', error);
          this.handleReconnect();
        }
      });
      
      // 监听连接打开
      uni.onSocketOpen(() => {
        console.log('[WebSocket] 连接成功');
        this.isConnected = true;
        this.reconnectCount = 0;
        this.startHeartbeat();
        
        // 触发连接成功回调
        if (this.messageHandlers['connected']) {
          this.messageHandlers['connected']();
        }
      });
      
      // 监听收到消息
      uni.onSocketMessage((event) => {
        console.log('[WebSocket] 收到消息:', event.data);
        
        try {
          const message = JSON.parse(event.data);
          
          // 根据消息类型调用对应的处理函数
          if (this.messageHandlers[message.type]) {
            this.messageHandlers[message.type](message);
          }
          
          // 调用通用消息处理函数
          if (this.messageHandlers['message']) {
            this.messageHandlers['message'](message);
          }
          
        } catch (e) {
          console.error('[WebSocket] 解析消息失败:', e);
        }
      });
      
      // 监听连接关闭
      uni.onSocketClose(() => {
        console.log('[WebSocket] 连接关闭');
        this.isConnected = false;
        this.stopHeartbeat();
        
        // 触发关闭回调
        if (this.messageHandlers['close']) {
          this.messageHandlers['close']();
        }
        
        // 如果不是手动关闭，则自动重连
        this.handleReconnect();
      });
      
      // 监听连接错误
      uni.onSocketError((error) => {
        console.error('[WebSocket] 连接错误:', error);
        this.isConnected = false;
        
        // 触发错误回调
        if (this.messageHandlers['error']) {
          this.messageHandlers['error'](error);
        }
      });
      
    } catch (error) {
      console.error('[WebSocket] 创建连接失败:', error);
      this.isConnected = false;
    }
  }
  
  /**
   * 处理重连
   */
  handleReconnect() {
    if (!this.isManualClose && this.reconnectCount < this.maxReconnect) {
      console.log(`[WebSocket] 3秒后尝试第${this.reconnectCount + 1}次重连...`);
      setTimeout(() => {
        this.reconnectCount++;
        this.connect();
      }, 3000);
    } else if (this.reconnectCount >= this.maxReconnect) {
      console.error('[WebSocket] 达到最大重连次数，停止重连');
      if (this.messageHandlers['maxReconnect']) {
        this.messageHandlers['maxReconnect']();
      }
    }
  }
  
  /**
   * 发送消息
   */
  send(message) {
    if (this.isConnected) {
      const msg = typeof message === 'string' ? message : JSON.stringify(message);
      uni.sendSocketMessage({
        data: msg,
        success: () => {
          console.log('[WebSocket] 发送消息成功:', msg);
        },
        fail: (error) => {
          console.error('[WebSocket] 发送消息失败:', error);
        }
      });
    } else {
      console.warn('[WebSocket] 连接未建立，无法发送消息');
    }
  }
  
  /**
   * 关闭连接
   */
  close() {
    console.log('[WebSocket] 手动关闭连接');
    this.isManualClose = true;
    this.stopHeartbeat();
    if (this.isConnected) {
      uni.closeSocket();
    }
    this.isConnected = false;
  }
  
  /**
   * 注册消息处理函数
   * @param {string} type 消息类型或事件类型
   * @param {function} handler 处理函数
   */
  on(type, handler) {
    this.messageHandlers[type] = handler;
  }
  
  /**
   * 移除消息处理函数
   */
  off(type) {
    delete this.messageHandlers[type];
  }
  
  /**
   * 启动心跳
   * 每30秒发送一次心跳，保持连接活跃
   */
  startHeartbeat() {
    this.stopHeartbeat(); // 先停止之前的心跳
    
    this.heartbeatTimer = setInterval(() => {
      if (this.isConnected) {
        this.send('ping');
        console.log('[WebSocket] 发送心跳');
      }
    }, 30000); // 每30秒发送一次心跳
  }
  
  /**
   * 停止心跳
   */
  stopHeartbeat() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
      console.log('[WebSocket] 停止心跳');
    }
  }
  
  /**
   * 获取连接状态
   */
  getStatus() {
    return this.isConnected ? 'OPEN' : 'CLOSED';
  }
}

// 导出
export default OrderWebSocket;
