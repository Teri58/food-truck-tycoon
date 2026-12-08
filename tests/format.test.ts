import { describe, expect, it } from 'vitest';
import { formatDuration, formatNumber, letterSuffix, type NumberStyle } from '../src/core';

const EN: NumberStyle = { decimal: '.', group: ',', suffixes: ['K', 'M', 'B'], spaceBeforeSuffix: false };
const nb = (s: string) => s.replace(/ /g, ' ');

describe('formatowanie liczb', () => {
  it('po polsku: tys., mln, mld', () => {
    expect(nb(formatNumber(0))).toBe('0');
    expect(nb(formatNumber(5.36))).toBe('5,4');
    expect(nb(formatNumber(9999))).toBe('9 999');
    expect(nb(formatNumber(15_000))).toBe('15 tys.');
    expect(nb(formatNumber(1500))).toBe('1 500');
    expect(nb(formatNumber(2_345_678))).toBe('2,3 mln');
    expect(nb(formatNumber(4_100_000_000))).toBe('4,1 mld');
    expect(nb(formatNumber(999_960))).toBe('1 mln');
  });

  it('po mld: litery aa, ab…', () => {
    expect(nb(formatNumber(1e12))).toBe('1 aa');
    expect(nb(formatNumber(2.5e15))).toBe('2,5 ab');
    expect(letterSuffix(0)).toBe('aa');
    expect(letterSuffix(25)).toBe('az');
    expect(letterSuffix(26)).toBe('ba');
    expect(formatNumber(1e300)).toMatch(/[a-z]{2}$/);
  });

  it('po angielsku: K, M, B', () => {
    expect(formatNumber(15_000, EN)).toBe('15K');
    expect(formatNumber(2_345_678, EN)).toBe('2.3M');
    expect(formatNumber(4.1e9, EN)).toBe('4.1B');
    expect(formatNumber(1234, EN)).toBe('1,234');
  });

  it('czas', () => {
    expect(formatDuration(45)).toBe('45 s');
    expect(formatDuration(200)).toBe('3 min 20 s');
    expect(formatDuration(3900)).toBe('1 h 5 min');
    expect(formatDuration(0.5)).toBe('0,5 s');
    expect(formatDuration(1.5, '.')).toBe('1.5 s');
  });
});
