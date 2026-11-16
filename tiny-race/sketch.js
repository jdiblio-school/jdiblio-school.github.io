let racerXs = [30, 20, 30, 30];
let startY = 50;
let yStep = 60;
let finishX = 560;
let leader = 0;

function draw() {
  createCanvas(600, startY + yStep * racerXs.length);
  background(240);
  finishLine()

  for (let i = 0; i < racerXs.length; i++) {
    let y = startY + yStep * i;
    if (racerXs[i] < finishX) {
      racerXs[i] += random(1, 3);
    }

    if (racerXs[i] > racerXs[leader]) {
      leader = i
    }

    if (key === 'r' || key === 'R') {
      racerXs[i] = 30;
      leader = 0;
    }

    drawRacer(racerXs[i], y, 24);

    }

  fill(0);
  textAlign(CENTER, CENTER);
  textSize(16);
  text("leader: " + (leader + 1), width / 2, 20);
}

function keyPressed() {
  let newRacer = racerXs[0];

  if (key === 'a') {
    racerXs.push(newRacer);
    }

  if (key === 'd') {
    racerXs.pop();
  }
}

function drawRacer(x, y) {
  fill("red")
  rect(x, y, 36, 15);
  fill(0)
  circle(x + 8, y + 8, 10)
  fill("yellow")
  rect(x + 35, y + 2, 4, 12)
  rect(x - 2, y -2, 4, 18)
}

function finishLine() {
  line(finishX, 0, finishX, height);
  line(570, 0, 570, height);
  fill("black");
  rect(finishX, 0, 10, height);
  fill("white")
  rect(finishX, 0, 10, 10);
  rect(finishX, 20, 10, 10);
  rect(finishX, 40, 10, 10);
  rect(finishX, 60, 10, 10);
  rect(finishX, 80, 10, 10);
  rect(finishX, 100, 10, 10);
  rect(finishX, 120, 10, 10);
  rect(finishX, 140, 10, 10);
  rect(finishX, 160, 10, 10);
  rect(finishX, 180, 10, 10);
  rect(finishX, 200, 10, 10);
  rect(finishX, 220, 10, 10);
  rect(finishX, 240, 10, 10);
  rect(finishX, 260, 10, 10);
  rect(finishX, 280, 10, 10);
}