import '../scss/individualProjectOverview.scss'
import { Link } from 'react-router-dom'

interface IndividualProjectOverviewProps {
  title: string
  overview: string
  index?: number
  projectCategories?: string[]
  projectTechnologies?: string[]
  projectWebLink?: string
  projectCodeLink?: string
}

const IndividualProjectOverview = ({
  title,
  overview,
  index,
  projectCategories,
  projectTechnologies,
  projectWebLink,
  projectCodeLink
}: IndividualProjectOverviewProps) => {
  let portfolioDetailPage = false
  let projectCategoriesString = ''
  let projectTechnologiesString = ''
  const projectTextContainerId = 'individualProjectTextContainer'

  if (projectCategories != null) {
    portfolioDetailPage = true
    projectCategories.forEach((category, categoryIndex) => {
      if (categoryIndex !== projectCategories.length - 1) {
        projectCategoriesString += ` ${category} /`
      } else {
        projectCategoriesString += ` ${category} `
      }
    })
  }
  if (projectTechnologies != null) {
    projectTechnologies.forEach((technology, technologyIndex) => {
      if (technologyIndex !== projectTechnologies.length - 1) {
        projectTechnologiesString += ` ${technology} /`
      } else {
        projectTechnologiesString += ` ${technology} `
      }
    })
  }
  return (
    <div id={projectTextContainerId}>
      <h2 className='individualProjectTitle'>{title}</h2>
      <p className='individualProjectOverview'>{overview}</p>
      {portfolioDetailPage === true ? (
        <>
          <p className='individualProjectTags'> {projectCategoriesString} </p>
          <p className='individualProjectTags' id='projectTagsText'>
            {' '}
            {projectTechnologiesString}{' '}
          </p>{' '}
        </>
      ) : (
        <></>
      )}

      {portfolioDetailPage === true ? (
        <>
          <a href={projectWebLink} target='_blank' rel='noreferrer' style={{ marginBottom: '10px' }}>
            <button type='button' className='primaryButton'>
              VIEW LIVE
            </button>{' '}
          </a>
          <a href={projectCodeLink} target='_blank' rel='noreferrer'>
            <button type='button' className='secondaryButton'>
              VIEW CODE
            </button>
          </a>{' '}
        </>
      ) : (
        <Link to={`/portfolio/${index}`}>
          {' '}
          <button type='button' className='secondaryButton'>
            VIEW PROJECT
          </button>
        </Link>
      )}
    </div>
  )
}

export default IndividualProjectOverview
