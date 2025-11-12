# Mobile UI Guide

## Mobile Layout Structure

```
┌─────────────────────────────────────┐
│  Top Toolbar (Compact)              │
│  [Debug] [Language]                 │
├─────────────────────────────────────┤
│                                     │
│                                     │
│         3D Canvas Area              │
│      (Touch-enabled)                │
│                                     │
│                                     │
│                                     │
├─────────────────────────────────────┤
│  Bottom Navigation Bar              │
│  [Colors][Textures][Settings][🎲]  │
└─────────────────────────────────────┘
```

## Bottom Navigation Tabs

### 1. Colors Tab 🎨
```
When tapped, slides up:
┌─────────────────────────────────────┐
│  Choose Color                    [X]│
├─────────────────────────────────────┤
│  ┌───┬───┬───┬───┬───┐             │
│  │ ⬜ │ ⬜ │ 🟫 │ 🟫 │ 🟫 │             │
│  └───┴───┴───┴───┴───┘             │
│  ┌───┬───┬───┬───┬───┐             │
│  │ ⬛ │ 🔴 │ 🔵 │   │   │             │
│  └───┴───┴───┴───┴───┘             │
└─────────────────────────────────────┘
```
- 10 color swatches in 5x2 grid
- Tap color → applies to floor → panel closes
- Selected color has ring highlight

### 2. Textures Tab 🖼️
```
When tapped, slides up:
┌─────────────────────────────────────┐
│  Choose Texture                  [X]│
├─────────────────────────────────────┤
│  ┌─────────────┬─────────────┐     │
│  │ Wood Grain 1│ Wood Grain 2│     │
│  │  [preview]  │  [preview]  │     │
│  └─────────────┴─────────────┘     │
│  ┌─────────────┬─────────────┐     │
│  │ Wood Grain 3│ Wood Grain 4│     │
│  │  [preview]  │  [preview]  │     │
│  └─────────────┴─────────────┘     │
│  ... (scrollable)                   │
└─────────────────────────────────────┘
```
- 21 wood textures in 2-column grid
- Scrollable panel (max 60vh)
- Tap texture → applies to floor → panel closes
- Selected texture has border highlight
- Lazy loading for performance

### 3. Settings Tab ⚙️
```
When tapped, slides up:
┌─────────────────────────────────────┐
│  Settings                        [X]│
├─────────────────────────────────────┤
│  ┌─────────────────────────────┐   │
│  │ Auto Rotate          [On]   │   │
│  └─────────────────────────────┘   │
│  ┌─────────────────────────────┐   │
│  │ Debug Panel          [Off]  │   │
│  └─────────────────────────────┘   │
│  ┌─────────────────────────────┐   │
│  │ 💾 Save Current Texture     │   │
│  └─────────────────────────────┘   │
└─────────────────────────────────────┘
```
- Toggle auto-rotate on/off
- Toggle debug panel visibility
- Save current texture button
- Each setting in rounded card

### 4. Random Button 🎲
- No panel - instant action
- Randomizes floor with:
  - Random color from palette
  - Either solid color OR
  - Color + 3-4 random textures
- Provides instant visual feedback

## Responsive Breakpoints

### Mobile (< 768px)
- Bottom navigation visible
- Slide-up panels for all controls
- Compact top toolbar
- Full-screen 3D canvas
- Desktop sidebars hidden

### Tablet (768px - 1024px)
- Bottom navigation visible
- Some desktop features appear
- Larger touch targets
- Optimized spacing

### Desktop (> 1024px)
- Traditional sidebar layout
- Bottom navigation hidden
- Full feature set in sidebars
- Larger workspace

## Touch Gestures on 3D Canvas

```
Gesture          Action
─────────────────────────────────
One finger drag  → Rotate camera
Two finger drag  → Pan camera
Pinch           → Zoom in/out
Double tap      → (No action - removed)
```

## Loading States

### Initial Load
```
┌─────────────────────────────────────┐
│                                     │
│         ⏳ Loading spinner          │
│      Loading 3D Model...            │
│                                     │
└─────────────────────────────────────┘
```
- Appears over canvas
- Semi-transparent backdrop
- Animated spinner
- Disappears when model loads

### Texture Loading
- Thumbnails load lazily
- Failed images show dimmed
- No blocking of UI

## Panel Animations

### Slide Up
```
Duration: 300ms
Easing: ease-out
Transform: translateY(100%) → translateY(0)
```

### Slide Down (Close)
```
Duration: 300ms
Easing: ease-out
Transform: translateY(0) → translateY(100%)
```

### Overlay
```
Opacity: 0 → 0.5
Background: black
Tap anywhere → closes panel
```

## Color Palette

The mobile color picker includes:
1. White (#ffffff)
2. Off-white (#f5f5f5)
3. Light beige (#e5ddd1)
4. Tan (#c4b5a0)
5. Brown (#a78b6e)
6. Dark brown (#6b5448)
7. Dark gray (#333333)
8. Black (#000000)
9. Pink (#ec008c)
10. Blue (#00aaff)

## Accessibility Features

- Minimum touch target: 44x44px
- ARIA labels on all buttons
- Keyboard navigation support
- High contrast mode compatible
- Screen reader friendly
- Safe area insets for notched devices

## Performance Optimizations

1. **Model Preloading**: Both 3D models preload on app start
2. **Lazy Images**: Texture thumbnails load on-demand
3. **Debounced Gestures**: Touch events optimized
4. **Efficient Re-renders**: State changes isolated
5. **CSS Transforms**: Hardware-accelerated animations

## User Flow Example

```
1. User opens app on iPhone
   ↓
2. Loading spinner appears
   ↓
3. 3D model loads, spinner disappears
   ↓
4. User sees 3D room with bottom nav
   ↓
5. User taps "Colors" tab
   ↓
6. Color panel slides up from bottom
   ↓
7. User taps a brown color
   ↓
8. Floor changes to brown
   ↓
9. Panel automatically closes
   ↓
10. User sees updated 3D room
    ↓
11. User taps "Textures" tab
    ↓
12. Texture panel slides up
    ↓
13. User scrolls and taps "Wood Grain 5"
    ↓
14. Texture applies to floor
    ↓
15. Panel closes
    ↓
16. User rotates 3D view with finger
    ↓
17. User taps "Random" button
    ↓
18. Floor instantly changes to random style
    ↓
19. User is happy! 🎉
```

## Tips for Best Experience

1. **Portrait Mode**: Recommended for mobile phones
2. **Landscape Mode**: Better for tablets
3. **Lighting**: Use in well-lit environment for best 3D view
4. **Network**: WiFi recommended for initial model load
5. **Browser**: Use latest Safari (iOS) or Chrome (Android)
6. **Gestures**: Use two fingers for smooth camera control
