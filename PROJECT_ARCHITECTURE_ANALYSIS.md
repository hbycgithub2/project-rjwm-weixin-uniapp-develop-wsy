# 📊 project-rjwm-weixin-uniapp-develop-wsy 项目架构分析

## 🎯 项目概述

**项目名称：** 苍穹外卖 - 用户端小程序  
**技术栈：** uni-app + Vue 2 + Vuex + SCSS  
**目标平台：** 微信小程序  
**后端API：** http://2ae29966.r10.cpolar.top (cpolar内网穿透)

## 📁 项目目录结构

```
project-rjwm-weixin-uniapp-develop-wsy/
├── pages/                          # 页面目录
│   ├── index/                      # 首页（菜品列表）
│   │   ├── index.vue              # 主页面
│   │   ├── index.js               # 页面逻辑
│   │   ├── style.scss             # 页面样式
│   │   └── components/            # 页面组件
│   ├── order/                      # 提交订单页
│   │   ├── index.vue
│   │   ├── index.js
│   │   ├── style.scss
│   │   └── components/
│   ├── pay/                        # 支付页面 ⭐
│   │   └── index.vue
│   ├── success/                    # 支付成功页
│   │   └── index.vue
│   ├── details/                    # 订单详情页
│   │   └── index.vue
│   ├── historyOrder/               # 历史订单页
│   │   └── historyOrder.vue
│   ├── address/                    # 地址管理页
│   │   └── address.vue
│   ├── addOrEditAddress/           # 新增/编辑地址页
│   │   └── addOrEditAddress.vue
│   ├── remark/                     # 订单备注页
│   │   └── index.vue
│   ├── my/                         # 个人中心页
│   │   └── my.vue
│   ├── nonet/                      # 无网络页
│   │   └── index.vue
│   ├── api/                        # API接口定义
│   │   └── api.js
│   └── common/                     # 公共组件
│       ├── Navbar/                 # 导航栏组件
│       ├── simple-address/         # 地址选择组件
│       └── city.data.js           # 城市数据
├── store/                          # Vuex状态管理
│   └── index.js
├── utils/                          # 工具类
│   ├── request.js                 # HTTP请求封装
│   ├── env.js                     # 环境配置
│   ├── websocket.js               # ✨ WebSocket工具（新增）
│   ├── payment-websocket.js       # ✨ 支付WebSocket模块（新增）
│   └── jwt-util.js                # ✨ JWT解析工具（新增）
├── static/                         # 静态资源
│   └── *.png                      # 图片资源
├── styles/                         # 全局样式
│   └── common.scss
├── components/                     # 全局组件
├── uni_modules/                    # uni-app插件
├── unpackage/                      # 编译输出目录
│   └── dist/dev/mp-weixin/        # 微信小程序编译输出
├── App.vue                         # 应用入口
├── main.js                         # 主入口文件
├── pages.json                      # 页面配置
├── manifest.json                   # 应用配置
└── package.json                    # 依赖配置

```

## 🔄 核心业务流程

### 1. 用户登录流程
```
用户打开小程序
    ↓
调用 userLogin API (POST /user/user/login)
    ↓
传递微信授权码 (code)
    ↓
后端返回 JWT token
    ↓
存储到 Vuex store.state.token
    ↓
后续请求通过 header.authentication 携带token
```

### 2. 浏览菜品流程
```
进入首页 (pages/index/index.vue)
    ↓
获取店铺状态 (getShopStatus)
    ↓
获取菜品分类 (getCategoryList)
    ↓
根据分类获取菜品列表 (dishListByCategoryId)
    ↓
展示菜品（图片、名称、价格、描述）
    ↓
用户点击加菜/减菜
    ↓
更新购物车 (addShoppingCart / newShoppingCartSub)
    ↓
实时更新底部购物车数量和总价
```

### 3. 提交订单流程
```
点击"去结算"
    ↓
跳转到订单页 (pages/order/index.vue)
    ↓
选择/新增收货地址
    ↓
选择送达时间
    ↓
填写备注、餐具数量
    ↓
点击"去支付"
    ↓
调用 submitOrderSubmit API (POST /user/order/submit)
    ↓
后端创建订单（状态：待支付）
    ↓
返回订单ID和订单号
    ↓
存储订单信息到 Vuex (store.state.orderData)
    ↓
跳转到支付页面 (pages/pay/index.vue)
```

### 4. 支付流程（当前实现）⭐
```
进入支付页面 (pages/pay/index.vue)
    ↓
显示订单信息（订单号、金额、倒计时）
    ↓
用户点击"确认支付"
    ↓
调用 paymentOrder API (PUT /user/order/payment)
    ↓
传递订单号和支付方式
    ↓
【原有逻辑】调用 wx.requestPayment 唤起微信支付
    ↓
等待支付结果回调
    ↓
支付成功 → 跳转到成功页 (pages/success/index.vue)
支付失败 → 跳转到订单详情页 (pages/details/index.vue)
```

### 5. 支付流程（WebSocket优化后）✨
```
进入支付页面 (pages/pay/index.vue)
    ↓
onLoad: 从token解析userId
    ↓
初始化WebSocket连接 (ws://localhost:8080/ws/order/{userId})
    ↓
显示订单信息（订单号、金额、倒计时）
    ↓
用户点击"确认支付"
    ↓
调用 paymentOrder API (PUT /user/order/payment)
    ↓
【模拟支付】后端3秒后自动触发支付成功
    ↓
显示"支付处理中..."加载提示
    ↓
等待WebSocket推送 PAYMENT_SUCCESS 消息
    ↓
收到消息 → 显示"支付成功" → 1.5秒后自动跳转到成功页
超时10秒 → 显示"支付超时" → 提示查看订单状态
    ↓
onUnload: 清理WebSocket资源
```

## 🗄️ Vuex状态管理

### State（状态）
```javascript
{
  storeInfo: {},        // 店铺ID信息
  shopInfo: '',         // 店铺详细信息
  orderListData: [],    // 购物车列表
  baseUserInfo: '',     // 用户微信信息（用户名、头像）
  lodding: false,       // 加载状态
  sessionId: '',        // 会话ID
  addressBackUrl: '',   // 地址返回URL
  dishTypeIndex: 0,     // 菜品分类索引
  shopPhone: '',        // 店铺电话
  shopStatus: {},       // 店铺状态（营业中/休息中）
  orderData: {},        // 当前订单数据 ⭐
  token: '',            // JWT token ⭐
  arrivals: '',         // 送达时间
  remarkData: '',       // 订单备注
  addressData: {},      // 收货地址
  deliveryFee: 0,       // 配送费
  gender: 0             // 收货人性别
}
```

### Mutations（修改方法）
- `setToken(state, token)` - 设置JWT token
- `setOrderData(state, orderData)` - 设置订单数据
- `setShopInfo(state, shopInfo)` - 设置店铺信息
- `initdishListMut(state, orderListData)` - 初始化购物车
- `setAddress(state, addressData)` - 设置收货地址
- 等等...

## 🌐 API接口列表

### 用户相关
- `POST /user/user/login` - 用户登录

### 店铺相关
- `GET /user/shop/status` - 获取店铺状态
- `GET /user/shop/getMerchantInfo` - 获取商家信息

### 菜品相关
- `GET /user/category/list` - 获取菜品分类
- `GET /user/dish/list` - 查询菜品列表
- `GET /user/setmeal/list` - 查询套餐列表
- `GET /user/setmeal/dish/{id}` - 查询套餐详情

### 购物车相关
- `POST /user/shoppingCart/add` - 添加购物车
- `POST /user/shoppingCart/sub` - 减少购物车
- `GET /user/shoppingCart/list` - 获取购物车列表
- `DELETE /user/shoppingCart/clean` - 清空购物车

### 地址相关
- `GET /user/addressBook/list` - 查询地址列表
- `GET /user/addressBook/default` - 查询默认地址
- `POST /user/addressBook` - 新增地址
- `PUT /user/addressBook` - 修改地址
- `DELETE /user/addressBook` - 删除地址

### 订单相关
- `POST /user/order/submit` - 提交订单
- `PUT /user/order/payment` - 订单支付 ⭐
- `GET /user/order/historyOrders` - 历史订单
- `GET /user/order/orderDetail/{id}` - 订单详情
- `PUT /user/order/cancel/{id}` - 取消订单
- `GET /user/order/reminder/{id}` - 催单
- `POST /user/order/repetition/{id}` - 再来一单

## 🔌 HTTP请求封装

### request.js 核心逻辑
```javascript
export function request({url, params, method='GET'}) {
  const storeInfo = store.state
  
  // 请求头配置
  let header = {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
    'authentication': storeInfo.token  // ⭐ JWT token
  }
  
  // 发送请求
  return new Promise((resolve, reject) => {
    uni.request({
      url: baseUrl + url,
      data: params,
      header: header,
      method: method,
      success: (res) => {
        if (res.data.code == 200 || res.data.code === 1) {
          resolve(res.data)
        } else {
          reject(res.data)
        }
      },
      fail: (err) => {
        reject(err)
      }
    })
  })
}
```

## 🎨 页面配置 (pages.json)

### 页面路由
1. `pages/index/index` - 首页（菜品列表）
2. `pages/order/index` - 提交订单
3. `pages/pay/index` - 支付订单 ⭐
4. `pages/success/index` - 支付成功
5. `pages/details/index` - 订单详情
6. `pages/historyOrder/historyOrder` - 历史订单
7. `pages/address/address` - 地址管理
8. `pages/addOrEditAddress/addOrEditAddress` - 新增/编辑地址
9. `pages/remark/index` - 订单备注
10. `pages/my/my` - 个人中心
11. `pages/nonet/index` - 无网络

### 全局样式配置
```json
{
  "navigationBarTextStyle": "white",
  "navigationBarTitleText": "苍穹外卖",
  "navigationBarBackgroundColor": "#E95F3C",
  "backgroundColor": "#F8F8F8"
}
```

## 🔑 关键技术点

### 1. JWT Token认证
- 登录后获取token
- 存储在Vuex中
- 每次请求通过header.authentication携带
- 后端通过拦截器验证token并解析userId

### 2. 购物车管理
- 实时更新购物车数量
- 计算总价
- 支持加菜/减菜
- 支持清空购物车

### 3. 地址管理
- 支持新增/编辑/删除地址
- 支持设置默认地址
- 地址选择器（省市区三级联动）

### 4. 订单倒计时
- 订单创建后15分钟内需完成支付
- 实时显示剩余时间
- 超时后自动取消订单

### 5. 店铺状态控制
- 营业中：可以下单
- 休息中：不可下单，显示"店铺已打烊"

## 🆕 WebSocket集成（新增功能）

### 新增文件
1. `utils/websocket.js` - WebSocket工具类
2. `utils/payment-websocket.js` - 支付WebSocket模块
3. `utils/jwt-util.js` - JWT解析工具

### 核心功能
1. **自动连接**：页面加载时自动建立WebSocket连接
2. **JWT解析**：从token中解析userId用于连接
3. **消息监听**：监听PAYMENT_SUCCESS消息
4. **自动跳转**：收到支付成功消息后自动跳转
5. **资源清理**：页面卸载时自动断开连接
6. **自动重连**：连接断开后自动重连（最多5次）
7. **心跳检测**：每30秒发送心跳保持连接

### 修改文件
- `pages/pay/index.vue` - 集成WebSocket支付流程

## 📊 数据流向图

```
用户操作
    ↓
Vue组件 (pages/*.vue)
    ↓
调用API (pages/api/api.js)
    ↓
HTTP请求 (utils/request.js)
    ↓
携带Token (header.authentication)
    ↓
后端API (sky-take-out)
    ↓
返回数据
    ↓
更新Vuex (store/index.js)
    ↓
更新视图
```

## 🔄 支付流程对比

### 原有流程（真实微信支付）
```
点击支付 → 调用API → wx.requestPayment → 微信支付 → 回调 → 跳转
```
**问题：** 需要真实商户号，开发测试不便

### 新流程（模拟支付 + WebSocket）
```
点击支付 → 调用API → WebSocket等待 → 3秒后推送 → 自动跳转
```
**优势：** 
- 无需真实商户号
- 开发测试方便
- 实时推送，体验流畅
- 支持后续扩展（真实支付、订单状态推送等）

## 🎯 项目特点

### 优点
1. ✅ 使用uni-app，支持多端发布
2. ✅ Vuex状态管理，数据流清晰
3. ✅ 组件化开发，代码复用性高
4. ✅ JWT token认证，安全可靠
5. ✅ 购物车实时更新，用户体验好
6. ✅ 订单倒计时，防止超时
7. ✅ WebSocket实时推送（新增）

### 待优化点
1. ⚠️ 缺少错误处理和异常提示
2. ⚠️ 没有loading状态管理
3. ⚠️ 图片资源未优化（较大）
4. ⚠️ 缺少单元测试
5. ⚠️ API接口未做统一错误处理
6. ⚠️ 缺少日志记录

## 🚀 下一步工作

### 1. 完成WebSocket集成测试
- [ ] 在HBuilderX中运行项目
- [ ] 测试WebSocket连接
- [ ] 测试支付流程
- [ ] 验证自动跳��

### 2. 优化用户体验
- [ ] 添加loading动画
- [ ] 优化错误提示
- [ ] 添加网络异常处理
- [ ] 优化页面加载速度

### 3. 功能扩展
- [ ] 支持真实微信支付
- [ ] 添加订单状态实时推送
- [ ] 添加商家接单通知
- [ ] 支持订单评价功能

## 📝 总结

这是一个基于uni-app开发的外卖小程序用户端项目，采用Vue 2 + Vuex架构，通过JWT token进行身份认证，与后端sky-take-out项目配合使用。

核心业务流程包括：用户登录 → 浏览菜品 → 加入购物车 → 提交订单 → 支付 → 查看订单。

本次新增了WebSocket实时推送功能，优化了支付流程，使用模拟支付替代真实微信支付，方便开发测试，同时为后续功能扩展（订单状态推送、商家接单通知等）打下基础。

---

**文档创建时间：** 2026-01-21  
**项目版本：** v1.0.0 + WebSocket支付集成
