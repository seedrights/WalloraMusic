import { createFileRoute } from '@tanstack/react-router'
import { page } from '@whop/cli/pages'
import { LegalPage, license } from '../components/legal'
export const Route = createFileRoute('/license')({ staticData: page('pg_R6m9K4d2Y8vC'), head: () => ({ meta: [{ title: 'End User License Agreement — Wallora Music' }] }), component: Policy })
function Policy() { return <LegalPage title="End User License Agreement" subtitle="The permissions and restrictions for Wallora Music audio." sections={license} /> }
