export interface City {
  name: string;
  nameEn: string;
  country: string;
  lat: number;
  lng: number;
  timezone?: string;
  population?: number;
}

export const cities: City[] = [
  { name: '北京', nameEn: 'Beijing', country: '中国', lat: 39.9042, lng: 116.4074, timezone: 'UTC+8', population: 21540000 },
  { name: '上海', nameEn: 'Shanghai', country: '中国', lat: 31.2304, lng: 121.4737, timezone: 'UTC+8', population: 24280000 },
  { name: '广州', nameEn: 'Guangzhou', country: '中国', lat: 23.1291, lng: 113.2644, timezone: 'UTC+8', population: 15300000 },
  { name: '深圳', nameEn: 'Shenzhen', country: '中国', lat: 22.5431, lng: 114.0579, timezone: 'UTC+8', population: 17560000 },
  { name: '香港', nameEn: 'Hong Kong', country: '中国', lat: 22.3193, lng: 114.1694, timezone: 'UTC+8', population: 7500000 },
  { name: '台北', nameEn: 'Taipei', country: '中国', lat: 25.0330, lng: 121.5654, timezone: 'UTC+8', population: 7000000 },
  { name: '东京', nameEn: 'Tokyo', country: '日本', lat: 35.6762, lng: 139.6503, timezone: 'UTC+9', population: 37400000 },
  { name: '大阪', nameEn: 'Osaka', country: '日本', lat: 34.6937, lng: 135.5023, timezone: 'UTC+9', population: 19200000 },
  { name: '首尔', nameEn: 'Seoul', country: '韩国', lat: 37.5665, lng: 126.9780, timezone: 'UTC+9', population: 9780000 },
  { name: '新加坡', nameEn: 'Singapore', country: '新加坡', lat: 1.3521, lng: 103.8198, timezone: 'UTC+8', population: 5700000 },
  { name: '曼谷', nameEn: 'Bangkok', country: '泰国', lat: 13.7563, lng: 100.5018, timezone: 'UTC+7', population: 10720000 },
  { name: '吉隆坡', nameEn: 'Kuala Lumpur', country: '马来西亚', lat: 3.1390, lng: 101.6869, timezone: 'UTC+8', population: 1800000 },
  { name: '雅加达', nameEn: 'Jakarta', country: '印度尼西亚', lat: -6.2088, lng: 106.8456, timezone: 'UTC+7', population: 10560000 },
  { name: '马尼拉', nameEn: 'Manila', country: '菲律宾', lat: 14.5995, lng: 120.9842, timezone: 'UTC+8', population: 13920000 },
  { name: '孟买', nameEn: 'Mumbai', country: '印度', lat: 19.0760, lng: 72.8777, timezone: 'UTC+5:30', population: 20670000 },
  { name: '新德里', nameEn: 'New Delhi', country: '印度', lat: 28.6139, lng: 77.2090, timezone: 'UTC+5:30', population: 31200000 },
  { name: '迪拜', nameEn: 'Dubai', country: '阿联酋', lat: 25.2048, lng: 55.2708, timezone: 'UTC+4', population: 3400000 },
  { name: '莫斯科', nameEn: 'Moscow', country: '俄罗斯', lat: 55.7558, lng: 37.6173, timezone: 'UTC+3', population: 12540000 },
  { name: '伦敦', nameEn: 'London', country: '英国', lat: 51.5074, lng: -0.1278, timezone: 'UTC+0', population: 9000000 },
  { name: '巴黎', nameEn: 'Paris', country: '法国', lat: 48.8566, lng: 2.3522, timezone: 'UTC+1', population: 11020000 },
  { name: '柏林', nameEn: 'Berlin', country: '德国', lat: 52.5200, lng: 13.4050, timezone: 'UTC+1', population: 3700000 },
  { name: '罗马', nameEn: 'Rome', country: '意大利', lat: 41.9028, lng: 12.4964, timezone: 'UTC+1', population: 4300000 },
  { name: '马德里', nameEn: 'Madrid', country: '西班牙', lat: 40.4168, lng: -3.7038, timezone: 'UTC+1', population: 6700000 },
  { name: '阿姆斯特丹', nameEn: 'Amsterdam', country: '荷兰', lat: 52.3676, lng: 4.9041, timezone: 'UTC+1', population: 1100000 },
  { name: '纽约', nameEn: 'New York', country: '美国', lat: 40.7128, lng: -74.0060, timezone: 'UTC-5', population: 8300000 },
  { name: '洛杉矶', nameEn: 'Los Angeles', country: '美国', lat: 34.0522, lng: -118.2437, timezone: 'UTC-8', population: 4000000 },
  { name: '芝加哥', nameEn: 'Chicago', country: '美国', lat: 41.8781, lng: -87.6298, timezone: 'UTC-6', population: 2700000 },
  { name: '旧金山', nameEn: 'San Francisco', country: '美国', lat: 37.7749, lng: -122.4194, timezone: 'UTC-8', population: 880000 },
  { name: '多伦多', nameEn: 'Toronto', country: '加拿大', lat: 43.6532, lng: -79.3832, timezone: 'UTC-5', population: 6200000 },
  { name: '温哥华', nameEn: 'Vancouver', country: '加拿大', lat: 49.2827, lng: -123.1207, timezone: 'UTC-8', population: 680000 },
  { name: '墨西哥城', nameEn: 'Mexico City', country: '墨西哥', lat: 19.4326, lng: -99.1332, timezone: 'UTC-6', population: 21800000 },
  { name: '圣保罗', nameEn: 'São Paulo', country: '巴西', lat: -23.5505, lng: -46.6333, timezone: 'UTC-3', population: 12300000 },
  { name: '里约热内卢', nameEn: 'Rio de Janeiro', country: '巴西', lat: -22.9068, lng: -43.1729, timezone: 'UTC-3', population: 6800000 },
  { name: '布宜诺斯艾利斯', nameEn: 'Buenos Aires', country: '阿根廷', lat: -34.6037, lng: -58.3816, timezone: 'UTC-3', population: 15000000 },
  { name: '开罗', nameEn: 'Cairo', country: '埃及', lat: 30.0444, lng: 31.2357, timezone: 'UTC+2', population: 21000000 },
  { name: '约翰内斯堡', nameEn: 'Johannesburg', country: '南非', lat: -26.2041, lng: 28.0473, timezone: 'UTC+2', population: 5800000 },
  { name: '悉尼', nameEn: 'Sydney', country: '澳大利亚', lat: -33.8688, lng: 151.2093, timezone: 'UTC+10', population: 5300000 },
  { name: '墨尔本', nameEn: 'Melbourne', country: '澳大利亚', lat: -37.8136, lng: 144.9631, timezone: 'UTC+10', population: 5000000 },
  { name: '奥克兰', nameEn: 'Auckland', country: '新西兰', lat: -36.8509, lng: 174.7645, timezone: 'UTC+12', population: 1600000 },
];

export const DEFAULT_CITY: City = cities[0];

export function searchCities(query: string): City[] {
  const lowerQuery = query.toLowerCase().trim();
  if (!lowerQuery) return [];
  
  return cities.filter(city => 
    city.name.toLowerCase().includes(lowerQuery) ||
    city.nameEn.toLowerCase().includes(lowerQuery) ||
    city.country.toLowerCase().includes(lowerQuery)
  ).slice(0, 10);
}

export function findCityByName(name: string): City | undefined {
  return cities.find(city => 
    city.name === name || city.nameEn.toLowerCase() === name.toLowerCase()
  );
}
