export interface TodoItem {
  id: number;
  title: string;
  createdAt: string;
  dueDate: string | null;
  imageUrl: string | null;
  estimatedDays: number;
  completed: boolean;
  dependencies: { id: number }[];
}
