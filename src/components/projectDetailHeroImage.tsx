import '../scss/projectDetailHeroImage.scss'

interface ProjectDetailHeroImageProps {
  bannerImage: string
}

const ProjectDetailHeroImage = ({ bannerImage }: ProjectDetailHeroImageProps) => {
  return (
    <div id='projectDetailHeroImageContainer'>
      <img src={bannerImage} alt='project screenshot banner display' />
    </div>
  )
}

export default ProjectDetailHeroImage
