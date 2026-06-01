export interface TodoItem {
  id: number;
  title: string;
  createdAt: string;
  dueDate: string | null;
  imageUrl: string | null;
  estimatedDays: number;
  dependencies: { id: number }[];
}
