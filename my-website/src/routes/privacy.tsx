import { createFileRoute } from '@tanstack/react-router'
import { page } from '@whop/cli/pages'
import { LegalPage, privacy } from '../components/legal'
export const Route = createFileRoute('/privacy')({ staticData: page('pg_J3w8C6v2T9rH'), head: () => ({ meta: [{ title: 'Privacy Policy — Wallora Music' }] }), component: Policy })
function Policy() { return <LegalPage title="Privacy Policy" subtitle="How Wallora Music handles information when you use the service." sections={privacy} /> }
