import '../scss/header.scss'
import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { getDeviceType, getDeviceId } from '../utils/device'

const Header = () => {
  const device = getDeviceType()
  const [open, setOpen] = useState(false)
  const headerClass = getDeviceId('header')
  const [modalClass, setModalClass] = useState('')

  const handleClick = () => {
    setOpen(!open)
    if (open) {
      setModalClass('modalSlideOut')
    } else {
      setModalClass('modalSlideIn')
    }
  }
  return (
    <>
      {device !== 'mobile' ? (
        <header className={headerClass} id='header'>
          <img src='/images/logo_dark.svg' alt='Header logo' />

          <ul>
            <li>
              <NavLink className={({ isActive }) => (isActive ? 'active' : '')} end to='/'>
                HOME
              </NavLink>
            </li>
            <li>
              <NavLink className={({ isActive }) => (isActive ? 'active' : '')} to='/portfolio'>
                PORTFOLIO
              </NavLink>
            </li>
            <li>
              <NavLink className={({ isActive }) => (isActive ? 'active' : '')} to='/contact'>
                CONTACT ME
              </NavLink>
            </li>
          </ul>
        </header>
      ) : (
        <>
          <header className={headerClass} id='header'>
            <img src='/images/logo_dark.svg' alt='Header logo' />

            {!open ? (
              <img src='/images/icons/hamburger.svg' className='hamburgerIcon' alt='Hamburger logo' onClick={handleClick} />
            ) : (
              <img src='/images/icons/close.svg' className='hamburgerIcon' alt='Close icon logo' onClick={handleClick} />
            )}
          </header>
          <div id='modalDiv' className={modalClass}>
            <ul>
              <li>
                <NavLink onClick={handleClick} to='/'>
                  HOME
                </NavLink>
              </li>
              <li>
                <NavLink onClick={handleClick} to='/portfolio'>
                  PORTFOLIO
                </NavLink>
              </li>
              <li>
                <NavLink onClick={handleClick} to='/contact'>
                  CONTACT ME
                </NavLink>
              </li>
            </ul>
          </div>
        </>
      )}
    </>
  )
}

export default Header
