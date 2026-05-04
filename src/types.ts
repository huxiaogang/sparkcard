export interface Card {
  id: string;
  front: string;
  back: string;
  categoryId: string;
  isFavorite: boolean;
  createdAt: number;
}

export interface Category {
  id: string;
  name: string;
  color: string;
}

export type ViewState = 'home' | 'study' | 'list' | 'add' | 'edit';
