export type Problem = {
  id: string;
  type: keyof typeof generators;
  prompt: string;
  answer: string | number;
  steps: string[];
};

const id = () => Math.random().toString(36).slice(2, 10);
const rand = (a:number,b:number)=> Math.floor(Math.random()*(b-a+1))+a;
const choice = <T,>(arr:T[]) => arr[Math.floor(Math.random()*arr.length)];
const sign = () => (Math.random() < 0.5 ? -1 : 1);
const gcd = (a:number,b:number): number => b===0?a:gcd(b,a%b);
const fmt = (n:number) => (n>=0?`+ ${n}`:`- ${Math.abs(n)}`);
const flip=(s:string)=> s==='>'?'<': s==='<'?'>': s==='≥'?'≤':'≥';

export function genLinear(): Problem {
  const a = choice([2,3,4,5,6]) * sign();
  const x = rand(-9,9);
  const b = rand(-10,10);
  const c = a*x + b;
  return {
    id: id(),
    type: 'linear',
    prompt: `Solve: ${a}x ${fmt(b)} = ${c}`,
    answer: x,
    steps: [
      `Start with ${a}x ${fmt(b)} = ${c}.`,
      `Subtract ${fmt(b)} from both sides → ${a}x = ${c - b}.`,
      `Divide both sides by ${a} → x = ${(c - b)/a}.`
    ]
  };
}

export function genDistribute(): Problem {
  const a = choice([2,3,4]);
  const b = rand(-6,6);
  const c = rand(-6,6);
  const coef = a + c;
  const constant = a*b;
  const ans = `${coef}x ${fmt(constant)}`.replace('+ -','- ');
  return {
    id: id(),
    type: 'distribute',
    prompt: `Simplify: ${a}(x ${fmt(b)}) ${fmt(c)}x`,
    answer: ans,
    steps: [
      `Distribute ${a}: ${a}·x + ${a}·(${fmt(b)}) + ${fmt(c)}x`,
      `= ${a}x ${fmt(a*b)} + ${fmt(c)}x`,
      `Combine like terms: (${a}x + ${fmt(c)}x) = ${a+c}x`,
      `Result: ${ans}`
    ]
  };
}

export function genSlope(): Problem {
  const x1 = rand(-6,6), y1 = rand(-6,6);
  const x2 = x1 + choice([1,2,3,4,5]) * sign();
  const y2 = y1 + choice([1,2,3,4,5]) * sign();
  const rise = y2 - y1, run = x2 - x1;
  const g = gcd(Math.abs(rise), Math.abs(run));
  const num = rise/g, den = run/g;
  const ans = `${num}/${den}`;
  return {
    id: id(),
    type: 'slope',
    prompt: `Find slope between (${x1}, ${y1}) and (${x2}, ${y2}).`,
    answer: ans,
    steps: [
      `m = (y2 - y1) / (x2 - x1) = (${y2}-${y1})/(${x2}-${x1}) = ${rise}/${run}.`,
      `Reduce: ${rise}/${run} → ${ans}.`
    ]
  };
}

export function genIneq(): Problem {
  const a = choice([2,3,4,5]) * sign();
  const b = rand(-9,9);
  const rhs = rand(-10,10);
  const symbol = choice(['>','<','≥','≤']);
  const rhs2 = rhs - b;
  const sym2 = a<0 ? flip(symbol) : symbol;
  const val = Math.round((rhs2/a)*100)/100;
  const ans = `x ${sym2} ${val}`;
  return {
    id: id(),
    type: 'inequality',
    prompt: `Solve: ${a}x ${fmt(b)} ${symbol} ${rhs}`,
    answer: ans,
    steps: [
      `Subtract ${fmt(b)} both sides: ${a}x ${symbol} ${rhs2}.`,
      `Divide by ${a}. ${a<0?'Flip the inequality.':'Keep the inequality.'}`,
      ans
    ]
  };
}

// Quadratics with integer roots
export function genQuadratic(): Problem {
  const r1 = rand(-5,5) || 2;
  const r2 = rand(-5,5) || -3;
  const b = -(r1 + r2);
  const c = r1 * r2;
  const prompt = `Solve: x^2 ${fmt(b)}x ${fmt(c)} = 0`;
  const steps = [
    `Factor: (x ${fmt(-r1)})(x ${fmt(-r2)}) = 0`,
    `Set each factor to 0: x ${fmt(-r1)} = 0 or x ${fmt(-r2)} = 0`,
    `Solutions: x = ${r1} and x = ${r2}`
  ];
  const answer = `x=${Math.min(r1,r2)},${Math.max(r1,r2)}`;
  return { id: id(), type: 'quadratic', prompt, answer, steps };
}

// Function notation f(x) = mx + b
export function genFunction(): Problem {
  const m = choice([ -3,-2,-1,1,2,3 ]);
  const b = rand(-6,6);
  const x = rand(-5,5);
  const fx = m*x + b;
  const prompt = `If f(x) = ${m}x ${fmt(b)}, find f(${x}).`;
  const steps = [
    `Substitute x = ${x} into f(x) = ${m}x ${fmt(b)}.`,
    `${m}(${x}) ${fmt(b)} = ${m*x} ${fmt(b)} = ${fx}.`
  ];
  return { id: id(), type: 'function', prompt, answer: fx, steps };
}

export const generators = {
  linear: genLinear,
  distribute: genDistribute,
  slope: genSlope,
  inequality: genIneq,
  quadratic: genQuadratic,
  function: genFunction,
};
export const categories = Object.keys(generators) as (keyof typeof generators)[];

export const CONTEXT: Record<keyof typeof generators, { who: string; what: string; where: string; why: string; real: string[] }> = {
  linear: {
    who: "Engineers, analysts, anyone modeling one unknown.",
    what: "Solve for x in a straight-line relationship.",
    where: "Budgeting, recipes, speed‑time‑distance problems.",
    why: "Foundation for higher math and models.",
    real: ["Hourly pay + bonus", "Recipe scaling", "Small business break‑even"],
  },
  distribute: {
    who: "Programmers, data scientists, scientists.",
    what: "Apply multiplication over addition and tidy expressions.",
    where: "Physics formulas, code/logic simplification.",
    why: "Cleaner expressions reduce mistakes.",
    real: ["Cost formulas", "Forces and motion simplifications"],
  },
  slope: {
    who: "Map designers, game devs, skateboarders.",
    what: "Rate of change: rise over run.",
    where: "Velocity graphs, terrain inclination, UI animations.",
    why: "Shows speed of change per unit.",
    real: ["Angle of a ramp", "Price change vs. time"],
  },
  inequality: {
    who: "Safety engineers, chefs, athletes.",
    what: "All values above/below a boundary.",
    where: "Speed limits, dosage ranges, budget caps.",
    why: "Real life needs safe ranges, not only exact numbers.",
    real: ["Stay under calorie limit", "At least this GPA"],
  },
  quadratic: {
    who: "Engineers, physicists, game devs.",
    what: "Parabolas, projectile motion, optimization.",
    where: "Trajectories, area problems, max/min design.",
    why: "Models curved relationships and motion.",
    real: ["Projectile arc in games", "Max area with fixed perimeter"],
  },
  function: {
    who: "Analysts, devs, scientists.",
    what: "Inputs mapped to outputs with a rule.",
    where: "APIs, sensors, formulas.",
    why: "Predict outputs for given inputs.",
    real: ["API transform y = mx + b", "Sensor calibration"],
  },
};
