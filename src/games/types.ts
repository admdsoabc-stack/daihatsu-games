export type GameResult = {
    score: number;
    pointsEarned: number;
    duration: number; // dalam detik
  };
  
  export type GamePlugin = {
    id: string;
    name: string;
    description: string;
    stages: number;
    component: React.ComponentType<{
      stageId: number;
      onComplete: (result: GameResult) => void;
      onExit: () => void;
    }>;
  };