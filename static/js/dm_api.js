/**
 * DM系统 - 统一API请求封装
 * 功能：
 * 1. 统一的GET/POST请求
 * 2. 自动显示Loading状态
 * 3. 自动禁用按钮防止重复提交
 * 4. 统一的结果展示
 * 5. 统一的错误处理
 */

class DMApi {
    constructor() {
        this.resultElement = null;
    }

    /**
     * 获取当前选中的环境
     */
    getEnv() {
        const envbox = document.getElementById("choose_env");
        if (!envbox) return 'test';
        const radios = envbox.getElementsByTagName("input");
        for (let i = 0; i < radios.length; i++) {
            if (radios[i].checked) {
                return radios[i].value;
            }
        }
        return 'test';
    }

    /**
     * 获取结果显示元素
     */
    getResultElement() {
        if (!this.resultElement) {
            this.resultElement = document.getElementById('result');
        }
        return this.resultElement;
    }

    /**
     * 显示结果到页面
     */
    displayResult(result) {
        const resultElement = this.getResultElement();
        if (!resultElement) return;

        if (typeof result === 'string') {
            resultElement.textContent = result;
        } else if (result.data && Array.isArray(result.data) && result.data.length > 0) {
            // 格式化数组数据
            const envName = this.getEnv() === 'test' ? 'UAT' : '预发布';
            const lines = [`${envName}环境：${result.msg || '操作完成'}`];

            result.data.forEach(row => {
                const parts = [];
                for (const [key, value] of Object.entries(row)) {
                    if (value !== null && value !== undefined) {
                        parts.push(`${key}：${value}`);
                    }
                }
                lines.push(parts.join(' | '));
            });

            resultElement.textContent = lines.join('\n');
        } else {
            resultElement.textContent = JSON.stringify(result, null, 2);
        }
    }

    /**
     * 显示加载状态
     */
    showLoading(message = '处理中...') {
        const resultElement = this.getResultElement();
        if (resultElement) {
            resultElement.textContent = message;
        }
    }

    /**
     * 通用GET请求
     * @param {string} url - 请求URL
     * @param {object} params - 请求参数
     * @param {object} options - 配置选项
     * @param {HTMLButtonElement} options.button - 要禁用的按钮
     * @param {string} options.loadingText - 加载提示文字
     * @param {string} options.successText - 成功提示文字（会显示在结果区）
     */
    async get(url, params = {}, options = {}) {
        const {
            button = null,
            loadingText = '处理中...',
            successText = null
        } = options;

        // 添加环境参数
        if (!params.env && !params.choose_env) {
            params.env = this.getEnv();
        }

        // 构建URL
        const queryString = new URLSearchParams(params).toString();
        const fullURL = queryString ? `${url}?${queryString}` : url;

        // 显示加载状态
        this.showLoading(loadingText);

        // 禁用按钮
        const originalButtonState = this.disableButton(button);

        try {
            const response = await fetch(fullURL, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json; charset=utf-8'
                }
            });

            const result = await response.json();

            // 显示结果
            if (successText && result.code === 200) {
                this.displayResult({ msg: successText, ...result });
            } else {
                this.displayResult(result);
            }

            return result;

        } catch (error) {
            console.error('请求失败:', error);
            this.displayResult({ msg: '请求失败，请检查网络连接', code: 500 });
            throw error;

        } finally {
            // 恢复按钮状态
            this.restoreButton(button, originalButtonState);
        }
    }

    /**
     * 通用POST请求
     * @param {string} url - 请求URL
     * @param {object} data - 请求数据
     * @param {object} options - 配置选项
     * @param {HTMLButtonElement} options.button - 要禁用的按钮
     * @param {string} options.loadingText - 加载提示文字
     * @param {string} options.successText - 成功提示文字
     * @param {string} options.contentType - 内容类型 'json' | 'form'
     */
    async post(url, data = {}, options = {}) {
        const {
            button = null,
            loadingText = '处理中...',
            successText = null,
            contentType = 'json'
        } = options;

        // 显示加载状态
        this.showLoading(loadingText);

        // 禁用按钮
        const originalButtonState = this.disableButton(button);

        try {
            let body;
            let headers = {};

            if (contentType === 'json') {
                body = JSON.stringify(data);
                headers['Content-Type'] = 'application/json';
            } else if (contentType === 'form') {
                body = new URLSearchParams(data).toString();
                headers['Content-Type'] = 'application/x-www-form-urlencoded;charset=UTF-8';
            } else {
                body = data;
            }

            const response = await fetch(url, {
                method: 'POST',
                headers: headers,
                body: body
            });

            const result = await response.json();

            // 显示结果
            if (successText && response.ok && result.code === 200) {
                this.displayResult({ msg: successText, ...result });
            } else {
                this.displayResult(result);
            }

            return result;

        } catch (error) {
            console.error('请求失败:', error);
            this.displayResult({ msg: '请求失败，请检查网络连接', code: 500 });
            throw error;

        } finally {
            // 恢复按钮状态
            this.restoreButton(button, originalButtonState);
        }
    }

    /**
     * 禁用按钮
     */
    disableButton(button) {
        if (!button) return null;

        const originalState = {
            disabled: button.disabled,
            text: button.textContent
        };

        button.disabled = true;
        button.textContent = '处理中...';

        return originalState;
    }

    /**
     * 恢复按钮状态
     */
    restoreButton(button, originalState) {
        if (!button || !originalState) return;

        button.disabled = originalState.disabled;
        button.textContent = originalState.text;
    }

    /**
     * 将对象转换为URL查询字符串（兼容旧代码）
     */
    static buildUrlParams(params) {
        return Object.entries(params)
            .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
            .join('&');
    }
}

// 创建全局实例
window.dmApi = new DMApi();
