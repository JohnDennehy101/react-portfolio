export interface ProjectImageSet {
  desktop: string
  tablet: string
  mobile: string
}

export interface ProjectImagePreviews {
  desktop: string[]
  tablet: string[]
  mobile: string[]
}

export interface Project {
  title: string
  overview: string
  description: string
  categories: string[]
  technologies: string[]
  imagePreviews: ProjectImagePreviews
  bannerImage: ProjectImageSet
  webLink: string
  codeLink: string
}
