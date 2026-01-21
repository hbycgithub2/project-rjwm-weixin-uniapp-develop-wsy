# 苍穹外卖小程序 - WebSocket支付前端

## 📌 项目简介

基于uni-app开发的微信小程序，配合后端实现WebSocket实时支付通知功能。

## ✨ 核心功能

- ✅ 用户登录（支持模拟登录）
- ✅ 菜品浏览与购物车管理
- ✅ 订单提交与支付
- ✅ WebSocket实时支付通知
- ✅ 订单详情查询
- ✅ 地址管理

## 🚀 快速开始

### 1. 环境要求

- HBuilderX（推荐最新版）
- 微信开发者工具
- Node.js（可选）

### 2. 导入项目

```bash
# 使用HBuilderX
文件 → 导入 → 从本地目录导入
选择：project-rjwm-weixin-uniapp-develop-wsy
```

### 3. 配置后端地址

编辑 `utils/env.js`：

```javascript
const baseUrl = 'http://localhost:8080';
```

### 4. 运行项目

```bash
# 在HBuilderX中
右键项目 → 运行 → 运行到小程序模拟器 → 微信开发者工具
```

### 5. 微信开发者工具配置

```
详情 → 本地设置 → 勾选：
☑ 不校验合法域名、web-view（业务域名）、TLS版本以及HTTPS证书
```

## 📁 项目结构

```
project-rjwm-weixin-uniapp-develop-wsy/
├── pages/                    # 页面
│   ├── pay/index.vue        # 支付页面（集成WebSocket）
│   ├── order/index.vue      # 订单页面
│   └── details/index.vue    # 订单详情页面
├── utils/                    # 工具类
│   ├── websocket.js         # WebSocket基础工具（200+行）
│   ├── payment-websocket.js # 支付WebSocket模块（130+行）
│   ├── jwt-util.js          # JWT解析工具（80+行）
│   └── env.js               # 环境配置
├── store/                    # Vuex状态管理
├── components/               # 组件
└── static/                   # 静态资源
```

## 🔧 核心实现

### 1. WebSocket工具类

`utils/websocket.js` - 基础WebSocket封装：

```javascript
// 特性
- 自动重连（最多5次）
- 心跳保活（30秒间隔）
- 消息队列管理
- 连接状态监控
```

### 2. 支付WebSocket模块

`utils/payment-websocket.js` - 支付专用WebSocket：

```javascript
// 特性
- 单例模式
- 支付结果等待（10秒超时）
- 自动跳转订单详情
- 资源自动清理
```

### 3. JWT解析工具

`utils/jwt-util.js` - 从token中提取用户ID：

```javascript
import { getUserIdFromToken } from '@/utils/jwt-util.js';

const userId = getUserIdFromToken(token);
```

## 📊 支付流程

### 页面流程

```
购物车 → 提交订单 → 支付页面
  ↓
初始化WebSocket连接
  ↓
点击"确认支付" → 调用支付接口
  ↓
等待WebSocket推送（10秒超时）
  ↓
收到支付成功消息 → 显示提示 → 跳转订单详情
```

### 代码示例

```javascript
// 支付页面 pages/pay/index.vue

import PaymentWebSocket from '@/utils/payment-websocket.js';
import { getUserIdFromToken } from '@/utils/jwt-util.js';

export default {
  data() {
    return {
      paymentWS: null
    };
  },
  
  onLoad(options) {
    // 1. 获取用户ID
    const token = this.$store.state.token;
    const userId = getUserIdFromToken(token);
    
    // 2. 初始化WebSocket
    this.paymentWS = PaymentWebSocket.getInstance();
    this.paymentWS.init(userId, this.orderId, (message) => {
      console.log('支付成功', message);
    });
  },
  
  methods: {
    handleSave() {
      // 3. 调用支付接口
      paymentOrder(params).then(async (res) => {
        if (res.code === 1) {
          // 4. 等待WebSocket推送支付结果
          this.paymentWS.waitForPayment(10000);
        }
      });
    }
  },
  
  onUnload() {
    // 5. 清理资源
    PaymentWebSocket.destroyInstance();
  }
}
```

## 🌐 WebSocket消息格式

### 连接成功消息

```json
{
  "type": "CONNECTED",
  "message": "连接成功",
  "timestamp": 1737456789012
}
```

### 支付成功消息

```json
{
  "type": "PAYMENT_SUCCESS",
  "data": {
    "orderId": 12,
    "orderNumber": "1768978011035",
    "amount": 187.00,
    "payTime": "2026-01-21T11:00:03"
  },
  "message": "支付成功",
  "timestamp": 1737456792123
}
```

## 🔐 模拟登录

使用测试授权码登录：

```javascript
// 授权码以 test_ 开头
code: "test_123"  → 生成 mock_openid_123
code: "test_456"  → 生成 mock_openid_456
```

## 📝 关键配置

### 1. 后端地址配置

`utils/env.js`：

```javascript
const baseUrl = 'http://localhost:8080';
const wsUrl = 'ws://localhost:8080';
```

### 2. WebSocket连接地址

```javascript
// 用户端WebSocket
ws://localhost:8080/ws/order/{userId}
```

### 3. 请求头配置

```javascript
// API请求需要携带token
headers: {
  'authentication': token
}
```

## 🎯 测试步骤

### 1. 登录测试

```
1. 打开小程序
2. 进入登录页面
3. 输入授权码：test_123
4. 查看控制台：应显示登录成功
```

### 2. 下单测试

```
1. 浏览菜品列表
2. 点击"加菜"添加到购物车
3. 点击"去结算"
4. 填写收货地址
5. 点击"去支付"
```

### 3. 支付测试（重点）

```
1. 进入支付页面
2. 查看控制台：
   - WebSocket连接成功
   - 解析到用户ID
3. 点击"确认支付"
4. 查看控制台：
   - 支付接口调用成功
   - 开始等待支付结果
5. 3秒后：
   - 收到支付成功消息
   - 显示"支付成功"提示
   - 自动跳转订单详情
```

## 🐛 常见问题

### Q1: WebSocket连接失败

**原因：**
- 后端服务未启动
- 域名校验未关闭
- 用户ID获取失败

**解决：**
```javascript
// 1. 确认后端服务运行在 localhost:8080
// 2. 微信开发者工具关闭域名校验
// 3. 查看控制台是否成功解析userId
```

### Q2: 无法解析用户ID

**原因：**
- token不存在
- token格式错误
- JWT解析失败

**解决：**
```javascript
// 查看控制台日志
console.log('[支付页面] 当前token:', token);
console.log('[支付页面] 解析到用户ID:', userId);
```

### Q3: 支付后没有跳转

**原因：**
- WebSocket未连接
- 未收到支付成功消息
- 超时（10秒）

**解决：**
```javascript
// 查看控制台是否收到消息
[WebSocket] 收到消息: {"type":"PAYMENT_SUCCESS",...}
```

### Q4: 编译失败

**原因：**
- HBuilderX版本过低
- 依赖缺失
- SCSS语法错误

**解决：**
```bash
# 1. 更新HBuilderX到最新版
# 2. 清理项目：右键项目 → 清理
# 3. 重新编译
```

## 📊 控制台日志示例

### 正常流程日志

```
[支付页面] 当前token: eyJhbGciOiJIUzI1NiJ9...
[支付页面] 解析到用户ID: 7
[支付页面] 初始化WebSocket，用户ID: 7, 订单ID: 12
[WebSocket] 正在连接... ws://localhost:8080/ws/order/7
[WebSocket] 连接成功
[支付WebSocket] 连接成功
[支付页面] 支付接口调用成功，等待WebSocket推送支付结果
[支付WebSocket] 开始等待支付结果，超时时间: 10000 ms
[WebSocket] 收到消息: {"type":"PAYMENT_SUCCESS",...}
[支付WebSocket] 收到支付成功消息
[支付WebSocket] 支付成功，跳转订单详情
```

## 📖 详细文档

- [WebSocket支付测试指南](WEBSOCKET_PAYMENT_TEST.md)
- [项目架构分析](PROJECT_ARCHITECTURE_ANALYSIS.md)
- [快速开始指南](QUICK_START.md)

## 🔗 相关链接

- [uni-app官方文档](https://uniapp.dcloud.io/)
- [微信小程序开发文档](https://developers.weixin.qq.com/miniprogram/dev/framework/)
- [WebSocket API](https://developer.mozilla.org/zh-CN/docs/Web/API/WebSocket)

---

**项目状态：** ✅ 已完成并测试通过  
**最后更新：** 2026-01-21  
**编译输出：** `unpackage/dist/dev/mp-weixin/`
