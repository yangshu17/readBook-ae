# 图片资源说明

## 📁 需要的图片文件

### 必需图片
1. **empty.png** - 空状态占位图
   - 尺寸：240x240px
   - 用途：空列表、空搜索结果
   - 建议：可爱的猫咪插画或空盒子图标

2. **placeholder.png** - 商品默认图
   - 尺寸：300x300px
   - 用途：未上传图片时的占位
   - 建议：灰色背景 + 图片图标

### 已有图片
- `icons/` 目录：项目原有的图标文件
- `ai_example1.png` / `ai_example2.png`：示例图片（可删除）

## 🎨 临时解决方案

如果暂时没有这些图片，有以下方案：

### 方案1：在线占位图（推荐）
修改代码中的图片路径为在线地址：
```javascript
// 例如在 WXML 中
<image src="https://via.placeholder.com/240x240/FFE6F0/FF6B9D?text=Empty" />
```

### 方案2：使用纯色
创建简单的纯色图片：
- empty.png：240x240，粉色背景 (#FFE6F0)
- placeholder.png：300x300，灰色背景 (#F5F5F5)

### 方案3：注释图片代码
临时注释掉空状态的图片显示，只保留文字提示。

## 🖼️ 图片制作工具

### 在线工具
- [Canva](https://www.canva.com/) - 在线设计
- [Figma](https://www.figma.com/) - 专业设计工具
- [Remove.bg](https://www.remove.bg/) - 去除背景

### 免费图片资源
- [Undraw](https://undraw.co/) - 免费插画
- [Freepik](https://www.freepik.com/) - 免费矢量图
- [Pexels](https://www.pexels.com/) - 免费图片

## 📐 设计规范

### 色彩
- 主色：#FF6B9D（小红书粉）
- 辅色：#FFE6F0（浅粉）
- 灰色：#F5F5F5（背景灰）

### 风格
- 可爱、少女系
- 圆润的线条
- 温柔的配色
- 简约清新

---

**注：图片准备好后，删除此说明文件即可。**
