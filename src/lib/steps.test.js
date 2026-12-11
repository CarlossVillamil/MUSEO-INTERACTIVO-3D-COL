import { describe, expect, it } from 'vitest';
import { STEP_LENGTH, createStepCounter } from './steps';

const stepsOver = (counter, meters, running = false, chunk = 0.05) => {
  let steps = 0;
  for (let walked = 0; walked < meters - 1e-9; walked += chunk) {
    if (counter.advance(chunk, running)) steps += 1;
  }
  return steps;
};

describe('createStepCounter', () => {
  it('el primer paso suena apenas arranca', () => {
    expect(stepsOver(createStepCounter(), 0.2)).toBe(1);
  });

  it('caminando da un paso cada 0,75 m', () => {
    const counter = createStepCounter();
    expect(stepsOver(counter, 0.15 + STEP_LENGTH.walk * 4)).toBe(5);
  });

  it('corriendo los pasos son más largos', () => {
    const walking = stepsOver(createStepCounter(), 10);
    const running = stepsOver(createStepCounter(), 10, true);
    expect(running).toBeLessThan(walking);
  });
});
