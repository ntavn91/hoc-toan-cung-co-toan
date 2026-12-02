import { Question } from '../types';

function rand(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function gcd(a: number, b: number): number {
  return b === 0 ? Math.abs(a) : gcd(b, a % b);
}

function simplifyFrac(a: number, b: number): { a: number; b: number } {
  let num = a;
  let den = b;
  if (den < 0) {
    num = -num;
    den = -den;
  }
  const g = gcd(num, den);
  return { a: num / g, b: den / g };
}

function formatFrac(a: number, b: number): string {
  const f = simplifyFrac(a, b);
  if (f.b === 1) return f.a.toString();
  return `\\dfrac{${f.a}}{${f.b}}`;
}

function makeUniqueOptions(correct: string, distractors: string[]): string[] {
  const list: string[] = [correct];
  for (const d of distractors) {
    if (d && !list.includes(d)) {
      list.push(d);
    }
  }
  return shuffle(list.slice(0, 4));
}

export function generateAllChap1Questions(): Question[] {
  const questions: Question[] = [];
  for (let i = 1; i <= 10; i++) {
    questions.push(generateChap1QuestionForStage(i));
  }
  return questions;
}

export function generateChap1QuestionForStage(n: number): Question {
  let tag = 'Đại số 7';
  let emoji = '🏛️';
  let prompt = '';
  let correct = '';
  let distractors: string[] = [];

  switch (n) {
    case 1: {
      tag = 'Giá trị tuyệt đối';
      emoji = '🔍';
      const b = rand(2, 9);
      let a = rand(-15, 15);
      while (a === 0 || Math.abs(a) === b) a = rand(-15, 15);
      const absA = Math.abs(a);

      prompt = `Tính giá trị tuyệt đối của số hữu tỉ:\n$x = \\dfrac{${a}}{${b}}$`;
      correct = `$|x| = \\dfrac{${absA}}{${b}}$`;
      distractors = [
        `$|x| = -\\dfrac{${absA}}{${b}}$`,
        `$|x| = -\\dfrac{${b}}{${absA}}$`,
        `$|x| = \\dfrac{${b}}{${absA}}$`,
      ];
      break;
    }

    case 2: {
      tag = 'Số đối của số thực';
      emoji = '☯';
      const type = rand(1, 3);
      if (type === 1) {
        let val = rand(-25, 25);
        while (val === 0) val = rand(-25, 25);
        prompt = `Tìm số đối của số thực:\n$x = ${val}$`;
        correct = `$${-val}$`;
        const diff = -val > 0 ? -val + 5 : -val - 5;
        distractors = [`$${val}$`, `$${diff}$`, `$\\dfrac{1}{${Math.abs(val)}}$`];
      } else if (type === 2) {
        const b = rand(2, 7);
        let a = rand(-11, 11);
        while (a === 0 || Math.abs(a) === b) a = rand(-11, 11);
        prompt = `Tìm số đối của số thực:\n$x = \\dfrac{${a}}{${b}}$`;
        correct = `$${formatFrac(-a, b)}$`;
        distractors = [
          `$${formatFrac(a, b)}$`,
          `$${formatFrac(b, Math.abs(a))}$`,
          `$${formatFrac(-b, Math.abs(a))}$`,
        ];
      } else {
        const k = rand(2, 19);
        prompt = `Tìm số đối của số thực:\n$x = \\sqrt{${k}}$`;
        correct = `$-\\sqrt{${k}}$`;
        distractors = [
          `$\\sqrt{${k}}$`,
          `$\\dfrac{1}{\\sqrt{${k}}}$`,
          `$-${k}$`,
        ];
      }
      break;
    }

    case 3: {
      tag = 'Căn bậc hai số học';
      emoji = '⚡';
      const r = rand(2, 25);
      const x = r * r;
      prompt = `Tìm căn bậc hai số học của số:\n$x = ${x}$`;
      correct = `$\\sqrt{${x}} = ${r}$`;
      distractors = [
        `$\\sqrt{${x}} = -${r}$`,
        `$\\sqrt{${x}} = \\pm ${r}$`,
        `$\\sqrt{${x}} = ${r + 2}$`,
      ];
      break;
    }

    case 4: {
      tag = 'So sánh số thực';
      emoji = '⚖️';
      const b = rand(3, 9);
      const diffArr = [-5, -3, -2, 2, 3, 5];
      const diff = diffArr[rand(0, diffArr.length - 1)];
      let aRad = b * b + diff;
      if (aRad < 2) aRad = b * b + 2;
      const realValA = Math.sqrt(aRad);
      const relation = realValA > b ? '>' : '<';
      prompt = `So sánh hai số thực:\n$a = \\sqrt{${aRad}}$ và $b = ${b}$`;
      correct = `$\\sqrt{${aRad}} ${relation} ${b}$`;
      const altRel = relation === '>' ? '<' : '>';
      distractors = [
        `$\\sqrt{${aRad}} ${altRel} ${b}$`,
        `$\\sqrt{${aRad}} = ${b}$`,
        `Không so sánh được`,
      ];
      break;
    }

    case 5: {
      tag = 'Tổng/Hiệu số hữu tỉ';
      emoji = '🧮';
      const den = rand(2, 8);
      let num1 = rand(-7, 7);
      while (num1 === 0) num1 = rand(-7, 7);
      let num2 = rand(-7, 7);
      while (num2 === 0) num2 = rand(-7, 7);
      const isAdd = rand(0, 1) === 1;
      const resNum = isAdd ? num1 + num2 : num1 - num2;
      const opStr = isAdd ? '+' : '-';
      prompt = `Thực hiện phép tính:\n$${formatFrac(num1, den)} ${opStr} ${formatFrac(num2, den)}$`;
      correct = `$${formatFrac(resNum, den)}$`;
      distractors = [
        `$${formatFrac(resNum + 2, den)}$`,
        `$${formatFrac(resNum - 2, den)}$`,
        `$${formatFrac(num1 + num2, den * 2)}$`,
      ];
      break;
    }

    case 6: {
      tag = 'Tích/Thương số hữu tỉ';
      emoji = '✖️';
      const a1 = rand(1, 5);
      const b1 = rand(2, 6);
      const a2 = rand(1, 5);
      const b2 = rand(2, 6);
      const isMul = rand(0, 1) === 1;
      if (isMul) {
        prompt = `Thực hiện phép tính:\n$${formatFrac(a1, b1)} \\cdot ${formatFrac(a2, b2)}$`;
        correct = `$${formatFrac(a1 * a2, b1 * b2)}$`;
        distractors = [
          `$${formatFrac(a1 * b2, b1 * a2)}$`,
          `$${formatFrac(a1 + a2, b1 + b2)}$`,
          `$${formatFrac(a1 * a2, b1 + b2)}$`,
        ];
      } else {
        prompt = `Thực hiện phép tính:\n$${formatFrac(a1, b1)} : ${formatFrac(a2, b2)}$`;
        correct = `$${formatFrac(a1 * b2, b1 * a2)}$`;
        distractors = [
          `$${formatFrac(a1 * a2, b1 * b2)}$`,
          `$${formatFrac(a1 * b2, b1 + b2)}$`,
          `$${formatFrac(b1 * a2, a1 * b2)}$`,
        ];
      }
      break;
    }

    case 7: {
      tag = 'Tập hợp số tự nhiên';
      emoji = '🔢';
      prompt = 'Tập hợp số tự nhiên là:';
      correct = '$\\mathbb{N}$';
      distractors = ['$\\mathbb{Z}$', '$\\mathbb{Q}$', '$\\mathbb{R}$'];
      break;
    }

    case 8: {
      tag = 'Tập hợp số nguyên';
      emoji = '🧩';
      prompt = 'Tập hợp số nguyên là:';
      correct = '$\\mathbb{Z}$';
      distractors = ['$\\mathbb{N}$', '$\\mathbb{Q}$', '$\\mathbb{R}$'];
      break;
    }

    case 9: {
      tag = 'Tập hợp số hữu tỉ';
      emoji = '🎯';
      prompt = 'Tập hợp số hữu tỉ là:';
      correct = '$\\mathbb{Q}$';
      distractors = ['$\\mathbb{N}$', '$\\mathbb{Z}$', '$\\mathbb{R}$'];
      break;
    }

    case 10: {
      tag = 'Tập hợp số thực';
      emoji = '🚪';
      prompt = 'Tập hợp số thực là:';
      correct = '$\\mathbb{R}$';
      distractors = ['$\\mathbb{N}$', '$\\mathbb{Z}$', '$\\mathbb{Q}$'];
      break;
    }

  }

  const options = makeUniqueOptions(correct, distractors);
  const correctIndex = options.indexOf(correct);

  return {
    id: n,
    stage: n,
    tag,
    emoji,
    prompt,
    options,
    correctIndex,
    correctAnswerText: correct,
  };
}
