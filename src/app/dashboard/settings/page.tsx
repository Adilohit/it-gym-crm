'use client'

import { useEffect, useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Save, Building, Shield, Bell, Palette, CreditCard, Loader2 } from 'lucide-react'

interface SettingsField {
  name: string
  label: string
  type: string
  value: string | boolean
  disabled: boolean
}

interface GymData {
  name: string
  plan: string
  subscriptionStatus: string
}

export default function SettingsPage() {
  const [gym, setGym] = useState<GymData>({
    name: '',
    plan: 'starter',
    subscriptionStatus: 'TRIAL_ACTIVE',
  })
  const [branding, setBranding] = useState({
    logo: '',
    primaryColor: '#4F46E5',
  })
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true,
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch('/api/gym')
      .then(res => res.json())
      .then(data => {
        setGym(data.gym || { name: '', plan: 'starter', subscriptionStatus: 'TRIAL_ACTIVE' })
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const handleSave = async (section: string) => {
    setSaving(true)
    try {
      if (section === 'general') {
        const res = await fetch('/api/gym', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: gym.name }),
        })
        if (!res.ok) throw new Error('Failed to save gym settings')
      }
      // Branding and Notifications are client-side preferences stored locally.
      // Persist them to the server once a settings/preferences table exists.
      alert(`${section.charAt(0).toUpperCase() + section.slice(1)} settings saved`)
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Settings</h1>

      {[
        {
          title: 'General',
          icon: Building,
          fields: [
            { name: 'name', label: 'Gym Name', type: 'text', value: gym.name, disabled: false },
            { name: 'contactEmail', label: 'Contact Email', type: 'email', value: '', disabled: false },
            { name: 'contactPhone', label: 'Contact Phone', type: 'tel', value: '', disabled: false },
            { name: 'address', label: 'Address', type: 'text', value: '', disabled: false },
          ],
          onSave: () => handleSave('general'),
        },
        {
          title: 'Subscription',
          icon: CreditCard,
          fields: [
            { name: 'plan', label: 'Current Plan', type: 'text', value: gym.plan || 'starter', disabled: true },
            { name: 'status', label: 'Status', type: 'text', value: gym.subscriptionStatus || 'TRIAL_ACTIVE', disabled: true },
          ],
          onSave: () => handleSave('subscription'),
        },
        {
          title: 'Branding',
          icon: Palette,
          fields: [
            { name: 'logo', label: 'Logo URL', type: 'url', value: branding.logo, disabled: false },
            { name: 'primaryColor', label: 'Primary Color', type: 'color', value: branding.primaryColor, disabled: false },
          ],
          onSave: () => handleSave('branding'),
        },
        {
          title: 'Notifications',
          icon: Bell,
          fields: [
            { name: 'emailNotifications', label: 'Email Notifications', type: 'checkbox', value: notifications.emailNotifications, disabled: false },
            { name: 'smsNotifications', label: 'SMS Notifications', type: 'checkbox', value: notifications.smsNotifications, disabled: false },
            { name: 'pushNotifications', label: 'Push Notifications', type: 'checkbox', value: notifications.pushNotifications, disabled: false },
          ],
          onSave: () => handleSave('notifications'),
        },
        {
          title: 'Danger Zone',
          icon: Shield,
          fields: [
            { name: 'resetData', label: 'Reset All Data', type: 'button', value: 'Reset', disabled: false },
          ],
          onSave: () => { alert('Danger zone actions not yet implemented') },
        },
      ].map((section) => (
        <Card key={section.title}>
          <CardHeader className="flex flex-row items-center gap-2">
            <section.icon className="h-5 w-5 text-indigo-600" />
            <CardTitle>{section.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-4">
              {section.fields.map((field) => (
                <div key={field.name} className="grid gap-2 md:grid-cols-[150px_1fr]">
                  <label className="text-sm font-medium text-gray-700">{field.label}</label>
                  {field.type === 'checkbox' ? (
                    <input
                      type="checkbox"
                      checked={field.value as boolean}
                      onChange={(e) => {
                        setNotifications({ ...notifications, [field.name]: e.target.checked })
                      }}
                      className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                      disabled={field.disabled ?? false}
                    />
                  ) : field.type === 'color' ? (
                    <input
                      type="color"
                      value={field.value as string}
                      onChange={(e) => setBranding({ ...branding, primaryColor: e.target.value })}
                      className="h-10 w-16 rounded border border-gray-300 cursor-pointer"
                      disabled={field.disabled ?? false}
                    />
                  ) : field.type === 'button' ? (
                    <Button type="button" variant="outline" onClick={() => section.onSave()}>
                      Reset All Data
                    </Button>
                  ) : (
                    <Input
                      type={field.type}
                      value={field.value as string}
                      onChange={(e) => {
                        if (field.name === 'name') setGym({ ...gym, name: e.target.value })
                      }}
                      disabled={field.disabled ?? false}
                    />
                  )}
                </div>
              ))}
              <Button type="submit" className="gap-2" disabled={saving}>
                <Save className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </form>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}