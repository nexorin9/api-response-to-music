/**
 * 数据解析模块
 * 用于解析和预处理 API 响应数据
 */

/**
 * 数据解析器类
 */
class DataParser {
    constructor() {
        this.dataFormat = 'json';
        this.normalize = true;
        this.minValue = 0;
        this.maxValue = 100;
    }

    /**
     * 设置数据格式
     */
    setDataFormat(format) {
        this.dataFormat = format;
    }

    /**
     * 设置是否归一化数据
     */
    setNormalize(normalize) {
        this.normalize = normalize;
    }

    /**
     * 设置数据范围
     */
    setRange(min, max) {
        this.minValue = min;
        this.maxValue = max;
    }

    /**
     * 解析 JSON 数据
     */
    parseJSON(data) {
        try {
            const parsed = typeof data === 'string' ? JSON.parse(data) : data;
            return this.extractValue(parsed);
        } catch (error) {
            console.error('JSON 解析失败:', error);
            return null;
        }
    }

    /**
     * 提取数值
     */
    extractValue(data) {
        // 如果数据已经是数值，直接返回
        if (typeof data === 'number') {
            return this.normalize ? this.normalizeValue(data) : data;
        }

        // 如果数据是对象，递归查找数值
        if (typeof data === 'object' && data !== null) {
            // 优先查找数值字段
            for (const key in data) {
                if (typeof data[key] === 'number') {
                    return this.normalize ? this.normalizeValue(data[key]) : data[key];
                }
                if (typeof data[key] === 'object' && data[key] !== null) {
                    const nestedValue = this.extractValue(data[key]);
                    if (nestedValue !== null) {
                        return nestedValue;
                    }
                }
            }

            // 如果没有找到数值，尝试计算平均值
            const values = this.extractAllValues(data);
            if (values.length > 0) {
                const avg = values.reduce((a, b) => a + b, 0) / values.length;
                return this.normalize ? this.normalizeValue(avg) : avg;
            }
        }

        // 如果数据是数组，提取第一个数值
        if (Array.isArray(data) && data.length > 0) {
            return this.extractValue(data[0]);
        }

        return null;
    }

    /**
     * 提取所有数值
     */
    extractAllValues(data, values = []) {
        if (typeof data === 'number') {
            values.push(data);
        } else if (typeof data === 'object' && data !== null) {
            for (const key in data) {
                this.extractAllValues(data[key], values);
            }
        } else if (Array.isArray(data)) {
            data.forEach(item => this.extractAllValues(item, values));
        }
        return values;
    }

    /**
     * 归一化数值到指定范围
     */
    normalizeValue(value) {
        const normalized = (value - this.minValue) / (this.maxValue - this.minValue);
        return Math.max(0, Math.min(1, normalized)); // 限制在 [0, 1] 范围内
    }

    /**
     * 反归一化
     */
    denormalizeValue(normalized) {
        return this.minValue + normalized * (this.maxValue - this.minValue);
    }

    /**
     * 预处理数据
     */
    preprocess(data) {
        // 提取数值
        const value = this.extractValue(data);

        if (value === null) {
            return null;
        }

        // 归一化
        if (this.normalize) {
            return this.normalizeValue(value);
        }

        return value;
    }

    /**
     * 验证数据
     */
    validate(data) {
        const value = this.preprocess(data);
        return value !== null && !isNaN(value) && isFinite(value);
    }

    /**
     * 格式化数据
     */
    format(data) {
        const value = this.preprocess(data);
        if (value === null) {
            return { valid: false, value: null, message: '无法提取有效数值' };
        }

        return {
            valid: true,
            value: value,
            normalized: this.normalize ? value : null,
            original: data
        };
    }

    /**
     * 批量解析数据
     */
    parseBatch(dataArray) {
        return dataArray
            .map(data => this.format(data))
            .filter(result => result.valid);
    }

    /**
     * 清理数据
     */
    clean(data) {
        // 移除 null、undefined、空字符串
        if (data === null || data === undefined) {
            return null;
        }

        if (typeof data === 'string') {
            if (data.trim() === '') {
                return null;
            }
        }

        if (typeof data === 'object' && data !== null) {
            // 递归清理嵌套对象
            const cleaned = {};
            let hasValidKeys = false;

            for (const key in data) {
                const cleanedValue = this.clean(data[key]);
                if (cleanedValue !== null) {
                    cleaned[key] = cleanedValue;
                    hasValidKeys = true;
                }
            }

            return hasValidKeys ? cleaned : null;
        }

        return data;
    }

    /**
     * 获取数据统计信息
     */
    getStatistics(dataArray) {
        const validData = this.parseBatch(dataArray);

        if (validData.length === 0) {
            return {
                count: 0,
                min: 0,
                max: 0,
                avg: 0,
                stdDev: 0
            };
        }

        const values = validData.map(d => d.value);
        const sum = values.reduce((a, b) => a + b, 0);
        const avg = sum / values.length;

        const squaredDiffs = values.map(v => Math.pow(v - avg, 2));
        const avgSquaredDiff = squaredDiffs.reduce((a, b) => a + b, 0) / values.length;
        const stdDev = Math.sqrt(avgSquaredDiff);

        return {
            count: values.length,
            min: Math.min(...values),
            max: Math.max(...values),
            avg: avg,
            stdDev: stdDev
        };
    }

    /**
     * 过滤异常值
     */
    filterOutliers(dataArray, threshold = 2) {
        const validData = this.parseBatch(dataArray);

        if (validData.length === 0) {
            return [];
        }

        const values = validData.map(d => d.value);
        const stats = this.getStatistics(dataArray);
        const mean = stats.avg;
        const stdDev = stats.stdDev;

        return validData.filter(d => {
            const zScore = Math.abs(d.value - mean) / stdDev;
            return zScore <= threshold;
        });
    }
}

/**
 * 模拟 API 响应数据生成器
 */
class MockApiGenerator {
    constructor() {
        this.types = ['temperature', 'humidity', 'pressure', 'wind_speed', 'traffic', 'cpu_usage', 'memory_usage'];
        this.locations = ['Beijing', 'Shanghai', 'Guangzhou', 'Shenzhen', 'Chengdu', 'Hangzhou'];
    }

    /**
     * 生成随机数据
     */
    generate(type = null, location = null) {
        const dataType = type || this.types[Math.floor(Math.random() * this.types.length)];
        const locationName = location || this.locations[Math.floor(Math.random() * this.locations.length)];

        const data = {
            timestamp: Date.now(),
            location: locationName,
            data_type: dataType,
            value: this.generateValue(dataType),
            unit: this.getUnit(dataType),
            metadata: {
                source: 'mock_api',
                version: '1.0.0'
            }
        };

        return data;
    }

    /**
     * 生成数值
     */
    generateValue(type) {
        const random = Math.random();

        switch (type) {
            case 'temperature':
                return (random * 40 + 10).toFixed(1); // 10-50°C
            case 'humidity':
                return Math.floor(random * 60 + 20); // 20-80%
            case 'pressure':
                return Math.floor(random * 30 + 980); // 980-1010 hPa
            case 'wind_speed':
                return (random * 20 + 2).toFixed(1); // 2-22 km/h
            case 'traffic':
                return Math.floor(random * 5000 + 1000); // 1000-6000
            case 'cpu_usage':
                return Math.floor(random * 80 + 5); // 5-85%
            case 'memory_usage':
                return Math.floor(random * 60 + 10); // 10-70%
            default:
                return random * 100;
        }
    }

    /**
     * 获取单位
     */
    getUnit(type) {
        const units = {
            temperature: '°C',
            humidity: '%',
            pressure: 'hPa',
            wind_speed: 'km/h',
            traffic: 'vehicles/hour',
            cpu_usage: '%',
            memory_usage: '%'
        };
        return units[type] || '';
    }

    /**
     * 生成批量数据
     */
    generateBatch(count = 10, type = null, location = null) {
        const data = [];
        for (let i = 0; i < count; i++) {
            data.push(this.generate(type, location));
        }
        return data;
    }

    /**
     * 生成时间序列数据
     */
    generateTimeSeries(startTime, endTime, interval = 60000, type = null, location = null) {
        const data = [];
        const currentTime = startTime;

        while (currentTime <= endTime) {
            const item = this.generate(type, location);
            item.timestamp = currentTime;
            data.push(item);
            currentTime += interval;
        }

        return data;
    }
}

// 导出类
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { DataParser, MockApiGenerator };
}

// 创建默认实例
const dataParser = new DataParser();
const mockApiGenerator = new MockApiGenerator();

// 暴露到全局
if (typeof window !== 'undefined') {
    window.DataParser = DataParser;
    window.MockApiGenerator = MockApiGenerator;
    window.dataParser = dataParser;
    window.mockApiGenerator = mockApiGenerator;
}