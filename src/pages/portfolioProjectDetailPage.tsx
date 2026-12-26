import { projects } from '../data/projects'
import { getPreviousProject, getNextProject } from '../utils/projects'
import { useParams } from 'react-router-dom'
import ProjectDetailHeroImage from '../components/projectDetailHeroImage'
import IndividualProjectOverview from '../components/individualProjectOverview'
import ContactMeCallToAction from '../components/contactMeCallToAction'
import '../scss/projectDetailsPage.scss'
import { getDeviceType } from '../utils/device'
import DesktopNextNavigator from '../components/desktopNextNavigator'
import MobileNextNavigator from '../components/mobileNextNavigator'
import DesktopPreviousNavigator from '../components/desktopPreviousNavigator'
import IndividualProjectBackground from '../components/individualProjectBackground'
import IndividualProjectStaticPreview from '../components/individualProjectStaticPreview'

const PortfolioProjectDetailPage = () => {
  const device = getDeviceType()
  const { id } = useParams<{ id: string }>()
  const projectIndex = Number(id)
  const project = projects[projectIndex]

  if (!project) {
    return (
      <div id='projectDetailContainer'>
        <h2>Project not found</h2>
        <p>The requested project does not exist.</p>
      </div>
    )
  }

  const previous = getPreviousProject(projectIndex)
  const next = getNextProject(projectIndex)

  if (!previous || !next) {
    return (
      <div id='projectDetailContainer'>
        <h2>Project not found</h2>
        <p>The requested project does not exist.</p>
      </div>
    )
  }

  const bannerImagePath = project.bannerImage[device]
  const previewImagePaths = project.imagePreviews[device]

  return (
    <>
      <div id={'projectDetailContainer'}>
        <ProjectDetailHeroImage bannerImage={bannerImagePath} />

        <div id='projectDetailInfoContainer'>
          <div id='sidebar'>
            <IndividualProjectOverview
              title={project.title}
              overview={project.overview}
              projectCategories={project.categories}
              projectTechnologies={project.technologies}
              projectWebLink={project.webLink}
              projectCodeLink={project.codeLink}
            />
          </div>
          <div id='main'>
            <IndividualProjectBackground background={project.description} />
            <IndividualProjectStaticPreview imagePaths={previewImagePaths} />
          </div>
        </div>

        <div id='projectNavigator'>
          <DesktopPreviousNavigator previousProjectIndex={previous.index} previousProjectTitle={previous.project.title} />
          {device !== 'mobile' ? (
            <DesktopNextNavigator nextProjectIndex={next.index} nextProjectTitle={next.project.title} />
          ) : (
            <MobileNextNavigator nextProjectIndex={next.index} nextProjectTitle={next.project.title} />
          )}
        </div>
      </div>
      <ContactMeCallToAction />
    </>
  )
}

export default PortfolioProjectDetailPage
