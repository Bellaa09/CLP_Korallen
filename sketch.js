// ==============================
// GLOBALE SKALIERUNG
// ==============================
let RES_SCALE = 1;
const BASE_W = 270;
const BASE_H = 480;

// ==============================
// DATEN
// ==============================
let jahre = [1995, 2000, 2010, 2025, 2050];
let schäden = [100, 95, 70, 30, 0];

// ==============================
// KREIS SYSTEM
// ==============================
let allDrops = [];
let maxDisplayDrops = 100;
let targetCount = 0;

// ==============================
// TIMING
// ==============================
let currentIndex = 0;
let yearDuration = 3000;
let lastUpdate = 0;
let animationStart = 0;

// ==============================
// ASSETS
// ==============================
let img1, img2;

// ==============================
// TEXT ANIMATION
// ==============================
let leftOffsetX = 0;
let rightTextOffsetX = 0;
let leftStartTime = 14500;
let leftDuration = 1000;
let rightStartTime = 14700;
let rightDuration = 1000;

// ==============================
// PRELOAD
// ==============================
function preload() {
  img1 = loadImage("Verlauf_CLP.png");
  img2 = loadImage("QR.png");
}

// ==============================
// SETUP
// ==============================
function setup() {
  pixelDensity(window.devicePixelRatio || 1);
  createCanvas(BASE_W * RES_SCALE, BASE_H * RES_SCALE);

  for (let i = 0; i < maxDisplayDrops; i++) {
    allDrops.push(new Drop());
  }

  resetAnimation();
}

// ==============================
// EASE
// ==============================
function easeOutQuad(t) {
  return t * (2 - t);
}

// ==============================
// DRAW
// ==============================
function draw() {
  background(5, 10, 30);
  push();
  scale(RES_SCALE);

  let elapsed = millis() - animationStart;
  let circlesVisible = elapsed < 15000;

  // ------------------------------
  // JAHRESWECHSEL
  // ------------------------------
  if (millis() - lastUpdate > yearDuration) {
    lastUpdate = millis();
    currentIndex = (currentIndex + 1) % jahre.length;

    let newTarget = floor(map(schäden[currentIndex], 0, 100, 0, maxDisplayDrops));
    for (let i = newTarget; i < targetCount; i++) {
      allDrops[i].startWhiteFlicker();
    }
    targetCount = newTarget;
  }

  // ------------------------------
  // KREISE
  // ------------------------------
  if (circlesVisible) {
    for (let i = 0; i < maxDisplayDrops; i++) {
      allDrops[i].update();
      allDrops[i].show(i < targetCount);
    }
  }

  // ------------------------------
  // VERLAUF
  // ------------------------------
  blendMode(MULTIPLY);
  image(img1, 0, 0, BASE_W, BASE_H);
  blendMode(BLEND);

  // ------------------------------
  // TEXT EASING
  // ------------------------------
  if (elapsed >= leftStartTime) {
    let t = constrain((elapsed - leftStartTime) / leftDuration, 0, 1);
    leftOffsetX = -250 * easeOutQuad(t);
  }

  if (elapsed >= rightStartTime) {
    let t = constrain((elapsed - rightStartTime) / rightDuration, 0, 1);
    rightTextOffsetX = 300 * easeOutQuad(t);
  }

  // ------------------------------
  // TEXT
  // ------------------------------
  fill(240, 255, 76);
  textSize(70);
  textAlign(LEFT, TOP);
  textStyle(BOLD);
  text(jahre[currentIndex], 15 + leftOffsetX, 30);

  fill(5, 10, 30);
//Balken oben links
  rect(13 + leftOffsetX, 96, 126, 22);
  rect(13 + leftOffsetX, 114, 139, 22);

  fill(240, 255, 76);
  textSize(14);
  textStyle(NORMAL);
  text("liegt der weltweite\nKorallenbestand bei", 20 + leftOffsetX, 100);

  fill(240, 255, 76);
  textSize(70);
  textStyle(BOLD);
  textAlign(RIGHT, TOP);
  text(schäden[currentIndex], 255 + rightTextOffsetX, 205);

  fill(5, 10, 30);
  rect(197 + rightTextOffsetX, 271, 62, 22);

  fill(240, 255, 76);
  textSize(14);
 textStyle(NORMAL);
  textAlign(RIGHT, TOP);
  text("Prozent.", 255 + rightTextOffsetX, 275);

  // ------------------------------
  // QR CODE – ZENTRIERT
  // pulsiert 15–20s, danach statisch
  // ------------------------------
  let qrStart = 15000;
  let qrPulseEnd = 20000;
  let qrEnd = 25000;

  if (elapsed >= qrStart && elapsed <= qrEnd) {
    let alpha;

    if (elapsed < qrPulseEnd) {
      let pulse = (sin(frameCount * 0.05) + 1) * 0.5;
      alpha = lerp(120, 255, pulse);
    } else {
      alpha = 255;
    }

    tint(240, 255, 76, alpha);
    image(
      img2,
      BASE_W / 2 - 60,
      BASE_H / 2 - 60,
      120,
      120
    );
    tint(255);
  }

  // ------------------------------
  // LOOP RESET
  // ------------------------------
  if (elapsed > 25000) {
    resetAnimation();
  }

  pop();
}

// ==============================
// RESET
// ==============================
function resetAnimation() {
  animationStart = millis();
  lastUpdate = millis();
  currentIndex = 0;
  targetCount = map(schäden[0], 0, 100, 0, maxDisplayDrops);
  leftOffsetX = 0;
  rightTextOffsetX = 0;

  allDrops.forEach(d => d.reset());
}

// ==============================
// KREIS KLASSE
// ==============================
class Drop {
  constructor() {
    this.reset();
    this.pulseSpeed = random(0.05, 0.15);
    this.pulsePhase = random(TWO_PI);
    this.whiteFlicker = false;
  }

  reset() {
    this.x = random(BASE_W);
    this.y = random(BASE_H);
    this.baseDiameter = random(40, 60);
    this.diameter = this.baseDiameter;
    this.alpha = 200;
    this.whiteFlicker = false;
  }

  startWhiteFlicker() {
    this.whiteFlicker = true;
    this.alpha = 255;
  }

  update() {
    this.diameter =
      this.baseDiameter +
      sin(frameCount * this.pulseSpeed + this.pulsePhase) * 5;

    if (this.whiteFlicker) {
      this.alpha -= 6;
      if (this.alpha <= 0) {
        this.whiteFlicker = false;
        this.alpha = 0;
      }
    }
  }

  show(active) {
    if (!active && !this.whiteFlicker) return;

    if (this.whiteFlicker) {
      fill(240, 255, 75, this.alpha);
    } else {
      fill(135, 40, 200, 200);
    }

    noStroke();
    ellipse(this.x, this.y, this.diameter, this.diameter);
  }
}
