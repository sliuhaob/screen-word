# 屏幕取词

Windows 离线屏幕取词与英汉查词工具。

[下载屏幕取词 v1.2.3 · Windows x64](https://github.com/sliuhaob/screen-word/releases/download/v1.2.3/screen-word-v1.2.3-windows-x64.zip) · [版本说明和校验值](https://github.com/sliuhaob/screen-word/releases/tag/v1.2.3)

按下取词键，程序识别当前屏幕，并在英文单词旁显示可点击的词框。可用于游戏字幕、网页和文档，也可在主界面直接输入单词或词组。

## v1.2.3 更新

- 内置 [ECDICT Revised v0.3.2](https://github.com/sliuhaob/ecdict-revised/releases/tag/v0.3.2)。与上一公开版相比，修订了 14,573 个词头的中文释义，保留全部 819,022 个词头。
- `bicker` 的口角和流水声可以分别查看。`shotgun` 分为 10 个义项，`proactive` 区分主动行事、提前防范和心理学含义。修复 `constructor` 等词的查询。
- 同一次取词已显示的单词或词组会一直保留。后续识别只追加结果，原位置出现其他拼法时用小标签补充，避免 `batter`、`as good as dead` 等已出现的结果消失。

## 词形切换与快速识别

- 支持 60,506 个名词词组复数。`balloon flowers` 可整组查到“桔梗”，也可以切换到 `balloon flower`。
- 搜索或点取 `happily`、`running`，可切换到 `happy`、`run`。`leaves` 可选名词 `leaf` 或动词 `leave`。原词形的独立释义仍可查看。
- 优先通过 Windows 英文 OCR 显示首批可点击的词框，内置模型继续补识别，保留已打开的释义和 `as good as dead` 等词组。未安装系统英文 OCR 时自动使用内置模型。

## 下载

解压 `screen-word-v1.2.3-windows-x64.zip`，退出正在运行的旧版，双击 `screen-word-v1.2.3-windows-x64.exe`。词库和识别模型已内置。

## 使用

1. 点击“启用取词”，回到需要查词的窗口。
2. 按取词键，点击单词或词组查看中文释义。
3. 按 Esc 或再次按取词键退出浮层。

默认取词键是鼠标后退侧键，可改为其他鼠标键或键盘快捷键。主界面支持直接搜索查词。释义窗口支持修改识别文字，以及切换原词形、形容词原形、名词单数和动词原形。

如果鼠标侧键只在某个游戏里失效，请检查游戏、启动器和屏幕取词是否以相同权限运行。建议优先用普通权限启动它们。

OBS 录制浮层时使用“显示器采集”。将它放在来源列表上方，或隐藏覆盖它的游戏、窗口采集来源。

## 功能

- 同一次取词中保留已显示的单词和词组，后续结果逐批追加。相同位置的另一种拼法可点小标签查看。
- 支持名词单复数、动词原形、副词对应形容词的切换。
- 内置 ECDICT Revised 词库，支持多义项和输入提示。
- 本地识别与查词，启动时默认暂停取词。

识别效果受字体、分辨率和背景影响。画面文字变化后，重新按键取词。

## 开发

Windows 10/11 x64，Node.js 24 或以上。

```powershell
npm ci
npm start
```

```powershell
npm test
npm run build
npm run test:app
npm run verify
```

构建输出位于 `dist/`。`node scripts/build.cjs --dir` 仅生成解包目录。鼠标键和快速识别辅助程序由系统的 C# 编译器自动构建，后者引用 Windows 自带的 WinMetadata。

## 来源与许可

应用源码采用 [MIT](LICENSE)。词库来自 [ECDICT Revised](https://github.com/sliuhaob/ecdict-revised)，基础 ECDICT 内容采用 MIT，中文修订采用 CC BY-SA 4.0。识别使用 Tesseract.js。

详见 [第三方声明](THIRD_PARTY_NOTICES.md) 和 [词库说明](resources/NOTICE.md)。
