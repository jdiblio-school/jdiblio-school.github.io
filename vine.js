//DISCLAIMER I used AI and my dad for help on writing the code because I had no idea on where to start. I used Claude Opus 5.5 for figuring out what to use and how to use it in javascript and my dad on what to write and other useful stuff like the Park-Miller random number generator. I put comments all over to deepen my understanding of the code.

//main statement on how this works
//vine.js adds an SVG canvas behind the cards on page load. build() then gets called, which finds where each .vinestep card is and adds some random turns from inner edge point to inner edge point. smoothPath() draws a smooth curve between those points, and makeLeaf() places leaves along it with random spacing, angles and sizes. The vine itself is saved in arrays (points, samples and leaves) and all the settings (color, thickness and wobble) are saved in the vine object. The vine is made with a seeded random, so it looks natural but always has the same shape. As you scroll, findTarget() calculates how much of the vine should be visible based on a spot 62% down the screen. Then frame() runs about 60 times a second, easing the vine toward that amount and using strokeDashoffset to make it grow, while updateLeaf() pops leaves in or out.

//settings for the vine
const vine = {
  color: "#205521",
  leafColor: "#16912d",
  thickness: 6,
  spacing: 95,
  tipAt: 0.62,
  wobble: 130,
  seed: 7,
};

//changing variables as the vine grows or shrinks
let total = 0;
let grown = 0;
let target = 0;
let samples = [];
let leaves = [];
let needsBuild = true;
let seed = 1;

//SVG is a way to draw shapes on a webpage using code and stays sharp at any size. the vine needs it for smooth curves, measure the line, and make it look like its growing.
//the label that means SVG drawing stuff
const svgNS = "http://www.w3.org/2000/svg";
//canvas the vine is drawn on
const svg = document.createElementNS(svgNS, "svg");
//the vines line
const stem = document.createElementNS(svgNS, "path");
//a folder that holds all the leaves
const leafGroup = document.createElementNS(svgNS, "g");

//styles the vine
svg.id = "vine";
stem.setAttribute("fill", "none");
stem.setAttribute("stroke", vine.color);
stem.setAttribute("stroke-width", vine.thickness);
stem.setAttribute("stroke-linecap", "round");
svg.append(stem, leafGroup);
document.body.prepend(svg);

//checks with the visitors device which asks stuff that @media might as well
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const phone = matchMedia("(max-width: 600px)");

//fake random number generator. we dont use math.random() because it gives the vine a new vine shape whenever we resize the page
//this is called a Park-Miller random number generator
function random(min, max) {
  seed = (seed * 16807) % 2147483647;
  return min + (seed / 2147483647) * (max - min);
}

//finds where an info card is on the vine's canvas
function placeOf(el) {
  //getBoundingClientRect finds where an element is on screen
  const r = el.getBoundingClientRect();
  const s = svg.getBoundingClientRect();
  return {
    left: r.left - s.left,
    right: r.right - s.left,
    top: r.top - s.top,
    bottom: r.bottom - s.top,
  };
}

//turns a list of dots into a smooth curvy line
//this is a Catmull-Rom spline
function smoothPath(points) {
  //puts the numbers into the text
  let d = `M ${points[0].x} ${points[0].y}`;
  //goes through each pair of dots next to each other and draws one curve between them
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] || points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] || p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    //adds that curve to the instruction text
    d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

//makes one leaf at a spot on the vine and returns it so the code can keep track of it.
function makeLeaf(at, side) {
  //p is the point on the vine at "at" pixels long.
  const p = stem.getPointAtLength(at);
  //q is a point 1px further along. comparing p and q tells which direction the vine is heading. Math.min makes sure its not looking past the end of the vine
  const q = stem.getPointAtLength(Math.min(at + 1, total));
  //turns that direction into an angle
  const angle =
    (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI + side * random(35, 75);
  const size = random(0.7, 1.35);

  const holder = document.createElementNS(svgNS, "g");
  //hooks up to my CSS
  holder.setAttribute("class", "leaf");
  holder.setAttribute(
    "transform",
    `translate(${p.x} ${p.y}) rotate(${angle}) scale(${size})`,
  );

  //the leaf shape
  const shape = document.createElementNS(svgNS, "path");
  shape.setAttribute("d", "M0 0 C6 -9 18 -10 26 0 C18 10 6 9 0 0 Z");
  shape.setAttribute("fill", vine.leafColor);

  //the holder places the leaf and the shape does the pop-in animation
  holder.append(shape);
  leafGroup.append(holder);
  return { at: at, el: holder };
}

//draws the whole vine from scratch
function build() {
  //building now so dont rebuild next frame
  needsBuild = false;
  //remember how far its grown
  //question mark is a quick way to make an if else line. it would look like this "let ratio;if (total > 0) {ratio = grown / total;} else {ratio = 0;}"
  const ratio = total > 0 ? grown / total : 0;

  //wipe everything
  //it shrinks the canvas, erases the stem and leaves, empties the arrays, and resets the random seed
  svg.setAttribute("width", 0);
  svg.setAttribute("height", 0);
  stem.setAttribute("d", "");
  leafGroup.replaceChildren();
  leaves = [];
  samples = [];
  total = 0;
  seed = vine.seed;

  //stop if theres nothing to do
  //it finds the cards and quits early if there are none or its a phone.
  const cards = document.querySelectorAll(".vinestep");
  if (cards.length === 0 || phone.matches) {
    grown = 0;
    return;
  }

  //size the canvas to the whole page
  svg.setAttribute("width", document.documentElement.clientWidth);
  svg.setAttribute("height", document.documentElement.scrollHeight);

  //find the middle
  //lane is the timeline and center is its middle line
  const lane = placeOf(cards[0].parentElement);
  const center = (lane.left + lane.right) / 2;

  //make the dots
  //this loops through the cards and picks a height in the middle half of each one
  const points = [];
  for (let i = 0; i < cards.length; i++) {
    const box = placeOf(cards[i]);
    const middle = (box.top + box.bottom) / 2;
    const reach = (box.bottom - box.top) / 4;
    const point = { x: 0, y: middle + random(-reach, reach) };

    //a left card attaches near its right edge and vice versa
    if (cards[i].classList.contains("left")) {
      point.x = box.right - random(20, 70);
    } else {
      point.x = box.left + random(20, 70);
    }

    if (i === 0) {
      points.push({ x: center, y: box.top });
    } else {
      const last = points[points.length - 1];
      const bends = Math.round(random(1, 3));
      for (let b = 1; b <= bends; b++) {
        points.push({
          x: center + random(-vine.wobble, vine.wobble),
          y: last.y + ((point.y - last.y) * b) / (bends + 1),
        });
      }
    }
    points.push(point);
  }

  //draw and measure
  stem.setAttribute("d", smoothPath(points));
  total = stem.getTotalLength();
  stem.style.strokeDasharray = total;

  //save checkpoints
  for (let len = 0; len <= total; len += 8) {
    samples.push({ len: len, y: stem.getPointAtLength(len).y });
  }

  //adds the leaves
  for (
    let at = vine.spacing;
    at < total;
    at += vine.spacing * random(0.5, 1.5)
  ) {
    const side = random(0, 1) < 0.5 ? 1 : -1;
    leaves.push(makeLeaf(at, side));
  }

  //puts the progress back
  grown = ratio * total;
}

//answers how much of the vine should be showing right now
function findTarget() {
  //at the very bottom show it all
  const page = document.documentElement;
  if (scrollY + innerHeight >= page.scrollHeight - 2) {
    return total;
  }

  //where is the tip spot
  const tipY = innerHeight * vine.tipAt - svg.getBoundingClientRect().top;
  //find that spot on the vine
  for (let i = 0; i < samples.length; i++) {
    if (samples[i].y >= tipY) {
      return samples[i].len;
    }
  }
  return total;
}

//decides whether one leaf should be showing and the CSS does the animation
function updateLeaf(leaf) {
  if (grown >= leaf.at) {
    leaf.el.classList.add("grown");
  } else {
    leaf.el.classList.remove("grown");
  }
}

//frame() runs about 60 times a second using requestAnimationFrame
function frame() {
  //rebuild if needed
  if (needsBuild) {
    build();
  }

  //figure out where the vine should be
  target = findTarget();

  //move towards it
  if (reduceMotion.matches) {
    grown = target;
  } else {
    grown = grown + (target - grown) * 0.12;
  }
  //the growing trick
  stem.style.strokeDashoffset = total - grown;
  //hide the leftover dot
  stem.style.visibility = grown < 1 ? "hidden" : "visible";
  //update every leaf
  for (let i = 0; i < leaves.length; i++) {
    updateLeaf(leaves[i]);
  }
  //do it again
  requestAnimationFrame(frame);
}

//listeners
//watches for the page changing size
new ResizeObserver(() => {
  needsBuild = true;
}).observe(document.body);
//watches for an animation finishing
document.body.addEventListener("animationend", () => {
  needsBuild = true;
});
//watches for the screen crossing the 600px line in either direction
phone.addEventListener("change", () => {
  needsBuild = true;
});
//watches for everything on the page finished loading
window.addEventListener("load", () => {
  needsBuild = true;
});

//starts the animation loop
requestAnimationFrame(frame);
