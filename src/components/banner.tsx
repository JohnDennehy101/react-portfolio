import '../scss/banner.scss'
import { getDeviceType, getDeviceId } from '../utils/device'

const Banner = () => {
  const device = getDeviceType()
  const bannerSectionId = getDeviceId('bannerSection')
  const bannerSectionOverlayId = device === 'mobile' ? 'bannerSectionOverlayMobile' : 'bannerSectionOverlayDesktop'
  return (
    <section>
      <div
        id={bannerSectionId}
        className='bannerSectionDiv'
        style={{ backgroundImage: `url('/images/homepage/${device}/image-homepage-hero.jpg')` }}
      >
        {device !== 'mobile' ? (
          <div id={bannerSectionOverlayId} className='bannerSectionOverlayDiv'>
            <h1 className='bannerSectionTitle'>Hey, I'm John Dennehy, a full-stack software developer.</h1>
            <a href='#aboutInfoContainer'>
              <button type='button'>
                <div id='dropdownButtonDiv' style={{ backgroundImage: 'url(/images/icons/down-arrows.svg)' }}>
                  <img src='/images/icons/down-arrows.svg' alt='Down arrows icon' />
                </div>
                <span>ABOUT ME</span>
              </button>
            </a>
          </div>
        ) : (
          <></>
        )}
      </div>
      {device === 'mobile' ? (
        <div id={bannerSectionOverlayId} className='bannerSectionOverlayDiv'>
          <h1>Hey, I'm John Dennehy, a full-stack software developer.</h1>
          <a href='#aboutInfoContainer'>
            <button type='button'>
              <div id='dropdownButtonDiv' style={{ backgroundImage: 'url(/images/icons/down-arrows.svg)' }}>
                <img src='/images/icons/down-arrows.svg' alt='Banner hero shot of computer monitor' />
              </div>{' '}
              <span>ABOUT ME</span>
            </button>
          </a>
        </div>
      ) : (
        <></>
      )}
    </section>
  )
}

export default Banner
