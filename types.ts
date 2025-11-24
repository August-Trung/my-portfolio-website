export interface Project {
  id: number;
  title: string;
  category: string;
  description: string;
  image: string;
  tech: string[];
  link: string;
  github: string;
  has3DModel?: boolean;
  modelType?: 'cube' | 'sphere' | 'torus' | 'icosahedron';
  detailedDescription?: string;
  gallery?: string[];
}

export interface SocialLink {
  name: string;
  url: string;
  icon: string;
}

export enum SectionId {
  HOME = 'home',
  PROJECTS = 'projects',
  ABOUT = 'about',
  CONTACT = 'contact'
}