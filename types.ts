
export enum Role {
  USER = 'user',
  AI = 'ai',
}

export interface Message {
  id: string;
  text: string;
  role: Role;
}
