import IndividualProjectOverview from '../components/individualProjectOverview'
import { projects } from '../data/projects'
import { getDeviceType, getDeviceId } from '../utils/device'
import '../scss/individualProjectOverview.scss'

const PortfolioPage = () => {
  const device = getDeviceType()
  const individualProjectSectionId = getDeviceId('individualProjectSection')

  return projects.map((project, i) => (
    <section id={individualProjectSectionId} key={i}>
      <div>
        <img src={`/images/portfolio/${device}/project_${i + 1}.png`} alt='project screenshot' />
      </div>
      <IndividualProjectOverview title={project.title} overview={project.overview} key={i} index={i} />{' '}
    </section>
  ))
}

export default PortfolioPage
