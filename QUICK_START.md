# 🚀 快速开始 - WebSocket支付测试

## 一键启动测试

### 1️⃣ 启动后端服务
```bash
# 在 sky-take-out 目录
# 运行 SkyApplication.java 主类
```

### 2️⃣ 编译小程序
```bash
cd project-rjwm-weixin-uniapp-develop-wsy
npm install
npm run dev:mp-weixin
```

### 3️⃣ 打开微信开发者工具
- 导入项目：选择 `mp-weixin` 目录
- 开启"不校验合法域名"

### 4️⃣ 测试流程
1. **登录**：使用授权码 `test_123`
2. **下单**：添加商品 → 购物车 → 提交订单
3. **支付**：点击"确认支付" → 等待3秒 → 自动跳转

## ✅ 成功标志

### 控制台输出（前端）
```
[支付页面] 解析到用户ID: 7
[WebSocket] 连接成功
[支付WebSocket] 收到支付成功消息
```

### 日志输出（后端）
```
【模拟支付】订单号：xxx
【模拟支付】3秒已到，触发支付成功回调
【WebSocket推送】向用户推送支付成功消息
```

### 页面表现
- 点击支付后显示"支付处理中..."
- 3秒后显示"支付成功"
- 自动跳转到成功页面

## 🎯 核心改动

### 新增文件
1. `utils/websocket.js` - WebSocket工具类
2. `utils/payment-websocket.js` - 支付WebSocket模块
3. `utils/jwt-util.js` - JWT解析工具

### 修改文件
1. `pages/pay/index.vue` - 支付页面集成WebSocket

### 关键代码
```javascript
// 1. 从token解析userId
const userId = getUserIdFromToken(token);

// 2. 初始化WebSocket
this.paymentWS = PaymentWebSocket.getInstance();
this.paymentWS.init(userId, orderId);

// 3. 等待支付结果
this.paymentWS.waitForPayment(10000);

// 4. 自动跳转（收到消息后）
// PaymentWebSocket内部自动处理
```

## 📖 详细文档
- [完整测试指南](./WEBSOCKET_PAYMENT_TEST.md)
- [WebSocket集成说明](./WEBSOCKET_INTEGRATION_GUIDE.md)
