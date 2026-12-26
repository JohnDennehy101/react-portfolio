import ContactOverview from '../components/contactOverview'
import ContactForm from '../components/contactForm'
import '../scss/contactPage.scss'

const ContactPage = () => {
  return (
    <div id='contact'>
      <ContactOverview />
      <ContactForm />
    </div>
  )
}

export default ContactPage
