#!/usr/bin/env node

const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');

const SIZE = 240;
const canvas = createCanvas(SIZE, SIZE);
const ctx = canvas.getContext('2d');

// Background - dark navy for Product Hunt compatibility
const bgGradient = ctx.createLinearGradient(0, 0, SIZE, SIZE);
bgGradient.addColorStop(0, '#1a1f2e');
bgGradient.addColorStop(1, '#0f1419');
ctx.fillStyle = bgGradient;
ctx.fillRect(0, 0, SIZE, SIZE);

// Main speech bubble with modern rounded style
const bubbleX = SIZE * 0.5;
const bubbleY = SIZE * 0.42;
const bubbleWidth = SIZE * 0.55;
const bubbleHeight = SIZE * 0.4;
const bubbleRadius = SIZE * 0.08;

// Gradient for speech bubble - vibrant cyan
const bubbleGradient = ctx.createLinearGradient(
  bubbleX - bubbleWidth / 2,
  bubbleY - bubbleHeight / 2,
  bubbleX + bubbleWidth / 2,
  bubbleY + bubbleHeight / 2
);
bubbleGradient.addColorStop(0, '#00d9ff');
bubbleGradient.addColorStop(1, '#00a8cc');

ctx.fillStyle = bubbleGradient;
ctx.beginPath();
ctx.roundRect(
  bubbleX - bubbleWidth / 2,
  bubbleY - bubbleHeight / 2,
  bubbleWidth,
  bubbleHeight,
  bubbleRadius
);
ctx.fill();

// Speech bubble tail (pointing down-left)
const tailSize = SIZE * 0.06;
ctx.fillStyle = '#00a8cc';
ctx.beginPath();
ctx.moveTo(bubbleX - bubbleWidth * 0.25, bubbleY + bubbleHeight / 2);
ctx.lineTo(bubbleX - bubbleWidth * 0.15, bubbleY + bubbleHeight / 2 + tailSize * 1.5);
ctx.lineTo(bubbleX - bubbleWidth * 0.05, bubbleY + bubbleHeight / 2);
ctx.closePath();
ctx.fill();

// AI sparkle/dots inside bubble - represents AI processing
const sparkleSize = SIZE * 0.025;
const sparkleColor = '#1a1f2e';

// Three dots in a row (classic "typing" indicator style)
const dotY = bubbleY;
const dotSpacing = SIZE * 0.055;
const startX = bubbleX - dotSpacing;

for (let i = 0; i < 3; i++) {
  const x = startX + i * dotSpacing;
  ctx.fillStyle = sparkleColor;
  ctx.beginPath();
  ctx.arc(x, dotY, sparkleSize, 0, Math.PI * 2);
  ctx.fill();
}

// Small AI accent sparkles around the bubble
const accentSparkles = [
  { x: bubbleX + bubbleWidth * 0.35, y: bubbleY - bubbleHeight * 0.35, size: 0.8 },
  { x: bubbleX + bubbleWidth * 0.42, y: bubbleY - bubbleHeight * 0.1, size: 0.6 },
  { x: bubbleX + bubbleWidth * 0.38, y: bubbleY + bubbleHeight * 0.25, size: 0.5 },
];

ctx.fillStyle = '#00d9ff';
accentSparkles.forEach(({ x, y, size }) => {
  const s = sparkleSize * size;
  // Four-point star
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2;
    const px = Math.cos(angle) * s;
    const py = Math.sin(angle) * s;
    if (i === 0) {
      ctx.moveTo(px, py);
    } else {
      ctx.lineTo(px, py);
    }
    // Inner points
    const innerAngle = angle + Math.PI / 4;
    const innerPx = Math.cos(innerAngle) * s * 0.4;
    const innerPy = Math.sin(innerAngle) * s * 0.4;
    ctx.lineTo(innerPx, innerPy);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
});

// Save
const outputPath = path.join(__dirname, '../public/logo-240x240.png');
const buffer = canvas.toBuffer('image/png');
fs.writeFileSync(outputPath, buffer);

console.log('✓ Logo generated:', outputPath);
