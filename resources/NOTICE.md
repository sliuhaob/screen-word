# 离线词库 v0.3.2

内置 [ECDICT Revised v0.3.2](https://github.com/sliuhaob/ecdict-revised/releases/tag/v0.3.2)。与公开版 v0.3.0 相比，14,573 个词头的中文释义有修订。bicker 的口角与流水声分别显示，shotgun 有 10 个可选义项，proactive 区分主动行事、提前防范和心理学含义。

共 819,022 个词头、64,828 条别名、125,767 条带类型的词形关系。保留 17,436 个动词词形，另用空列表标识 constructor 没有动词变形。全库采用自动筛查和重点校订，可能有遗漏或误判。

SQLite SHA-256  c967057cde3a616b9870957b10e0cc8be3b9b5605ddf4fd8f7f39df5964e7832

词形表 SHA-256  57cabe96d75a6b7fadcc191ccb8adc359d8c925176c574138e75bfde6263ee39

- **Qwen**，[Qwen3-4B-Instruct-2507](https://huggingface.co/Qwen/Qwen3-4B-Instruct-2507)。仅用于本地辅助筛选疑似合并的义项。程序未内置该模型。

- **BAAI**，[bge-small-zh-v1.5](https://huggingface.co/BAAI/bge-small-zh-v1.5)。仅在本地筛查时辅助比较释义，程序未内置该模型。
- **Francis Bond 和 Shan Wang**，[Chinese Open WordNet](https://bond-lab.github.io/cow/)，2013–2014。用于辅助辨认同义词，见 COW-LICENSE.txt。
- **LemmInflect**，[词形数据](https://github.com/bjascob/LemmInflect)，0.2.4。仅在本地构建时参考词形表，见 LEMMINFLECT-LICENSE.txt。
- **ECDICT / Linwei**：[skywind3000/ECDICT](https://github.com/skywind3000/ECDICT)，MIT，见 `ECDICT-LICENSE.txt`。
- **ECDICT Revised contributors**：中文释义修订、补充及词形说明，CC BY-SA 4.0，见 `ECDICT-CORRECTIONS-LICENSE.txt`。
- **Open English WordNet contributors**：[English WordNet](https://github.com/globalwordnet/english-wordnet)，CC BY 4.0，用于部分词义参照。
- **Princeton University**：WordNet 3.0，Copyright 2006，见 `WORDNET-LICENSE.txt`。
- **Wiktionary contributors**：CC BY-SA。参考条目 [Eric](https://en.wiktionary.org/w/index.php?title=Eric&oldid=92414193)、[we'd](https://en.wiktionary.org/w/index.php?title=we%27d&oldid=88230133)、[emptive](https://en.wiktionary.org/w/index.php?title=emptive&oldid=75847513)、[swaggy](https://en.wiktionary.org/wiki/swaggy)，贡献者见页面历史。
- **Wikipedia contributors**：CC BY-SA 4.0，条目链接和署名见 `ECDICT-SUPPLEMENT-SOURCES.json`。
- **MDN contributors**：[HTTPS](https://developer.mozilla.org/en-US/docs/Glossary/HTTPS)，CC BY-SA。
- **Robyn Speer**：[wordfreq](https://github.com/rspeer/wordfreq)，数据 CC BY-SA 4.0、代码 Apache-2.0，用于词汇审核范围选择。

本应用使用上述词库，中文修订说明及来源索引随附。CC BY-SA 4.0 与 CC BY 4.0 全文位于 `licenses/`。
