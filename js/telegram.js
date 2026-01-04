// Telegram Bot 通知模块
class TelegramBot {
  constructor() {
    this.config = null;
    this.loadConfig();
  }

  // 加载配置
  loadConfig() {
    this.config = window.configManager.get('telegram');
  }

  // 检查配置是否完整
  isConfigured() {
    this.loadConfig();
    return this.config &&
           this.config.enabled &&
           this.config.botToken &&
           this.config.chatId;
  }

  // 发送消息
  async sendMessage(message, parseMode = 'HTML') {
    if (!this.isConfigured()) {
      console.warn('Telegram Bot 未配置');
      return { success: false, error: '未配置' };
    }

    const url = `https://api.telegram.org/bot${this.config.botToken}/sendMessage`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          chat_id: this.config.chatId,
          text: message,
          parse_mode: parseMode
        })
      });

      const data = await response.json();

      if (data.ok) {
        return { success: true, data };
      } else {
        console.error('Telegram API 错误:', data);
        return { success: false, error: data.description };
      }
    } catch (error) {
      console.error('发送消息失败:', error);
      return { success: false, error: error.message };
    }
  }

  // 测试连接
  async testConnection() {
    if (!this.config.botToken) {
      return { success: false, error: 'Bot Token 未设置' };
    }

    const url = `https://api.telegram.org/bot${this.config.botToken}/getMe`;

    try {
      const response = await fetch(url);
      const data = await response.json();

      if (data.ok) {
        return { success: true, botInfo: data.result };
      } else {
        return { success: false, error: data.description };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // 生成到期提醒消息
  generateExpiryMessage(items) {
    if (!items || items.length === 0) {
      return null;
    }

    let message = '🔔 <b>资产到期提醒</b>\n\n';
    message += `检测到 <b>${items.length}</b> 项资产即将到期：\n\n`;

    items.forEach((item, index) => {
      const days = this.calculateDaysRemaining(item.expireDate);
      const statusEmoji = days <= 0 ? '🔴' : days <= 3 ? '🟠' : '🟡';

      if (item.type === 'vps') {
        message += `${statusEmoji} <b>VPS: ${item.name}</b>\n`;
        message += `   📍 服务商: ${item.provider}\n`;
        message += `   🌍 地区: ${item.region}\n`;
        message += `   📅 到期: ${item.expireDate}\n`;
        message += `   ⏰ 剩余: <b>${days} 天</b>\n`;
        message += `   💰 费用: ${this.formatCurrency(item)}\n\n`;
      } else if (item.type === 'domain') {
        message += `${statusEmoji} <b>域名: ${item.domain}</b>\n`;
        message += `   📝 注册商: ${item.registrar}\n`;
        message += `   📅 到期: ${item.expireDate}\n`;
        message += `   ⏰ 剩余: <b>${days} 天</b>\n`;
        message += `   💰 年费: ¥${item.yearlyCost}\n\n`;
      }
    });

    message += '⚠️ 请及时续费，避免服务中断！';

    return message;
  }

  // 计算剩余天数
  calculateDaysRemaining(dateStr) {
    const today = new Date();
    const expireDate = new Date(dateStr + 'T23:59:59');
    return Math.ceil((expireDate - today) / (1000 * 60 * 60 * 24));
  }

  // 格式化货币
  formatCurrency(vps) {
    const symbols = {
      'CNY': '¥', 'USD': '$', 'EUR': '€',
      'GBP': '£', 'JPY': '¥', 'HKD': 'HK$'
    };
    const symbol = symbols[vps.currency] || vps.currency;
    const cycleText = {
      'monthly': '月',
      'quarterly': '季',
      'yearly': '年'
    }[vps.billingCycle] || vps.billingCycle;

    return `${symbol}${vps.cost}/${cycleText}`;
  }

  // 检查并发送到期提醒
  async checkAndNotify() {
    if (!this.isConfigured()) {
      console.log('Telegram 提醒未启用');
      return;
    }

    // 检查是否到了发送通知的时间
    if (!this.shouldNotify()) {
      console.log('未到通知时间间隔');
      return { success: true, message: '未到通知时间间隔' };
    }

    const vpsList = window.storageManager.loadVPS();
    const domainList = window.storageManager.loadDomains();
    const reminderDays = this.config.reminderDays || 7;

    // 筛选即将到期的资产
    const expiringItems = [];

    vpsList.forEach(vps => {
      const days = this.calculateDaysRemaining(vps.expireDate);
      if (days > 0 && days <= reminderDays) {
        expiringItems.push({ ...vps, type: 'vps' });
      }
    });

    domainList.forEach(domain => {
      const days = this.calculateDaysRemaining(domain.expireDate);
      if (days > 0 && days <= reminderDays) {
        expiringItems.push({ ...domain, type: 'domain' });
      }
    });

    // 如果有即将到期的项目，发送通知
    if (expiringItems.length > 0) {
      const message = this.generateExpiryMessage(expiringItems);
      const result = await this.sendMessage(message);

      if (result.success) {
        console.log('到期提醒已发送');
        // 记录最后通知时间
        this.saveLastNotifyTime();
      }

      return result;
    }

    return { success: true, message: '没有即将到期的资产' };
  }

  // 保存最后通知时间
  saveLastNotifyTime() {
    localStorage.setItem('telegram_last_notify', new Date().toISOString());
  }

  // 获取最后通知时间
  getLastNotifyTime() {
    const time = localStorage.getItem('telegram_last_notify');
    return time ? new Date(time) : null;
  }

  // 检查是否应该发送通知（避免频繁通知）
  shouldNotify() {
    const lastTime = this.getLastNotifyTime();
    if (!lastTime) return true;

    const notifyInterval = this.config.notifyInterval || 86400; // 默认24小时
    const secondsSinceLastNotify = (new Date() - lastTime) / 1000;

    return secondsSinceLastNotify >= notifyInterval;
  }

  // 发送测试消息
  async sendTestMessage() {
    const message = `
🔔 <b>Telegram Bot 测试</b>

✅ 连接成功！
📅 时间: ${new Date().toLocaleString('zh-CN')}
🤖 Bot 已正确配置并可以发送通知

您将在资产即将到期时收到提醒消息。
    `.trim();

    return await this.sendMessage(message);
  }
}

// 导出单例
window.telegramBot = new TelegramBot();
