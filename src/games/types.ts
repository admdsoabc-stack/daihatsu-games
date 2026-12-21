export type GameResult = {
  score: number;
  pointsEarned: number;
  duration: number; // dalam detik
};

export type GameStage = {
  id: number;
  label: string;
  isRandom?: boolean;
};

export type GamePlugin = {
  id: string;
  name: string;
  description: string;
  stages: GameStage[];
  component: React.ComponentType<{
    stageId: number;
    onComplete: (result: GameResult) => void;
    onExit: () => void;
  }>;
};