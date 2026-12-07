'use client'

import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { useRouter } from 'next/navigation'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Shield, Building, Users, Sparkles } from 'lucide-react'

const onboardingSchema = z.object({
  gymName: z.string().min(2, 'Gym name must be at least 2 characters'),
  ownerName: z.string().min(2, 'Your name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Phone number must be at least 10 digits'),
  address: z.string().min(5, 'Address must be at least 5 characters'),
  plan: z.string(),
})

type OnboardingForm = z.infer<typeof onboardingSchema>

const plans = [
  { id: 'starter', name: 'Starter', price: 0, trialDays: 14, features: ['Up to 50 members', 'Basic scheduling', 'Payment tracking'] },
  { id: 'professional', name: 'Professional', price: 2999, trialDays: 14, features: ['Up to 200 members', 'Advanced scheduling', 'Staff management', 'Reports', 'SMS notifications'] },
  { id: 'enterprise', name: 'Enterprise', price: 7999, trialDays: 14, features: ['Unlimited members', 'Custom features', 'API access', '24/7 support'] },
]

export default function OnboardingPage() {
  const [error, setError] = useState<string | null>(null)
  const [selectedPlan, setSelectedPlan] = useState('starter')
  const router = useRouter()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<OnboardingForm>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: { gymName: '', ownerName: '', email: '', phone: '', address: '', plan: 'starter' },
  })

  const onSubmit = async (data: OnboardingForm) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.ownerName,
          email: data.email,
          password: 'TempPass123!',
          gymName: data.gymName,
        }),
      })
      const result = await res.json()
      if (!res.ok) {
        setError(result.error || 'Registration failed')
        return
      }
      router.push('/dashboard/overview')
    } catch {
      setError('Network error. Please try again.')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-indigo-100 text-indigo-600 mb-4">
            <Shield className="h-8 w-8" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Welcome to FitDesk</h1>
          <p className="mt-2 text-gray-600">Let&apos;s set up your gym in a few quick steps</p>
        </div>

        {error && (
          <div className="mb-6 p-3 rounded-lg bg-red-100 text-red-800 text-sm" role="alert">
            {error}
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Step 1: Choose Your Plan</CardTitle>
            <p className="text-gray-500">All plans include a 14-day free trial. No credit card required.</p>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              {plans.map((plan) => (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => setSelectedPlan(plan.id)}
                  className={`relative p-4 rounded-xl border-2 text-left transition-all ${
                    selectedPlan === plan.id
                      ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-500/20'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {plan.id === 'professional' && (
                    <span className="absolute -top-2 right-2 px-2 py-0.5 text-xs font-medium bg-indigo-600 text-white rounded-full">
                      Popular
                    </span>
                  )}
                  <div className="flex items-center gap-2 mb-2">
                    <input
                      type="radio"
                      name="plan"
                      value={plan.id}
                      checked={selectedPlan === plan.id}
                      onChange={() => setSelectedPlan(plan.id)}
                      className="h-4 w-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                    />
                    <h3 className="font-semibold text-gray-900">{plan.name}</h3>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">
                    {plan.price === 0 ? 'Free' : `₹${plan.price.toLocaleString()}`}
                    <span className="text-sm font-normal text-gray-500">/month</span>
                  </p>
                  <p className="text-sm text-green-600 mt-1">{plan.trialDays}-day free trial</p>
                  <ul className="mt-4 space-y-2">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                        <Sparkles className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Step 2: Gym Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <input type="hidden" name="plan" defaultValue={selectedPlan} />

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Gym Name</label>
                  <Input placeholder="Iron Paradise Gym" {...register('gymName')} />
                  {errors.gymName && <p className="mt-1 text-sm text-red-600">{errors.gymName.message}</p>}
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Your Name</label>
                  <Input placeholder="John Smith" {...register('ownerName')} />
                  {errors.ownerName && <p className="mt-1 text-sm text-red-600">{errors.ownerName.message}</p>}
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Email</label>
                  <Input type="email" placeholder="owner@gym.com" {...register('email')} />
                  {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>}
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Phone</label>
                  <Input type="tel" placeholder="+91 98765 43210" {...register('phone')} />
                  {errors.phone && <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Address</label>
                <Input placeholder="123 Fitness Street, Mumbai, Maharashtra 400001" {...register('address')} />
                {errors.address && <p className="mt-1 text-sm text-red-600">{errors.address.message}</p>}
              </div>

              <Button type="submit" className="w-full" disabled={isSubmitting} size="lg">
                {isSubmitting ? 'Creating your gym...' : 'Create My Gym'}
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="mt-6 text-center text-sm text-gray-500">
          By continuing, you agree to our <a href="#" className="text-indigo-600 hover:underline">Terms of Service</a> and
          <a href="#" className="text-indigo-600 hover:underline">Privacy Policy</a>
        </p>
      </div>
    </div>
  )
}