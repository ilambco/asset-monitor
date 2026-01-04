// 配置管理模块
class ConfigManager {
  constructor() {
    this.CONFIG_KEY = 'assetMonitor_config';
    this.defaultConfig = {
      telegram: {
        botToken: '',
        chatId: '',
        reminderDays: 7,
        enabled: false,
        notifyInterval: 86400 // 通知间隔（秒），默认24小时
      },
      theme: {
        mode: 'light', // light, dark
        customBackground: '',
        backgroundColor: '#f0f2f5', // 纯色背景
        useBackgroundImage: true, // 是否使用背景图片
        title: '资产监控中心',
        subtitle: '实时监控您的VPS服务器和域名资产 掌握到期时间和费用支出',
        logo: '', // 自定义Logo URL
        favicon: '' // 自定义Favicon URL
      },
      display: {
        viewMode: 'card' // 'card' 或 'list'
      },
      currency: {
        rates: {
          'CNY': 1,
          'USD': 7.2,
          'EUR': 7.8,
          'GBP': 9.1,
          'JPY': 0.048,
          'HKD': 0.92
        },
        autoUpdate: true
      }
    };
  }

  // 加载配置
  load() {
    try {
      const data = localStorage.getItem(this.CONFIG_KEY);
      if (data) {
        const config = JSON.parse(data);
        return { ...this.defaultConfig, ...config };
      }
    } catch (error) {
      console.error('加载配置失败:', error);
    }
    return this.defaultConfig;
  }

  // 保存配置
  save(config) {
    try {
      localStorage.setItem(this.CONFIG_KEY, JSON.stringify(config));
      return true;
    } catch (error) {
      console.error('保存配置失败:', error);
      return false;
    }
  }

  // 更新配置
  update(path, value) {
    const config = this.load();
    const keys = path.split('.');
    let current = config;

    for (let i = 0; i < keys.length - 1; i++) {
      if (!current[keys[i]]) {
        current[keys[i]] = {};
      }
      current = current[keys[i]];
    }

    current[keys[keys.length - 1]] = value;
    return this.save(config);
  }

  // 获取配置值
  get(path) {
    const config = this.load();
    const keys = path.split('.');
    let current = config;

    for (const key of keys) {
      if (current[key] === undefined) {
        return null;
      }
      current = current[key];
    }

    return current;
  }

  // 重置配置
  reset() {
    return this.save(this.defaultConfig);
  }
}

// 导出单例
window.configManager = new ConfigManager();
