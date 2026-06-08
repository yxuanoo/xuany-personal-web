const express = require('express');
const axios = require('axios');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json());

const WECHAT_APP_ID = 'YOUR_WECHAT_APP_ID';
const WECHAT_APP_SECRET = 'YOUR_WECHAT_APP_SECRET';
const JWT_SECRET = 'your-jwt-secret-key';

const users = {};

app.get('/api/wechat/callback', async (req, res) => {
  const { code, state } = req.query;
  
  try {
    const tokenResponse = await axios.get('https://api.weixin.qq.com/sns/oauth2/access_token', {
      params: {
        appid: WECHAT_APP_ID,
        secret: WECHAT_APP_SECRET,
        code,
        grant_type: 'authorization_code'
      }
    });
    
    const { access_token, openid } = tokenResponse.data;
    
    const userInfo = await axios.get('https://api.weixin.qq.com/sns/userinfo', {
      params: {
        access_token,
        openid,
        lang: 'zh_CN'
      }
    });
    
    if (!users[openid]) {
      users[openid] = {
        id: openid,
        nickname: userInfo.data.nickname,
        avatar: userInfo.data.headimgurl,
        clothes: [],
        outfits: []
      };
    }
    
    const token = jwt.sign({ userId: openid }, JWT_SECRET, { expiresIn: '7d' });
    
    res.redirect(`http://localhost:5173/closet?token=${token}&user=${encodeURIComponent(JSON.stringify(users[openid]))}`);
    
  } catch (error) {
    console.error('微信登录失败:', error);
    res.status(500).json({ error: '登录失败' });
  }
});

app.post('/api/user/data', async (req, res) => {
  const { token } = req.headers;
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = users[decoded.userId];
    
    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ error: '用户不存在' });
    }
  } catch (error) {
    res.status(401).json({ error: 'token无效' });
  }
});

app.listen(3000, () => {
  console.log('服务器运行在 http://localhost:3000');
});