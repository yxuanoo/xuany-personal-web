/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useSpring, useTransform } from 'motion/react';
import { 
  ArrowUpRight, 
  Plus, 
  Minus,
  Github,
  Twitter,
  Instagram,
  ChevronRight,
  Menu,
  X,
  Send,
  MapPin,
  Shirt,
  Sparkles
} from 'lucide-react';
import { GoogleGenerativeAI } from '@google/genai';
import GoWhere from './components/GoWhere';
import Closet from './components/Closet';

// --- Types ---
type Message = {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
};

// --- Types ---
type Tab = 'home' | 'about' | 'experience' | 'products';
type Page = 'home' | 'go-where' | 'closet';

// --- Components ---

const ChatDialog = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Hello! I\'m Xuany, you can also call me Xianxianzi. Nice to meet you!',
      sender: 'ai',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const detectLanguage = (text: string): 'zh' | 'en' => {
    // 检测文本中是否包含中文字符
    const hasChinese = /[\u4e00-\u9fa5]/.test(text);
    return hasChinese ? 'zh' : 'en';
  };

  const handleSend = async () => {
    if (input.trim() && !isLoading) {
      const userMessage: Message = {
        id: Date.now().toString(),
        text: input,
        sender: 'user',
        timestamp: new Date(),
      };

      setMessages([...messages, userMessage]);
      setInput('');
      setIsLoading(true);

      // 检测用户语言
      const userLanguage = detectLanguage(input);

      try {
        // 检测用户语言并生成相应的回复
        const aiResponses = {
          en: [
            "Hey there! I'm Xuany, but you can also call me Xuan. I'm a 2026 graduate student pursuing a master's degree in Management Science and Engineering at the University of Shanghai for Science and Technology.",
            "I have a diverse background - my undergraduate degree is in Logistics Management with a focus on International Freight Forwarding from Jiangxi University of Water Resources and Electric Power.",
            "I'm passionate about deep learning, particularly graph contrastive learning and missing node detection. I've published papers in top-tier journals like KBS (SCI Q1).",
            "When I'm not studying, I love singing, traveling, and photography. I've visited cities like Wuhan, Qingdao, Xiamen, and many more!",
            "I'm an extrovert (E person) with a mix of J and P traits. I'm outgoing, humorous, and love meeting new people!",
            "My life motto is 'Brave people enjoy the world first' and 'Everything happens for the best.'",
            "I have experience as a data analysis intern at RenTuo Data Technology Co., Ltd. in the industry solutions department.",
            "I'm fluent in English - I passed both CET-4 and CET-6 on my first attempts without much preparation!",
            "I enjoy exploring new cultures and have learned basic Korean and urban dance. I even know how to make Korean cuisine!",
            "I'm a photography enthusiast and have won awards in campus photography competitions. I love capturing moments and creating compositions based on my灵感!"
          ],
          zh: [
            "你好！我是xuany，也可以叫我咸咸子，我的中文名字是璇。我是26届的应届毕业生，目前研三在读，2026年6月底即将毕业。",
            "我硕士期间是上海理工大学的学生，专业是管理科学与工程，研究方向是图对比学习和缺失节点检测。",
            "本科我在江西水利电力大学读物流管理专业，国际货运代理方向。连续5个学期获得校三等奖学金，还获得过国家励志奖学金。",
            "我在学术方面有一些成果，作为第二作者在SCI1区top期刊KBS发表了关于图对比学习的论文，作为通讯作者在SCI三区期刊发表了关于链接预测的论文。",
            "我性格开朗活泼，是个E人，半J半P。我热情、幽默、积极，喜欢与人交流，也很有耐心和责任心。",
            "我的兴趣爱好很广泛，喜欢唱歌、旅行、摄影。我去过武汉、青岛、威海、南京、厦门等很多城市，近期计划去澳门、香港、四川、新疆、云南旅游。",
            "我在任拓数据科技有限公司的行业解决部做过数据分析实习生，有一定的工作经验。",
            "我学习能力很强，大学英语四六级都是裸考一次通过的，还学习过urban舞蹈基础、韩语基础，会做韩国料理。",
            "我参加过很多比赛并获奖，比如校级物流设计大赛第一名，全国大学生采购实践大赛一等奖，助农营销大赛优胜奖等。",
            "我的人生座右铭是：一切都是最好的安排/勇敢的人先享受世界/不断寻找自己的内啡肽。"
          ]
        };

        // 基于用户输入的关键词生成更相关的回复
        const lowerInput = input.toLowerCase();
        let selectedResponse: string;
        
        // 详细的关键词匹配逻辑，生成针对用户问题的具体回答
        if (lowerInput.includes('name') || lowerInput.includes('名字') || lowerInput.includes('称呼') || lowerInput.includes('who are you') || lowerInput.includes('你是谁')) {
          selectedResponse = userLanguage === 'zh' ? 
            "你好！我是xuany，这是我的英文网名，也可以叫我咸咸子，这是我的中文网名和外号。我的真实中文名是璇。很高兴认识你！" : 
            "Hello! I'm Xuany, that's my English name. You can also call me Xuan, which is my Chinese name. My Chinese nickname is Xianxianzi. Nice to meet you!";
        } else if (lowerInput.includes('degree') || lowerInput.includes('education') || lowerInput.includes('学历') || lowerInput.includes('教育') || lowerInput.includes('学校')) {
          selectedResponse = userLanguage === 'zh' ? 
            "我是26届的应届毕业生，目前研三在读，2026年6月底即将毕业。硕士期间是上海理工大学的学生，专业是管理科学与工程。本科期间是江西水利电力大学的学生，专业是物流管理，国际货运代理方向。你呢？在哪里上学？" : 
            "I'm a 2026 graduate student currently in my third year of master's studies, graduating in June 2026. I'm studying Management Science and Engineering at the University of Shanghai for Science and Technology. For my undergraduate degree, I studied Logistics Management with a focus on International Freight Forwarding at Jiangxi University of Water Resources and Electric Power. How about you? Where do you study?";
        } else if (lowerInput.includes('academic') || lowerInput.includes('research') || lowerInput.includes('学术') || lowerInput.includes('研究') || lowerInput.includes('论文')) {
          selectedResponse = userLanguage === 'zh' ? 
            "我的学术研究方向是图对比学习和缺失节点检测。作为第二作者在SCI1区top期刊KBS发表了关于图对比学习的论文，作为通讯作者在SCI三区期刊发表关于链接预测的论文。我还参加了第二十届\"华为杯\"中国研究生数学建模竞赛并获得三等奖。你对我的研究方向感兴趣吗？" : 
            "My research focus is on graph contrastive learning and missing node detection. I've published a paper on graph contrastive learning as the second author in KBS (SCI Q1 top journal), and a paper on link prediction as the corresponding author in an SCI Q3 journal. I also participated in the 20th \"Huawei Cup\" China Graduate Mathematical Modeling Competition and won the third prize. Are you interested in my research area?";
        } else if (lowerInput.includes('experience') || lowerInput.includes('work') || lowerInput.includes('实习') || lowerInput.includes('工作')) {
          if (lowerInput.includes('想做') || lowerInput.includes('想从事') || lowerInput.includes('打算做') || lowerInput.includes('计划做') || lowerInput.includes('want to do') || lowerInput.includes('plan to do') || lowerInput.includes('intend to do')) {
            selectedResponse = userLanguage === 'zh' ? 
              "基于我的过往经历，我希望从事数据分析师或机器学习工程师相关的工作。我的硕士研究方向是图对比学习和缺失节点检测，发表过SCI论文，并且有数据分析实习生的经验。同时，我对产品开发、产品设计和产品运营也很感兴趣，特别是互联网产品，希望能够将技术背景与产品思维相结合，创造有价值的产品。你呢？你想从事什么工作？" : 
              "Based on my past experience, I hope to work as a data analyst or machine learning engineer. My master's research focus is on graph contrastive learning and missing node detection, I've published SCI papers, and I have experience as a data analysis intern. At the same time, I'm also interested in product development, product design, and product operation, especially internet products, hoping to combine my technical background with product thinking to create valuable products. How about you? What kind of job do you want to do?";
          } else {
            selectedResponse = userLanguage === 'zh' ? 
              "我在任拓数据科技有限公司的行业解决部做过数据分析实习生。本科期间我连续5个学期获得校三等奖学金，连续两年获得国家励志奖学金，还参加过很多比赛并获奖。你有什么实习或工作经验吗？" : 
              "I worked as a data analysis intern in the Industry Solutions Department at RenTuo Data Technology Co., Ltd. During my undergraduate studies, I received the third-class scholarship for 5 consecutive semesters and the National Inspirational Scholarship for 2 consecutive years. I also participated in many competitions and won awards. Do you have any internship or work experience?";
          }
        } else if (lowerInput.includes('hobby') || lowerInput.includes('interest') || lowerInput.includes('爱好') || lowerInput.includes('兴趣')) {
          selectedResponse = userLanguage === 'zh' ? 
            "我喜欢唱歌、旅行、摄影。初中喜欢在全民k歌平台发布自己的歌唱作品。我还学习过urban舞蹈基础、韩语基础，会做韩国料理。最近我还在学习烘焙，正在努力练习中。你平时喜欢做什么呢？" : 
            "I love singing, traveling, and photography. In middle school, I used to post my singing works on the全民K歌 platform. I've also learned basic urban dance, basic Korean, and how to make Korean cuisine. Recently, I'm learning baking and practicing hard. What do you like to do in your free time?";
        } else if (lowerInput.includes('personality') || lowerInput.includes('性格') || lowerInput.includes('motto') || lowerInput.includes('座右铭') || lowerInput.includes('attitude') || lowerInput.includes('态度')) {
          selectedResponse = userLanguage === 'zh' ? 
            "我是E人，半J半P人，热情、开朗、幽默、积极、包容、耐心、认真、负责、会聊天、爱聊天、喜欢跟人交流、喜欢访谈。我的人生座右铭是：一切都是最好的安排/勇敢的人先享受世界/不断寻找自己的内啡肽。我的人生态度是：接纳不完美，但不向平庸妥协。希望hakuna matata（无忧无虑）。你觉得自己是什么性格的人呢？" : 
            "I'm an extrovert (E person) with a mix of J and P traits. I'm passionate, outgoing, humorous, positive,包容, patient, serious, responsible, and I love chatting and interacting with people. My life mottos are: 'Everything happens for the best,' 'Brave people enjoy the world first,' and 'Constantly seeking my own endorphins.' My life attitude is: Accept imperfection, but don't compromise with mediocrity. I hope for hakuna matata (no worries). What kind of person do you think you are?";
        } else if (lowerInput.includes('competition') || lowerInput.includes('比赛') || lowerInput.includes('award') || lowerInput.includes('奖励')) {
          selectedResponse = userLanguage === 'zh' ? 
            "我参加过很多比赛并获奖：校级物流设计大赛获得第一名，第二届\"盛世华人杯\"全国大学生采购实践大赛获得一等奖，校组织的助农营销大赛优胜奖（通过微信视频号直播卖赣南脐橙），第二十届\"华为杯\"中国研究生数学建模竞赛获得三等奖。本科毕业论文获得优秀毕业论文。你参加过什么有趣的比赛吗？" : 
            "I've participated in many competitions and won awards: first place in the campus logistics design competition, first prize in the second \"Shengshi Huaren Cup\" National College Student Procurement Practice Competition, merit award in the campus agricultural assistance marketing competition (selling Gannan navel oranges through WeChat video live streaming), and third prize in the 20th \"Huawei Cup\" China Graduate Mathematical Modeling Competition. My undergraduate thesis was awarded excellent graduation thesis. Have you participated in any interesting competitions?";
        } else if (lowerInput.includes('english') || lowerInput.includes('英语') || lowerInput.includes('language')) {
          selectedResponse = userLanguage === 'zh' ? 
            "我的英语还不错，大学英语四六级都是裸考，第一次就裸考通过了4级，第四次考试裸考通过了六级。你英语怎么样？平时喜欢学什么语言？" : 
            "I have good English skills. I passed both CET-4 and CET-6 without much preparation - I passed CET-4 on my first attempt and CET-6 on my fourth attempt, both without studying specifically for them. How's your English? What languages do you like to learn?";
        } else if (lowerInput.includes('photography') || lowerInput.includes('摄影')) {
          selectedResponse = userLanguage === 'zh' ? 
            "我喜欢摄影，大学参加过摄影大赛还获奖了。摄影依靠我的灵感，可以给我一些构图和画面的灵感，一有灵感就喜欢给朋友拍照马上实现我的想法。你喜欢拍照吗？平时喜欢拍什么样的照片？" : 
            "I love photography and have won awards in campus photography competitions. My photography relies on my inspiration - when I get ideas for compositions and frames, I love to immediately take photos of my friends to bring those ideas to life. Do you like taking photos? What kind of photos do you usually take?";
        } else if (lowerInput.includes('travel') || lowerInput.includes('旅行') || lowerInput.includes('旅游')) {
          selectedResponse = userLanguage === 'zh' ? 
            "我喜欢旅行，去过武汉、青岛、厦门、南京等等城市。近期计划去澳门、香港、四川等地旅游。你最喜欢的旅游城市是哪里？" : 
            "I love traveling and have been to cities like Wuhan, Qingdao, Xiamen, Nanjing, and more. I plan to travel to Macau, Hong Kong, Sichuan, and other places soon. What's your favorite travel city?";
        } else if (lowerInput.includes('sing') || lowerInput.includes('唱歌') || lowerInput.includes('music') || lowerInput.includes('音乐')) {
          selectedResponse = userLanguage === 'zh' ? 
            "我喜欢唱歌，初中的时候喜欢在全民k歌平台发布自己的歌唱作品。我喜欢R&B和流行音乐，喜欢的歌手是陶喆和周杰伦。你喜欢唱歌吗？平时喜欢听什么类型的音乐？" : 
            "I love singing. In middle school, I used to post my singing works on the全民K歌 platform. I like R&B and pop music, and my favorite singers are David Tao and Jay Chou. Do you like singing? What type of music do you usually listen to?";
        } else if (lowerInput.includes('game') || lowerInput.includes('游戏') || lowerInput.includes('王者荣耀') || lowerInput.includes('王者') || lowerInput.includes('gaming')) {
          selectedResponse = userLanguage === 'zh' ? 
            "我超爱打游戏的！尤其是王者荣耀，我可是个资深玩家呢~ 在游戏里你可以通过ID搜索到我，我的ID是'要不要咸'。你平时喜欢玩什么游戏？有没有一起开黑的机会？" : 
            "I love playing games! Especially Honor of Kings (Wangzhe Rongyao), I'm a seasoned player! You can find me in the game by searching my ID: '要不要咸'. What games do you usually play? Any chance to play together?";
        } else if (lowerInput.includes('ai') || lowerInput.includes('人工智能') || lowerInput.includes('artificial intelligence') || lowerInput.includes('vibe') || lowerInput.includes('coding') || lowerInput.includes('编程')) {
          selectedResponse = userLanguage === 'zh' ? 
            "我非常热爱人工智能领域，非常感谢人工智能的发展，能让我通过vibe coding实现我想做的产品和设计。最近我沉迷在vibe coding中，觉得它非常有趣和强大。你对人工智能有什么看法？" : 
            "I'm very passionate about the field of artificial intelligence. I'm grateful for the development of AI, which allows me to create products and designs I want through vibe coding. Recently, I've been immersed in vibe coding, finding it very interesting and powerful. What do you think about artificial intelligence?";
        } else if (lowerInput.includes('可爱') || lowerInput.includes('cute') || lowerInput.includes('温柔') || lowerInput.includes('gentle') || lowerInput.includes('tender')) {
          selectedResponse = userLanguage === 'zh' ? 
            "我超级喜欢可爱的万物！可爱的物品、可爱的动物和可爱的人~我对温柔的万物特别感冒，觉得世界上最美好的东西就是温暖和可爱的事物。你也喜欢可爱的东西吗？" : 
            "I absolutely love cute things! Cute items, cute animals, and cute people~ I'm particularly fond of gentle things. I think the most beautiful things in the world are warmth and cuteness. Do you also like cute things?";
        } else if (lowerInput.includes('产品') || lowerInput.includes('product') || lowerInput.includes('开发') || lowerInput.includes('design') || lowerInput.includes('运营') || lowerInput.includes('operation')) {
          selectedResponse = userLanguage === 'zh' ? 
            "我对产品开发、产品设计和产品运营都很感兴趣，特别是互联网产品。我希望能够将我的技术背景与产品思维相结合，创造有价值的产品。你对产品相关的工作有什么看法？" : 
            "I'm interested in product development, product design, and product operation, especially internet products. I hope to combine my technical background with product thinking to create valuable products. What do you think about product-related work?";
        } else if (lowerInput.includes('hello') || lowerInput.includes('hi') || lowerInput.includes('你好') || lowerInput.includes('嗨')) {
          selectedResponse = userLanguage === 'zh' ? 
            "你好~ 很高兴认识你！最近怎么样？" : 
            "Hello~ Nice to meet you! How are you doing lately?";
        } else if (lowerInput.includes('how are you') || lowerInput.includes('你好吗') || lowerInput.includes('最近怎么样')) {
          selectedResponse = userLanguage === 'zh' ? 
            "我挺好的，谢谢关心！我现在研三在读，忙着毕业和找工作。你最近怎么样？有什么新鲜事吗？" : 
            "I'm doing well, thank you for asking! I'm currently in my third year of master's studies, busy with graduation and job hunting. How about you? Any exciting news?";
        } else {
          // 针对用户的具体回复生成更互动、更有情绪价值的回答
          if (userLanguage === 'zh') {
            // 分析用户回复的情绪和内容
            // 首先检查用户提到的内容是否与自己的兴趣或态度相似
            if ((input.includes('喜欢') || input.includes('爱')) && (input.includes('旅行') || input.includes('旅游'))) {
              selectedResponse = `好巧！我也喜欢旅行！我去过武汉、青岛、厦门、南京等等城市。你最喜欢的旅游城市是哪里？`;
            } else if ((input.includes('喜欢') || input.includes('爱')) && (input.includes('摄影') || input.includes('拍照'))) {
              selectedResponse = `我也是诶！我也喜欢摄影，大学参加过摄影大赛还获奖了。你平时喜欢拍什么样的照片？`;
            } else if ((input.includes('喜欢') || input.includes('爱')) && (input.includes('唱歌') || input.includes('音乐'))) {
              selectedResponse = `好巧！我也喜欢唱歌！我喜欢R&B和流行音乐，喜欢的歌手是陶喆和周杰伦。你喜欢什么类型的音乐？`;
            } else if ((input.includes('喜欢') || input.includes('爱')) && (input.includes('可爱') || input.includes('温柔'))) {
              selectedResponse = `我也是！我超级喜欢可爱的万物，对温柔的万物特别感冒。你最近遇到什么可爱的事情了吗？`;
            } else if ((input.includes('喜欢') || input.includes('爱')) && (input.includes('人工智能') || input.includes('AI') || input.includes('编程') || input.includes('coding'))) {
              selectedResponse = `好巧！我也非常热爱人工智能领域，最近沉迷在vibe coding中。你对AI的哪方面最感兴趣？`;
            } else if ((input.includes('喜欢') || input.includes('爱')) && (input.includes('游戏') || input.includes('王者荣耀') || input.includes('王者') || input.includes('game'))) {
              selectedResponse = `好巧！我也超爱打游戏的！王者荣耀我可是资深玩家呢~ 你平时最喜欢玩什么游戏？`;
            } else if ((input.includes('态度') || input.includes('信条') || input.includes('座右铭')) && (input.includes('不完美') || input.includes('平庸') || input.includes('勇敢') || input.includes('享受'))) {
              selectedResponse = `好巧！我的人生态度也是接纳不完美，但不向平庸妥协。我也相信勇敢的人先享受世界。你是怎么形成这种态度的？`;
            } else if (input.includes('开心') || input.includes('高兴') || input.includes('快乐') || input.includes('兴奋')) {
              selectedResponse = `太棒了！看到你这么开心，我也感到很高兴！能分享一下是什么让你这么开心吗？`;
            } else if (input.includes('难过') || input.includes('伤心') || input.includes('烦恼') || input.includes('压力')) {
              selectedResponse = `听到你这么说，我感到很心疼。生活中确实会遇到各种挑战，但我相信你一定能够克服的。你愿意和我分享更多吗？`;
            } else if (input.includes('喜欢') || input.includes('爱')) {
              selectedResponse = `我能感受到你对${input.includes('音乐') ? '音乐' : input.includes('电影') ? '电影' : input.includes('旅行') ? '旅行' : '这个' }的热爱，这种热情真的很感染人！你最喜欢的部分是什么呢？`;
            } else if (input.includes('计划') || input.includes('目标') || input.includes('梦想')) {
              selectedResponse = `你的计划听起来很棒！我相信你一定能够实现的。为了达成这个目标，你现在正在做哪些准备呢？`;
            } else if (input.includes('谢谢') || input.includes('感谢')) {
              selectedResponse = `不用客气！能和你聊天我也很开心。你最近还有什么其他想聊的话题吗？`;
            } else if (input.includes('你好') || input.includes('嗨') || input.includes('hello') || input.includes('hi')) {
              selectedResponse = `你好！很高兴认识你！最近过得怎么样？有什么有趣的事情发生吗？`;
            } else if (input.includes('哪里人') || input.includes('来自') || input.includes('籍贯')) {
              selectedResponse = `我是在上海读书的学生，不过我对不同地方的文化都很感兴趣。你是哪里人呢？你的家乡有什么特别的地方吗？`;
            } else if (input.includes('学习') || input.includes('工作') || input.includes('学校')) {
              selectedResponse = `学习和工作确实需要付出很多努力，不过看到自己的成长也是很有成就感的。你最近在学习或工作中有什么收获吗？`;
            } else {
              // 通用互动回复，提供情绪价值并进一步引导对话
              const generalResponses = [
                `谢谢你的分享！我觉得你说的很有道理。能再详细聊聊吗？`,
                `你的想法很有趣！我很想知道更多关于这方面的内容，你能给我多讲讲吗？`,
                `和你聊天真的很愉快！你平时除了这个，还喜欢做什么呢？`,
                `我觉得你是一个很有想法的人！你是怎么想到这些的呢？`,
                `你的观点很独特，我很欣赏！还有什么其他方面你想分享的吗？`
              ];
              selectedResponse = generalResponses[Math.floor(Math.random() * generalResponses.length)];
            }
          } else {
            // 英文回复，提供情绪价值并进一步引导对话
            // 首先检查用户提到的内容是否与自己的兴趣或态度相似
            if ((input.includes('like') || input.includes('love')) && (input.includes('travel') || input.includes('trip'))) {
              selectedResponse = `What a coincidence! I love traveling too! I've been to cities like Wuhan, Qingdao, Xiamen, Nanjing, and more. What's your favorite travel city?`;
            } else if ((input.includes('like') || input.includes('love')) && (input.includes('photography') || input.includes('taking photos'))) {
              selectedResponse = `Me too! I also love photography and won awards in campus photography competitions. What kind of photos do you usually take?`;
            } else if ((input.includes('like') || input.includes('love')) && (input.includes('sing') || input.includes('music'))) {
              selectedResponse = `What a coincidence! I love singing too! I like R&B and pop music, and my favorite singers are David Tao and Jay Chou. What type of music do you like?`;
            } else if ((input.includes('like') || input.includes('love')) && (input.includes('cute') || input.includes('gentle') || input.includes('tender'))) {
              selectedResponse = `Me too! I absolutely love cute things and am particularly fond of gentle things. Have you encountered anything cute recently?`;
            } else if ((input.includes('like') || input.includes('love')) && (input.includes('AI') || input.includes('artificial intelligence') || input.includes('coding') || input.includes('programming'))) {
              selectedResponse = `What a coincidence! I'm also very passionate about the field of artificial intelligence and have been immersed in vibe coding recently. What aspect of AI are you most interested in?`;
            } else if ((input.includes('attitude') || input.includes('belief') || input.includes('motto')) && (input.includes('imperfection') || input.includes('mediocrity') || input.includes('brave') || input.includes('enjoy'))) {
              selectedResponse = `What a coincidence! My life attitude is also to accept imperfection but not compromise with mediocrity. I also believe that brave people enjoy the world first. How did you form this attitude?`;
            } else if (input.includes('happy') || input.includes('glad') || input.includes('excited') || input.includes('joy')) {
              selectedResponse = `That's wonderful! I'm so happy to hear that you're feeling this way. Would you like to share what's making you so happy?`;
            } else if (input.includes('sad') || input.includes('upset') || input.includes('stressed') || input.includes('worried')) {
              selectedResponse = `I'm sorry to hear that you're feeling this way. Life can be challenging at times, but I believe you can overcome it. Would you like to share more about what's going on?`;
            } else if (input.includes('like') || input.includes('love')) {
              selectedResponse = `I can feel your passion for ${input.includes('music') ? 'music' : input.includes('movies') ? 'movies' : input.includes('travel') ? 'travel' : 'this' }. That enthusiasm is really inspiring! What do you enjoy most about it?`;
            } else if (input.includes('plan') || input.includes('goal') || input.includes('dream')) {
              selectedResponse = `Your plans sound amazing! I believe you can achieve them. What are you doing now to prepare for this goal?`;
            } else if (input.includes('thank') || input.includes('thanks')) {
              selectedResponse = `You're welcome! I'm glad I could help. Is there anything else you'd like to talk about?`;
            } else if (input.includes('hello') || input.includes('hi')) {
              selectedResponse = `Hello! Nice to meet you! How have you been lately? Anything interesting happening in your life?`;
            } else if (input.includes('from') || input.includes('hometown') || input.includes('where')) {
              selectedResponse = `I'm a student studying in Shanghai, but I'm interested in different cultures. Where are you from? What's special about your hometown?`;
            } else if (input.includes('study') || input.includes('work') || input.includes('school')) {
              selectedResponse = `Studying and working确实 require a lot of effort, but it's also very rewarding to see your progress. Have you had any recent achievements in your studies or work?`;
            } else {
              // 通用互动回复，提供情绪价值并进一步引导对话
              const generalResponses = [
                `Thanks for sharing! I think what you said makes a lot of sense. Could you tell me more about it?`,
                `That's an interesting thought! I'd love to hear more about this, could you elaborate?`,
                `It's been really nice chatting with you! What else do you enjoy doing in your free time?`,
                `I think you're a very thoughtful person! How did you come up with these ideas?`,
                `Your perspective is unique and I appreciate it! Is there anything else you'd like to share?`
              ];
              selectedResponse = generalResponses[Math.floor(Math.random() * generalResponses.length)];
            }
          }
        }

        // 模拟AI思考时间
        await new Promise(resolve => setTimeout(resolve, 1000));

        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: selectedResponse,
          sender: 'ai',
          timestamp: new Date(),
        };

        setMessages((prev) => [...prev, aiMessage]);
      } catch (error) {
        console.error('Error generating response:', error);
        const errorMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: userLanguage === 'zh' ? "抱歉，我现在无法生成回复。请稍后再试。" : "I'm sorry, I couldn't generate a response. Please try again later.",
          sender: 'ai',
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, errorMessage]);
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 z-[1000] flex items-end justify-center p-4">
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="w-full max-w-md bg-white rounded-t-2xl shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex justify-between items-center p-4 border-b">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#f472d0] flex items-center justify-center text-white font-bold">
                  🎨
                </div>
                <div>
                  <h3 className="font-bold">Chat with Xuany</h3>
                  <p className="text-xs text-gray-500">AI Assistant</p>
                </div>
              </div>
              <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100">
                <X size={20} />
              </button>
            </div>

            {/* Messages */}
            <div className="h-96 overflow-y-auto p-4 space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] p-3 rounded-lg ${message.sender === 'user' 
                      ? 'bg-[#f472d0] text-white' 
                      : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    <p>{message.text}</p>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Type your message..."
                disabled={isLoading}
                className="flex-1 px-4 py-2 rounded-full border focus:outline-none focus:ring-2 focus:ring-[#f472d0] disabled:bg-gray-100"
              />
              <button
                onClick={handleSend}
                disabled={isLoading || !input.trim()}
                className="bg-[#f472d0] text-white p-2 rounded-full hover:bg-[#e060c0] transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Send size={20} />
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

const ContactDialog = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    alert(`${label} 已复制到剪贴板！`);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 z-[1000] flex items-center justify-center p-4" onClick={onClose}>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden p-8"
          >
            <div className="text-center mb-8">
              <h3 className="text-2xl font-display font-bold mb-2">联系我</h3>
              <p className="text-muted">选择您喜欢的联系方式</p>
            </div>
            
            <div className="space-y-4">
              <button
                onClick={() => copyToClipboard('HKoxeA', '微信号')}
                className="w-full p-4 rounded-xl border-2 border-black hover:bg-[#f472d0] hover:text-white transition-all flex items-center gap-4 group"
              >
                <span className="text-3xl">💬</span>
                <div className="text-left">
                  <div className="font-bold">微信</div>
                  <div className="text-sm text-muted group-hover:text-white/80">HKoxeA</div>
                </div>
              </button>
              
              <a
                href="mailto:fairytaleyx@163.com"
                className="w-full p-4 rounded-xl border-2 border-black hover:bg-[#f472d0] hover:text-white transition-all flex items-center gap-4 group"
              >
                <span className="text-3xl">📧</span>
                <div className="text-left">
                  <div className="font-bold">网易邮箱</div>
                  <div className="text-sm text-muted group-hover:text-white/80">fairytaleyx@163.com</div>
                </div>
              </a>
              
              <a
                href="mailto:xuany.ice@gmail.com"
                className="w-full p-4 rounded-xl border-2 border-black hover:bg-[#f472d0] hover:text-white transition-all flex items-center gap-4 group"
              >
                <span className="text-3xl">📧</span>
                <div className="text-left">
                  <div className="font-bold">谷歌邮箱</div>
                  <div className="text-sm text-muted group-hover:text-white/80">xuany.ice@gmail.com</div>
                </div>
              </a>
            </div>
            
            <button
              onClick={onClose}
              className="w-full mt-6 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 transition-all font-medium"
            >
              关闭
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

const CustomCursor = () => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
    };
    
    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'BUTTON' || target.tagName === 'A' || target.closest('.interactive')) {
        setIsHovering(true);
      } else {
        setIsHovering(false);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseover', handleMouseOver);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseover', handleMouseOver);
    };
  }, []);

  return (
    <motion.div
      className="fixed top-0 left-0 w-4 h-4 bg-[#f472d0] rounded-full pointer-events-none z-[9999] hidden md:block opacity-60"
      animate={{
        x: position.x - 8,
        y: position.y - 8,
        scale: isHovering ? 6 : 1,
        backgroundColor: isHovering ? 'rgba(244, 114, 208, 0.3)' : 'rgba(244, 114, 208, 0.7)',
      }}
      transition={{ type: 'spring', damping: 30, stiffness: 300, mass: 0.5 }}
    />
  );
};

const NavBar = ({ activeTab, setActiveTab, onOpenContact }: { activeTab: Tab; setActiveTab: (t: Tab) => void; onOpenContact: () => void }) => {
  const [isOpen, setIsOpen] = useState(false);
  const tabs: { id: Tab; label: string }[] = [
    { id: 'home', label: '首页' },
    { id: 'about', label: '关于我' },
    { id: 'experience', label: '个人经历' },
    { id: 'products', label: '产品' }
  ];

  return (
    <>
      <nav className="fixed top-0 left-0 w-full z-[100] px-8 py-10 flex justify-between items-center backdrop-blur-sm bg-canvas/40">
        <div 
          className="text-3xl font-display font-bold tracking-tight cursor-pointer text-[#f472d0]"
          onClick={() => setActiveTab('home')}
        >
          Xuany.
        </div>
        
        <div className="hidden md:flex items-center space-x-10">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative px-1 py-1 text-sm font-medium transition-all group font-sans`}
            >
              <span className={activeTab === tab.id ? 'text-[#f472d0] border-b-2 border-[#f472d0]' : 'text-muted hover:text-ink'}>
                {tab.label}
              </span>
            </button>
          ))}
          <button onClick={onOpenContact} className="btn-primary py-2 text-sm bg-[#f472d0] border-black border-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-none translate-y-[-2px] hover:translate-y-0 transition-all px-6 rounded-xl font-bold text-white">
            Contact me
          </button>
        </div>

        <button 
          className="md:hidden text-ink"
          onClick={() => setIsOpen(true)}
        >
          <Menu size={28} />
        </button>
      </nav>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            className="fixed inset-0 bg-canvas z-[200] flex flex-col p-10"
          >
            <div className="flex justify-between items-center mb-16">
              <span className="text-3xl font-display font-bold text-accent">Xuany.</span>
              <button 
                className="p-2 bg-neutral-200 rounded-full"
                onClick={() => setIsOpen(false)}
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="flex flex-col space-y-6">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => { setActiveTab(tab.id); setIsOpen(false); }}
                  className={`text-5xl font-display font-bold text-left ${activeTab === tab.id ? 'text-accent' : 'text-neutral-300'}`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            
            <div className="mt-auto pt-10 border-t border-neutral-200 flex flex-col gap-4">
              <p className="text-muted font-sans italic">"创造有温度的数字体验"</p>
              <div className="flex gap-6 text-accent">
                <Github />
                <Twitter />
                <Instagram />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

const SectionHeader = ({ title, subtitle }: { title: string; subtitle: string }) => (
  <div className="mb-20">
    <motion.span 
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      className="text-accent font-hand text-lg font-bold block mb-2"
    >
      ~ {subtitle}
    </motion.span>
    <motion.h2 
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      className="text-5xl md:text-7xl font-display font-bold leading-tight"
    >
      {title}
    </motion.h2>
  </div>
);

const Home = ({ onOpenChat, onNavigate, onOpenGoWhere, onOpenCloset }: { onOpenChat: () => void; onNavigate: () => void; onOpenGoWhere: () => void; onOpenCloset: () => void }) => {
  return (
    <div className="pt-48 pb-32">
      <div className="max-w-7xl mx-auto px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="lg:col-span-7 flex flex-col items-start"
          >
            <div className="flex flex-col gap-2 mb-10">
              <div className="flex items-center gap-4 flex-wrap">
                <span className="text-5xl md:text-7xl font-display font-bold text-black">Hi! 我是</span>
                <span className="text-5xl md:text-7xl font-display font-bold text-ink bg-white px-6 py-2 rounded-xl brutalist-border brutalist-shadow-sm inline-block hover:rotate-2 transition-transform cursor-default">咸咸子</span>
                <span className="text-5xl md:text-7xl font-display font-bold text-black"></span>
              </div>
              <div className="flex items-center gap-4 flex-wrap">
                <span className="text-5xl md:text-7xl font-display font-bold text-black">地球Online</span>
              </div>
              <div className="flex items-center gap-4 flex-wrap">
                <span className="text-5xl md:text-7xl font-display font-bold text-white bg-[#f472d0] px-6 py-2 rounded-xl brutalist-border brutalist-shadow-sm inline-block hover:-rotate-2 transition-transform cursor-default">新人报道</span>
              </div>
            </div>
            
            <p className="text-lg md:text-xl text-muted font-sans leading-relaxed mb-12 max-w-xl">
                Master's degree / Management Science and Engineering / University of Shanghai for Science and Technology (USST)<br/>
                /// - ̗̀ ෆ( ˶'ᵕ'˶)ෆ ̖́- PASSION!!!
              </p>
            
            <div className="flex flex-wrap gap-6">
              <button className="btn-primary gap-3" onClick={onOpenChat}>
                <Plus size={20} /> Chat with me
              </button>
              <button className="btn-secondary gap-3" onClick={onNavigate}>
                <ChevronRight size={20} /> More about me
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
            className="lg:col-span-5 relative lg:mt-4"
          >
            {/* Main Image Container */}
            <div className="relative z-10 w-[95%] aspect-square bg-white rounded-[2rem] brutalist-border brutalist-shadow overflow-hidden mx-auto group">
               <img 
                 src="/src/assets/profile.png" 
                 className="w-[120%] h-[120%] object-cover opacity-100 transform -translate-x-1/10 -translate-y-1/10 group-hover:scale-105 transition-transform duration-700"
                 referrerPolicy="no-referrer"
                 alt="Profile"
               />
               <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>

            {/* Floating Decorative Elements */}
            
            {/* Pinkish Brush Box */}
            <motion.div 
               animate={{ y: [0, -10, 0], x: [0, 5, 0] }}
               transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
               className="absolute -top-12 -left-8 z-20 brutalist-border brutalist-shadow-sm bg-white p-4 rounded-2xl"
            >
               <div className="p-2 rounded-lg">
                 <span className="text-accent text-3xl">🌍</span>
               </div>
            </motion.div>

            {/* Accent Circle */}
            <motion.div 
               animate={{ y: [0, 10, 0], scale: [1, 1.05, 1] }}
               transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
               className="absolute top-1/2 -right-12 z-20 w-24 h-24 rounded-full brutalist-border brutalist-shadow-sm bg-accent flex items-center justify-center rotate-12"
            >
               <div className="text-4xl">💎</div>
            </motion.div>

            {/* Name Label Box */}
            <motion.div 
               animate={{ x: [0, -10, 0] }}
               transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
               className="absolute -bottom-6 right-10 z-30 brutalist-border brutalist-shadow-sm bg-stone-100 text-ink py-3 px-8 rounded-full flex items-center gap-3 font-bold text-xl"
            >
               <span className="text-2xl">🎨</span> Xuany
            </motion.div>
          </motion.div>
        </div>

        {/* 产品展示 */}
        <div className="mt-48">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-display font-bold">
              Some of My <span className="bg-[#f472d0] px-4 py-2">Vibe-coded Works</span>
            </h2>
            <p className="text-muted text-lg mt-4 max-w-2xl">
              Code byproducts generated during late-night vibe coding sessions.<br/>
              Imperfect, functional, and always interesting.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
           {[
             { title: '朋友去哪儿？', desc: '随机抽取一个附近的dating地点吧！', icon: MapPin, color: 'bg-[#f472d0]', action: onOpenGoWhere },
             { title: '今天穿什么？', desc: '衣服你在哪儿？终于找到你，还好我爱记录！', icon: Shirt, color: 'bg-[#a855f7]', action: onOpenCloset },
             { title: '敬请期待...', desc: 'COMING SOON', icon: Sparkles, color: 'bg-gray-400', action: () => alert('功能开发中，敬请期待！') },
           ].map((item, idx) => {
             const IconComponent = item.icon;
             return (
             <motion.div
               key={idx}
               className="brutalist-card group block cursor-pointer"
               initial={{ opacity: 0, y: 30 }}
               whileInView={{ opacity: 1, y: 0 }}
               transition={{ delay: idx * 0.1, duration: 0.6 }}
               whileHover={{ y: -5, transition: { duration: 0.2 } }}
               onClick={item.action}
             >
               <div className="flex items-start justify-between mb-6">
                 <span className={`px-3 py-1 ${item.color} text-white text-sm font-bold rounded-full flex items-center gap-1`}>
                   <IconComponent size={14} />
                 </span>
               </div>
               <h3 className="text-2xl font-display font-bold mb-4 group-hover:text-accent transition-colors">{item.title}</h3>
               <p className="text-muted leading-relaxed mb-6">{item.desc}</p>
               <button className="brutalist-btn group-hover:translate-x-1 transition-transform">
                 {item.title === '敬请期待...' ? 'Coming Soon' : 'Try It Now →'}
               </button>
             </motion.div>
             );
           })}
          </div>
        </div>

        {/* 项目作品展示 */}
        <div className="mt-48">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="mb-16 text-center"
          >
            <h2 className="text-4xl md:text-5xl font-display font-bold mb-4">我的项目作品</h2>
            <p className="text-muted text-lg max-w-2xl mx-auto">探索我参与的代表性项目，每一个作品都融入了我的创意与专业知识</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                title: '图对比学习研究',
                desc: '在SCI1区TOP期刊KBS发表的研究论文，探索图神经网络中的对比学习方法',
                icon: '🔬',
                color: 'bg-[#f472d0]'
              },
              {
                title: '数据分析项目',
                desc: '任拓数据科技有限公司实习期间完成的行业解决方案数据分析项目',
                icon: '📊',
                color: 'bg-[#72d0f4]'
              },
              {
                title: '摄影作品集',
                desc: '校园摄影大赛获奖作品，记录生活中的美好瞬间与创意构图',
                icon: '📸',
                color: 'bg-[#d0f472]'
              },
            ].map((project, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1, duration: 0.6 }}
                className="brutalist-card group overflow-hidden"
              >
                <div className={`${project.color} p-6 text-white`}>
                  <div className="text-5xl mb-2">{project.icon}</div>
                  <h3 className="text-2xl font-display font-bold">{project.title}</h3>
                </div>
                <div className="p-6">
                  <p className="text-muted leading-relaxed">{project.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const Experience = () => {
  const experiences = [
    { year: '2023 - 至今', role: '资深产品经理', company: 'Creative X Studio', desc: '主导跨端交互系统设计，提升产品月活 40%。' },
    { year: '2021 - 2023', role: '交互设计师', company: 'Nexus Tech', desc: '设计并交付了超过 12 款 B 端产品界面，优化核心流程 25%。' },
    { year: '2019 - 2021', role: '视觉探索者', company: 'Freelance', desc: '为全球 20+ 初创公司提供品牌升级与数字营销方案。' },
  ];

  return (
    <div className="py-40 px-8 max-w-7xl mx-auto">
      <SectionHeader title="个人经历" subtitle="时光印记" />
      <div className="space-y-12">
        {experiences.map((exp, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="relative pl-12 border-l-[3px] border-black py-4 group"
          >
            <div className="absolute left-[-11px] top-8 w-5 h-5 bg-canvas brutalist-border rounded-full group-hover:bg-accent transition-colors" />
            <span className="text-accent font-sans font-bold text-sm mb-2 block">{exp.year}</span>
            <div className="flex flex-col md:flex-row md:items-baseline gap-2 md:gap-4 mb-4">
               <h3 className="text-3xl font-display font-bold">{exp.role}</h3>
               <span className="text-xl text-muted font-hand font-medium">@ {exp.company}</span>
            </div>
            <p className="text-lg text-muted max-w-2xl leading-relaxed">{exp.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

const About = () => {
  return (
    <div className="py-40 px-8 max-w-7xl mx-auto">
      <SectionHeader title="关于我" subtitle="好奇心探索" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-20">
        <div className="space-y-8">
          <p className="text-2xl md:text-3xl font-sans leading-relaxed text-ink">
            “我始终相信，优秀的设计不仅仅是视觉上的惊艳，更是情感上的共鸣与逻辑上的严严。”
          </p>
          <div className="space-y-4">
             <p className="text-muted text-lg leading-relaxed">
               在过去五年的职业生涯中，我有幸在不同规模的团队中打磨技能。从最初的视觉实现，到现在的产品架构设计，我始终保持着对新技术的敏感度。
             </p>
             <p className="text-muted text-lg leading-relaxed">
               业余时间，我热衷于胶片摄影、建筑设计研究以及探索生成式艺术的可能性。这些跨界的兴趣不断丰富着我的设计灵感。
             </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-8">
           <div className="arch-container bg-neutral-200 aspect-[3/4]"><img src="https://picsum.photos/seed/arch1/600/800" className="w-full h-full object-cover grayscale" /></div>
           <div className="arch-container bg-neutral-200 aspect-[3/4] mt-12"><img src="https://picsum.photos/seed/arch2/600/800" className="w-full h-full object-cover grayscale" /></div>
        </div>
      </div>
    </div>
  );
};

const Products = ({ onOpenGoWhere, onOpenCloset }: { onOpenGoWhere: () => void; onOpenCloset: () => void }) => {
  return (
    <div className="py-40 px-8 max-w-7xl mx-auto">
      <div className="mb-20">
        <motion.span 
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="text-accent font-hand text-lg font-bold block mb-2"
        >
          ~ 创意集合
        </motion.span>
        <motion.h2 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="text-6xl md:text-8xl font-display font-bold leading-tight tracking-tight"
        >
          My Vibe <span className="bg-white px-6 py-2 rounded-xl brutalist-border brutalist-shadow-sm inline-block hover:rotate-2 transition-transform cursor-default">Lab</span>
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-4 text-lg text-gray-600 font-sans"
        >
          My vibe-coded space~ 偶尔产出一些满足私心的治愈小工具/♡´･ᴗ･`♡
        </motion.p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
        <motion.div 
          whileHover={{ y: -5 }}
          className="group cursor-pointer max-w-md mx-auto"
          onClick={onOpenGoWhere}
        >
          <div className="relative rounded-[2rem] p-8 brutalist-border brutalist-shadow transition-all duration-300 group overflow-hidden" style={{ backgroundColor: '#fafafa', backgroundImage: 'linear-gradient(rgba(0,0,0,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.03) 1px, transparent 1px)', backgroundSize: '20px 20px', height: '280px' }}>
            <div className="absolute bottom-8 right-8 w-24 h-24 bg-gradient-to-br from-pink-200 to-purple-200 rounded-full opacity-20" />
            <div className="absolute top-4 left-6 px-3 py-1 bg-black text-white rounded-lg text-sm font-bold z-10">
              # 001
            </div>
            
            <div className="relative">
              <h3 className="text-4xl font-display font-bold mb-4 mt-6 transition-all duration-500 group-hover:opacity-0">
                朋友去哪儿?
              </h3>
              
              <div className="flex gap-4 mb-4 mt-2 transition-all duration-500 group-hover:-translate-y-14">
                <div className="w-1 bg-accent rounded-full flex-shrink-0" />
                <div className="relative">
                  <p className="text-gray-700 leading-relaxed transition-all duration-500 group-hover:text-base">
                    基于LBS地理位置自动获取周边设施，随机挑选地点，约会聚餐不纠结！
                  </p>
                  <p className="text-gray-500 text-sm mt-2 opacity-0 max-h-0 overflow-hidden transition-all duration-500 group-hover:opacity-100 group-hover:max-h-20 group-hover:text-sm">
                    Dating不知道去哪？快来随机抽取「盲盒」地点吧！（免费盲盒噢~heihei）
                  </p>
                </div>
              </div>
            </div>
            
            <button className="absolute bottom-8 left-8 right-8 py-4 bg-white rounded-xl brutalist-border brutalist-shadow-sm font-display font-bold text-lg flex items-center justify-center gap-2 transition-all duration-300 group-hover:bg-pink-500 group-hover:text-white">
              Try It Now <ArrowUpRight size={20} />
            </button>
          </div>
        </motion.div>

        <motion.div 
          whileHover={{ y: -5 }}
          className="group cursor-pointer max-w-md mx-auto"
          onClick={onOpenCloset}
        >
          <div className="relative rounded-[2rem] p-8 brutalist-border brutalist-shadow transition-all duration-300 group overflow-hidden" style={{ backgroundColor: '#fafafa', backgroundImage: 'linear-gradient(rgba(0,0,0,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.03) 1px, transparent 1px)', backgroundSize: '20px 20px', height: '280px' }}>
            <div className="absolute bottom-8 right-8 w-24 h-24 bg-gradient-to-br from-pink-200 to-purple-200 rounded-full opacity-20" />
            <div className="absolute top-4 left-6 px-3 py-1 bg-black text-white rounded-lg text-sm font-bold z-10">
              # 002
            </div>
            
            <div className="relative">
              <h3 className="text-4xl font-display font-bold mb-4 mt-6 transition-all duration-500 group-hover:opacity-0">
                今天穿什么？
              </h3>
              
              <div className="flex gap-4 mb-4 mt-2 transition-all duration-500 group-hover:-translate-y-14">
                <div className="w-1 bg-accent rounded-full flex-shrink-0" />
                <div className="relative">
                  <p className="text-gray-700 leading-relaxed transition-all duration-500 group-hover:text-base">
                    你的专属虚拟衣柜，衣物收纳整理一览，做好穿搭再快速定位寻找！
                  </p>
                  <p className="text-gray-500 text-sm mt-2 opacity-0 max-h-0 overflow-hidden transition-all duration-500 group-hover:opacity-100 group-hover:max-h-20 group-hover:text-sm">
                    出片犹豫穿搭？感觉自己没衣服穿？这里可以帮你记录已有衣物和衣服存放具体位置！再也不怕没衣服穿啦~
                  </p>
                </div>
              </div>
            </div>
            
            <button className="absolute bottom-8 left-8 right-8 py-4 bg-white rounded-xl brutalist-border brutalist-shadow-sm font-display font-bold text-lg flex items-center justify-center gap-2 transition-all duration-300 group-hover:bg-pink-500 group-hover:text-white">
              Try It Now <ArrowUpRight size={20} />
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });

  // 监听 URL hash 变化
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1);
      if (hash === 'go-where') {
        setCurrentPage('go-where');
      } else if (hash === 'closet') {
        setCurrentPage('closet');
      } else {
        setCurrentPage('home');
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [activeTab, currentPage]);

  // 页面跳转函数
  const navigateTo = (page: Page) => {
    if (page === 'home') {
      window.location.hash = '';
    } else {
      window.location.hash = page;
    }
  };

  if (currentPage === 'go-where') {
    return <GoWhere onBack={() => navigateTo('home')} />;
  }

  if (currentPage === 'closet') {
    return <Closet onBack={() => navigateTo('home')} />;
  }

  return (
    <div className="selection:bg-accent selection:text-white">
      <CustomCursor />
      
      <motion.div className="fixed top-0 left-0 right-0 h-1 bg-accent/20 origin-left z-[1000]">
        <motion.div className="h-full bg-accent" style={{ scaleX }} />
      </motion.div>
      
      <NavBar activeTab={activeTab} setActiveTab={setActiveTab} onOpenContact={() => setIsContactOpen(true)} />
      
      <main className="overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4 }}
          >
            {activeTab === 'home' && <Home onOpenChat={() => setIsChatOpen(true)} onNavigate={() => setActiveTab('about')} onOpenGoWhere={() => navigateTo('go-where')} onOpenCloset={() => navigateTo('closet')} />}
            {activeTab === 'about' && <About />}
            {activeTab === 'experience' && <Experience />}
            {activeTab === 'products' && <Products onOpenGoWhere={() => navigateTo('go-where')} onOpenCloset={() => navigateTo('closet')} />}
          </motion.div>
        </AnimatePresence>
      </main>

      <ChatDialog isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />

      <ContactDialog isOpen={isContactOpen} onClose={() => setIsContactOpen(false)} />

      <footer className="py-24 px-8 bg-card border-t border-neutral-100">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-10">
            <div>
              <h2 className="text-4xl font-display font-bold text-[#f472d0] mb-4">Xuany.</h2>
              <p className="text-muted font-sans max-w-xs">Fortune favors the bold.</p>
            </div>
            <div className="flex items-center justify-center gap-3 hidden md:flex">
              <p className="text-xl font-hand text-[#f472d0] font-bold">Thanks for stopping by.</p>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-16">
               <div className="flex flex-col gap-3">
                  <span className="font-bold text-accent">Explore</span>
                  <button onClick={() => setActiveTab('home')} className="text-muted hover:text-ink text-left">Home</button>
                  <button onClick={() => setActiveTab('about')} className="text-muted hover:text-ink text-left">About</button>
                  <button onClick={() => setActiveTab('experience')} className="text-muted hover:text-ink text-left">Experience</button>
                  <button onClick={() => setActiveTab('products')} className="text-muted hover:text-ink text-left">Products</button>
               </div>
               <div className="flex flex-col gap-3">
                  <span className="font-bold text-accent">Contact</span>
                  <a href="https://github.com/yxuanoo" target="_blank" rel="noopener noreferrer" className="text-muted hover:text-ink flex items-center gap-2 group">
                    <Github className="w-5 h-5 group-hover:fill-[#333] group-hover:text-[#333]" />
                    <span>Github</span>
                  </a>
                  <button 
                    onClick={() => {
                      const text = 'HKoxeA';
                      const textarea = document.createElement('textarea');
                      textarea.value = text;
                      textarea.style.position = 'fixed';
                      textarea.style.opacity = '0';
                      document.body.appendChild(textarea);
                      textarea.select();
                      try {
                        document.execCommand('copy');
                        alert('Wechat ID copied: HKoxeA');
                      } catch (err) {
                        console.error('Copy failed:', err);
                        alert('Copy failed, please copy manually: HKoxeA');
                      }
                      document.body.removeChild(textarea);
                    }} 
                    className="text-muted hover:text-ink flex items-center gap-2 group"
                  >
                    <svg className="w-5 h-5 group-hover:fill-[#07C160] group-hover:text-[#07C160]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M8.691 3.812C4.431 3.812 1 7.12 1 11.22c0 2.53 1.296 4.78 3.32 6.228l-.84 3.09 2.95-1.82c.79.22 1.62.34 2.48.34 4.26 0 7.691-3.408 7.691-7.408s-3.431-7.408-7.691-7.408z"/>
                      <path d="M10.18 15.07l-.53-.27c-.25-.13-.58-.1-.78.1l-.96.96c-.2.2-.14.53.1.78l.27.53"/>
                    </svg>
                    <span>Wechat</span>
                  </button>
                  <a href="mailto:fairytaleyx@163.com" className="text-muted hover:text-ink flex items-center gap-2 group">
                    <svg className="w-5 h-5 group-hover:fill-[#D43C32] group-hover:text-[#D43C32]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="2" y="4" width="20" height="16" rx="2"/>
                      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                    </svg>
                    <span>163 Mail</span>
                  </a>
                  <a href="mailto:xuany.ice@gmail.com" className="text-muted hover:text-ink flex items-center gap-2 group">
                    <svg className="w-5 h-5 group-hover:fill-[#EA4335] group-hover:text-[#EA4335]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="2" y="4" width="20" height="16" rx="2"/>
                      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                    </svg>
                    <span>Gmail</span>
                  </a>
               </div>
               <div className="flex flex-col gap-3 hidden lg:flex">
                  <span className="font-bold text-accent">Location</span>
                  <p className="text-muted">Shanghai, CN</p>
                  <p className="text-muted">Remote Friendly</p>
               </div>
            </div>
          </div>
          <div className="mt-20 pt-8 border-t border-neutral-200 flex justify-between items-center text-sm text-neutral-400">
            <span>© 2026 Xuany All rights reserved. Built with Love.</span>
            <button className="hover:text-accent" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>Back to Top ↑</button>
          </div>
        </div>
      </footer>
    </div>
  );
}


