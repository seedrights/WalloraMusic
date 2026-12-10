import { createFileRoute } from '@tanstack/react-router'
import { page } from '@whop/cli/pages'
import { LegalPage, refund } from '../components/legal'
export const Route = createFileRoute('/refund-policy')({ staticData: page('pg_F8k2N5b7Q3sD'), head: () => ({ meta: [{ title: 'Refund and Cancellation Policy — Wallora Music' }] }), component: Policy })
function Policy() { return <LegalPage title="Refund and Cancellation Policy" subtitle="Subscription payments are non-refundable, subject to applicable law." sections={refund} /> }
