export type Tab = 'overview' | 'exploration' | 'performance' | 'recommendations' | 'repository';

export interface Movie {
  id: number;
  title: string;
  year: number;
  genre: string;
  rating: number;
  matchScore: number;
  imageUrl: string;
  description: string;
}

export interface UserCluster {
  initials: string;
  name: string;
  cluster: string;
  similarity: number;
  colorClass: string;
}

export interface PythonFile {
  name: string;
  path: string;
  description: string;
  code: string;
}
