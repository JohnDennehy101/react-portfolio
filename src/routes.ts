import type { ComponentType } from 'react'
import HomePage from './pages/homePage'
import PortfolioPage from './pages/portfolioPage'
import PortfolioProjectDetailPage from './pages/portfolioProjectDetailPage'
import ContactPage from './pages/contactPage'

export interface AppRoute {
  path: string
  Component: ComponentType
}

export const routes: AppRoute[] = [
  { path: '/', Component: HomePage },
  { path: '/portfolio', Component: PortfolioPage },
  { path: '/portfolio/:id', Component: PortfolioProjectDetailPage },
  { path: '/contact', Component: ContactPage }
]
