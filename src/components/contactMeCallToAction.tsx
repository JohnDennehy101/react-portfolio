import '../scss/contactMeCallToAction.scss'
import { Link } from 'react-router-dom'
import { getDeviceId } from '../utils/device'

const ContactMeCallToAction = () => {
  const contactMeCallToActionSectionId = getDeviceId('contactMeCallToActionSection')
  return (
    <section id={contactMeCallToActionSectionId}>
      <h2>Interested in doing a project together?</h2>
      <div id='divider'></div>
      <Link to='/contact'>
        <button type='button'>CONTACT ME</button>
      </Link>
    </section>
  )
}

export default ContactMeCallToAction
