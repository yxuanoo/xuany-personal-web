# 🚀 Supabase 后端集成 - 快速开始

## 📋 已完成的配置

✅ Supabase 客户端配置文件 ([src/lib/supabase.ts](file:///d:/科研/work/vibe%20coding/persional%20web/artistic-portfolio%20(2)/src/lib/supabase.ts))
✅ 认证 Hook ([src/hooks/useSupabaseAuth.tsx](file:///d:/科研/work/vibe%20coding/persional%20web/artistic-portfolio%20(2)/src/hooks/useSupabaseAuth.tsx))
✅ 环境变量模板 ([.env.example](file:///d:/科研/work/vibe%20coding/persional%20web/artistic-portfolio%20(2)/.env.example))
✅ 数据库表结构 SQL (在 [SUPABASE_SETUP.md](file:///d:/科研/work/vibe%20coding/persional%20web/artistic-portfolio%20(2)/SUPABASE_SETUP.md) 中)

---

## 🔧 接下来需要你完成的步骤

### 步骤 1: 安装依赖（需要管理员权限）

**Windows PowerShell (管理员)**:
```powershell
# 以管理员身份打开 PowerShell，然后运行：
cd "d:\科研\work\vibe coding\persional web\artistic-portfolio (2)"
npm install @supabase/supabase-js
```

### 步骤 2: 创建 Supabase 项目

1. 访问 [https://supabase.com](https://supabase.com) 并登录
2. 点击 "New Project" 创建新项目
3. 记录 **Project URL** 和 **anon public key**

### 步骤 3: 配置环境变量

复制 `.env.example` 为 `.env.local` 并填入你的 Supabase 信息：

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 步骤 4: 创建数据库表

1. 在 Supabase 项目中，点击 "SQL Editor"
2. 复制 [SUPABASE_SETUP.md](file:///d:/科研/work/vibe%20coding/persional%20web/artistic-portfolio%20(2)/SUPABASE_SETUP.md) 中的 SQL 代码
3. 点击 "Run" 执行

### 步骤 5: 修改登录代码

在 `Closet.tsx` 中，将登录逻辑改为使用 Supabase：

```typescript
import { useAuth } from '../hooks/useSupabaseAuth';

// 在组件中使用
const { user, signIn, signUp, signOut } = useAuth();

// 登录
const handleLogin = async () => {
  const { error } = await signIn(email, password);
  if (error) {
    // 处理错误
  }
};

// 注册
const handleRegister = async () => {
  const { error } = await signUp(email, password, username);
  if (error) {
    // 处理错误
  }
};

// 退出
const handleLogout = async () => {
  await signOut();
};
```

---

## 📊 数据库表结构

| 表名 | 说明 |
|------|------|
| `profiles` | 用户资料（扩展 auth.users） |
| `clothes` | 衣物数据 |
| `locations` | 收纳位置 |
| `outfits` | 搭配方案 |

---

## 🔐 安全特性

- ✅ 行级安全策略 (RLS) - 用户只能访问自己的数据
- ✅ JWT Token 认证 - 无状态认证
- ✅ 自动创建用户资料 - 通过数据库触发器

---

## 🆘 常见问题

### Q: npm install 报权限错误？
A: 以管理员身份打开 PowerShell，然后运行安装命令。

### Q: 如何测试 Supabase 连接？
A: 在浏览器控制台运行：
```javascript
import { supabase } from './lib/supabase';
console.log(supabase);
```

### Q: 如何查看数据？
A: 在 Supabase 项目中，点击 "Table Editor"。

---

## 📚 相关文档

- [Supabase 官方文档](https://supabase.com/docs)
- [Supabase Auth 文档](https://supabase.com/docs/guides/auth)
- [Supabase JavaScript 客户端](https://supabase.com/docs/reference/javascript/introduction)
