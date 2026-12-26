import { render, screen } from '@testing-library/react'
import App from './App'

test('renders header and footer content', () => {
  render(<App />)

  // Header: logo and navigation links
  expect(screen.getByAltText('Header logo')).toBeInTheDocument()

  // Footer: logo and navigation links
  expect(screen.getByAltText('Footer logo')).toBeInTheDocument()

  // Navigation links appear in both header and footer
  const homeLinks = screen.getAllByText('HOME')
  expect(homeLinks.length).toBeGreaterThan(0)

  const portfolioLinks = screen.getAllByText('PORTFOLIO')
  expect(portfolioLinks.length).toBeGreaterThan(0)

  const contactLinks = screen.getAllByText('CONTACT ME')
  expect(contactLinks.length).toBeGreaterThan(0)
})
