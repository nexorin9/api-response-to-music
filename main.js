/**
 * API Response to Music
 * 主入口文件
 * 项目：将 API 响应数据转化为音乐，并可视化展示
 */

// 全局变量
let isPlaying = false;
let musicGenerator = null;
let dataChart = null;
let currentDataSource = 'mock'; // 'mock' or 'api'

// 注册 Chart.js 插件
if (typeof Chart !== 'undefined' && window.chartjsPluginAnnotation) {
    Chart.register(window.chartjsPluginAnnotation);
}

// 创建音乐映射器实例
const mapper = new MusicMapper();

// DOM 元素
const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const exportBtn = document.getElementById('exportBtn');
const volumeControl = document.getElementById('volumeControl');
const tempoControl = document.getElementById('tempoControl');
const scaleSelect = document.getElementById('scaleSelect');
const waveformSelect = document.getElementById('waveformSelect');
const chordToggle = document.getElementById('chordToggle');
const volumeValue = document.getElementById('volumeValue');
const tempoValue = document.getElementById('tempoValue');
const scaleValue = document.getElementById('scaleValue');
const waveformValue = document.getElementById('waveformValue');
const mockSourceBtn = document.getElementById('mockSourceBtn');
const apiSourceBtn = document.getElementById('apiSourceBtn');
const apiSettings = document.getElementById('apiSettings');
const apiUrl = document.getElementById('apiUrl');
const statusText = document.querySelector('.status');

// 音量控制
volumeControl.addEventListener('input', (e) => {
    const volume = e.target.value;
    volumeValue.textContent = `${volume}%`;
    if (musicGenerator) {
        musicGenerator.setVolume(volume);
    }
});

// 速度控制
tempoControl.addEventListener('input', (e) => {
    const tempo = e.target.value;
    tempoValue.textContent = `${tempo} BPM`;
    if (musicGenerator) {
        musicGenerator.setTempo(tempo);
    }
});

// 音阶选择
scaleSelect.addEventListener('change', (e) => {
    const scale = e.target.value;
    const scaleNames = {
        major: 'C Major',
        minor: 'A Minor',
        pentatonic_major: 'C Major Pentatonic',
        pentatonic_minor: 'A Minor Pentatonic'
    };
    scaleValue.textContent = scaleNames[scale];
    if (musicGenerator) {
        musicGenerator.setScale(scale);
    }
});

// 波形选择
waveformSelect.addEventListener('change', (e) => {
    const waveform = e.target.value;
    const waveformNames = {
        sine: 'Sine',
        triangle: 'Triangle',
        square: 'Square',
        sawtooth: 'Sawtooth'
    };
    waveformValue.textContent = waveformNames[waveform];
    if (musicGenerator) {
        musicGenerator.setWaveform(waveform);
    }
});

// 和弦开关
chordToggle.addEventListener('change', (e) => {
    const enable = e.target.checked;
    if (musicGenerator) {
        musicGenerator.setEnableChords(enable);
    }
});

// 数据源切换
mockSourceBtn.addEventListener('click', () => {
    currentDataSource = 'mock';
    mockSourceBtn.classList.add('btn-active');
    apiSourceBtn.classList.remove('btn-active');
    apiSettings.style.display = 'none';
    if (musicGenerator) {
        musicGenerator.setDataSource('mock');
    }
});

apiSourceBtn.addEventListener('click', () => {
    currentDataSource = 'api';
    apiSourceBtn.classList.add('btn-active');
    mockSourceBtn.classList.remove('btn-active');
    apiSettings.style.display = 'block';
    if (musicGenerator) {
        musicGenerator.setDataSource('api', apiUrl.value);
    }
});

// 开始按钮
startBtn.addEventListener('click', async () => {
    await Tone.start();

    if (!musicGenerator) {
        musicGenerator = new MusicGenerator(currentDataSource, apiUrl.value);
    }

    isPlaying = true;
    startBtn.classList.add('btn-active');
    stopBtn.classList.remove('btn-active');
    statusText.textContent = '🎵 正在播放...';
    statusText.classList.add('playing');
    statusText.classList.remove('stopped');

    await musicGenerator.start();
});

// 停止按钮
stopBtn.addEventListener('click', () => {
    if (musicGenerator) {
        musicGenerator.stop();
    }
    isPlaying = false;
    startBtn.classList.remove('btn-active');
    stopBtn.classList.add('btn-active');
    statusText.textContent = '⏹ 已停止';
    statusText.classList.remove('playing');
    statusText.classList.add('stopped');
});

// 导出按钮
exportBtn.addEventListener('click', async () => {
    if (musicGenerator) {
        await musicGenerator.exportAudio();
    }
});

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    console.log('🎵 API Response to Music - 初始化完成');
    console.log('点击"开始"按钮开始音乐生成');
});

/**
 * 音乐生成器类
 */
class MusicGenerator {
    constructor(dataSource = 'mock', apiUrl = '') {
        this.dataSource = dataSource;
        this.apiUrl = apiUrl;
        this.tempo = 120;
        this.volume = 50;
        this.scale = 'major';
        this.waveform = 'sine';
        this.enableChords = true; // 启用和弦

        this.audioContext = null;
        this.isPlaying = false;
        this.dataStream = [];
        this.chartData = {
            labels: [],
            datasets: [{
                label: '数据值',
                data: [],
                borderColor: '#00d4ff',
                backgroundColor: 'rgba(0, 212, 255, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4
            }]
        };

        this.beatDuration = 60 / this.tempo; // 每拍持续时间（秒）
        this.nextNoteTime = 0;
        this.currentBeat = 0;
        this.schedulerTimer = null;
        this.lastChordTime = 0;

        // 录音相关
        this.recorder = null;
        this.recordedChunks = [];
        this.isRecording = false;

        this.initAudio();
        this.initChart();
    }

    /**
     * 初始化音频系统
     */
    initAudio() {
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }

    /**
     * 初始化图表
     */
    initChart() {
        const ctx = document.getElementById('dataChart').getContext('2d');

        // 创建渐变填充
        const gradient = ctx.createLinearGradient(0, 0, 0, 400);
        gradient.addColorStop(0, 'rgba(0, 212, 255, 0.5)');
        gradient.addColorStop(1, 'rgba(0, 212, 255, 0.0)');

        // 更新图表数据
        this.chartData.datasets[0].backgroundColor = gradient;

        dataChart = new Chart(ctx, {
            type: 'line',
            data: this.chartData,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: {
                    duration: 300,
                    easing: 'easeOutQuart'
                },
                interaction: {
                    intersect: false,
                    mode: 'index'
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        grid: {
                            color: 'rgba(255, 255, 255, 0.05)',
                            drawBorder: false
                        },
                        ticks: {
                            color: '#a0a0a0',
                            font: {
                                size: 12
                            },
                            padding: 10
                        },
                        title: {
                            display: true,
                            text: '数值',
                            color: '#00d4ff',
                            font: {
                                size: 14,
                                weight: 'bold'
                            }
                        }
                    },
                    x: {
                        grid: {
                            color: 'rgba(255, 255, 255, 0.05)',
                            drawBorder: false
                        },
                        ticks: {
                            color: '#a0a0a0',
                            font: {
                                size: 12
                            },
                            padding: 10
                        },
                        title: {
                            display: true,
                            text: '时间',
                            color: '#00d4ff',
                            font: {
                                size: 14,
                                weight: 'bold'
                            }
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: true,
                        labels: {
                            color: '#e0e0e0',
                            font: {
                                size: 14
                            },
                            padding: 20
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: '#00d4ff',
                        bodyColor: '#e0e0e0',
                        borderColor: '#00d4ff',
                        borderWidth: 1,
                        padding: 12,
                        displayColors: false,
                        callbacks: {
                            label: function(context) {
                                return `数值: ${context.parsed.y.toFixed(2)}`;
                            }
                        }
                    },
                    annotation: {
                        annotations: {
                            line1: {
                                type: 'line',
                                yMin: 50,
                                yMax: 50,
                                borderColor: 'rgba(255, 107, 107, 0.5)',
                                borderWidth: 2,
                                borderDash: [5, 5]
                            }
                        }
                    }
                }
            }
        });
    }

    /**
     * 设置数据源
     */
    setDataSource(source, url = '') {
        this.dataSource = source;
        this.apiUrl = url;
    }

    /**
     * 设置速度
     */
    setTempo(tempo) {
        this.tempo = tempo;
        this.beatDuration = 60 / this.tempo; // 更新每拍持续时间
    }

    /**
     * 设置音量
     */
    setVolume(volume) {
        this.volume = volume;
    }

    /**
     * 设置波形
     */
    setWaveform(waveform) {
        this.waveform = waveform;
    }

    /**
     * 设置是否启用和弦
     */
    setEnableChords(enable) {
        this.enableChords = enable;
    }

    /**
     * 设置音阶
     */
    setScale(scale) {
        this.scale = scale;
        mapper.setScale(scale);
    }

    /**
     * 开始音乐生成
     */
    async start() {
        this.isPlaying = true;

        // 启动数据流
        if (this.dataSource === 'mock') {
            this.startMockDataStream();
        } else {
            this.startApiDataStream();
        }

        // 启动音乐生成器
        this.startMusicGenerator();
    }

    /**
     * 停止音乐生成
     */
    stop() {
        this.isPlaying = false;
    }

    /**
     * 开始模拟数据流
     */
    startMockDataStream() {
        let counter = 0;

        // 使用更复杂的数据生成模式
        const dataPatterns = [
            // 模式1: 平滑变化
            () => {
                const lastValue = this.dataStream.length > 0
                    ? this.dataStream[this.dataStream.length - 1].value
                    : 50;
                const change = (Math.random() - 0.5) * 20;
                return Math.max(0, Math.min(100, lastValue + change));
            },
            // 模式2: 周期性变化
            () => {
                const time = Date.now() / 1000;
                return 50 + 30 * Math.sin(time * 2) + (Math.random() - 0.5) * 10;
            },
            // 模式3: 随机波动
            () => {
                return Math.random() * 100;
            },
            // 模式4: 渐进式变化
            () => {
                const lastValue = this.dataStream.length > 0
                    ? this.dataStream[this.dataStream.length - 1].value
                    : 50;
                const change = (Math.random() - 0.5) * 40;
                return Math.max(0, Math.min(100, lastValue + change));
            }
        ];

        let patternIndex = 0;
        const interval = setInterval(() => {
            if (!this.isPlaying) {
                clearInterval(interval);
                return;
            }

            // 随机选择数据模式
            const value = dataPatterns[Math.floor(Math.random() * dataPatterns.length)]();
            this.addDataPoint(counter++, value);
        }, 1000);
    }

    /**
     * 开始 API 数据流
     */
    async startApiDataStream() {
        if (!this.apiUrl) {
            console.error('API URL not provided');
            return;
        }

        let retryCount = 0;
        const maxRetries = 3;
        const retryDelay = 2000; // 2秒

        const fetchData = async () => {
            try {
                const response = await fetch(this.apiUrl);

                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                const data = await response.json();
                const value = this.extractValueFromData(data);

                if (value !== null && !isNaN(value)) {
                    this.addDataPoint(Date.now(), value);
                    retryCount = 0; // 重置重试计数
                }
            } catch (error) {
                console.error(`API request failed (attempt ${retryCount + 1}):`, error);

                retryCount++;

                if (retryCount >= maxRetries) {
                    console.error('Max retries reached. Switching to mock data.');
                    this.dataSource = 'mock';
                    this.startMockDataStream();
                    return;
                }

                // 重试前等待
                await new Promise(resolve => setTimeout(resolve, retryDelay));
                fetchData(); // 递归重试
            }
        };

        // 开始数据流
        fetchData();

        // 定期检查 API 连接状态
        this.apiHealthCheckInterval = setInterval(() => {
            if (!this.isPlaying) return;

            // 可以添加心跳检测
            console.log('API data stream active');
        }, 30000);
    }

    /**
     * 从 API 数据中提取值
     */
    extractValueFromData(data) {
        // 简单实现：取第一个数值字段
        for (const key in data) {
            if (typeof data[key] === 'number') {
                return data[key];
            }
            if (typeof data[key] === 'object') {
                return this.extractValueFromData(data[key]);
            }
        }
        return Math.random() * 100;
    }

    /**
     * 添加数据点
     */
    addDataPoint(label, value) {
        this.dataStream.push({ label, value });

        // 限制数据点数量
        if (this.dataStream.length > 20) {
            this.dataStream.shift();
        }

        // 更新图表
        this.updateChart();

        // 生成音乐
        if (this.isPlaying) {
            this.playNote(value);
        }
    }

    /**
     * 更新图表
     */
    updateChart() {
        if (!dataChart) return;

        dataChart.data.labels = this.dataStream.map(d => {
            // 格式化时间戳
            const date = new Date(d.label);
            return date.toLocaleTimeString();
        });

        dataChart.data.datasets[0].data = this.dataStream.map(d => d.value);

        // 添加数据点高亮效果
        const lastIndex = this.dataStream.length - 1;
        if (lastIndex >= 0) {
            const lastValue = this.dataStream[lastIndex].value;

            // 根据数值设置最后数据点的颜色
            const color = this.getPointColor(lastValue);
            dataChart.data.datasets[0].pointBackgroundColor = color;
            dataChart.data.datasets[0].pointBorderColor = color;
            dataChart.data.datasets[0].pointRadius = 6;
            dataChart.data.datasets[0].pointHoverRadius = 8;
        }

        dataChart.update('none'); // 'none' mode for better performance
    }

    /**
     * 根据数值获取点颜色
     */
    getPointColor(value) {
        // 根据数值大小返回不同的颜色
        if (value < 30) {
            return 'rgba(255, 107, 107, 0.8)'; // 低值 - 红色
        } else if (value < 70) {
            return 'rgba(255, 236, 39, 0.8)'; // 中值 - 黄色
        } else {
            return 'rgba(81, 207, 102, 0.8)'; // 高值 - 绿色
        }
    }

    /**
     * 播放音符
     */
    playNote(value) {
        // 使用音乐映射器将数值映射为音乐参数
        const params = mapper.mapValueToMusicParameters(value, 0, 100);

        // 创建振荡器
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.type = this.waveform; // 使用用户选择的波形
        oscillator.frequency.setValueAtTime(params.frequency, this.audioContext.currentTime);

        // 设置音量包络
        const volumeValue = this.volume / 100;
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(volumeValue * params.envelope.attack, this.audioContext.currentTime + params.envelope.attack);
        gainNode.gain.linearRampToValueAtTime(volumeValue * params.envelope.sustain, this.audioContext.currentTime + params.envelope.attack + params.envelope.decay);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + params.envelope.attack + params.envelope.decay + params.envelope.release);

        // 连接音频节点到输出和录音器
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        // 连接到录音器
        if (this.isRecording && this.recorder) {
            gainNode.connect(this.recorder);
        }

        // 播放
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + params.envelope.attack + params.envelope.decay + params.envelope.release);
    }

    /**
     * 将数值映射到频率（保留兼容性）
     */
    mapValueToFrequency(value) {
        return mapper.mapValueToFrequency(value, 0, 100);
    }

    /**
     * 启动音乐生成器
     */
    startMusicGenerator() {
        // 使用 Tone.js 的 Schedule 机制实现基于时间的音乐生成
        const lookahead = 25.0; // 调度前瞻时间（毫秒）
        const scheduleAheadTime = 0.1; // 调度提前时间（秒）

        this.schedulerTimer = setInterval(() => {
            if (!this.isPlaying) {
                return;
            }

            // 调度音符
            while (this.nextNoteTime < this.audioContext.currentTime + scheduleAheadTime) {
                this.scheduleNote(this.currentBeat, this.nextNoteTime);
                this.nextNote();
            }
        }, lookahead);
    }

    /**
     * 调度音符
     */
    scheduleNote(beatNumber, time) {
        // 根据数据流生成音符
        if (this.dataStream.length > 0) {
            const lastValue = this.dataStream[this.dataStream.length - 1].value;

            // 每隔4拍播放一个和弦（如果启用）
            if (this.enableChords && beatNumber % 4 === 0 && time - this.lastChordTime > 0.5) {
                this.playChord(lastValue);
                this.lastChordTime = time;
            } else {
                this.playNote(lastValue);
            }
        } else {
            // 如果没有数据，播放随机音符
            const randomValue = Math.random() * 100;
            this.playNote(randomValue);
        }
    }

    /**
     * 播放和弦
     */
    playChord(value) {
        // 使用音乐映射器获取和弦
        const chord = mapper.mapValueToChord(value, 0, 100);

        // 播放和弦中的每个音符
        chord.notes.forEach((freq, index) => {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();

            oscillator.type = this.waveform;
            oscillator.frequency.setValueAtTime(freq, this.audioContext.currentTime);

            // 设置音量（每个音符音量略低）
            const volumeValue = this.volume / 100;
            gainNode.gain.setValueAtTime(volumeValue * 0.15, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 1.5);

            // 连接音频节点
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);

            // 播放
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 1.5);
        });
    }

    /**
     * 进入下一个音符
     */
    nextNote() {
        const secondsPerBeat = this.beatDuration;
        this.nextNoteTime += secondsPerBeat;
        this.currentBeat = (this.currentBeat + 1) % 4; // 4/4 拍
    }

    /**
     * 停止音乐生成
     */
    stop() {
        this.isPlaying = false;

        // 清除调度器
        if (this.schedulerTimer) {
            clearInterval(this.schedulerTimer);
            this.schedulerTimer = null;
        }

        // 清除 API 健康检查
        if (this.apiHealthCheckInterval) {
            clearInterval(this.apiHealthCheckInterval);
            this.apiHealthCheckInterval = null;
        }

        // 停止所有正在播放的音符
        if (this.audioContext) {
            this.audioContext.suspend();
        }
    }

    /**
     * 开始音乐生成
     */
    async start() {
        this.isPlaying = true;

        // 恢复音频上下文
        if (this.audioContext.state === 'suspended') {
            await this.audioContext.resume();
        }

        // 初始化调度器
        this.nextNoteTime = this.audioContext.currentTime + 0.1;
        this.currentBeat = 0;

        // 启动数据流
        if (this.dataSource === 'mock') {
            this.startMockDataStream();
        } else {
            this.startApiDataStream();
        }

        // 启动音乐生成器
        this.startMusicGenerator();
    }

    /**
     * 导出音频
     */
    async exportAudio() {
        if (!this.isPlaying) {
            alert('请先开始音乐生成');
            return;
        }

        // 生成数据记录
        const dataRecord = {
            timestamp: new Date().toISOString(),
            tempo: this.tempo,
            volume: this.volume,
            scale: this.scale,
            waveform: this.waveform,
            enableChords: this.enableChords,
            dataStream: this.dataStream
        };

        // 转换为 JSON
        const jsonData = JSON.stringify(dataRecord, null, 2);

        // 创建 Blob
        const blob = new Blob([jsonData], { type: 'application/json' });

        // 创建下载链接
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `music_data_${Date.now()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        // 显示成功消息
        alert('数据记录已导出！\n\n提示：由于浏览器限制，建议使用以下方法导出音频：\n\n1. 使用系统录音工具\n2. 使用在线音频录制服务\n3. 使用浏览器扩展（如 Web Audio Recorder）\n\n当前导出的是数据记录文件，包含所有生成的音乐参数。');
    }
}

// 页面加载完成后的初始化
window.addEventListener('load', () => {
    console.log('🎵 API Response to Music - 页面加载完成');
    console.log('准备就绪，可以开始使用');
});