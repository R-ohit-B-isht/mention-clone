import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { X, Bell, TrendingUp, TrendingDown, AlertTriangle, Mail, Smartphone } from 'lucide-react'

interface AlertsModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (alerts: AlertConfig[]) => void
}

interface AlertConfig {
  id: string
  name: string
  type: 'visibility' | 'sentiment' | 'mentions' | 'competitor'
  condition: 'increases' | 'decreases' | 'equals' | 'above' | 'below'
  threshold: number
  enabled: boolean
  notifications: ('email' | 'push')[]
  frequency: 'immediate' | 'daily' | 'weekly'
}

const ALERT_TYPES = [
  { value: 'visibility', label: 'Visibility Score', icon: TrendingUp },
  { value: 'sentiment', label: 'Sentiment Change', icon: AlertTriangle },
  { value: 'mentions', label: 'Mention Count', icon: Bell },
  { value: 'competitor', label: 'Competitor Activity', icon: TrendingDown }
]

const CONDITIONS = [
  { value: 'increases', label: 'Increases by' },
  { value: 'decreases', label: 'Decreases by' },
  { value: 'above', label: 'Goes above' },
  { value: 'below', label: 'Goes below' },
  { value: 'equals', label: 'Equals' }
]

export function AlertsModal({ isOpen, onClose, onSave }: AlertsModalProps) {
  const [alerts, setAlerts] = useState<AlertConfig[]>([
    {
      id: '1',
      name: 'Visibility Drop Alert',
      type: 'visibility',
      condition: 'decreases',
      threshold: 10,
      enabled: true,
      notifications: ['email'],
      frequency: 'immediate'
    }
  ])
  const [isCreating, setIsCreating] = useState(false)
  const [newAlert, setNewAlert] = useState<Partial<AlertConfig>>({
    name: '',
    type: 'visibility',
    condition: 'decreases',
    threshold: 10,
    enabled: true,
    notifications: ['email'],
    frequency: 'immediate'
  })

  const handleCreateAlert = () => {
    if (newAlert.name && newAlert.type) {
      const alert: AlertConfig = {
        id: Date.now().toString(),
        name: newAlert.name,
        type: newAlert.type as AlertConfig['type'],
        condition: newAlert.condition as AlertConfig['condition'],
        threshold: newAlert.threshold || 10,
        enabled: newAlert.enabled || true,
        notifications: newAlert.notifications || ['email'],
        frequency: newAlert.frequency as AlertConfig['frequency'] || 'immediate'
      }
      setAlerts(prev => [...prev, alert])
      setNewAlert({
        name: '',
        type: 'visibility',
        condition: 'decreases',
        threshold: 10,
        enabled: true,
        notifications: ['email'],
        frequency: 'immediate'
      })
      setIsCreating(false)
    }
  }

  const handleDeleteAlert = (id: string) => {
    setAlerts(prev => prev.filter(alert => alert.id !== id))
  }

  const handleToggleAlert = (id: string) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === id ? { ...alert, enabled: !alert.enabled } : alert
    ))
  }

  const handleSave = () => {
    onSave(alerts)
    onClose()
  }

  const getAlertTypeIcon = (type: string) => {
    const alertType = ALERT_TYPES.find(t => t.value === type)
    return alertType ? alertType.icon : Bell
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="w-full max-w-2xl max-h-[80vh] overflow-y-auto"
          >
            <Card>
              <CardHeader className="relative">
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute right-2 top-2"
                  onClick={onClose}
                >
                  <X className="w-4 h-4" />
                </Button>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="w-5 h-5" />
                  Alert Management
                </CardTitle>
                <CardDescription>
                  Configure alerts to stay informed about important changes
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-medium">Active Alerts</h3>
                    <Button
                      onClick={() => setIsCreating(true)}
                      disabled={isCreating}
                    >
                      Create Alert
                    </Button>
                  </div>

                  {isCreating && (
                    <Card className="border-dashed">
                      <CardContent className="pt-6 space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="alertName">Alert Name</Label>
                            <Input
                              id="alertName"
                              value={newAlert.name}
                              onChange={(e) => setNewAlert(prev => ({ ...prev, name: e.target.value }))}
                              placeholder="Enter alert name"
                            />
                          </div>
                          <div>
                            <Label>Alert Type</Label>
                            <Select
                              value={newAlert.type}
                              onValueChange={(value) => setNewAlert(prev => ({ ...prev, type: value as AlertConfig['type'] }))}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {ALERT_TYPES.map(type => (
                                  <SelectItem key={type.value} value={type.value}>
                                    {type.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label>Condition</Label>
                            <Select
                              value={newAlert.condition}
                              onValueChange={(value) => setNewAlert(prev => ({ ...prev, condition: value as AlertConfig['condition'] }))}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {CONDITIONS.map(condition => (
                                  <SelectItem key={condition.value} value={condition.value}>
                                    {condition.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label>Threshold</Label>
                            <Input
                              type="number"
                              value={newAlert.threshold}
                              onChange={(e) => setNewAlert(prev => ({ ...prev, threshold: parseInt(e.target.value) }))}
                              placeholder="10"
                            />
                          </div>
                        </div>

                        <div>
                          <Label>Notifications</Label>
                          <div className="flex gap-4 mt-2">
                            <label className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                checked={newAlert.notifications?.includes('email')}
                                onChange={(e) => {
                                  const notifications = newAlert.notifications || []
                                  setNewAlert(prev => ({
                                    ...prev,
                                    notifications: e.target.checked
                                      ? [...notifications, 'email']
                                      : notifications.filter(n => n !== 'email')
                                  }))
                                }}
                              />
                              <Mail className="w-4 h-4" />
                              Email
                            </label>
                            <label className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                checked={newAlert.notifications?.includes('push')}
                                onChange={(e) => {
                                  const notifications = newAlert.notifications || []
                                  setNewAlert(prev => ({
                                    ...prev,
                                    notifications: e.target.checked
                                      ? [...notifications, 'push']
                                      : notifications.filter(n => n !== 'push')
                                  }))
                                }}
                              />
                              <Smartphone className="w-4 h-4" />
                              Push
                            </label>
                          </div>
                        </div>

                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            onClick={() => setIsCreating(false)}
                          >
                            Cancel
                          </Button>
                          <Button onClick={handleCreateAlert}>
                            Create Alert
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  <div className="space-y-3">
                    {alerts.map((alert) => {
                      const IconComponent = getAlertTypeIcon(alert.type)
                      return (
                        <Card key={alert.id} className={alert.enabled ? '' : 'opacity-60'}>
                          <CardContent className="pt-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <IconComponent className="w-5 h-5 text-violet-600" />
                                <div>
                                  <h4 className="font-medium">{alert.name}</h4>
                                  <p className="text-sm text-gray-600">
                                    {ALERT_TYPES.find(t => t.value === alert.type)?.label} {' '}
                                    {CONDITIONS.find(c => c.value === alert.condition)?.label.toLowerCase()} {' '}
                                    {alert.threshold}%
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <div className="flex gap-1">
                                  {alert.notifications.map(notification => (
                                    <Badge key={notification} variant="secondary" className="text-xs">
                                      {notification === 'email' ? <Mail className="w-3 h-3" /> : <Smartphone className="w-3 h-3" />}
                                    </Badge>
                                  ))}
                                </div>
                                <Switch
                                  checked={alert.enabled}
                                  onCheckedChange={() => handleToggleAlert(alert.id)}
                                />
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDeleteAlert(alert.id)}
                                >
                                  <X className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      )
                    })}
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t">
                  <Button variant="outline" onClick={onClose}>
                    Cancel
                  </Button>
                  <Button onClick={handleSave}>
                    Save Alerts
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
