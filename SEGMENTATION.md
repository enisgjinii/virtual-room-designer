# AI-Powered Room Segmentation

This application uses TensorFlow.js with the DeepLab semantic segmentation model to automatically detect floors and walls in room images.

## How It Works

### 1. Image Segmentation
- Uses the **DeepLab v3** model trained on the PASCAL VOC dataset
- Automatically identifies different surfaces (floors, walls, furniture, etc.)
- Runs entirely in the browser using TensorFlow.js

### 2. User Interaction
- **Click anywhere** on a floor or wall surface
- The system detects which region you clicked using the segmentation map
- Uses flood-fill algorithm to select the entire connected region

### 3. Color Application
- Selected regions can be colored with flooring or wall paint options
- Colors are blended with the original image for realistic visualization
- Multiple regions can be selected and colored independently

## Technical Implementation

### Segmentation Model
\`\`\`typescript
const model = await deeplab.load({
  base: "pascal",           // PASCAL VOC trained model
  quantizationBytes: 2,     // Optimized for performance
})
\`\`\`

### Region Detection
1. Model generates a segmentation map where each pixel has a label
2. Labels 0-1: Floor surfaces
3. Labels 2-3: Wall surfaces
4. Other labels: Furniture, windows, etc.

### Fallback System
If TensorFlow.js fails to load, the system falls back to a simpler color-based segmentation:
- Analyzes pixel brightness and position
- Lower half + medium brightness = floor
- Upper sections = walls

## Features

- Real-time segmentation on image load
- Interactive region selection with hover preview
- Accurate boundary detection using AI
- Smooth color blending for realistic previews
- Bilingual support (English/French)

## Dependencies

- `@tensorflow/tfjs`: Core TensorFlow.js library
- `@tensorflow-models/deeplab`: Pre-trained DeepLab segmentation model
