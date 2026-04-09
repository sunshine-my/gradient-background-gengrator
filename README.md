# Gradient Background Generator

A powerful Next.js application for creating stunning SVG gradient backgrounds with real-time preview and AI-powered color recommendations.

## Features

- **🎨 Interactive Color Wheel**: Visual HSL color wheel for intuitive color selection
- **🎯 AI Color Recommendation**: Smart color harmony generation based on color theory
  - **Free Selection Mode**: Manually select the primary color on the wheel
  - **Smart Recommendation Mode**: Select a base color, and the system automatically generates the optimal color combination
- **Real-time Preview**: See your gradient backgrounds update instantly as you modify colors
- **Custom Color Palettes**: Support for 2-8 colors to create unique gradients
- **Preset Templates**: Choose from professionally designed color combinations
- **API Integration**: Generate gradients programmatically via REST API
- **SVG Export**: Download your creations as high-quality SVG files
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Color Selection Modes

### 🎨 Free Selection Mode (自由选择模式)
In free selection mode:
1. Drag on the color wheel to select the primary (first) color
2. Other colors in your palette remain unchanged
3. Click "Refresh" to apply the selected color

### ✨ Smart Recommendation Mode (智能推荐模式)
In smart recommendation mode:
1. Drag on the color wheel to select a base color
2. The system automatically generates a complete color combination using the optimal harmony algorithm
3. The algorithm considers:
   - **Contrast Ratio**: Ensures sufficient contrast between colors for visual impact
   - **Color Harmony Theory**: Evaluates complementary, analogous, triadic, and other harmony types
   - **Visual Balance**: Schemes are ranked by their overall aesthetic appeal

#### Recommendation Algorithm
The system uses a weighted scoring algorithm that:
1. Calculates WCAG contrast ratios between all color pairs
2. Applies harmony type bonuses (complementary gets highest priority for gradients)
3. Selects the scheme with the best overall score

Supported harmony types:
- **Complementary**: Colors opposite on the wheel (180°) - highest contrast
- **Analogous**: Adjacent colors (±30°) - natural harmony
- **Triadic**: Evenly spaced (120°) - balanced and dynamic
- **Split-Complementary**: Base + adjacent to complement
- **Tetradic**: Rectangle formation (90°) - rich and diverse
- **Monochromatic**: Single hue variations - elegant and minimal

## Getting Started

Read the documentation at https://opennext.js.org/cloudflare.

## Develop

Run the Next.js development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Testing

Run the test suite to verify color harmony algorithms:

```bash
# Install dependencies first
npm install

# Run tests
npm test
```

The test suite includes:
- HEX to HSL conversion accuracy
- Color harmony calculation validation (complementary, analogous, triadic, etc.)
- Contrast ratio computation (WCAG standards)
- Best gradient harmony selection algorithm

### Test Coverage

```bash
# Run tests with coverage
npm test -- --coverage
```

## Deploy

Deploy the application to Cloudflare:

```bash
npm run deploy
```

## Custom Domain

The deployed application is available at:

**gbg.nuclearrockstone.xyz**

Configure your DNS and Cloudflare settings accordingly.

## API Usage

Generate gradients programmatically using the REST API:
