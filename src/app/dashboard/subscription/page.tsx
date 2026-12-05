'use client'

import { useEffect, useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatCurrency, cn } from '@/lib/utils'
import { Shield, CreditCard, Calendar, Check, X, ArrowRight, Sparkles, Loader2 } from 'lucide-react'

const plans = [
  {
    id: 'starter',
    name: 'Starter',
    price: 0,
    period: 'month',
    trialDays: 14,
    features: [
      'Up to 50 members',
      'Basic class scheduling',
      'Member management',
      'Payment tracking',
      'Email support',
    ],
    limits: { members: 50, staff: 2, classes: 20 },
  },
  {
    id: 'professional',
    name: 'Professional',
    price: 2999,
    period: 'month',
    features: [
      'Up to 200 members',
      'Advanced class scheduling',
      'Staff management',
      'Automated billing',
      'Reports & analytics',
      'Priority email support',
      'SMS notifications',
    ],
    limits: { members: 200, staff: 10, classes: 100 },
    popular: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 7999,
    period: 'month',
    features: [
      'Unlimited members',
      'Custom class scheduling',
      'Unlimited staff',
      'Advanced billing & invoicing',
      'Custom reports',
      'API access',
      '24/7 phone support',
      'Custom integrations',
    ],
    limits: { members: -1, staff: -1, classes: -1 },
  },
]

interface GymData {
  id: string
  name: string
  plan: string
  subscriptionStatus: string
  trialDaysRemaining: number
}

export default function SubscriptionPage() {
  const [gym, setGym] = useState<GymData | null>(null)
  const [memberCount, setMemberCount] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch('/api/gym').then(res => res.json()),
      fetch('/api/members').then(res => res.json()),
    ]).then(([gymData, membersData]) => {
      setGym(gymData.gym || null)
      setMemberCount((membersData.members || membersData).length)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    )
  }

  const currentPlan = plans.find(p => p.id === gym?.plan) || plans[0]

  const isTrial = gym?.subscriptionStatus === 'TRIAL_ACTIVE' || gym?.subscriptionStatus === 'TRIAL_EXPIRED'
  const trialExpired = gym?.subscriptionStatus === 'TRIAL_EXPIRED'

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Subscription & Billing</h1>

      {isTrial && (
        <Card className={cn('border-2', trialExpired ? 'border-red-200 bg-red-50' : 'border-amber-200 bg-amber-50')}>
          <CardContent className="p-5">
            <div className="flex items-start gap-4">
              <div className={cn('p-2 rounded-full', trialExpired ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600')}>
                {trialExpired ? <X className="h-5 w-5" /> : <Calendar className="h-5 w-5" />}
              </div>
              <div className="flex-1">
                <h3 className={cn('font-semibold', trialExpired ? 'text-red-900' : 'text-amber-900')}>
                  {trialExpired ? 'Trial Expired' : 'Trial Period Active'}
                </h3>
                <p className={cn('text-sm mt-1', trialExpired ? 'text-red-700' : 'text-amber-700')}>
                  {trialExpired
                    ? 'Your 14-day free trial has ended. Please upgrade to continue using FitDesk.'
                    : `${gym?.trialDaysRemaining || 0} days remaining in your free trial.`}
                </p>
                <div className="mt-3 flex gap-3">
                  <Button size="lg" className="gap-2">
                    <ArrowRight className="h-4 w-4" />
                    View Plans
                  </Button>
                  {trialExpired && (
                    <Button size="lg" variant="outline" className="gap-2">
                      Contact Sales
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 md:grid-cols-3">
        {plans.map((plan) => (
          <Card
            key={plan.id}
            className={cn(
              'relative flex flex-col',
              plan.popular && 'border-2 border-indigo-500 shadow-lg',
              currentPlan.id === plan.id && 'ring-2 ring-indigo-500'
            )}
          >
            {plan.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="px-3 py-1 text-xs font-medium bg-indigo-600 text-white rounded-full">
                  Most Popular
                </span>
              </div>
            )}
            <CardHeader className={cn('text-center', currentPlan.id === plan.id && 'bg-indigo-50')}>
              <CardTitle className={cn('text-lg', currentPlan.id === plan.id && 'text-indigo-700')}>
                {plan.name}
              </CardTitle>
              {currentPlan.id === plan.id && (
                <Badge status="ACTIVE" className="mt-2">Current Plan</Badge>
              )}
            </CardHeader>
            <CardContent className="flex-1 flex flex-col">
              <div className="mb-4">
                <span className="text-4xl font-bold text-gray-900">
                  {plan.price === 0 ? 'Free' : `₹${plan.price.toLocaleString()}`}
                </span>
                <span className="text-gray-500">/{plan.period}</span>
              </div>
              <ul className="space-y-3 mb-6 flex-1">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                    <Check className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Button
                className={cn('w-full', currentPlan.id === plan.id ? 'bg-gray-100 text-gray-600' : 'bg-indigo-600 hover:bg-indigo-700')}
                disabled={currentPlan.id === plan.id}
              >
                {currentPlan.id === plan.id ? 'Current Plan' : 'Select Plan'}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Current Usage</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="p-4 rounded-lg bg-gray-50">
              <p className="text-sm text-gray-500">Members</p>
              <p className="text-2xl font-bold text-gray-900">
                {memberCount} / {currentPlan.limits.members === -1 ? '∞' : currentPlan.limits.members}
              </p>
              <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-600 transition-all"
                  style={{
                    width: currentPlan.limits.members === -1
                      ? '100%'
                      : `${Math.min(100, (memberCount / currentPlan.limits.members) * 100)}%`,
                  }}
                />
              </div>
            </div>
            <div className="p-4 rounded-lg bg-gray-50">
              <p className="text-sm text-gray-500">Staff</p>
              <p className="text-2xl font-bold text-gray-900">
                {currentPlan.limits.staff === -1 ? 'Unlimited' : currentPlan.limits.staff}
              </p>
            </div>
            <div className="p-4 rounded-lg bg-gray-50">
              <p className="text-sm text-gray-500">Classes</p>
              <p className="text-2xl font-bold text-gray-900">
                {currentPlan.limits.classes === -1 ? 'Unlimited' : currentPlan.limits.classes}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {currentPlan.id === 'starter' && !isTrial && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="p-5">
            <div className="flex items-start gap-4">
              <Sparkles className="h-5 w-5 text-amber-600 mt-0.5" />
              <div>
                <h3 className="font-semibold text-amber-900">Unlock More Features</h3>
                <p className="text-sm text-amber-700 mt-1">
                  Upgrade to Professional for advanced scheduling, automated billing, and analytics.
                </p>
                <Button className="mt-3 gap-2">
                  <ArrowRight className="h-4 w-4" />
                  Upgrade Now
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}