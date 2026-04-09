# Gradient Background Generator

A powerful Next.js application for creating stunning SVG gradient backgrounds with real-time preview and customizable color palettes.

## Features

- **Real-time Preview**: See your gradient backgrounds update instantly as you modify colors
- **Custom Color Palettes**: Add up to 8 colors to create unique gradients
- **Color Wheel Selection**: Intuitive color wheel interface for precise color picking
- **Dual Mode Selection**: 
  - **Free Mode**: Manually select and customize each color individually
  - **Recommended Mode**: Smart color recommendations based on color theory
- **Smart Color Recommendation**: 
  - Complementary colors
  - Analogous colors
  - Triadic colors
  - Split complementary colors
  - Monochromatic variations
  - AI-powered best match recommendations
- **Preset Templates**: Choose from professionally designed color combinations
- **API Integration**: Generate gradients programmatically via REST API
- **SVG Export**: Download your creations as high-quality SVG files
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Getting Started

Read the documentation at https://opennext.js.org/cloudflare.

## Getting Started

### Installation

First, install the dependencies:

```bash
npm install
```

### Development

Run the Next.js development server:

```bash
npm run dev
# or similar package manager command
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

### Testing

#### Testing the UI

The easiest way to test is to run the development server and test directly in your browser:

```bash
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000) and test:
- ✅ Color wheel selection
- ✅ Lightness slider adjustment
- ✅ Free Mode operations
- ✅ Recommended Mode color suggestions
- ✅ Applying different color harmony schemes

#### Testing the Color Recommendation Algorithms

To run the comprehensive test suite for the color recommendation algorithms:

1. First, install tsx (TypeScript executor):

```bash
npm install --save-dev tsx
```

2. Create the test file `src/lib/colorUtils.test.ts` (if not already present)

3. Run the test program:

```bash
npx tsx src/lib/colorUtils.test.ts
```

This will test:
- ✅ Color format conversions (HEX ↔ RGB ↔ HSL)
- ✅ All color harmony algorithms
- ✅ Best match recommendation logic
- ✅ Edge case handling (black, white, grayscale)
- ✅ Multiple color compatibility

## Usage Guide

### Free Mode
1. Select "Free Mode" in the color picker section
2. Use the color wheel to pick your desired color
3. Adjust the lightness slider for fine-tuning
4. Click on color swatches to edit individual colors
5. Add up to 8 colors or remove colors (minimum 2 required)
6. Watch the gradient preview update in real-time

### Recommended Mode
1. Select "Recommended Mode" in the color picker section
2. Pick a base color using the color wheel
3. The system will automatically recommend the best color combination
4. Browse through additional color scheme options:
   - **Complementary**: High contrast, visually striking
   - **Analogous**: Harmonious and soft
   - **Triadic**: Balanced and vibrant
   - **Split Complementary**: Rich and harmonious
   - **Monochromatic**: Simple and elegant
5. Click on any recommendation to apply it instantly

### Color Theory Algorithms

The recommendation system uses proven color theory principles:

- **Complementary Colors**: Colors opposite each other on the color wheel (180° difference)
- **Analogous Colors**: Colors adjacent to each other on the color wheel (±30°)
- **Triadic Colors**: Three colors equally spaced around the color wheel (120° apart)
- **Split Complementary**: Base color plus two colors adjacent to its complement
- **Monochromatic**: Variations of the same hue with different lightness

The "Best Match" recommendation intelligently selects the most suitable scheme based on the base color's saturation:
- High saturation colors → Complementary scheme
- Medium saturation colors → Analogous scheme
- Low saturation colors → Monochromatic scheme

## Preview

Preview the application locally on the Cloudflare runtime:

```bash
npm run preview
# or similar package manager command
```

## Deploy

Deploy the application to Cloudflare:

```bash
npm run deploy
# or similar package manager command
```

## Custom Domain

The deployed application is available at:

**gbg.nuclearrockstone.xyz**

Configure your DNS and Cloudflare settings accordingly (add the appropriate CNAME/A records and route the domain to your Cloudflare deployment).

## API Usage

Generate gradients programmatically using the REST API:

```
GET https://gbg.nuclearrockstone.xyz/api?colors=hex_FF0000&colors=hex_00FF00&width=800&height=600
```

### Parameters:
- `colors`: Hex colors with `hex_` prefix (e.g., `hex_FF0000` for red)
- `width`: Image width in pixels (100-2000)
- `height`: Image height in pixels (100-2000)

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!
