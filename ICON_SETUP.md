# TabBar 图标准备说明

## 📌 需要的图标

小程序需要以下6个图标文件（PNG格式，建议尺寸 81x81px）：

### 清单 Tab
- `miniprogram/images/icons/list.png` - 未选中状态（灰色）
- `miniprogram/images/icons/list-active.png` - 选中状态（粉色）

### 添加 Tab
- `miniprogram/images/icons/add.png` - 未选中状态（灰色）
- `miniprogram/images/icons/add-active.png` - 选中状态（粉色）

### 管理 Tab
- `miniprogram/images/icons/manage.png` - 未选中状态（灰色）
- `miniprogram/images/icons/manage-active.png` - 选中状态（粉色）

## 🎨 图标设计规范

### 颜色
- **未选中**：#999999（灰色）
- **选中**：#FF6B9D（粉色）

### 尺寸
- 推荐：81x81px（适配各种设备）
- 最小：40x40px
- 格式：PNG（透明背景）

### 风格
- 线条粗细：2-3px
- 圆角：适度圆润
- 风格：简约、可爱、少女感

## 🚀 快速解决方案

### 方案一：使用在线图标库（推荐）

1. 访问 [iconfont.cn](https://www.iconfont.cn/)
2. 搜索关键词：
   - "清单" 或 "list"
   - "添加" 或 "add" 或 "plus"
   - "设置" 或 "setting" 或 "manage"
3. 下载PNG格式，分别导出灰色和粉色版本
4. 放到 `miniprogram/images/icons/` 目录

### 方案二：使用 Emoji（临时方案）

如果暂时没有图标，可以修改 `app.json`，使用文字代替：

```json
{
  "tabBar": {
    "color": "#999999",
    "selectedColor": "#FF6B9D",
    "backgroundColor": "#FFFFFF",
    "list": [
      {
        "pagePath": "pages/index/index",
        "text": "📋 清单"
      },
      {
        "pagePath": "pages/add-item/add-item",
        "text": "➕ 添加"
      },
      {
        "pagePath": "pages/list-manage/list-manage",
        "text": "⚙️ 管理"
      }
    ]
  }
}
```

### 方案三：使用简单的Base64图标

创建简单的纯色圆形图标（代码方式）：

1. 在开发者工具中临时隐藏 tabBar 图标错误
2. 后续补充图标文件

## 📁 目录结构

```
miniprogram/
└── images/
    └── icons/
        ├── list.png
        ├── list-active.png
        ├── add.png
        ├── add-active.png
        ├── manage.png
        └── manage-active.png
```

## 🛠️ 图标制作工具推荐

### 在线工具
- [iconfont 阿里图标库](https://www.iconfont.cn/)
- [Flaticon](https://www.flaticon.com/)
- [IconScout](https://iconscout.com/)

### 设计软件
- Figma（免费、在线）
- Sketch（Mac）
- Adobe Illustrator

### 图标处理
- TinyPNG（压缩图片）
- ImageOptim（Mac图片优化）

## ⚠️ 注意事项

1. **文件命名**：必须完全匹配 app.json 中的路径
2. **文件大小**：每个图标建议不超过 50KB
3. **透明背景**：确保PNG有透明背景
4. **颜色准确**：使用色值 #999999 和 #FF6B9D

## 🎯 推荐图标风格参考

### 清单图标
- ☑️ 复选框列表
- 📋 剪贴板
- 📝 记事本

### 添加图标
- ➕ 加号
- ✨ 星星加号
- 🎀 礼物盒打开

### 管理图标
- ⚙️ 齿轮
- 📁 文件夹
- 🔧 扳手

---

**完成图标准备后，删除此文件即可。**
