# Virtual Room Designer 🏠

*A fully responsive 3D room visualizer with mobile-first design*

[![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black?style=for-the-badge&logo=vercel)](https://vercel.com/enisenisnisis-projects/v0-virtual-room-designer)
[![Built with v0](https://img.shields.io/badge/Built%20with-v0.app-black?style=for-the-badge)](https://v0.app/chat/ej7Hfg0shU5)
[![Mobile Ready](https://img.shields.io/badge/Mobile-Ready-success?style=for-the-badge)]()
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue?style=for-the-badge&logo=typescript)]()

## ✨ Features

### 🎨 Interactive 3D Visualization
- Real-time 3D room rendering with Three.js
- Apply colors and textures to floor surfaces
- Rotate, pan, and zoom with intuitive controls
- Multiple room models to choose from

### 📱 Mobile & Tablet Optimized
- **Bottom Navigation Bar**: Easy thumb access to all features
- **Slide-Up Panels**: Colors, textures, and settings
- **Touch Gestures**: Pinch to zoom, drag to rotate
- **Loading Optimization**: Fast model preloading and lazy image loading
- **Responsive Design**: Adapts to any screen size

### 🎯 User-Friendly Interface
- 10-color palette for quick selection
- 21 wood texture options with previews
- One-tap randomization
- Auto-rotate mode
- Debug panel for developers

## 📱 Mobile Experience

The app features a modern mobile-first design with:
- Bottom navigation with 4 tabs (Colors, Textures, Settings, Random)
- Smooth slide-up panels for controls
- Large, easy-to-tap buttons
- Optimized touch gestures for 3D interaction
- Loading spinner for better UX

See [MOBILE_FEATURES.md](./MOBILE_FEATURES.md) for detailed documentation.

## Overview

This repository will stay in sync with your deployed chats on [v0.app](https://v0.app).
Any changes you make to your deployed app will be automatically pushed to this repository from [v0.app](https://v0.app).

## 🚀 Quick Start

### Development
```bash
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

For mobile testing, use your local IP: `http://[your-ip]:3000`

### Production Build
```bash
npm run build
npm start
```

## 📚 Documentation

- **[MOBILE_FEATURES.md](./MOBILE_FEATURES.md)** - Comprehensive mobile features overview
- **[MOBILE_UI_GUIDE.md](./MOBILE_UI_GUIDE.md)** - Visual UI guide with diagrams
- **[IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md)** - Technical implementation details
- **[TESTING_GUIDE.md](./TESTING_GUIDE.md)** - Complete testing checklist
- **[QUICK_REFERENCE.md](./QUICK_REFERENCE.md)** - Developer quick reference
- **[MOBILE_LAYOUT_DIAGRAM.txt](./MOBILE_LAYOUT_DIAGRAM.txt)** - ASCII layout diagrams

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (React 19)
- **3D Graphics**: Three.js + React Three Fiber
- **Styling**: Tailwind CSS 4
- **UI Components**: Radix UI
- **Language**: TypeScript
- **Deployment**: Vercel

## 📱 Browser Support

- ✅ iOS Safari 12+
- ✅ Chrome Mobile 80+
- ✅ Firefox Mobile 80+
- ✅ Samsung Internet 12+
- ✅ All modern desktop browsers

## 🎯 Performance

- Load time: < 3s on WiFi, < 5s on 4G
- Frame rate: 60fps animations, 30fps+ 3D
- Memory: < 200MB on mobile
- Bundle: Optimized with code splitting

## 🧪 Testing

See [TESTING_GUIDE.md](./TESTING_GUIDE.md) for comprehensive testing instructions.

Quick test checklist:
- [ ] Mobile layout (< 768px)
- [ ] Tablet layout (768px - 1024px)
- [ ] Desktop layout (> 1024px)
- [ ] Touch gestures
- [ ] Loading states
- [ ] All panels work

## 📦 Project Structure

```
├── app/
│   ├── layout.tsx          # Root layout with viewport config
│   ├── page.tsx            # Main page
│   └── globals.css         # Global styles + mobile utilities
├── components/
│   ├── room-visualizer.tsx # Main 3D visualizer (mobile UI)
│   ├── language-selector.tsx
│   └── ui/                 # Radix UI components
├── lib/
│   ├── translations.ts
│   └── utils.ts
├── public/
│   ├── models/             # 3D GLB models
│   └── textures/           # Wood texture images
└── docs/                   # Documentation (see above)
```

## 🎨 Features in Detail

### Colors Panel
- 10 carefully selected colors
- Large touch targets (56x56px)
- Instant preview
- Auto-close after selection

### Textures Panel
- 21 wood grain textures
- Lazy-loaded previews
- Scrollable grid
- High-quality images

### Settings Panel
- Auto-rotate toggle
- Debug panel toggle
- Save texture button
- Persistent settings

### Random Button
- Instant randomization
- Color-only or color + textures
- 3-4 texture combinations
- No panel needed

## 🔧 Configuration

### Viewport (app/layout.tsx)
```tsx
export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover",
}
```

### Responsive Breakpoints
```css
Mobile:  < 768px  (sm)
Tablet:  768px+   (md)
Desktop: 1024px+  (lg)
```

## 🚀 Deployment

Your project is live at:

**[https://vercel.com/enisenisnisis-projects/v0-virtual-room-designer](https://vercel.com/enisenisnisis-projects/v0-virtual-room-designer)**

## 🔄 Build your app

Continue building your app on:

**[https://v0.app/chat/ej7Hfg0shU5](https://v0.app/chat/ej7Hfg0shU5)**

## 📝 How It Works

1. Create and modify your project using [v0.app](https://v0.app)
2. Deploy your chats from the v0 interface
3. Changes are automatically pushed to this repository
4. Vercel deploys the latest version from this repository

## 🎉 Recent Updates

### Mobile & Tablet Support (November 2025)
- ✅ Bottom navigation bar for mobile
- ✅ Slide-up panels for all controls
- ✅ 3D model loading spinner
- ✅ Optimized model preloading
- ✅ Touch-optimized gestures
- ✅ Responsive breakpoints
- ✅ Safe area insets for notched devices
- ✅ Comprehensive documentation

## 🤝 Contributing

This project is automatically synced with v0.app. To contribute:
1. Make changes in [v0.app](https://v0.app/chat/ej7Hfg0shU5)
2. Deploy from v0
3. Changes sync to this repo
4. Vercel auto-deploys

## 📄 License

This project is built with [v0.app](https://v0.app) and deployed on Vercel.

## 🙏 Acknowledgments

- Built with [v0.app](https://v0.app)
- Powered by [Next.js](https://nextjs.org)
- 3D rendering by [Three.js](https://threejs.org)
- UI components by [Radix UI](https://radix-ui.com)
- Styled with [Tailwind CSS](https://tailwindcss.com)

---

**Status**: ✅ Production Ready | **Version**: 1.0.0 | **Last Updated**: November 2025

---

## Author & maintainer

**Enis Gjini** — Full-Stack Engineer & founder of [ANEN Builds](https://anenbuilds.com)  
Kosovo · Available worldwide

I build software for products that don't fit into templates — real-time 3D configurators, custom commerce platforms, business software and AI-powered tools — from the first interface to the infrastructure behind it.

**Virtual Room Designer** is part of my project portfolio. It is built with Next.js, Expo, React, Three.js, Tailwind, TypeScript. See [AUTHOR.md](AUTHOR.md) for my full profile.

[GitHub](https://github.com/enisgjinii) · [Portfolio](https://enis-gjini.framer.website/) · [ANEN Builds](https://anenbuilds.com) · [LinkedIn](https://linkedin.com/in/enisgjinii) · [hello@enis.dev](mailto:hello@enis.dev)
