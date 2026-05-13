export type GameType = 'MENU' | 'BALLOON_POP' | 'MEMORY_MATCH' | 'LETTER_TRACE' | 'WORD_BUILDER' | 'BASKET_CATCH' | 'ROCKET_LAUNCH';

export interface AlphabetItem {
  letter: string;
  word: string;
  color: string;
  icon: string;
}

export interface GameState {
  currentGame: GameType;
  score: number;
  level: number;
}
