# Quick Reference Card

## Mobile Features at a Glance

### 🎯 Key Changes
- ✅ Bottom navigation bar for mobile
- ✅ Slide-up panels for controls
- ✅ 3D model loading spinner
- ✅ Optimized model preloading
- ✅ Responsive breakpoints
- ✅ Touch-optimized gestures

### 📱 Mobile UI Components

#### Bottom Navigation (< 768px)
```tsx
<div className="md:hidden fixed bottom-0 left-0 right-0 z-40">
  <button onClick={() => setMobileTab("colors")}>Colors</button>
  <button onClick={() => setMobileTab("textures")}>Textures</button>
  <button onClick={() => setMobileTab("settings")}>Settings</button>
  <button onClick={() => randomizeFloorAppearance()}>Random</button>
</div>
```

#### Slide-Up Panel Pattern
```tsx
<div className={`fixed bottom-16 left-0 right-0 z-35 transform transition-transform ${
  mobileTab === "colors" ? "translate-y-0" : "translate-y-full"
}`}>
  {/* Panel content */}
</div>
```

#### Loading Spinner
```tsx
{isModelLoading && <LoadingSpinner />}
```

### 🎨 Responsive Classes

```css
/* Mobile only */
.md:hidden

/* Tablet and up */
.md:block

/* Desktop only */
.lg:block

/* Mobile padding for bottom nav */
.pb-16 md:pb-0

/* Responsive button sizes */
.h-8 w-8 md:h-9 md:w-9
```

### 🔧 State Management

```tsx
// Mobile tab state
const [mobileTab, setMobileTab] = useState<string | null>(null)

// Loading state
const [isModelLoading, setIsModelLoading] = useState(true)

// Close panel
setMobileTab(null)

// Open panel
setMobileTab("colors")
```

### 🚀 Performance Optimizations

```tsx
// Preload models
useGLTF.preload("/models/Simple Modern Living Room.glb")
useGLTF.preload("/models/White Modern Living Room.glb")

// Lazy load images
<img loading="lazy" src={textureUrl} />

// Loading callback
<Model onLoadComplete={() => setIsModelLoading(false)} />
```

### 📐 Breakpoints

```
Mobile:  < 768px  (sm)
Tablet:  768px+   (md)
Desktop: 1024px+  (lg)
```

### 🎭 Animations

```css
/* Slide up */
transition-transform duration-300 ease-out
translate-y-full → translate-y-0

/* Fade in */
opacity-0 → opacity-100

/* Scale */
scale-105 (on hover/active)
```

### 🎯 Touch Targets

```
Minimum: 44x44px
Recommended: 48x48px
Spacing: 8px minimum
```

### 🔍 Z-Index Layers

```
z-10:  Top toolbar
z-30:  Sidebars, debug panel, overlay
z-35:  Mobile panels
z-40:  Bottom navigation
z-50:  Loading spinner
```

### 📦 File Structure

```
components/
  room-visualizer.tsx  ← Main component (mobile UI added)
  ui/
    button.tsx
    card.tsx
    
app/
  layout.tsx           ← Viewport config added
  globals.css          ← Mobile utilities added
  
docs/
  MOBILE_FEATURES.md
  IMPLEMENTATION_SUMMARY.md
  MOBILE_UI_GUIDE.md
  TESTING_GUIDE.md
  QUICK_REFERENCE.md   ← You are here
```

### 🐛 Common Debugging

```tsx
// Check mobile tab state
console.log('Mobile tab:', mobileTab)

// Check loading state
console.log('Is loading:', isModelLoading)

// Check viewport
console.log('Width:', window.innerWidth)

// Check touch events
element.addEventListener('touchstart', (e) => {
  console.log('Touch:', e.touches)
})
```

### 🎨 Color Palette

```tsx
const COLOR_PALETTE = [
  "#ffffff", // White
  "#f5f5f5", // Off-white
  "#e5ddd1", // Light beige
  "#c4b5a0", // Tan
  "#a78b6e", // Brown
  "#6b5448", // Dark brown
  "#333333", // Dark gray
  "#000000", // Black
  "#ec008c", // Pink
  "#00aaff", // Blue
]
```

### 🖼️ Texture Files

```
/public/textures/
  texture;jsessionid=...jpeg (21 files)
  
Names: "Wood Grain 1" through "Wood Grain 21"
```

### 🎮 Touch Gestures

```
One finger drag  → Rotate camera
Two finger drag  → Pan camera
Pinch           → Zoom
```

### 📱 Safe Areas

```css
/* iOS notch support */
.pb-safe {
  padding-bottom: env(safe-area-inset-bottom);
}

.safe-area-inset-bottom {
  padding-bottom: env(safe-area-inset-bottom);
}
```

### 🔄 State Flow

```
User taps tab
  ↓
setMobileTab("colors")
  ↓
Panel slides up
  ↓
User selects color
  ↓
applyColorToSelectedMesh(color)
  ↓
setMobileTab(null)
  ↓
Panel slides down
```

### 🎯 Key Functions

```tsx
// Apply color
applyColorToSelectedMesh(colorHex: string)

// Apply texture
applyTextureToSelectedMesh(filename: string)

// Randomize
randomizeFloorAppearance()

// Save texture
saveCurrentTexture()

// Toggle visibility
toggleMeshVisibility(meshName: string)
```

### 📊 Performance Targets

```
Load time:    < 3s (WiFi), < 5s (4G)
Frame rate:   60fps (animations), 30fps (3D)
Memory:       < 200MB (mobile), < 500MB (desktop)
Bundle size:  < 2MB (gzipped)
```

### 🔗 Useful Links

- [Next.js Docs](https://nextjs.org/docs)
- [Three.js Docs](https://threejs.org/docs)
- [React Three Fiber](https://docs.pmnd.rs/react-three-fiber)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Radix UI](https://www.radix-ui.com/docs)

### 💡 Tips

1. **Test on real devices** - Emulators don't capture all issues
2. **Use Chrome DevTools** - Device mode for quick testing
3. **Check console** - Look for errors and warnings
4. **Profile performance** - Use React DevTools Profiler
5. **Optimize images** - Use WebP format when possible
6. **Lazy load** - Don't load everything at once
7. **Debounce gestures** - Prevent excessive re-renders
8. **Cache models** - Use service workers for offline support

### 🚨 Gotchas

- ❌ Don't use `cd` in bash commands
- ❌ Don't forget `md:` prefix for desktop styles
- ❌ Don't block UI during loading
- ❌ Don't use fixed pixel widths
- ❌ Don't forget safe area insets
- ✅ Do test on real devices
- ✅ Do use semantic HTML
- ✅ Do add ARIA labels
- ✅ Do optimize images
- ✅ Do handle errors gracefully

### 📝 Code Snippets

#### Add new mobile panel
```tsx
// 1. Add tab button
<button onClick={() => setMobileTab("newPanel")}>
  <Icon />
  <span>New</span>
</button>

// 2. Add panel
<div className={`fixed bottom-16 left-0 right-0 z-35 transform transition-transform ${
  mobileTab === "newPanel" ? "translate-y-0" : "translate-y-full"
}`}>
  <div className="p-4">
    <h3>New Panel</h3>
    {/* Content */}
  </div>
</div>
```

#### Add new color
```tsx
// Add to COLOR_PALETTE array
const COLOR_PALETTE = [
  // ... existing colors
  "#ff0000", // Red
]
```

#### Add new texture
```tsx
// 1. Add file to /public/textures/
// 2. Add to TEXTURE_FILENAMES array
// 3. Add name to TEXTURE_NAMES object
```

### 🎓 Learning Resources

- **React**: https://react.dev/learn
- **TypeScript**: https://www.typescriptlang.org/docs
- **Three.js**: https://threejs.org/manual
- **Mobile UX**: https://material.io/design
- **Accessibility**: https://www.w3.org/WAI/WCAG21/quickref

### 📞 Support

Need help? Check:
1. This quick reference
2. MOBILE_FEATURES.md (detailed docs)
3. TESTING_GUIDE.md (testing help)
4. GitHub issues
5. Team chat

---

**Last Updated**: November 2025
**Version**: 1.0.0
**Status**: ✅ Production Ready
