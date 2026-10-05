import { TestBed } from '@angular/core/testing';
import { TextService } from './text.service';
import { WORD_BANK } from './word-bank';

describe('TextService', () => {
  it('generates the requested number of words from the bank', () => {
    const service = TestBed.inject(TextService);
    const words = service.generateSync(25, 'easy').split(' ');
    expect(words).toHaveLength(25);
    expect(words.every((w) => WORD_BANK.easy.includes(w))).toBe(true);
  });

  it('never repeats the same word back to back', () => {
    const service = TestBed.inject(TextService);
    const words = service.generateSync(200, 'easy').split(' ');
    expect(words.some((w, i) => w === words[i - 1])).toBe(false);
  });
});
