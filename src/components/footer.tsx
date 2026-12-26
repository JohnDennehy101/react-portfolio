import '../scss/footer.scss'
import { NavLink } from 'react-router-dom'
import { getDeviceId } from '../utils/device'

const Footer = () => {
  const footerId = getDeviceId('footer')
  return (
    <footer id={footerId} className='footer'>
      <div id='footerLogoAndLinks' className='footerLogoAndLinksDiv'>
        <img src='/images/logo_bright.svg' alt='Footer logo' />
        <ul>
          <li>
            <NavLink className='footerLink' to='/'>
              HOME
            </NavLink>
          </li>
          <li>
            <NavLink className='footerLink' to='/portfolio'>
              PORTFOLIO
            </NavLink>
          </li>
          <li>
            <NavLink className='footerLink' to='/contact'>
              CONTACT ME
            </NavLink>
          </li>
        </ul>
      </div>
      <div id='footerSocialMediaIcons' className='footerSocialMediaIconsDiv'>
        <ul>
          <li>
            <a href='https://github.com/JohnDennehy101' target='_blank' rel='noreferrer'>
              <img src='/images/icons/github.svg' alt='github icon' />
            </a>
          </li>
          <li>
            <a href='https://www.linkedin.com/in/john-dennehy/' target='_blank' rel='noreferrer'>
              <img src='/images/icons/linkedin.svg' alt='linkedin icon' />
            </a>
          </li>
        </ul>
      </div>
    </footer>
  )
}

export default Footer
