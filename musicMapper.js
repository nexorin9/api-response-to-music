/**
 * 音乐映射模块
 * 将数值数据映射为音乐参数（音高、音量、速度等）
 */

/**
 * 音乐映射器类
 */
class MusicMapper {
    constructor() {
        this.baseFrequency = 440; // A4
        this.baseVolume = 0.5;
        this.baseTempo = 120;

        // 音阶定义（C4 开始）
        this.scales = {
            major: [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25],
            minor: [261.63, 293.66, 311.13, 349.23, 392.00, 415.30, 466.16, 523.25],
            pentatonic_major: [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25],
            pentatonic_minor: [261.63, 293.66, 311.13, 392.00, 415.30, 523.25, 587.33, 622.25]
        };

        this.currentScale = 'major';
        this.currentTranspose = 0; // 半音偏移
    }

    /**
     * 设置音阶
     */
    setScale(scale) {
        if (this.scales[scale]) {
            this.currentScale = scale;
        }
    }

    /**
     * 设置音调偏移（半音）
     */
    setTranspose(semitones) {
        this.currentTranspose = semitones;
    }

    /**
     * 设置基础频率
     */
    setBaseFrequency(frequency) {
        this.baseFrequency = frequency;
    }

    /**
     * 设置基础音量
     */
    setBaseVolume(volume) {
        this.baseVolume = volume;
    }

    /**
     * 设置基础速度
     */
    setBaseTempo(bpm) {
        this.baseTempo = bpm;
    }

    /**
     * 将数值映射到频率（线性映射）
     */
    mapValueToFrequency(value, min = 0, max = 100) {
        const normalized = this.normalizeValue(value, min, max);
        const scale = this.scales[this.currentScale];
        const scaleIndex = Math.floor(normalized * (scale.length - 1));
        const frequency = scale[scaleIndex];

        // 应用音调偏移
        return this.applyTranspose(frequency);
    }

    /**
     * 将数值映射到频率（对数映射，更自然的音乐性）
     */
    mapValueToFrequencyLogarithmic(value, min = 0, max = 100) {
        const normalized = this.normalizeValue(value, min, max);

        // 使用对数映射
        const minFreq = 130.81; // C3
        const maxFreq = 1046.50; // C6
        const frequency = minFreq * Math.pow(maxFreq / minFreq, normalized);

        // 应用音调偏移
        return this.applyTranspose(frequency);
    }

    /**
     * 将数值映射到音量
     */
    mapValueToVolume(value, min = 0, max = 100) {
        const normalized = this.normalizeValue(value, min, max);
        const volume = this.baseVolume * normalized;
        return Math.max(0.01, Math.min(1, volume));
    }

    /**
     * 将数值映射到速度
     */
    mapValueToTempo(value, min = 0, max = 100) {
        const normalized = this.normalizeValue(value, min, max);
        const tempo = this.baseTempo * (0.5 + normalized * 2);
        return Math.max(60, Math.min(240, tempo));
    }

    /**
     * 将数值映射到音色类型
     */
    mapValueToWaveform(value, min = 0, max = 100) {
        const normalized = this.normalizeValue(value, min, max);

        const waveforms = ['sine', 'triangle', 'square', 'sawtooth'];
        const index = Math.floor(normalized * (waveforms.length - 1));

        return waveforms[index];
    }

    /**
     * 将数值映射到音符持续时间
     */
    mapValueToDuration(value, min = 0, max = 100, beatDuration = 0.25) {
        const normalized = this.normalizeValue(value, min, max);

        // 数值越大，持续时间越短（更快的节奏）
        const duration = beatDuration * (1 - normalized * 0.75);

        return Math.max(0.05, duration);
    }

    /**
     * 将数值映射到和弦
     */
    mapValueToChord(value, min = 0, max = 100) {
        const normalized = this.normalizeValue(value, min, max);

        const chords = [
            { name: 'C', notes: [261.63, 329.63, 392.00] },
            { name: 'Dm', notes: [293.66, 349.23, 440.00] },
            { name: 'Em', notes: [329.63, 392.00, 493.88] },
            { name: 'F', notes: [349.23, 440.00, 523.25] },
            { name: 'G', notes: [392.00, 493.88, 587.33] },
            { name: 'Am', notes: [440.00, 523.25, 659.25] },
            { name: 'Bdim', notes: [493.88, 587.33, 698.46] }
        ];

        const index = Math.floor(normalized * (chords.length - 1));
        return chords[index];
    }

    /**
     * 将数值映射到多个音符（琶音）
     */
    mapValueToArpeggio(value, min = 0, max = 100, duration = 0.3) {
        const chord = this.mapValueToChord(value, min, max);
        const notes = chord.notes;

        return {
            notes: notes,
            duration: duration,
            chordName: chord.name
        };
    }

    /**
     * 将数值映射到音量包络
     */
    mapValueToEnvelope(value, min = 0, max = 100) {
        const normalized = this.normalizeValue(value, min, max);

        // Attack
        const attack = 0.01 + normalized * 0.1;

        // Decay
        const decay = 0.1 + normalized * 0.3;

        // Sustain
        const sustain = 0.3 + normalized * 0.5;

        // Release
        const release = 0.2 + normalized * 0.4;

        return {
            attack: attack,
            decay: decay,
            sustain: sustain,
            release: release
        };
    }

    /**
     * 将数值映射到整个音乐参数
     */
    mapValueToMusicParameters(value, min = 0, max = 100) {
        return {
            frequency: this.mapValueToFrequency(value, min, max),
            volume: this.mapValueToVolume(value, min, max),
            waveform: this.mapValueToWaveform(value, min, max),
            duration: this.mapValueToDuration(value, min, max),
            envelope: this.mapValueToEnvelope(value, min, max)
        };
    }

    /**
     * 归一化数值
     */
    normalizeValue(value, min, max) {
        return Math.max(0, Math.min(1, (value - min) / (max - min)));
    }

    /**
     * 应用音调偏移
     */
    applyTranspose(frequency) {
        // 简单的半音偏移
        return frequency * Math.pow(2, this.currentTranspose / 12);
    }

    /**
     * 获取当前音阶名称
     */
    getCurrentScaleName() {
        const scaleNames = {
            major: 'C Major',
            minor: 'A Minor',
            pentatonic_major: 'C Major Pentatonic',
            pentatonic_minor: 'A Minor Pentatonic'
        };
        return scaleNames[this.currentScale] || this.currentScale;
    }

    /**
     * 获取当前音阶音符
     */
    getCurrentScaleNotes() {
        return this.scales[this.currentScale] || this.scales.major;
    }

    /**
     * 预计算映射表（用于性能优化）
     */
    precomputeMappingTable(min = 0, max = 100, steps = 100) {
        const table = [];

        for (let i = 0; i <= steps; i++) {
            const value = min + (max - min) * (i / steps);
            const params = this.mapValueToMusicParameters(value, min, max);
            table.push({
                value: value,
                parameters: params
            });
        }

        return table;
    }

    /**
     * 根据预计算表获取映射参数
     */
    getMappedParameters(value, table) {
        const index = Math.floor((value / 100) * (table.length - 1));
        return table[index]?.parameters || table[0]?.parameters;
    }
}

/**
 * 音乐映射器工厂
 */
class MusicMapperFactory {
    static createMapper(options = {}) {
        const mapper = new MusicMapper();

        if (options.scale) {
            mapper.setScale(options.scale);
        }

        if (options.transpose !== undefined) {
            mapper.setTranspose(options.transpose);
        }

        if (options.baseFrequency) {
            mapper.setBaseFrequency(options.baseFrequency);
        }

        if (options.baseVolume !== undefined) {
            mapper.setBaseVolume(options.baseVolume);
        }

        if (options.baseTempo) {
            mapper.setBaseTempo(options.baseTempo);
        }

        return mapper;
    }

    static createAdvancedMapper(options = {}) {
        const mapper = new MusicMapper();

        // 应用高级映射策略
        if (options.strategy === 'logarithmic') {
            mapper.mapValueToFrequency = function(value, min, max) {
                return this.mapValueToFrequencyLogarithmic(value, min, max);
            };
        }

        if (options.strategy === 'chord_based') {
            mapper.mapValueToMusicParameters = function(value, min, max) {
                const chord = this.mapValueToChord(value, min, max);
                const frequency = chord.notes[0];
                const volume = this.mapValueToVolume(value, min, max);
                const waveform = this.mapValueToWaveform(value, min, max);
                const duration = this.mapValueToDuration(value, min, max);

                return {
                    frequency: frequency,
                    volume: volume,
                    waveform: waveform,
                    duration: duration,
                    notes: chord.notes,
                    chordName: chord.name
                };
            };
        }

        return mapper;
    }
}

// 导出类
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { MusicMapper, MusicMapperFactory };
}

// 创建默认实例
const musicMapper = new MusicMapper();

// 暴露到全局
if (typeof window !== 'undefined') {
    window.MusicMapper = MusicMapper;
    window.MusicMapperFactory = MusicMapperFactory;
    window.musicMapper = musicMapper;
}