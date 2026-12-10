import { createFileRoute } from '@tanstack/react-router'
import { page } from '@whop/cli/pages'
import { LegalPage, terms } from '../components/legal'
export const Route = createFileRoute('/terms')({ staticData: page('pg_Z7p4M2n8L5xQ'), head: () => ({ meta: [{ title: 'Terms of Service — Wallora Music' }] }), component: Policy })
function Policy() { return <LegalPage title="Terms of Service" subtitle="Subscription and website terms for Wallora Music." sections={terms} /> }
