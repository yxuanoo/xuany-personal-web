import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, MapPin, Star, Clock, Wallet, Shuffle, Coffee, Utensils, Trees, Music, Navigation, ArrowLeft, Heart, Share2, X, Phone, Calendar, ChevronRight } from 'lucide-react';

type Place = {
  id: string;
  name: string;
  category: 'restaurant' | 'afternoon' | 'park' | 'entertainment';
  rating: number;
  distance: number;
  price: string;
  address: string;
  image: string;
};

const API_KEY = '792d2e6206887bd2de16b7aba390b0fa';

const categories = [
  { id: 'restaurant', name: '餐厅', icon: Utensils, color: 'bg-red-100 text-red-600', typeCode: '050000' },
  { id: 'afternoon', name: '下午茶', icon: Coffee, color: 'bg-yellow-100 text-yellow-600', typeCode: '050100|050200' },
  { id: 'entertainment', name: '娱乐', icon: Music, color: 'bg-purple-100 text-purple-600', typeCode: '080000|090000' },
  { id: 'park', name: '公园', icon: Trees, color: 'bg-green-100 text-green-600', typeCode: '110000' },
] as const;

const getCategoryFromPOIType = (poiType: string): Place['category'] => {
  const type = (poiType || '').toLowerCase();
  
  const containsWord = (keyword: string) => {
    const regex = new RegExp(`(^|;|\\s|，|、)${keyword}(;|\\s|，|、|$)`);
    return regex.test(type);
  };
  
  const entertainmentPatterns = [
    /娱乐/, /ktv/, /桌游/, /密室/, /影院/, /酒吧/, /养生馆/, /spa/,
    /按摩/, /足浴/, /手工/, /diy/, /游戏厅/, /电玩/, /保龄球/, /射箭/,
    /攀岩/, /体育馆/, /棋牌室/, /台球/, /桌球/, /乒乓球/, /羽毛球/,
    /网球/, /健身/, /瑜伽/, /舞蹈/, /蹦床/, /卡丁车/, /射击/, /vr/,
    /剧本杀/, /狼人杀/, /麻将/, /飞盘/, /滑板/, /轮滑/, /滑冰/, /游泳/,
    /夜总会/, /迪厅/, /livehouse/, /剧场/, /剧院/, /演出/, /展览/
  ];
  
  const parkPatterns = [
    /公园/, /广场/, /绿地/, /花园/, /植物园/, /湿地公园/, /森林公园/,
    /城市公园/, /郊野公园/, /休闲公园/, /儿童公园/, /体育公园/, /生态公园/,
    /风景区/, /景区/, /景点/, /游乐场/, /动物园/, /水族馆/
  ];
  
  const afternoonPatterns = [
    /咖啡/, /饮品/, /甜品/, /奶茶/, /烘焙/, /蛋糕/, /冷饮/, /茶馆/,
    /咖啡馆/, /咖啡厅/, /奶茶店/, /甜品店/, /面包店/, /糕点/, /冰淇淋/,
    /酸奶/, /果汁/, /果茶/, /芝士/, /提拉米苏/, /马卡龙/, /布丁/, /奶昔/,
    /可可/, /拿铁/, /卡布奇诺/, /抹茶/, /花茶/, /糖水/, /冰沙/
  ];
  
  const restaurantPatterns = [
    /餐饮/, /餐馆/, /餐厅/, /饭店/, /小吃/, /火锅/, /烧烤/, /面馆/, /快餐/,
    /川菜/, /粤菜/, /湘菜/, /江浙菜/, /东北菜/, /西北菜/, /海鲜/, /日料/,
    /西餐/, /韩餐/, /泰餐/, /自助餐/, /家常菜/, /私房菜/, /特色菜/, /酒楼/,
    /饭庄/, /大排挡/, /饺子/, /包子/, /馄饨/, /麻辣烫/, /麻辣香锅/,
    /干锅/, /冒菜/, /卤味/, /烤鸭/, /烤鱼/, /烤肉/, /披萨/, /汉堡/, /炸鸡/
  ];
  
  if (entertainmentPatterns.some(pattern => pattern.test(type))) {
    return 'entertainment';
  } else if (parkPatterns.some(pattern => pattern.test(type))) {
    return 'park';
  } else if (afternoonPatterns.some(pattern => pattern.test(type))) {
    return 'afternoon';
  } else if (restaurantPatterns.some(pattern => pattern.test(type))) {
    return 'restaurant';
  }
  return 'restaurant';
};

const mockPlaces: Place[] = [
  { id: '1', name: '外婆家', category: 'restaurant', rating: 4.8, distance: 0.5, price: '人均65', address: '上海市杨浦区淞沪路8号', image: 'https://picsum.photos/seed/rest1/400/300' },
  { id: '2', name: '喜茶', category: 'afternoon', rating: 4.6, distance: 0.8, price: '人均25', address: '上海市杨浦区五角场万达', image: 'https://picsum.photos/seed/tea1/400/300' },
  { id: '3', name: '黄兴公园', category: 'park', rating: 4.5, distance: 1.2, price: '免费', address: '上海市杨浦区营口路699号', image: 'https://picsum.photos/seed/park1/400/300' },
  { id: '4', name: '钱柜KTV', category: 'entertainment', rating: 4.4, distance: 1.5, price: '人均80', address: '上海市杨浦区邯郸路600号', image: 'https://picsum.photos/seed/ktv1/400/300' },
  { id: '5', name: '绿茶餐厅', category: 'restaurant', rating: 4.7, distance: 0.6, price: '人均70', address: '上海市杨浦区翔殷路1099号', image: 'https://picsum.photos/seed/rest2/400/300' },
  { id: '6', name: '星巴克', category: 'afternoon', rating: 4.5, distance: 0.4, price: '人均35', address: '上海市杨浦区政通路189号', image: 'https://picsum.photos/seed/coffee1/400/300' },
  { id: '7', name: '杨浦公园', category: 'park', rating: 4.3, distance: 1.8, price: '免费', address: '上海市杨浦区双阳路399号', image: 'https://picsum.photos/seed/park2/400/300' },
  { id: '8', name: '泰自然SPA', category: 'entertainment', rating: 4.6, distance: 2.0, price: '人均150', address: '上海市杨浦区四平路2500号', image: 'https://picsum.photos/seed/spa1/400/300' },
  { id: '9', name: '南京大牌档', category: 'restaurant', rating: 4.9, distance: 1.0, price: '人均55', address: '上海市杨浦区淞沪路77号', image: 'https://picsum.photos/seed/rest3/400/300' },
  { id: '10', name: '奈雪的茶', category: 'afternoon', rating: 4.4, distance: 0.9, price: '人均28', address: '上海市杨浦区邯郸路399号', image: 'https://picsum.photos/seed/tea2/400/300' },
  { id: '11', name: '和平公园', category: 'park', rating: 4.2, distance: 2.5, price: '免费', address: '上海市虹口区大连路1131号', image: 'https://picsum.photos/seed/park3/400/300' },
  { id: '12', name: '陶艺工坊', category: 'entertainment', rating: 4.5, distance: 1.3, price: '人均100', address: '上海市杨浦区大学路188号', image: 'https://picsum.photos/seed/art1/400/300' },
];

interface GoWhereProps {
  onBack?: () => void;
}

export default function GoWhere({ onBack }: GoWhereProps) {
  const [searchAddress, setSearchAddress] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [places, setPlaces] = useState<Place[]>([]);
  const [currentLocation, setCurrentLocation] = useState('上海市杨浦区');
  const [showRandomModal, setShowRandomModal] = useState(false);
  const [randomPlace, setRandomPlace] = useState<Place | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchRadius, setSearchRadius] = useState(5000);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showShareToast, setShowShareToast] = useState(false);
  
  const radiusOptions = [
    { value: 100, label: '100m' },
    { value: 500, label: '500m' },
    { value: 1000, label: '1km' },
    { value: 2000, label: '2km' },
    { value: 5000, label: '5km' },
  ];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    handleCurrentLocation();
  }, []);

  const fetchSuggestions = async (keyword: string) => {
    if (!keyword.trim()) {
      setSuggestions([]);
      return;
    }
    
    try {
      const response = await fetch(
        `https://restapi.amap.com/v3/assistant/inputtips?keywords=${encodeURIComponent(keyword)}&city=&key=${API_KEY}`
      );
      const data = await response.json();
      
      if (data.status === '1' && data.tips && data.tips.length > 0) {
        const suggestionList = data.tips.map((tip: any) => tip.name || tip.district || tip.address);
        setSuggestions(suggestionList.slice(0, 8));
      } else {
        setSuggestions([]);
      }
    } catch (error) {
      console.error('获取搜索建议失败:', error);
      setSuggestions([]);
    }
  };

  const excludeKeywords = ['医院', '诊所', '药店', '门诊', '卫生所', '卫生院', '急救中心', 
                           '学校', '小学', '中学', '大学', '学院', '幼儿园', 
                           '政府', '派出所', '公安局', '法院', '检察院', '税务局', 
                           '银行', '邮局', '加油站', '修理厂', '停车场', 
                           '工厂', '公司', '企业', '办公楼', '写字楼'];

  const isPlaceSuitable = (name: string, typeName: string): boolean => {
    const fullText = (name + typeName).toLowerCase();
    return !excludeKeywords.some(keyword => fullText.includes(keyword.toLowerCase()));
  };

  const fetchPlacesFromAPI = async (city: string, typeCode: string) => {
    setSearchLoading(true);
    try {
      const response = await fetch(
        `https://restapi.amap.com/v3/place/text?keywords=&types=${typeCode}&city=${encodeURIComponent(city)}&radius=${searchRadius}&offset=50&page=1&key=${API_KEY}&extensions=all`
      );
      const data = await response.json();
      
      console.log('API Response:', data);
      
      if (data.status === '1' && data.pois && data.pois.length > 0) {
        const realPlaces: Place[] = data.pois
          .filter((poi: any) => isPlaceSuitable(poi.name || '', poi.typeName || poi.type || ''))
          .map((poi: any) => {
            const poiTypeName = poi.typeName || poi.type || '';
            const category = getCategoryFromPOIType(poiTypeName);
            const distance = parseFloat(poi.distance);
            return {
              id: poi.id || Math.random().toString(36).substr(2, 9),
              name: poi.name || '未知地点',
              category: category,
              rating: parseFloat(poi.pname) || parseFloat(poi.rating) || (4.0 + Math.random() * 0.9),
              distance: distance > 0 ? distance / 1000 : (0.5 + Math.random() * 2),
              price: poi.cost || poi.price || '暂无',
              address: poi.address || poi.location || '地址未知',
              image: `https://picsum.photos/seed/${poi.id || Math.random()}/400/300`
            };
          });
        return realPlaces;
      } else if (data.status === '0') {
        console.error('API Error:', data.info);
      }
      return null;
    } catch (error) {
      console.error('搜索失败:', error);
      return null;
    } finally {
      setSearchLoading(false);
    }
  };

  const geocodeAddress = async (address: string): Promise<{ lng: number; lat: number } | null> => {
    try {
      const response = await fetch(
        `https://restapi.amap.com/v3/geocode/geo?address=${encodeURIComponent(address)}&key=${API_KEY}`
      );
      const data = await response.json();
      
      if (data.status === '1' && data.geocodes && data.geocodes.length > 0) {
        const location = data.geocodes[0].location;
        const [lng, lat] = location.split(',').map(parseFloat);
        return { lng, lat };
      }
      return null;
    } catch (error) {
      console.error('地理编码失败:', error);
      return null;
    }
  };

  const fetchPlacesByLocation = async (lng: number, lat: number, typeCode: string) => {
    try {
      const response = await fetch(
        `https://restapi.amap.com/v3/place/around?location=${lng},${lat}&keywords=&types=${typeCode}&radius=${searchRadius}&offset=50&page=1&key=${API_KEY}&extensions=all`
      );
      const data = await response.json();
      
      console.log('Around API Response:', data);
      
      if (data.status === '1' && data.pois && data.pois.length > 0) {
        const realPlaces: Place[] = data.pois
          .filter((poi: any) => isPlaceSuitable(poi.name || '', poi.typeName || poi.type || ''))
          .map((poi: any) => {
            const poiTypeName = poi.typeName || poi.type || '';
            const category = getCategoryFromPOIType(poiTypeName);
            const distance = parseFloat(poi.distance);
            return {
              id: poi.id || Math.random().toString(36).substr(2, 9),
              name: poi.name || '未知地点',
              category: category || 'restaurant',
              rating: parseFloat(poi.pname) || parseFloat(poi.rating) || (4.0 + Math.random() * 0.9),
              distance: distance > 0 ? distance / 1000 : (0.5 + Math.random() * 2),
              price: poi.cost || poi.price || '暂无',
              address: poi.address || poi.location || '地址未知',
              image: `https://picsum.photos/seed/${poi.id || Math.random()}/400/300`
            };
          });
        return realPlaces;
      } else if (data.status === '0') {
        console.error('API Error:', data.info);
      }
      return null;
    } catch (error) {
      console.error('搜索失败:', error);
      return null;
    }
  };

  const handleCurrentLocation = async () => {
    setSearchAddress('');
    setSelectedCategory(null);
    
    if (navigator.geolocation) {
      setSearchLoading(true);
      navigator.geolocation.getCurrentPosition(async (position) => {
        const { latitude, longitude } = position.coords;
        
        try {
          const geoResponse = await fetch(
            `https://restapi.amap.com/v3/geocode/regeo?location=${longitude},${latitude}&key=${API_KEY}`
          );
          const geoData = await geoResponse.json();
          
          if (geoData.status === '1') {
            const address = geoData.regeocode.formatted_address || 
                          geoData.regeocode.addressComponent.district || 
                          geoData.regeocode.addressComponent.city;
            setCurrentLocation(address);
            
            const typeCode = '050000|060000|080000|110000';
            const realPlaces = await fetchPlacesByLocation(longitude, latitude, typeCode);
            
            if (realPlaces && realPlaces.length > 0) {
              setPlaces(realPlaces);
            } else {
              setPlaces(mockPlaces);
            }
          }
        } catch (error) {
          console.error('定位失败:', error);
          setPlaces(mockPlaces);
          setCurrentLocation('上海市杨浦区');
        } finally {
          setSearchLoading(false);
        }
      }, () => {
        setSearchLoading(false);
        setPlaces(mockPlaces);
        setCurrentLocation('上海市杨浦区');
        alert('无法获取当前位置，使用默认位置');
      });
    } else {
      setPlaces(mockPlaces);
      setCurrentLocation('上海市杨浦区');
    }
  };

  const handleRandomSelect = () => {
    setIsLoading(true);
    setTimeout(() => {
      const filtered = selectedCategory
        ? places.filter(p => p.category === selectedCategory)
        : places;
      const randomIndex = Math.floor(Math.random() * filtered.length);
      setRandomPlace(filtered[randomIndex]);
      setIsLoading(false);
      setShowRandomModal(true);
    }, 1000);
  };

  const toggleFavorite = (placeId: string) => {
    setFavorites(prev => 
      prev.includes(placeId) 
        ? prev.filter(id => id !== placeId)
        : [...prev, placeId]
    );
  };

  const handleShare = async (place: Place) => {
    const shareText = `推荐地点：${place.name}\n地址：${place.address}\n评分：${place.rating.toFixed(1)} | 距离：${place.distance.toFixed(1)}km | ${place.price}`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: place.name,
          text: shareText,
          url: window.location.href,
        });
      } catch (err) {
        console.log('分享取消');
      }
    } else {
      await navigator.clipboard.writeText(shareText);
      setShowShareToast(true);
      setTimeout(() => setShowShareToast(false), 2000);
    }
  };

  const handleSearch = async () => {
    if (!searchAddress.trim()) return;
    
    setSearchLoading(true);
    
    const typeCode = '050000|060000|080000|110000';
    
    const location = await geocodeAddress(searchAddress);
    
    if (location) {
      const realPlaces = await fetchPlacesByLocation(location.lng, location.lat, typeCode);
      
      if (realPlaces && realPlaces.length > 0) {
        setPlaces(realPlaces);
        setCurrentLocation(searchAddress);
        setSearchLoading(false);
        return;
      }
    }
    
    setSearchLoading(false);
    setPlaces(mockPlaces);
    alert('未找到相关地点，显示示例数据');
  };

  const openPlaceDetail = (place: Place) => {
    setSelectedPlace(place);
    setShowDetailModal(true);
  };

  const filteredPlaces = selectedCategory
    ? places.filter(p => p.category === selectedCategory)
    : places;

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50">
      <div className="max-w-6xl mx-auto px-4 pt-32 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12 mt-8"
        >
          <h1 className="text-5xl md:text-6xl font-display font-bold bg-gradient-to-r from-rose-400 via-pink-400 to-violet-500 bg-clip-text text-transparent mb-4 drop-shadow-sm">
            朋友，去哪儿？
          </h1>
          <p className="text-gray-600 text-lg">City Wandering！我们来啦！</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl shadow-xl p-6 mb-8"
        >
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 flex items-center gap-2">
              <div className="relative flex-1">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  value={searchAddress}
                  onChange={(e) => {
                    setSearchAddress(e.target.value);
                    fetchSuggestions(e.target.value);
                  }}
                  onFocus={() => setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                  placeholder="搜索城市或地址..."
                  className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-gray-200 focus:border-pink-400 focus:outline-none transition-colors"
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                />
                {showSuggestions && suggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-lg border-2 border-gray-200 z-50">
                    {suggestions.map((suggestion, index) => (
                      <div
                        key={index}
                        className="px-4 py-3 hover:bg-pink-50 cursor-pointer flex items-center gap-2"
                        onClick={() => {
                          setSearchAddress(suggestion);
                          setSuggestions([]);
                          setShowSuggestions(false);
                        }}
                      >
                        <MapPin size={16} className="text-gray-400" />
                        <span>{suggestion}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="relative">
                <select
                  value={searchRadius}
                  onChange={(e) => setSearchRadius(Number(e.target.value))}
                  className="appearance-none bg-gray-100 hover:bg-gray-200 rounded-xl px-4 py-3 pr-8 border-2 border-gray-200 focus:border-pink-400 focus:outline-none transition-colors cursor-pointer"
                >
                  {radiusOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-500">
                    <path d="m6 9 6 6 6-6"/>
                  </svg>
                </div>
              </div>
            </div>
            <button
              onClick={handleCurrentLocation}
              disabled={searchLoading}
              className="px-6 py-3 bg-gray-100 hover:bg-gray-200 rounded-xl flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              {searchLoading ? (
                <div className="w-5 h-5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Navigation size={20} />
                  <span>当前位置</span>
                </>
              )}
            </button>
            <button
              onClick={handleSearch}
              disabled={searchLoading}
              className="px-6 py-3 bg-pink-500 hover:bg-pink-600 text-white rounded-xl flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              {searchLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Search size={20} />
                  <span>搜索</span>
                </>
              )}
            </button>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-4 py-2 rounded-full font-medium transition-all ${
                selectedCategory === null
                  ? 'bg-pink-500 text-white'
                  : 'bg-gray-100 hover:bg-gray-200'
              }`}
            >
              全部
            </button>
            {categories.map((cat) => {
              const Icon = cat.icon;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-4 py-2 rounded-full font-medium transition-all flex items-center gap-2 ${
                    selectedCategory === cat.id
                      ? 'bg-pink-500 text-white'
                      : 'bg-gray-100 hover:bg-gray-200'
                  }`}
                >
                  <Icon size={16} />
                  {cat.name}
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex items-center justify-between">
            <p className="text-gray-500">
              当前位置: <span className="font-medium text-gray-700">{currentLocation}</span>
              <span className="ml-2 text-sm">| 搜索范围: {radiusOptions.find(r => r.value === searchRadius)?.label}</span>
            </p>
            <button
              onClick={handleRandomSelect}
              disabled={isLoading}
              className="px-6 py-3 bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white rounded-xl flex items-center gap-2 transition-all disabled:opacity-50"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Shuffle size={20} />
                  <span>抽一个</span>
                </>
              )}
            </button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredPlaces.map((place, index) => {
              const category = categories.find(c => c.id === place.category);
              const CategoryIcon = category?.icon || MapPin;
              return (
                <motion.div
                  key={place.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ y: -8, boxShadow: '0 20px 40px rgba(0,0,0,0.15)' }}
                  className="bg-white rounded-2xl shadow-lg p-5 cursor-pointer"
                  onClick={() => openPlaceDetail(place)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className={`px-3 py-1 rounded-full ${category?.color} flex items-center gap-1 text-sm font-medium shadow-sm`}>
                        <CategoryIcon size={14} />
                        {category?.name}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(place.id);
                        }}
                        className={`p-2 rounded-full transition-all ${
                          favorites.includes(place.id)
                            ? 'bg-pink-500 text-white'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        <Heart size={18} fill={favorites.includes(place.id) ? 'currentColor' : 'none'} />
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleShare(place);
                        }}
                        className="p-2 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-all"
                      >
                        <Share2 size={18} />
                      </motion.button>
                    </div>
                  </div>
                  <h3 className="text-xl font-bold mb-3 group-hover:text-pink-500 transition-colors">
                    {place.name}
                  </h3>
                  <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
                    <MapPin size={16} />
                    <span className="truncate">{place.address}</span>
                  </div>
                  <div className="flex items-center gap-4 pt-3 border-t border-gray-100">
                    <div className="flex items-center gap-1">
                      <Star size={16} className="text-yellow-400 fill-yellow-400" />
                      <span className="font-medium text-sm">{place.rating.toFixed(1)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock size={16} className="text-gray-400" />
                      <span className="text-sm">{place.distance.toFixed(1)}km</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Wallet size={16} className="text-gray-400" />
                      <span className="text-sm">{place.price}</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>

        {filteredPlaces.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <p className="text-gray-500 text-lg">暂无相关地点</p>
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {showRandomModal && randomPlace && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowRandomModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-md w-full shadow-2xl p-6"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className={`px-4 py-2 rounded-full ${categories.find(c => c.id === randomPlace.category)?.color} flex items-center gap-2 text-sm font-medium`}>
                  {categories.find(c => c.id === randomPlace.category)?.name}
                </div>
                <span className="text-2xl">🎉</span>
              </div>
              <h3 className="text-3xl font-bold text-gray-800 mb-4">{randomPlace.name}</h3>
              <div className="space-y-4 mb-6">
                <div className="flex items-center gap-2 text-gray-600">
                  <MapPin size={18} />
                  <span>{randomPlace.address}</span>
                </div>
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-yellow-50 rounded-full">
                      <Star size={18} className="text-yellow-500 fill-yellow-500" />
                    </div>
                    <span className="font-bold text-lg">{randomPlace.rating.toFixed(1)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-blue-50 rounded-full">
                      <Clock size={18} className="text-blue-500" />
                    </div>
                    <span>{randomPlace.distance.toFixed(1)}km</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-green-50 rounded-full">
                      <Wallet size={18} className="text-green-500" />
                    </div>
                    <span>{randomPlace.price}</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowRandomModal(false);
                    handleRandomSelect();
                  }}
                  className="flex-1 px-6 py-3 bg-gray-100 hover:bg-gray-200 rounded-xl font-medium transition-colors"
                >
                  换一个
                </button>
                <button
                  onClick={() => {
                    setShowRandomModal(false);
                    window.open(`https://uri.amap.com/navigation?from=&to=${encodeURIComponent(randomPlace.address)}&mode=car`, '_blank');
                  }}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white rounded-xl font-medium transition-colors"
                >
                  去这里
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {showDetailModal && selectedPlace && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto"
            onClick={() => setShowDetailModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-lg w-full shadow-2xl p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className={`px-4 py-2 rounded-full ${categories.find(c => c.id === selectedPlace.category)?.color} flex items-center gap-2 text-sm font-medium`}>
                    {categories.find(c => c.id === selectedPlace.category)?.name}
                  </div>
                </div>
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              
              <h3 className="text-3xl font-bold text-gray-800 mb-4">{selectedPlace.name}</h3>
              
              <div className="space-y-4 mb-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <MapPin size={20} className="text-pink-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm text-gray-500 mb-1">地址</p>
                      <p className="font-medium text-gray-800">{selectedPlace.address}</p>
                    </div>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      setShowDetailModal(false);
                      window.open(`https://uri.amap.com/navigation?from=&to=${encodeURIComponent(selectedPlace.address)}&mode=car`, '_blank');
                    }}
                    className="px-4 py-2 bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white rounded-xl font-medium transition-all flex items-center gap-2"
                  >
                    <Navigation size={18} />
                    <span>导航</span>
                  </motion.button>
                </div>
                
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-yellow-50 rounded-full">
                      <Star size={18} className="text-yellow-500 fill-yellow-500" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-gray-800">{selectedPlace.rating.toFixed(1)}</p>
                      <p className="text-xs text-gray-500">评分</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-blue-50 rounded-full">
                      <Clock size={18} className="text-blue-500" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-gray-800">{selectedPlace.distance.toFixed(1)}km</p>
                      <p className="text-xs text-gray-500">距离</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-green-50 rounded-full">
                      <Wallet size={18} className="text-green-500" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-gray-800">{selectedPlace.price}</p>
                      <p className="text-xs text-gray-500">人均</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => toggleFavorite(selectedPlace.id)}
                  className={`flex-1 px-6 py-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2 ${
                    favorites.includes(selectedPlace.id)
                      ? 'bg-pink-500 text-white'
                      : 'bg-pink-50 text-pink-500 hover:bg-pink-100'
                  }`}
                >
                  <Heart size={20} fill={favorites.includes(selectedPlace.id) ? 'currentColor' : 'none'} />
                  <span>{favorites.includes(selectedPlace.id) ? '已收藏' : '收藏'}</span>
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleShare(selectedPlace)}
                  className="flex-1 px-6 py-3 bg-purple-50 text-purple-500 hover:bg-purple-100 rounded-xl font-medium transition-all flex items-center justify-center gap-2"
                >
                  <Share2 size={20} />
                  <span>分享</span>
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {showShareToast && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.9 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white px-6 py-4 rounded-xl shadow-lg flex items-center gap-3 z-[60]"
          >
            <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                <polyline points="22 4 12 14.01 9 11.01"/>
              </svg>
            </div>
            <span>已复制到剪贴板</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
