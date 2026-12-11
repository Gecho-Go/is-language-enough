# 我们的语言是否还够用

一个关于语言、思维、AI 与教育的开放探索。没有预设结论，欢迎不同意见。

当机器的认知能力不断扩张时，人自身会发生怎样的变化？语言是否可能是理解人与 AI 关系的一个入口？我们还不知道。

## 三个模块

- **公共讨论区**：阅读[发起文章](articles/01.md)、[讨论方向一 · 青少年教育：让更多孩子遇到善于提问的老师](articles/02.md)、[研究资料](research/README.md)，在仓库的 Discussions 自由发帖。
- **文字游戏**：选择或输入词语，进行加减法式的思想实验。AI 给出候选概念、定义、反例、可能的既有概念与局限。
- **元认知词汇**：从熟悉的词出发，逐题判断现实案例，寻找概念边界；最后观察自己的判断与示意性语义空间。没有标准价值答案。

## 如何运行

需要 Python 3.10+，无需安装第三方库。

```bash
python3 server.py
```

访问 http://127.0.0.1:8000 。无 API 时可体验内置样例；自定义词需要接入 DeepSeek。

在终端安全地输入密钥（不显示、不写入仓库）：

```bash
read -s "DEEPSEEK_API_KEY?DeepSeek API Key: " # macOS 默认 zsh
export DEEPSEEK_API_KEY
python3 server.py
```

其他 shell 可使用对应的环境变量设置方式。默认模型可通过 `DEEPSEEK_MODEL` 修改。密钥只在服务端使用。不要把密钥填进 HTML、JS、GitHub Actions 输出或公开提交。

## GitHub 发布

1. 新建公开仓库，建议 slug `is-language-enough`，将本项目文件上传。
2. Settings → General → Features → 勾选 Discussions；建立「开放讨论」「已有研究」「实验与实践」分类。公开仓库的已登录 GitHub 用户可以按讨论区权限发帖。社区维护者负责管理。
3. Settings → Pages → Deploy from a branch → main → `/ (root)`。页面可公开阅读、使用内置实验，并自动识别常规项目 Pages 的讨论区地址。
4. 公开网页会自动连接 Cloudflare 上的 DeepSeek 后端。后端尚未启用或达到体验额度时，仍可玩内置示例。参见 [部署说明](docs/DEPLOY.md)。

## 参与原则

把事实、推测、个人体验和价值判断分开；允许反驳与修订；不做人身攻击；不提交私人信息、未经同意的访谈或未经核实的研究结论。我们不以达成共识为目的。

[研究资料](research/README.md) · [实验方法与提示词](prompts.py) · [贡献说明](CONTRIBUTING.md)

目前是 v0.2 原型。文中语言压缩、高维语义等为探索命题，不是已经证实的理论。所有图均为人为定义的语义示意，不是真实模型向量或心理测量。