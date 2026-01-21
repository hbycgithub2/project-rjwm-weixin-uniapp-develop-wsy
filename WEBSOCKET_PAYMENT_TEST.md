# WebSocket支付流程测试指南

## 📋 前置准备

### 1. 后端服务
确保后端服务已启动：
```bash
# 在 sky-take-out 目录下
# 运行 SkyApplication.java
```

后端服务地址：`http://localhost:8080`

### 2. 编译uni-app项目
```bash
# 在 project-rjwm-weixin-uniapp-develop-wsy 目录下
npm install
npm run dev:mp-weixin
```

编译后的文件会输出到 `mp-weixin` 目录

### 3. 微信开发者工具
- 打开微信开发者工具
- 导入项目：选择 `mp-weixin` 目录
- 确保开发者工具已开启"不校验合法域名"选项

## 🧪 测试步骤

### 步骤1：用户登录
1. 在小程序中进入登录页面
2. 使用测试授权码登录：`test_123`
3. 后端会生成模拟openid：`mock_openid_123`
4. 登录成功后会返回JWT token

**验证点：**
- 控制台输出：`【模拟登录】使用模拟openid：mock_openid_123`
- 前端store中存储了token

### 步骤2：浏览商品并下单
1. 浏览菜品列表
2. 添加商品到购物车
3. 进入购物车，点击"去结算"
4. 填写收货地址等信息
5. 提交订单

**验证点：**
- 订单创建成功
- 获得订单号（orderNumber）
- 跳转到支付页面

### 步骤3：进入支付页面（WebSocket连接）
支付页面加载时会自动：
1. 从store中获取token
2. 解析token获取userId
3. 建立WebSocket连接：`ws://localhost:8080/ws/order/{userId}`

**验证点（查看控制台）：**
```
[支付页面] 当前token: eyJhbGciOiJIUzI1NiJ9...
[支付页面] 解析到用户ID: 7
[支付页面] 初始化WebSocket，用户ID: 7, 订单ID: 123
[WebSocket] 正在连接... ws://localhost:8080/ws/order/7
[WebSocket] 连接成功
[支付WebSocket] 连接成功
```

**后端验证点：**
```
[OrderWebSocket] 用户连接成功，userId: 7
```

### 步骤4：点击"确认支付"
点击支付按钮后：
1. 调用支付接口：`PUT /user/order/payment`
2. 后端触发模拟支付（3秒后自动成功）
3. 前端显示"支付处理中..."加载提示
4. 等待WebSocket推送支付成功消息

**前端验证点（控制台）：**
```
[支付页面] 支付接口调用成功，等待WebSocket推送支付结果
[支付WebSocket] 开始等待支付结果，超时时间: 10000 ms
```

**后端验证点（日志）：**
```
========== 【模拟支付模式】 ==========
【模拟支付】订单号：1768966120155
【模拟支付】等待3秒后自动触发支付成功...
```

### 步骤5：接收支付成功消息
3秒后，后端自动触发支付成功：
1. 更新订单状态为"待接单"
2. 通过WebSocket推送支付成功消息给用户
3. 通过WebSocket推送新订单消息给商家

**前端验证点（控制台）：**
```
[WebSocket] 收到消息: {"type":"PAYMENT_SUCCESS","orderId":123,"orderNumber":"1768966120155","message":"支付成功"}
[支付WebSocket] 收到支付成功消息: {...}
```

**后端验证点（日志）：**
```
【模拟支付】3秒已到，触发支付成功回调
========== 【支付成功回调】开始处理 ==========
【支付成功】订单号：1768966120155
【支付成功】订单状态已更新为：待接单
【WebSocket推送】向用户推送支付成功消息，userId: 7
【WebSocket推送】向商家推送新订单消息
```

### 步骤6：自动跳转到成功页
收到支付成功消息后：
1. 关闭"支付处理中..."提示
2. 显示"支付成功"提示（1.5秒）
3. 自动跳转到订单成功页面

**验证点：**
- 页面显示"支付成功"提示
- 1.5秒后自动跳转到：`/pages/success/index?orderId=123`

## 🔍 关键验证点总结

### 前端关键日志
```
✅ [支付页面] 解析到用户ID: 7
✅ [WebSocket] 连接成功
✅ [支付WebSocket] 连接成功
✅ [支付页面] 支付接口调用成功，等待WebSocket推送支付结果
✅ [WebSocket] 收到消息: {"type":"PAYMENT_SUCCESS",...}
✅ [支付WebSocket] 收到支付成功消息
```

### 后端关键日志
```
✅ [OrderWebSocket] 用户连接成功，userId: 7
✅ 【模拟支付】订单号：1768966120155
✅ 【模拟支付】等待3秒后自动触发支付成功...
✅ 【模拟支付】3秒已到，触发支付成功回调
✅ 【支付成功】订单状态已更新为：待接单
✅ 【WebSocket推送】向用户推送支付成功消息，userId: 7
```

## ⏱️ 时间线

```
T+0s    用户点击"确认支付"
        ├─ 调用支付接口
        ├─ 显示"支付处理中..."
        └─ 后端启动3秒倒计时

T+3s    后端触发支付成功
        ├─ 更新订单状态
        ├─ 推送WebSocket消息
        └─ 前端收到消息

T+3.1s  前端处理支付成功
        ├─ 关闭加载提示
        ├─ 显示"支付成功"
        └─ 1.5秒后跳转

T+4.6s  跳转到成功页面
```

## 🐛 常见问题排查

### 问题1：WebSocket连接失败
**现象：** 控制台显示 `[WebSocket] 连接失败`

**排查：**
1. 检查后端服务是否启动
2. 检查WebSocket地址是否正确：`ws://localhost:8080/ws/order/{userId}`
3. 检查userId是否正确解析

### 问题2：无法解析userId
**现象：** 控制台显示 `[支付页面] 无法从token中获取userId`

**排查：**
1. 检查token是否存在：`console.log(this.$store.state.token)`
2. 检查token格式是否正确（JWT格式：header.payload.signature）
3. 检查后端JWT生成时是否包含userId字段

### 问题3：支付超时
**现象：** 10秒后显示"支付处理超时"

**排查：**
1. 检查后端是否正常触发支付成功（查看后端日志）
2. 检查WebSocket消息是否正常推送
3. 检查前端是否正确监听`PAYMENT_SUCCESS`消息

### 问题4：收到消息但未跳转
**现象：** 控制台显示收到消息，但页面未跳转

**排查：**
1. 检查消息类型是否为`PAYMENT_SUCCESS`
2. 检查`handlePaymentSuccess`方法是否正常执行
3. 检查是否有JavaScript错误

## 📝 测试检查清单

- [ ] 后端服务已启动
- [ ] uni-app项目已编译
- [ ] 微信开发者工具已打开项目
- [ ] 用户登录成功（使用test_开头的授权码）
- [ ] 订单创建成功
- [ ] 进入支付页面
- [ ] WebSocket连接成功（查看控制台）
- [ ] 点击"确认支付"
- [ ] 显示"支付处理中..."
- [ ] 3秒后收到支付成功消息
- [ ] 显示"支付成功"提示
- [ ] 自动跳转到成功页面
- [ ] 订单状态更新为"待接单"

## 🎯 预期结果

完整的支付流程应该在约4-5秒内完成：
1. 点击支付 → 立即显示加载提示
2. 3秒后 → 收到支付成功消息
3. 1.5秒后 → 跳转到成功页面

整个过程用户体验流畅，无需手动操作，完全自动化。

## 📚 相关文档

- [WebSocket集成指南](./WEBSOCKET_INTEGRATION_GUIDE.md)
- [支付WebSocket使用说明](../mp-weixin/PAYMENT_WEBSOCKET_USAGE.md)
- [后端实现总结](../sky-take-out/WEBSOCKET_PAYMENT_SUMMARY.md)
