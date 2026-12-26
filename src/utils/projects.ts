import { projects } from '../data/projects'
import type { Project } from '../types'

export interface AdjacentProject {
  index: number
  project: Project
}

export function getPreviousProject(currentIndex: number): AdjacentProject | undefined {
  const index = currentIndex === 0 ? projects.length - 1 : currentIndex - 1
  const project = projects[index]
  return project ? { index, project } : undefined
}

export function getNextProject(currentIndex: number): AdjacentProject | undefined {
  const index = currentIndex === projects.length - 1 ? 0 : currentIndex + 1
  const project = projects[index]
  return project ? { index, project } : undefined
}
