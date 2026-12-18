import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

async function buildBaseCanvas(tempDir) {
  const eyePath = path.join(rootDir, 'public/images/wide-awake-eye.webp');
  const eyeWidth = 540;
  const eyeHeight = 392;

  // Prepare resized eye image
  const eyeBuffer = await sharp(eyePath)
    .resize(eyeWidth, eyeHeight, { fit: 'cover' })
    .ensureAlpha()
    .png()
    .toBuffer();

  // Radial vignette overlay fading edges cleanly into #111214 (17, 18, 20)
  const vignetteSvg = Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="${eyeWidth}" height="${eyeHeight}">
      <defs>
        <radialGradient id="edgeFade" cx="52%" cy="50%" r="52%">
          <stop offset="42%" stop-color="#111214" stop-opacity="0"/>
          <stop offset="76%" stop-color="#111214" stop-opacity="0.68"/>
          <stop offset="100%" stop-color="#111214" stop-opacity="1"/>
        </radialGradient>
        <linearGradient id="leftFade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#111214" stop-opacity="1"/>
          <stop offset="28%" stop-color="#111214" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <rect width="${eyeWidth}" height="${eyeHeight}" fill="url(#edgeFade)"/>
      <rect width="${eyeWidth}" height="${eyeHeight}" fill="url(#leftFade)"/>
    </svg>
  `);

  const fadedEye = await sharp(eyeBuffer)
    .composite([{ input: vignetteSvg, blend: 'over' }])
    .png()
    .toBuffer();

  const basePath = path.join(tempDir, 'base-1200x630.png');
  await sharp({
    create: {
      width: 1200,
      height: 630,
      channels: 4,
      background: { r: 17, g: 18, b: 20, alpha: 1 },
    },
  })
    .composite([
      {
        input: fadedEye,
        left: 632,
        top: 119,
        blend: 'over',
      },
    ])
    .png()
    .toFile(basePath);

  return basePath;
}

function renderWithSwift(tempDir, basePngPath) {
  const swiftScript = `
import Foundation
import AppKit
import CoreText
import CoreGraphics

func loadFont(_ path: String, size: CGFloat) -> NSFont {
  let url = URL(fileURLWithPath: path) as CFURL
  guard let descs = CTFontManagerCreateFontDescriptorsFromURL(url) as? [CTFontDescriptor],
        let first = descs.first else {
    fatalError("Failed to load font descriptor at \\(path)")
  }
  let ctFont = CTFontCreateWithFontDescriptor(first, size, nil)
  return ctFont as NSFont
}

func color(_ r: CGFloat, _ g: CGFloat, _ b: CGFloat, _ a: CGFloat = 1.0) -> NSColor {
  return NSColor(calibratedRed: r / 255.0, green: g / 255.0, blue: b / 255.0, alpha: a)
}

func drawText(
  _ text: String,
  font: NSFont,
  textColor: NSColor,
  rect: CGRect,
  lineHeightMultiple: CGFloat = 1.15,
  kern: CGFloat = 0.0
) {
  let para = NSMutableParagraphStyle()
  para.lineHeightMultiple = lineHeightMultiple
  para.lineBreakMode = .byWordWrapping

  let attrs: [NSAttributedString.Key: Any] = [
    .font: font,
    .foregroundColor: textColor,
    .paragraphStyle: para,
    .kern: kern
  ]
  let attrStr = NSAttributedString(string: text, attributes: attrs)
  attrStr.draw(with: rect, options: [.usesLineFragmentOrigin, .usesFontLeading])
}

struct CardSpec {
  let outputPath: String
  let kickerLeft: String
  let kickerRight: String
  let title: String
  let titleSize: CGFloat
  let dek: String
  let donorLabel: String
  let nativeLabel: String
  let urlLabel: String
}

let args = CommandLine.arguments
let basePngPath = args[1]
let bodoniPath = args[2]
let dmRegPath = args[3]
let dmBoldPath = args[4]
let outEnPng = args[5]
let outFrPng = args[6]

let cards = [
  CardSpec(
    outputPath: outEnPng,
    kickerLeft: "ISSUE 001",
    kickerRight: "THE IMPOSSIBLE CASE",
    title: "Wide awake.",
    titleSize: 72,
    dek: "Two conscious patients, two rhythms: shivering artifact vs. heterotopic heart transplant.",
    donorLabel: "V1–V2 · 220/MIN",
    nativeLabel: "V3–V6 · SINUS",
    urlLabel: "readimpossiblecase.com/wide-awake/"
  ),
  CardSpec(
    outputPath: outFrPng,
    kickerLeft: "NUMÉRO 001",
    kickerRight: "THE IMPOSSIBLE CASE",
    title: "Les yeux ouverts.",
    titleSize: 58,
    dek: "Deux patients conscients, deux rythmes\\u{00A0}: artéfact de frissons contre greffe hétérotopique.",
    donorLabel: "V1–V2 · 220/MIN",
    nativeLabel: "V3–V6 · SINUSAL",
    urlLabel: "readimpossiblecase.com/fr/wide-awake/"
  )
]

guard let baseImage = NSImage(contentsOfFile: basePngPath),
      let baseCg = baseImage.cgImage(forProposedRect: nil, context: nil, hints: nil) else {
  fatalError("Could not read base PNG at \\(basePngPath)")
}

for card in cards {
  let width = 1200
  let height = 630

  guard let rep = NSBitmapImageRep(
    bitmapDataPlanes: nil,
    pixelsWide: width,
    pixelsHigh: height,
    bitsPerSample: 8,
    samplesPerPixel: 4,
    hasAlpha: true,
    isPlanar: false,
    colorSpaceName: .calibratedRGB,
    bytesPerRow: 0,
    bitsPerPixel: 0
  ) else {
    fatalError("Failed to create bitmap")
  }
  rep.size = NSSize(width: width, height: height)

  NSGraphicsContext.saveGraphicsState()
  guard let nsCtx = NSGraphicsContext(bitmapImageRep: rep) else {
    fatalError("Failed to create graphics context")
  }
  NSGraphicsContext.current = nsCtx
  let cg = nsCtx.cgContext

  // Draw eye-composited base background (AppKit coordinate origin bottom-left)
  cg.draw(baseCg, in: CGRect(x: 0, y: 0, width: width, height: height))

  // Swiss hairline outer frame (36px inset)
  cg.setStrokeColor(color(44, 45, 51, 1.0).cgColor)
  cg.setLineWidth(1.0)
  cg.stroke(CGRect(x: 36.5, y: 36.5, width: CGFloat(width) - 73.0, height: CGFloat(height) - 73.0))

  // Subtle vertical hairline divider between typography column and visual eye
  cg.setStrokeColor(color(44, 45, 51, 0.55).cgColor)
  cg.move(to: CGPoint(x: 688.5, y: 36.5))
  cg.addLine(to: CGPoint(x: 688.5, y: CGFloat(height) - 36.5))
  cg.strokePath()

  // Fonts
  let dmKicker = loadFont(dmBoldPath, size: 15)
  let bodoniTitle = loadFont(bodoniPath, size: card.titleSize)
  let dmDek = loadFont(dmRegPath, size: 22)
  let dmSignal = loadFont(dmBoldPath, size: 13)
  let dmUrl = loadFont(dmRegPath, size: 15)

  // Kicker row (y from bottom: top is 630, so y=532..560 is ~70-98 from top)
  let kickerSize = (card.kickerLeft as NSString).size(withAttributes: [.font: dmKicker, .kern: 1.8])
  drawText(
    card.kickerLeft,
    font: dmKicker,
    textColor: color(245, 243, 238),
    rect: CGRect(x: 72, y: 528, width: 220, height: 24),
    lineHeightMultiple: 1.0,
    kern: 1.8
  )

  // Burnt-orange dot between kicker parts
  let dotX = 72.0 + kickerSize.width + 14.0
  cg.setFillColor(color(255, 130, 31).cgColor)
  cg.fillEllipse(in: CGRect(x: dotX, y: 537, width: 7, height: 7))

  drawText(
    card.kickerRight,
    font: dmKicker,
    textColor: color(169, 166, 159),
    rect: CGRect(x: dotX + 20.0, y: 528, width: 320, height: 24),
    lineHeightMultiple: 1.0,
    kern: 1.8
  )

  // Display headline (Bodoni Moda 700)
  drawText(
    card.title,
    font: bodoniTitle,
    textColor: color(245, 243, 238),
    rect: CGRect(x: 72, y: 400, width: 590, height: 112),
    lineHeightMultiple: 1.02,
    kern: -0.8
  )

  // Dek (DM Sans 400)
  drawText(
    card.dek,
    font: dmDek,
    textColor: color(200, 197, 189),
    rect: CGRect(x: 72, y: 266, width: 580, height: 116),
    lineHeightMultiple: 1.32,
    kern: 0.0
  )

  // Dual-signal heterotopic motif card (y: 128..236 from bottom)
  let motifRect = CGRect(x: 72.5, y: 126.5, width: 576, height: 110)
  cg.setFillColor(color(24, 25, 29, 0.92).cgColor)
  cg.fill(motifRect)
  cg.setStrokeColor(color(44, 45, 51, 1.0).cgColor)
  cg.setLineWidth(1.0)
  cg.stroke(motifRect)

  // Donor fast polymorphic signal trace (upper row inside motif)
  cg.setStrokeColor(color(255, 130, 31).cgColor)
  cg.setLineWidth(2.0)
  let donorY: CGFloat = 200.0
  let donorPoints: [(CGFloat, CGFloat)] = [
    (0, 0), (14, 0), (20, -14), (26, 12), (32, -16), (38, 10), (44, -12),
    (52, 8), (58, -15), (65, 13), (71, -11), (78, 9), (86, -16), (92, 14),
    (99, -12), (106, 8), (114, -15), (121, 11), (128, -14), (136, 9),
    (144, -13), (152, 12), (160, -15), (168, 8), (176, -11), (186, 0), (204, 0)
  ]
  cg.move(to: CGPoint(x: 92 + donorPoints[0].0, y: donorY + donorPoints[0].1))
  for pt in donorPoints.dropFirst() {
    cg.addLine(to: CGPoint(x: 92 + pt.0, y: donorY + pt.1))
  }
  cg.strokePath()

  drawText(
    card.donorLabel,
    font: dmSignal,
    textColor: color(255, 160, 82),
    rect: CGRect(x: 316, y: 190, width: 310, height: 22),
    lineHeightMultiple: 1.0,
    kern: 1.2
  )

  // Native calm sinus rhythm trace (lower row inside motif)
  cg.setStrokeColor(color(200, 197, 189).cgColor)
  cg.setLineWidth(1.8)
  let nativeY: CGFloat = 154.0
  let nativePoints: [(CGFloat, CGFloat)] = [
    (0, 0), (24, 0), (30, -3), (36, 0), (44, 0), (47, 3), (50, -17), (54, 6), (57, 0),
    (72, 0), (79, -5), (86, 0),
    (120, 0), (126, -3), (132, 0), (140, 0), (143, 3), (146, -17), (150, 6), (153, 0),
    (168, 0), (175, -5), (182, 0), (204, 0)
  ]
  cg.move(to: CGPoint(x: 92 + nativePoints[0].0, y: nativeY + nativePoints[0].1))
  for pt in nativePoints.dropFirst() {
    cg.addLine(to: CGPoint(x: 92 + pt.0, y: nativeY + pt.1))
  }
  cg.strokePath()

  drawText(
    card.nativeLabel,
    font: dmSignal,
    textColor: color(200, 197, 189),
    rect: CGRect(x: 316, y: 144, width: 310, height: 22),
    lineHeightMultiple: 1.0,
    kern: 1.2
  )

  // Bottom URL watermark inside frame
  drawText(
    card.urlLabel,
    font: dmUrl,
    textColor: color(153, 150, 143),
    rect: CGRect(x: 72, y: 66, width: 520, height: 24),
    lineHeightMultiple: 1.0,
    kern: 0.4
  )

  NSGraphicsContext.restoreGraphicsState()

  guard let pngData = rep.representation(using: .png, properties: [:]) else {
    fatalError("Failed to encode PNG")
  }
  try pngData.write(to: URL(fileURLWithPath: card.outputPath))
}
`;

  const swiftFile = path.join(tempDir, 'render-og.swift');
  const outEnPng = path.join(tempDir, 'og-en.png');
  const outFrPng = path.join(tempDir, 'og-fr.png');
  fs.writeFileSync(swiftFile, swiftScript, 'utf8');

  execFileSync(
    'swift',
    [
      swiftFile,
      basePngPath,
      path.join(rootDir, 'public/fonts/bodoni-moda-700.ttf'),
      path.join(rootDir, 'public/fonts/dm-sans-400.ttf'),
      path.join(rootDir, 'public/fonts/dm-sans-700.ttf'),
      outEnPng,
      outFrPng,
    ],
    { stdio: 'inherit' }
  );

  return { outEnPng, outFrPng };
}

async function main() {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tic-og-'));
  try {
    const basePngPath = await buildBaseCanvas(tempDir);
    const { outEnPng, outFrPng } = renderWithSwift(tempDir, basePngPath);

    const targets = [
      [outEnPng, path.join(rootDir, 'public/images/og-wide-awake.jpg')],
      [outFrPng, path.join(rootDir, 'public/images/og-wide-awake-fr.jpg')],
    ];

    for (const [srcPng, destJpg] of targets) {
      await sharp(srcPng)
        .jpeg({ quality: 90, mozjpeg: true })
        .toFile(destJpg);
      const meta = await sharp(destJpg).metadata();
      if (meta.width !== 1200 || meta.height !== 630) {
        throw new Error(
          `Expected 1200x630 for ${path.basename(destJpg)}, got ${meta.width}x${meta.height}`
        );
      }
      console.log(
        `Generated ${path.relative(rootDir, destJpg)} (${meta.width}x${meta.height})`
      );
    }
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
