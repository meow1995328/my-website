---
name: "honors-adder"
description: "Adds new certificate images to the honors gallery. Invoke when user says 'add a certificate' or drops a new image into images/honors/."
---

# 荣誉证书添加流程

向 `images/honors/` 目录放入新的证书图片后，按以下步骤把它接进荣誉页。**每次只处理最新上传的那一张**，不要批量扫全部文件。

## 前置约定

- 用户自行在图片中打码（姓名/证书编号/身份证号/二维码），**本技能不负责打码**
- 图片已是 JPEG，尺寸和压缩由用户自己决定
- 文件名格式：`YYYY-MM-DD_单位_证书名[_censored].jpg`（如 `2003-12-09_南湖中园小学_听写优胜奖_censored.jpg`）

## 步骤

### 1. 识别最新图片

```bash
ls -lat images/honors/*.jpg | head -1
```

用 Read 工具读这张图，识别：
- 证书正式名称（写进 `title`）
- 颁发日期（写进 `date`，格式 `YYYY 年 M 月`）
- 颁发单位（写进 `school`）
- 分类标签（写进 `categories` 数组，可同时多个）：
  - `primary` / `middle` / `high` / `college` —— 学段
  - `competition` —— 比赛奖项
  - `award` —— 奖状/表扬信
  - `scholarship` —— 奖学金
  - `certification` —— 工作认证/技能证书

同时确认：打码完整、无残留身份证号/证书编号/二维码、文字清晰。

### 2. 写一条简短幽默的简介（desc）

一句话，约 10-15 字，带点自嘲或调侃的语气。例子：
- 计算竞赛 → "小时候是人型计算机"
- 午睡表扬 → "午睡界年度 MVP"
- 听写优胜 → "听写界年度 MVP"

**不要写成官方口吻的奖状描述**，要像朋友聊天。

### 3. 追加进 honorsData 数组

编辑 `about-honors.html` 中 `const honorsData = [...]`，按**时间正序**插入新条目（最早的在前，最新的在最后）：

```js
{
    id: N,                              // 现有最大 id + 1
    categories: ['primary', 'award'],
    title: '听写优胜奖',
    date: '2003 年 12 月',
    school: '南湖中园小学',
    desc: '听写界年度 MVP',
    image: 'images/honors/2003-12-09_南湖中园小学_听写优胜奖_censored.jpg'
}
```

### 4. 刷新 28 页缓存版本号

全局替换 `css/style.css?v=旧版本` 和 `js/script.js?v=旧版本`，新版本号格式 `YYYYMMDDX`（日期 + a/b/c...）。用 Python 脚本批量替换，**不要用 sed -i**（macOS 下会产生冗余文件）：

```python
import glob
old, new = '?v=旧版本', '?v=新版本'
for f in glob.glob('*.html'):
    s = open(f, encoding='utf-8').read()
    n = s.replace(old, new)
    if n != s:
        open(f, 'w', encoding='utf-8').write(n)
# 校验无残留
assert not any('旧版本' in open(f).read() for f in glob.glob('*.html'))
```

### 5. 截图验证

```bash
python3 -m http.server 81XX --bind 127.0.0.1 &
sleep 1
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless=new --disable-gpu --hide-scrollbars \
  --window-size=1440,1000 --virtual-time-budget=4000 \
  --screenshot=/tmp/honor-Ncards.png http://127.0.0.1:81XX/about-honors.html
```

用 Read 工具读截图，检查：
- N 张卡片全部渲染、图片完整无裁切
- 三列布局填满、标题/时间/简介居中
- 无横向溢出（scrollWidth = 1440）

验证完毕后关掉后台服务。

### 6. 告知用户

简洁列出新增证书的**标题 / 时间 / 简介 / 分类**，以及当前总数。简介如果有更好的措辞可提建议让用户选择。

## 触发词

加奖状、加证书、honors、荣誉证书、新增奖状、第 N 张奖状、add certificate
