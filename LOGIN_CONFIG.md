# 多种登录方式配置指南

## 当前已实现的登录方式

### 1. 邮箱登录 ✅ (已启用)
- **状态**: 已完成
- **功能**: 邮箱 + 密码 注册和登录
- **使用**: 直接在登录页面输入邮箱和密码即可

### 2. 手机号登录 🔧 (需要配置)
- **状态**: 代码已实现，需要 Supabase 配置
- **功能**: 手机号 + 短信验证码 登录
- **配置步骤**:

#### 步骤 1: 启用 SMS 认证
1. 登录 Supabase 仪表板
2. 进入项目 → **Authentication** → **Providers**
3. 找到 **Phone** 并点击启用
4. 配置短信服务商（Twilio 等）

#### 步骤 2: 配置短信服务商
推荐使用 **Twilio**:
1. 注册 Twilio 账号: https://www.twilio.com/
2. 获取 Account SID、Auth Token 和 Phone Number
3. 在 Supabase 中配置 Twilio 凭证

#### 步骤 3: 在 Supabase 中配置环境变量
```
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=+1234567890
```

---

### 3. Google 登录 🔧 (需要配置)
- **状态**: 代码已实现，需要 Supabase + Google Cloud 配置
- **功能**: 一键 Google 账号登录
- **配置步骤**:

#### 步骤 1: 在 Google Cloud Console 创建项目
1. 访问 https://console.cloud.google.com/
2. 创建新项目或选择现有项目

#### 步骤 2: 配置 OAuth 同意屏幕
1. 进入 **APIs & Services** → **OAuth consent screen**
2. 选择 **External** 类型
3. 填写应用信息（应用名称、用户支持邮箱等）
4. 添加 scopes: `email`, `profile`, `openid`

#### 步骤 3: 创建 OAuth 2.0 客户端 ID
1. 进入 **APIs & Services** → **Credentials**
2. 点击 **Create Credentials** → **OAuth client ID**
3. Application type: **Web application**
4. 配置 Authorized redirect URIs:
   ```
   https://your-project.supabase.co/auth/v1/callback
   ```
5. 点击创建并复制 **Client ID** 和 **Client Secret**

#### 步骤 4: 在 Supabase 中配置 Google
1. 进入 Supabase → **Authentication** → **Providers**
2. 找到 **Google** 并点击启用
3. 填写 Client ID 和 Client Secret
4. 保存配置

---

### 4. 微信登录 🔧 (需要配置)
- **状态**: UI 已完成，需要微信开放平台配置
- **功能**: 微信扫码登录
- **配置步骤**:

#### 步骤 1: 注册微信开放平台账号
1. 访问 https://open.weixin.qq.com/
2. 注册开发者账号
3. 创建应用并获取 AppID 和 AppSecret

#### 步骤 2: 配置网站应用
1. 在微信开放平台创建网站应用
2. 填写应用信息
3. 配置授权回调域: `your-domain.com`

#### 步骤 3: 在 Supabase 中配置微信
微信登录需要自定义实现，因为 Supabase 不直接支持微信 OAuth。

**方法 1: 使用 Supabase Edge Functions**
1. 创建 Edge Function 处理微信 OAuth
2. 在 Edge Function 中调用微信 API
3. 返回 Supabase Token 给前端

**方法 2: 使用第三方 OAuth 服务**
使用支持微信的服务如:
- **Auth0**: https://auth0.com/docs/connections/social/wechat
- **OneAuth**: https://www.oneauth.cn/

---

## 配置状态总结

| 登录方式 | 代码状态 | 配置状态 | 备注 |
|---------|---------|---------|------|
| 邮箱 | ✅ 完成 | ✅ 完成 | 可直接使用 |
| 手机号 | ✅ 完成 | ⚠️ 需配置 | 需要 SMS 服务商 |
| Google | ✅ 完成 | ⚠️ 需配置 | 需要 Google Cloud |
| 微信 | ⚠️ 部分完成 | ❌ 需开发 | 需要自定义实现 |

---

## 测试建议

### 本地测试
1. 启动开发服务器: `npm run dev`
2. 打开 http://localhost:3000
3. 测试邮箱登录（直接可用）
4. 测试 Google 登录（需先配置）

### 生产环境
1. 确保所有环境变量已配置
2. 在 Supabase 中配置正确的回调 URL
3. 测试所有登录方式

---

## 常见问题

### Q: 短信验证码收不到？
A: 检查:
1. Twilio 账户余额是否充足
2. 手机号格式是否正确（中国大陆: +86 xxx）
3. Supabase SMS 配置是否正确

### Q: Google 登录跳转到空白页？
A: 检查:
1. Google Cloud Console 的回调 URL 是否正确
2. OAuth consent screen 是否已发布
3. Client ID 和 Secret 是否正确

### Q: 登录后数据是空的？
A: 首次登录时系统会自动创建默认收纳位置，如果数据仍为空:
1. 检查控制台错误信息
2. 确认 Supabase 数据库表是否存在
3. 检查 RLS 策略是否正确配置

---

## 下一步

1. **优先启用**: Google 登录（最简单）
2. **进阶配置**: 手机号登录
3. **高级开发**: 微信登录

需要帮助配置任何一种登录方式吗？
