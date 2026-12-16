export interface ChallengeMember {
  id: string;
  name: string;
  isMe: boolean;
  done: number;
  planned: number;
}

export interface Challenge {
  goal: number;
  done: number;
  members: Array<ChallengeMember>;
}
