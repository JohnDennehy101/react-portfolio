import { Outlet } from 'react-router-dom'
import Header from './header'
import Footer from './footer'
import ScrollToTop from './scrollToTop'

const Layout = () => {
  return (
    <div id='container'>
      <Header />
      <div id='main-content'>
        <ScrollToTop />
        <Outlet />
      </div>
      <Footer />
    </div>
  )
}

export default Layout
