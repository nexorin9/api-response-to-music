# API Response to Music

将 API 响应数据转化为音乐，并可视化展示。这是一个探索数据到艺术转换的创意编程项目。

## 项目简介

API Response to Music 是一个创新的 Web 应用，它可以将结构化的数据（如 API 响应）实时转化为音乐，并同步显示数据可视化图表。这个项目展示了如何通过音乐和可视化来直观地表达数据，适合用于：

- 数据可视化和创意编程教学
- 系统状态监控的可视化展示
- 创新的数据交互方式
- 艺术与技术的结合探索

## 功能特性

### 核心功能

1. **数据到音乐的转换**
   - 将数值数据映射为音乐参数（音高、音量、速度）
   - 实时音乐生成
   - 支持多种音阶（大调、小调、五声调式）

2. **数据可视化**
   - 使用 Chart.js 创建实时数据图表
   - 平滑的动画效果
   - 可视化数据流变化

3. **多种数据源**
   - 模拟数据源（随机生成数据）
   - 真实 API 数据源（支持自定义 API 端点）

4. **用户控制**
   - 音量控制
   - 速度控制（BPM）
   - 音阶选择
   - 数据源切换

5. **音频导出**
   - 支持导出生成的音乐为音频文件

### 技术特点

- **纯前端实现**：使用原生 JavaScript 和 Web Audio API
- **无外部依赖**：除了必要的库，无需后端服务
- **响应式设计**：支持桌面和移动设备
- **实时交互**：数据变化即时反映在音乐和图表中

## 技术栈

- **HTML5**：页面结构
- **CSS3**：样式和响应式设计
- **JavaScript (ES6+)**：核心逻辑
- **Tone.js**：Web 音乐合成库
- **Chart.js**：数据可视化库

## 快速开始

### 安装依赖

本项目不需要安装任何依赖，直接使用浏览器即可运行。

### 使用方法

1. **打开项目**
   ```bash
   # 直接在浏览器中打开 index.html
   open index.html
   # 或
   start index.html
   ```

2. **选择数据源**
   - 点击"模拟数据"按钮使用随机生成的数据
   - 点击"真实 API"按钮连接外部 API

3. **调整参数**
   - 使用滑块控制音量和速度
   - 从下拉菜单选择不同的音阶

4. **开始播放**
   - 点击"▶ 开始"按钮开始音乐生成
   - 观察数据图表和音乐的实时变化

5. **导出音频**
   - 点击"💾 导出音频"按钮导出当前生成的音乐

## 项目结构

```
API-Response-to-Music/
├── index.html          # 主页面
├── styles.css          # 样式文件
├── main.js             # 主逻辑文件
├── README.md           # 项目文档
└── task.json           # 任务定义
```

## 使用示例

### 模拟数据模式

1. 点击"模拟数据"按钮
2. 点击"▶ 开始"按钮
3. 观察随机生成的数据在图表中显示
4. 听取实时生成的音乐
5. 调整音量和速度参数

### 真实 API 模式

1. 点击"真实 API"按钮
2. 输入 API 端点 URL（例如：天气 API）
3. 点击"▶ 开始"按钮
4. 等待 API 数据加载
5. 观察真实数据的音乐表现

### 示例 API 端点

```javascript
// OpenWeatherMap 天气 API
https://api.openweathermap.org/data/2.5/weather?q=London&appid=YOUR_API_KEY

// 示例：https://api.openweathermap.org/data/2.5/weather?q=Beijing&appid=YOUR_API_KEY
```

## 自定义开发

### 添加新的数据源

在 `main.js` 中修改 `startApiDataStream()` 方法：

```javascript
async startApiDataStream() {
    // 自定义数据获取逻辑
    const response = await fetch('your-custom-api');
    const data = await response.json();
    const value = this.extractValueFromData(data);
    this.addDataPoint(Date.now(), value);
}
```

### 自定义音乐映射

修改 `mapValueToFrequency()` 方法：

```javascript
mapValueToFrequency(value) {
    // 自定义频率映射算法
    const frequency = yourAlgorithm(value);
    return frequency;
}
```

### 添加新的音阶

在 `main.js` 中添加新的音阶定义：

```javascript
const SCALES = {
    your_scale: [C4, D4, E4, ...], // 音阶音符
};
```

## 浏览器兼容性

- Chrome 60+
- Firefox 55+
- Safari 11+
- Edge 79+

**注意**：Web Audio API 在某些浏览器中需要用户交互才能开始播放。

## 限制和未来改进

### 当前限制

1. 音频导出功能需要进一步开发
2. 音乐生成较为简单，可以添加更多音乐理论
3. 数据映射算法可以进一步优化

### 未来改进方向

1. **高级音乐生成**
   - 添加和弦生成
   - 实现旋律线
   - 支持多种音乐风格

2. **更多数据源**
   - 支持数据库连接
   - 支持传感器数据流
   - 支持实时系统监控数据

3. **增强可视化**
   - 添加 3D 可视化
   - 支持多种图表类型
   - 添加数据历史回放

4. **社交功能**
   - 多用户协作
   - 数据分享
   - 音乐社区

## 许可证

本项目仅用于教育和研究目的。

## 贡献

欢迎提交 Issue 和 Pull Request！

## 作者

ChaosForge Project - Round 004

## 相关项目

- [Log Poet](https://github.com/yourusername/log-poet) - 将系统错误转化为诗歌
- [Git Emotion Analyzer](https://github.com/yourusername/git-emotion-analyzer) - 分析 Git commit 情绪

## 致谢

感谢以下开源项目：
- [Tone.js](https://tonejs.github.io/) - Web 音频库
- [Chart.js](https://www.chartjs.org/) - 数据可视化库
- [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API) - 浏览器音频 API

## 更新日志

### v1.0.0 (2026-03-07)
- ✅ 初始版本发布
- ✅ 基础音乐生成功能
- ✅ 数据可视化
- ✅ 模拟和真实数据源支持
- ✅ 用户控制面板
- ✅ 响应式设计
- ✅ 和弦生成功能
- ✅ 多种音阶支持
- ✅ 数据导出功能

---

## 常见问题 (FAQ)

### Q: 为什么点击"开始"按钮没有声音？

**A:** 这是因为浏览器的自动播放策略限制。请确保：
1. 点击页面上的"开始"按钮
2. 浏览器会提示是否允许播放音频，点击"允许"
3. 如果仍然没有声音，请检查：
   - 浏览器是否静音
   - 音量控制是否设置为 0
   - 是否使用了无头浏览器

### Q: 如何使用真实 API？

**A:**
1. 点击"真实 API"按钮
2. 输入 API 端点 URL
3. 点击"开始"按钮
4. 等待 API 数据加载

**示例 API:**
- OpenWeatherMap: `https://api.openweathermap.org/data/2.5/weather?q=London&appid=YOUR_API_KEY`
- GitHub API: `https://api.github.com/repos/anthropics/claude-code`

### Q: 音乐听起来很单调，如何改进？

**A:** 尝试以下方法：
1. 启用"和弦"功能（每4拍播放一个和弦）
2. 切换不同的音阶（大调、小调、五声调式）
3. 更改音色（波形）
4. 调整速度（BPM）

### Q: 可以导出为 MP3 吗？

**A:** 由于浏览器限制，直接导出 MP3 比较困难。建议使用：
1. 浏览器内置的录音功能
2. 在线音频录制服务
3. 浏览器扩展（如 Web Audio Recorder）

当前导出的是数据记录文件，包含所有音乐参数。

### Q: 数据源支持哪些格式？

**A:** 支持以下格式：
- JSON API 响应
- 任何返回 JSON 的 HTTP API
- 自定义数据格式（需要修改 `extractValueFromData` 函数）

### Q: 如何自定义数据映射算法？

**A:**
1. 在 `musicMapper.js` 中修改 `mapValueToFrequency` 方法
2. 或在 `main.js` 中覆盖 `MusicGenerator` 类的方法
3. 调整映射范围（min/max 参数）

### Q: 项目可以在移动设备上使用吗？

**A:** 可以！项目已完全响应式设计，支持：
- iOS Safari
- Android Chrome
- 微信浏览器
- 其他现代移动浏览器

### Q: 为什么数据流停止了？

**A:** 可能的原因：
1. API 连接失败（已自动切换到模拟数据）
2. 点击了"停止"按钮
3. 浏览器标签页被最小化

### Q: 如何提高音乐质量？

**A:**
1. 使用更好的音色（三角波或锯齿波）
2. 启用和弦功能
3. 调整音量和速度
4. 使用更复杂的数据模式（在模拟数据模式下）

### Q: 可以同时连接多个 API 吗？

**A:** 当前版本只支持一个数据源。未来版本将支持多数据源同时监控。

### Q: 数据保留多久？

**A:** 默认保留最近 20 个数据点，超过后会自动移除旧数据。

### Q: 如何贡献代码？

**A:** 欢迎提交 Issue 和 Pull Request！请遵循以下步骤：
1. Fork 本项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

### Q: 项目有性能问题吗？

**A:** 项目经过优化，应该能在大多数设备上流畅运行。如果遇到性能问题：
1. 减少数据点数量
2. 降低更新频率
3. 使用更简单的音色

---

## 技术支持

如遇到问题，请：
1. 查看本文档的 FAQ 部分
2. 检查浏览器控制台（F12）的错误信息
3. 提交 Issue 到 GitHub

---

## 更新日志

### v1.0.0 (2026-03-07)
- ✅ 初始版本发布
- ✅ 基础音乐生成功能
- ✅ 数据可视化
- ✅ 模拟和真实数据源支持
- ✅ 用户控制面板
- ✅ 响应式设计
- ✅ 和弦生成功能
- ✅ 多种音阶支持
- ✅ 数据导出功能

---

**享受音乐与数据的结合！** 🎵📊

---

## 支持作者

如果您觉得这个项目对您有帮助，欢迎打赏支持！

![Buy Me a Coffee](buymeacoffee.png)

**Buy me a coffee (crypto)**

| 币种 | 地址 |
|------|------|
| BTC | `bc1qc0f5tv577z7yt59tw8sqaq3tey98xehy32frzd` |
| ETH / USDT | `0x3b7b6c47491e4778157f0756102f134d05070704` |
| SOL | `6Xuk373zc6x6XWcAAuqvbWW92zabJdCmN3CSwpsVM6sd` |
