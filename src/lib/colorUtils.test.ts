// 色彩推荐算法测试程序
import {
  hexToRgb,
  rgbToHex,
  rgbToHsl,
  hslToRgb,
  hexToHsl,
  hslToHex,
  getComplementaryColors,
  getAnalogousColors,
  getTriadicColors,
  getSplitComplementaryColors,
  getMonochromaticColors,
  getAllColorRecommendations,
  getBestRecommendation
} from './utils';

console.log('🧪 开始测试色彩推荐算法...\n');

// 测试颜色
const testColors = [
  '#FF5733', // 橙红色
  '#33FF57', // 绿色
  '#3357FF', // 蓝色
  '#FF33F5', // 洋红色
  '#F5FF33', // 黄色
  '#808080', // 灰色
  '#000000', // 黑色
  '#FFFFFF'  // 白色
];

let allTestsPassed = true;

function test(name: string, fn: () => boolean) {
  try {
    const passed = fn();
    if (passed) {
      console.log(`✅ ${name}`);
    } else {
      console.log(`❌ ${name}`);
      allTestsPassed = false;
    }
  } catch (error) {
    console.log(`❌ ${name} - 错误: ${error}`);
    allTestsPassed = false;
  }
}

// 颜色转换测试
console.log('📐 颜色转换测试:');

test('hexToRgb - 红色转换正确', () => {
  const rgb = hexToRgb('#FF0000');
  return rgb.r === 255 && rgb.g === 0 && rgb.b === 0;
});

test('rgbToHex - RGB转HEX正确', () => {
  const hex = rgbToHex(255, 0, 0);
  return hex.toLowerCase() === '#ff0000';
});

test('hexToHsl和hslToHex - 往返转换', () => {
  const original = '#FF5733';
  const hsl = hexToHsl(original);
  const converted = hslToHex(hsl.h, hsl.s, hsl.l);
  const originalRgb = hexToRgb(original);
  const convertedRgb = hexToRgb(converted);
  return Math.abs(originalRgb.r - convertedRgb.r) < 5 &&
         Math.abs(originalRgb.g - convertedRgb.g) < 5 &&
         Math.abs(originalRgb.b - convertedRgb.b) < 5;
});

// 色彩推荐测试
console.log('\n🎨 色彩推荐测试:');

test('getComplementaryColors - 返回1个互补色', () => {
  const colors = getComplementaryColors('#FF5733');
  return colors.length === 1 && colors[0].startsWith('#');
});

test('getAnalogousColors - 返回2个类似色', () => {
  const colors = getAnalogousColors('#FF5733');
  return colors.length === 2;
});

test('getTriadicColors - 返回2个三角色', () => {
  const colors = getTriadicColors('#FF5733');
  return colors.length === 2;
});

test('getSplitComplementaryColors - 返回2个分裂互补色', () => {
  const colors = getSplitComplementaryColors('#FF5733');
  return colors.length === 2;
});

test('getMonochromaticColors - 返回2个单色变体', () => {
  const colors = getMonochromaticColors('#FF5733');
  const originalHsl = hexToHsl('#FF5733');
  const colorHsls = colors.map(c => hexToHsl(c));
  return colors.length === 2 && colorHsls.every(h => h.h === originalHsl.h);
});

test('getAllColorRecommendations - 返回所有5种推荐', () => {
  const recommendations = getAllColorRecommendations('#FF5733');
  return recommendations.length === 5;
});

test('getBestRecommendation - 返回有效推荐', () => {
  const recommendation = getBestRecommendation('#FF5733');
  return recommendation.type && recommendation.colors.length > 0;
});

// 多颜色测试
console.log('\n🌈 多颜色兼容性测试:');

testColors.forEach((color, index) => {
  test(`测试颜色 ${index + 1}: ${color}`, () => {
    const recommendations = getAllColorRecommendations(color);
    return recommendations.every(r => r.colors.length > 0);
  });
});

// 输出测试结果
console.log('\n' + '='.repeat(50));
if (allTestsPassed) {
  console.log('🎉 所有测试通过！色彩推荐算法工作正常。');
} else {
  console.log('⚠️  部分测试失败，请检查代码。');
}
console.log('='.repeat(50));

// 演示示例
console.log('\n📋 色彩推荐算法演示:');
console.log('基础颜色: #FF5733 (橙红色)');

const demoRecommendations = getAllColorRecommendations('#FF5733');
demoRecommendations.forEach(rec => {
  console.log(`\n  ${rec.type}:`);
  console.log(`    描述: ${rec.description}`);
  console.log(`    颜色: ${rec.colors.join(', ')}`);
});

const best = getBestRecommendation('#FF5733');
console.log(`\n🏆 最佳推荐: ${best.type} - ${best.description}`);
console.log(`   颜色: ${best.colors.join(', ')}`);

console.log('\n✅ 测试程序执行完毕！');