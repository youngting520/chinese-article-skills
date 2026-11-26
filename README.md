# 中文文章排版技能集

写中文长文时，我常在最后一遍才发现，读者点了导读却跳不到对应章节，或者电脑上看着整齐的产品图到了手机上就错位了。我把这些经验整理成了「中文文章排版检查」，也收录了三份值得一起参考的上游作品。

| 你想做什么 | 从这里开始 | 作者 |
| --- | --- | --- |
| 发布前查标题间距、强调、图表和链接，先看问题清单 | [中文文章排版检查](skills/zh-article-preflight/SKILL.md) | youngting520 |
| 把已有草稿整理成有标题层级、列表和强调的 Markdown | [宝玉的 Markdown 排版技能](skills/baoyu-format-markdown/SKILL.md) | Jim Liu（宝玉） |
| 把 Markdown 排成公众号图文，预览主题或推送到草稿箱 | [小互的公众号排版技能](skills/xiaohu-wechat-format/README_CN.md) | xiaohuailabs |
| 查中文与英文、数字之间怎样留空格，标点该用全角还是半角 | [《中文文案排版指北》简体版](references/chinese-copywriting-guidelines/README.zh-Hans.md) | Sparanoid 与项目贡献者 |

## 在 Codex 里检查自己的文章

把下面这句话发给 Codex，即可安装本仓库的检查技能。

> 请从 GitHub 仓库 youngting520/chinese-article-skills 安装 skills/zh-article-preflight。

安装后，在新对话中附上 Markdown、HTML 文件或文章网址，然后说：

> 用 `$zh-article-preflight` 帮我检查这篇文章。指出具体段落、读者会遇到的问题和建议改法，先别改稿。

例如，一篇录音设备对比文章的「第五问」前，旧稿在桌面上空出了 146 px，在手机上空出了 145 px。检查能定位到这一节。调整后，同一位置的留白分别为 36 px 和 34 px。这组数值只描述当时的字号和主题，检查其他文章时会参照文章本身的排版。

网页检查脚本需要 Node.js、Playwright，以及 Playwright 的 Chromium 或本机 Chrome。只有 Markdown 源码时，也可以先检查标题、强调、符号和链接。公众号稿会分别核对本地预览、复制得到的正文和微信里的实际效果，并注明验到了哪一步。

## 来源与版本

下面是收录时的上游版本。宝玉的条目包含其完整排版技能目录。小互的条目保留上游脚本、模板、主题及说明。《中文文案排版指北》收录简体、繁体和英文三个版本，供查阅。

| 上游快照 | 许可与署名依据 |
| --- | --- |
| [JimLiu/baoyu-skills · bf1ff07](https://github.com/JimLiu/baoyu-skills/tree/bf1ff076e25f8da4a339eb1c8cf03361fea5ea4c/skills/baoyu-format-markdown) | [上游 MIT 许可证](skills/baoyu-format-markdown/LICENSE) |
| [xiaohuailabs/xiaohu-wechat-format · dbddf0f](https://github.com/xiaohuailabs/xiaohu-wechat-format/tree/dbddf0fd9c1189a6f3e0bec1bebb1b0e47e8ddf0) | [上游 README 的 MIT 声明](skills/xiaohu-wechat-format/README.md#license) |
| [sparanoid/chinese-copywriting-guidelines · 2c2d89c](https://github.com/sparanoid/chinese-copywriting-guidelines/tree/2c2d89c8c7cf8c2b96509e58626e73f6bc223347) | [上游 MIT 许可证](references/chinese-copywriting-guidelines/LICENSE) |
