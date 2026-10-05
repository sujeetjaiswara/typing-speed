import { Service } from '@angular/core';
import { Difficulty } from '../../models/test-config';
import { decorateHard, WORD_BANK } from './word-bank';

export type RandomFn = () => number;

/**
 * Supplies typing text. Async so a remote source can replace the local word bank
 * without changing callers.
 */
@Service()
export class TextService {
  random: RandomFn = Math.random;

  async generate(wordCount: number, difficulty: Difficulty): Promise<string> {
    return this.generateSync(wordCount, difficulty);
  }

  generateSync(wordCount: number, difficulty: Difficulty): string {
    const bank = WORD_BANK[difficulty];
    if (bank.length === 0) throw new Error(`No words available for "${difficulty}"`);
    const words: string[] = [];
    while (words.length < wordCount) {
      const word = bank[Math.floor(this.random() * bank.length)];
      if (word === words.at(-1)) continue;
      words.push(difficulty === 'hard' ? decorateHard(word, this.random) : word);
    }
    return words.join(' ');
  }
}
