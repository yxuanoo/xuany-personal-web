import express from 'express';
import https from 'https';

const app = express();

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  next();
});

app.use(express.json({ limit: '50mb' }));

const BAIDU_API_KEY = 'lGW64CZUpzZx2iaFW7GpVVw4';
const BAIDU_SECRET_KEY = 'G4sAH8T2fb1C3RYaqUD1tKfQbhmvq6Yi';

let accessToken = '';
let tokenExpireTime = 0;

const makeRequest = (options, data = '') => {
  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(body));
        } catch {
          resolve(body);
        }
      });
    });
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
};

const getAccessToken = async () => {
  const now = Date.now();
  if (accessToken && now < tokenExpireTime) {
    return accessToken;
  }

  const data = `grant_type=client_credentials&client_id=${BAIDU_API_KEY}&client_secret=${BAIDU_SECRET_KEY}`;
  const options = {
    hostname: 'aip.baidubce.com',
    path: '/oauth/2.0/token',
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Content-Length': Buffer.byteLength(data)
    }
  };

  const result = await makeRequest(options, data);
  accessToken = result.access_token;
  tokenExpireTime = now + (result.expires_in - 60) * 1000;
  return accessToken;
};

const categoryMapping = {
  '上衣': 'top', 'T恤': 'top', '衬衫': 'top', '毛衣': 'top', '卫衣': 'top',
  '针织衫': 'top', '短袖': 'top', '长袖': 'top', '背心': 'top', '吊带': 'top',
  '裤子': 'bottom', '牛仔裤': 'bottom', '长裤': 'bottom', '短裤': 'bottom',
  '裙子': 'dress', '连衣裙': 'dress', '长裙': 'dress', '短裙': 'dress',
  '外套': 'outerwear', '大衣': 'outerwear', '夹克': 'outerwear', '风衣': 'outerwear',
  '羽绒服': 'outerwear', '棉服': 'outerwear', '西装': 'outerwear',
  '围巾': 'accessory', '帽子': 'accessory', '包包': 'accessory', '眼镜': 'accessory',
  '项链': 'accessory', '手链': 'accessory', '耳环': 'accessory', '发饰': 'accessory',
  '鞋子': 'shoes', '运动鞋': 'shoes', '高跟鞋': 'shoes', '皮鞋': 'shoes',
  '凉鞋': 'shoes', '靴子': 'shoes', '帆布鞋': 'shoes',
};

const colorMapping = {
  '白色': '#FFFFFF', '黑色': '#000000', '灰色': '#808080',
  '蓝色': '#0066CC', '红色': '#FF0000', '粉色': '#FF69B4',
  '黄色': '#FFD700', '绿色': '#00CC00', '紫色': '#9933FF',
  '棕色': '#8B4513', '米色': '#F5F5DC', '浅蓝': '#87CEEB',
  '深蓝': '#003366', '浅灰': '#D3D3D3', '深灰': '#333333',
  '暗红': '#8B0000', '浅粉': '#FFB6C1', '橙色': '#FFA500',
  '青色': '#00CED1', '金色': '#FFD700', '银色': '#C0C0C0',
};

const clothingKeywords = [
  '上衣', 'T恤', '衬衫', '毛衣', '卫衣', '针织衫', '短袖', '长袖', '背心',
  '裤子', '牛仔裤', '长裤', '短裤', '裙子', '连衣裙', '长裙', '短裙',
  '外套', '大衣', '夹克', '风衣', '羽绒服', '棉服', '西装',
  '围巾', '帽子', '包包', '眼镜', '项链', '手链', '耳环',
  '鞋子', '运动鞋', '高跟鞋', '皮鞋', '凉鞋', '靴子', '帆布鞋',
];

const colorKeywords = [
  '白色', '黑色', '灰色', '蓝色', '红色', '粉色', '黄色', '绿色', '紫色',
  '棕色', '米色', '浅蓝', '深蓝', '浅灰', '深灰', '暗红', '浅粉',
  '橙色', '青色', '金色', '银色',
];

app.post('/api/recognize-clothing', async (req, res) => {
  try {
    const { imageBase64 } = req.body;
    const token = await getAccessToken();

    const data = `image=${encodeURIComponent(imageBase64)}&access_token=${token}`;
    const options = {
      hostname: 'aip.baidubce.com',
      path: '/rest/2.0/image-classify/v2/advanced_general',
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Content-Length': Buffer.byteLength(data)
      }
    };

    const recognizeData = await makeRequest(options, data);

    if (recognizeData.result && Array.isArray(recognizeData.result)) {
      const filteredResults = recognizeData.result
        .filter((item) => item.score > 0.45)
        .filter((item) => {
          return clothingKeywords.some(keyword => item.keyword.includes(keyword));
        })
        .slice(0, 6);

      if (filteredResults.length === 0) {
        const allResults = recognizeData.result
          .filter((item) => item.score > 0.4)
          .slice(0, 3);
        
        const result = allResults.map((item, index) => {
          const name = item.keyword;
          let category = 'top';
          let color = '#98D8C8';

          for (const [keyword, cat] of Object.entries(categoryMapping)) {
            if (name.includes(keyword)) {
              category = cat;
              break;
            }
          }
          for (const [keyword, col] of Object.entries(colorMapping)) {
            if (name.includes(keyword)) {
              color = col;
              break;
            }
          }

          return {
            id: `recognized-${Date.now()}-${index}`,
            name: name,
            category: category,
            color: color,
          };
        });
        res.json({ success: true, data: result });
        return;
      }

      const colorCounts = {};
      filteredResults.forEach(item => {
        for (const color of colorKeywords) {
          if (item.keyword.includes(color)) {
            colorCounts[color] = (colorCounts[color] || 0) + 1;
          }
        }
      });

      const mainColor = Object.entries(colorCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || '白色';

      const result = filteredResults.map((item, index) => {
        const name = item.keyword;
        let category = 'top';
        let color = colorMapping[mainColor] || '#98D8C8';

        for (const [keyword, cat] of Object.entries(categoryMapping)) {
          if (name.includes(keyword)) {
            category = cat;
            break;
          }
        }

        for (const [keyword, col] of Object.entries(colorMapping)) {
          if (name.includes(keyword)) {
            color = col;
            break;
          }
        }

        let finalName = name;
        let foundColor = false;
        for (const colorWord of colorKeywords) {
          if (name.includes(colorWord)) {
            foundColor = true;
            break;
          }
        }
        if (!foundColor && !name.includes(mainColor)) {
          finalName = mainColor + name;
        }

        return {
          id: `recognized-${Date.now()}-${index}`,
          name: finalName,
          category: category,
          color: color,
        };
      });

      res.json({ success: true, data: result });
    } else {
      res.json({ success: false, message: '识别结果为空' });
    }
  } catch (error) {
    console.error('识别失败:', error);
    res.json({ success: false, message: '识别失败: ' + error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
});