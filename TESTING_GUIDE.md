# Testing Guide for Mobile & Tablet Features

## Quick Start Testing

### Local Development
```bash
npm run dev
```
Then open on your device:
- Desktop: http://localhost:3000
- Mobile: http://[your-ip]:3000 (e.g., http://192.168.1.100:3000)

### Production Build
```bash
npm run build
npm start
```

## Testing Checklist

### ✅ Mobile Phone Testing (< 768px)

#### Layout
- [ ] Bottom navigation bar is visible and fixed at bottom
- [ ] Top toolbar is compact with only essential buttons
- [ ] 3D canvas fills the screen
- [ ] No horizontal scrolling
- [ ] Safe area insets work on notched devices (iPhone X+)

#### Bottom Navigation
- [ ] All 4 tabs are visible: Colors, Textures, Settings, Random
- [ ] Active tab highlights correctly
- [ ] Tab icons are clear and recognizable
- [ ] Tab labels are readable

#### Colors Panel
- [ ] Tapping "Colors" tab opens the panel
- [ ] Panel slides up smoothly (300ms animation)
- [ ] 10 color swatches are visible in 5x2 grid
- [ ] Colors are large enough to tap (14x14 minimum)
- [ ] Tapping a color applies it to the floor
- [ ] Panel closes automatically after selection
- [ ] Selected color shows ring highlight
- [ ] Close button (X) works
- [ ] Tapping overlay closes panel

#### Textures Panel
- [ ] Tapping "Textures" tab opens the panel
- [ ] Panel slides up smoothly
- [ ] Textures display in 2-column grid
- [ ] Panel is scrollable
- [ ] Texture images load (lazy loading)
- [ ] Texture names are readable
- [ ] Tapping a texture applies it to the floor
- [ ] Panel closes automatically after selection
- [ ] Selected texture shows border highlight
- [ ] Close button works
- [ ] Tapping overlay closes panel

#### Settings Panel
- [ ] Tapping "Settings" tab opens the panel
- [ ] Panel slides up smoothly
- [ ] Auto Rotate toggle works
- [ ] Debug Panel toggle works
- [ ] Save Texture button works
- [ ] Settings are clearly labeled
- [ ] Close button works
- [ ] Tapping overlay closes panel

#### Random Button
- [ ] Tapping "Random" randomizes floor immediately
- [ ] No panel opens (instant action)
- [ ] Visual feedback is immediate
- [ ] Can tap multiple times for different results

#### 3D Canvas Interactions
- [ ] One finger drag rotates camera
- [ ] Two finger drag pans camera
- [ ] Pinch gesture zooms in/out
- [ ] Camera movements are smooth
- [ ] Camera doesn't go below floor
- [ ] No accidental page scrolling during gestures

#### Loading States
- [ ] Loading spinner appears on initial load
- [ ] Spinner is centered and visible
- [ ] "Loading 3D Model..." text is readable
- [ ] Spinner disappears when model loads
- [ ] Texture thumbnails load progressively

#### Performance
- [ ] App loads in < 5 seconds on 4G
- [ ] No lag when opening/closing panels
- [ ] Smooth 60fps animations
- [ ] No memory leaks after extended use
- [ ] Textures load without blocking UI

### ✅ Tablet Testing (768px - 1024px)

#### Layout
- [ ] Bottom navigation is visible
- [ ] More space for 3D canvas
- [ ] Top toolbar has more buttons visible
- [ ] Touch targets are appropriately sized

#### Panels
- [ ] Panels open to appropriate height
- [ ] Content is well-spaced
- [ ] Grids adjust to larger screen
- [ ] Text is readable at tablet size

#### Interactions
- [ ] All touch gestures work smoothly
- [ ] Buttons are easy to tap
- [ ] No accidental taps

### ✅ Desktop Testing (> 1024px)

#### Layout
- [ ] Traditional sidebar layout appears
- [ ] Bottom navigation is hidden
- [ ] Left sidebar shows room/floor options
- [ ] Right sidebar shows colors/textures
- [ ] All desktop features work as before

#### Functionality
- [ ] No mobile panels appear
- [ ] Desktop controls work normally
- [ ] No regression in existing features

### ✅ Orientation Testing

#### Portrait Mode (Mobile)
- [ ] Layout adjusts correctly
- [ ] Bottom nav remains at bottom
- [ ] 3D canvas fills available space
- [ ] Panels open to appropriate height

#### Landscape Mode (Mobile)
- [ ] Layout adjusts correctly
- [ ] Bottom nav remains accessible
- [ ] 3D canvas uses full width
- [ ] Panels don't cover too much of canvas

#### Tablet Orientations
- [ ] Both orientations work well
- [ ] Content reflows appropriately
- [ ] No layout breaks

### ✅ Browser Testing

#### iOS Safari
- [ ] All features work
- [ ] Gestures are smooth
- [ ] Safe area insets work
- [ ] No webkit-specific issues

#### Chrome Mobile (Android)
- [ ] All features work
- [ ] Gestures are smooth
- [ ] No chrome-specific issues

#### Firefox Mobile
- [ ] All features work
- [ ] Gestures are smooth
- [ ] No firefox-specific issues

#### Samsung Internet
- [ ] All features work
- [ ] Gestures are smooth
- [ ] No samsung-specific issues

### ✅ Accessibility Testing

#### Screen Readers
- [ ] VoiceOver (iOS) reads all elements
- [ ] TalkBack (Android) reads all elements
- [ ] ARIA labels are present
- [ ] Navigation is logical

#### Keyboard Navigation
- [ ] Tab key navigates through elements
- [ ] Enter/Space activates buttons
- [ ] Escape closes panels
- [ ] Focus indicators are visible

#### High Contrast Mode
- [ ] UI is visible in high contrast
- [ ] Colors have sufficient contrast
- [ ] Borders are visible

### ✅ Edge Cases

#### Slow Network
- [ ] Loading spinner appears
- [ ] App doesn't crash
- [ ] Graceful degradation
- [ ] Retry mechanism works

#### No Network
- [ ] Appropriate error message
- [ ] App doesn't crash
- [ ] Cached content works

#### Small Screens (< 375px)
- [ ] Layout doesn't break
- [ ] Text is still readable
- [ ] Buttons are still tappable

#### Large Screens (> 1920px)
- [ ] Layout scales appropriately
- [ ] No excessive whitespace
- [ ] Content is centered

#### Rapid Interactions
- [ ] No race conditions
- [ ] State updates correctly
- [ ] No visual glitches

## Device-Specific Testing

### iPhone Testing
- [ ] iPhone SE (small screen)
- [ ] iPhone 12/13/14 (standard)
- [ ] iPhone 14 Pro Max (large)
- [ ] Safe area insets on notched models

### iPad Testing
- [ ] iPad Mini
- [ ] iPad Air
- [ ] iPad Pro 11"
- [ ] iPad Pro 12.9"

### Android Phone Testing
- [ ] Small phone (< 5.5")
- [ ] Standard phone (5.5" - 6.5")
- [ ] Large phone (> 6.5")

### Android Tablet Testing
- [ ] 7" tablet
- [ ] 10" tablet
- [ ] 12" tablet

## Performance Benchmarks

### Load Time
- Target: < 3 seconds on WiFi
- Target: < 5 seconds on 4G
- Target: < 10 seconds on 3G

### Frame Rate
- Target: 60fps during animations
- Target: 30fps minimum during 3D interactions

### Memory Usage
- Target: < 200MB on mobile
- Target: < 500MB on desktop

## Automated Testing (Future)

### Unit Tests
```bash
npm test
```

### E2E Tests
```bash
npm run test:e2e
```

### Visual Regression Tests
```bash
npm run test:visual
```

## Bug Reporting Template

```markdown
**Device**: iPhone 14 Pro
**OS**: iOS 17.2
**Browser**: Safari 17
**Screen Size**: 393x852

**Steps to Reproduce**:
1. Open app
2. Tap Colors tab
3. Select brown color

**Expected**: Floor changes to brown
**Actual**: Floor stays white

**Screenshots**: [attach]
**Console Errors**: [paste]
```

## Common Issues & Solutions

### Issue: Panels don't slide up
**Solution**: Check z-index values, ensure transform is applied

### Issue: Textures don't load
**Solution**: Check network tab, verify image paths, check CORS

### Issue: Gestures don't work
**Solution**: Check touch-action CSS, verify event listeners

### Issue: Loading spinner doesn't disappear
**Solution**: Check onLoadComplete callback, verify state updates

### Issue: Layout breaks on small screens
**Solution**: Check responsive breakpoints, adjust min-widths

## Performance Profiling

### Chrome DevTools
1. Open DevTools (F12)
2. Go to Performance tab
3. Record interaction
4. Analyze flame graph
5. Look for long tasks (> 50ms)

### React DevTools
1. Install React DevTools extension
2. Go to Profiler tab
3. Record interaction
4. Analyze component renders
5. Optimize unnecessary re-renders

## Deployment Testing

### Staging Environment
- [ ] Deploy to staging
- [ ] Test all features
- [ ] Verify no regressions
- [ ] Check analytics

### Production Environment
- [ ] Deploy to production
- [ ] Smoke test critical paths
- [ ] Monitor error logs
- [ ] Check performance metrics

## Sign-Off Checklist

Before marking as complete:
- [ ] All mobile features work on iOS
- [ ] All mobile features work on Android
- [ ] All tablet features work
- [ ] Desktop features unchanged
- [ ] No console errors
- [ ] No accessibility issues
- [ ] Performance meets targets
- [ ] Documentation is complete
- [ ] Code is reviewed
- [ ] Tests are passing

## Contact

For issues or questions:
- Create GitHub issue
- Tag with `mobile` or `tablet` label
- Include device/browser info
- Attach screenshots/videos
