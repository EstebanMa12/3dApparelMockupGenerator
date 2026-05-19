import { createFileRoute } from '@tanstack/react-router'

import { LandingPage } from '#/features/landing/LandingPage'

export const Route = createFileRoute('/')({
  head: () => ({
    links: [
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0',
      },
    ],
  }),
  component: LandingRoute,
})

function LandingRoute() {
  return <LandingPage />
}
