# 部署

GitHub Pages：Settings → Pages → Deploy from a branch → main → /(root)。Discussions：Settings → General → Features → Discussions。

公开版由 GitHub Pages 托管网页、Cloudflare Worker 处理 DeepSeek 请求。网页自动连接公共后端，密钥通过 Cloudflare Secret 配置。设置过程和用量限制见 [Worker 部署说明](../worker/README.md)。

如需独立部署受邀试用的 Python 版本，运行 Python 3.10+ 的 server.py，在托管平台的私有环境变量设置 DEEPSEEK_API_KEY、HOST=0.0.0.0、PORT、ALLOWED_ORIGIN=https://gecho-go.github.io、强随机 LAB_ACCESS_TOKEN。默认模型可通过 DEEPSEEK_MODEL 调整。不要把密钥或共享口令写进公开仓库或前端。网页「连接 AI」填写后端 HTTPS 地址及实验室口令。当前后端是受邀试用原型，公共开放前须增加认证、全局配额、账单上限和防滥用措施。未成年人使用需适当监督，不提交私人信息。

本地运行可用 macOS zsh：`read -s 'DEEPSEEK_API_KEY?DeepSeek API Key: '; export DEEPSEEK_API_KEY; python3 server.py`。无密钥也可查看内置样例。