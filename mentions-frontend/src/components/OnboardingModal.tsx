import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { X, ArrowRight, ArrowLeft, CheckCircle, AlertCircle } from 'lucide-react'

interface OnboardingModalProps {
  isOpen: boolean
  onClose: () => void
  onComplete: (data: OnboardingData) => void
}

interface OnboardingData {
  brandName: string
  competitors: string[]
  industry: string
  monitoringGoals: string[]
}

const STEPS = [
  { id: 'welcome', title: 'Welcome to Mentions.so', description: 'Track your brand across AI models' },
  { id: 'brand', title: 'Brand Setup', description: 'Tell us about your brand' },
  { id: 'competitors', title: 'Competitor Analysis', description: 'Add competitors to track' },
  { id: 'goals', title: 'Monitoring Goals', description: 'What do you want to achieve?' },
  { id: 'complete', title: 'Setup Complete', description: 'Your dashboard is ready!' }
]

const MONITORING_GOALS = [
  'Track brand visibility',
  'Monitor sentiment',
  'Analyze competitors',
  'Improve AI rankings',
  'Crisis management',
  'Content optimization'
]

export function OnboardingModal({ isOpen, onClose, onComplete }: OnboardingModalProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [formData, setFormData] = useState<OnboardingData>({
    brandName: '',
    competitors: [],
    industry: '',
    monitoringGoals: []
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {}
    
    switch (step) {
      case 1:
        if (!formData.brandName.trim()) {
          newErrors.brandName = 'Brand name is required'
        } else if (formData.brandName.length < 2) {
          newErrors.brandName = 'Brand name must be at least 2 characters'
        }
        if (!formData.industry.trim()) {
          newErrors.industry = 'Industry is required'
        }
        break
      case 2:
        if (formData.competitors.length === 0) {
          newErrors.competitors = 'Add at least one competitor'
        }
        break
      case 3:
        if (formData.monitoringGoals.length === 0) {
          newErrors.goals = 'Select at least one monitoring goal'
        }
        break
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNext = () => {
    if (validateStep(currentStep)) {
      if (currentStep < STEPS.length - 1) {
        setCurrentStep(currentStep + 1)
      } else {
        onComplete(formData)
      }
    }
  }

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
      setErrors({})
    }
  }

  const addCompetitor = (competitor: string) => {
    if (competitor.trim() && !formData.competitors.includes(competitor.trim())) {
      setFormData(prev => ({
        ...prev,
        competitors: [...prev.competitors, competitor.trim()]
      }))
    }
  }

  const removeCompetitor = (competitor: string) => {
    setFormData(prev => ({
      ...prev,
      competitors: prev.competitors.filter(c => c !== competitor)
    }))
  }

  const toggleGoal = (goal: string) => {
    setFormData(prev => ({
      ...prev,
      monitoringGoals: prev.monitoringGoals.includes(goal)
        ? prev.monitoringGoals.filter(g => g !== goal)
        : [...prev.monitoringGoals, goal]
    }))
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="text-center space-y-6">
            <div className="w-16 h-16 bg-violet-100 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-8 h-8 text-violet-600" />
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2">Welcome to AI Brand Monitoring</h3>
              <p className="text-gray-600">
                Track how your brand appears across ChatGPT, Claude, Gemini, and other AI models.
                Get insights, monitor competitors, and optimize your AI visibility.
              </p>
            </div>
          </div>
        )

      case 1:
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="brandName">Brand Name *</Label>
              <Input
                id="brandName"
                value={formData.brandName}
                onChange={(e) => setFormData(prev => ({ ...prev, brandName: e.target.value }))}
                placeholder="Enter your brand name"
                className={errors.brandName ? 'border-red-500' : ''}
              />
              {errors.brandName && (
                <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.brandName}
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="industry">Industry *</Label>
              <Input
                id="industry"
                value={formData.industry}
                onChange={(e) => setFormData(prev => ({ ...prev, industry: e.target.value }))}
                placeholder="e.g., Technology, Healthcare, Finance"
                className={errors.industry ? 'border-red-500' : ''}
              />
              {errors.industry && (
                <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.industry}
                </p>
              )}
            </div>
          </div>
        )

      case 2:
        return (
          <div className="space-y-4">
            <div>
              <Label>Add Competitors</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  placeholder="Enter competitor name"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      addCompetitor((e.target as HTMLInputElement).value);
                      (e.target as HTMLInputElement).value = ''
                    }
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={(e) => {
                    const input = (e.currentTarget.previousElementSibling as HTMLInputElement)
                    addCompetitor(input.value)
                    input.value = ''
                  }}
                >
                  Add
                </Button>
              </div>
              {errors.competitors && (
                <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.competitors}
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.competitors.map((competitor) => (
                <Badge key={competitor} variant="secondary" className="flex items-center gap-1">
                  {competitor}
                  <X
                    className="w-3 h-3 cursor-pointer"
                    onClick={() => removeCompetitor(competitor)}
                  />
                </Badge>
              ))}
            </div>
          </div>
        )

      case 3:
        return (
          <div className="space-y-4">
            <div>
              <Label>What are your monitoring goals? *</Label>
              {errors.goals && (
                <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.goals}
                </p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {MONITORING_GOALS.map((goal) => (
                <Button
                  key={goal}
                  type="button"
                  variant={formData.monitoringGoals.includes(goal) ? "default" : "outline"}
                  className="justify-start h-auto p-3 text-left"
                  onClick={() => toggleGoal(goal)}
                >
                  {goal}
                </Button>
              ))}
            </div>
          </div>
        )

      case 4:
        return (
          <div className="text-center space-y-6">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2">Setup Complete!</h3>
              <p className="text-gray-600">
                Your dashboard is ready. We'll start monitoring {formData.brandName} across
                AI models and provide insights on your brand visibility.
              </p>
            </div>
          </div>
        )

      default:
        return null
    }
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
            className="w-full max-w-md"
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
                <div className="flex justify-between items-center mb-4">
                  {STEPS.map((step, index) => (
                    <div
                      key={step.id}
                      className={`w-2 h-2 rounded-full ${
                        index <= currentStep ? 'bg-violet-600' : 'bg-gray-200'
                      }`}
                    />
                  ))}
                </div>
                <CardTitle>{STEPS[currentStep].title}</CardTitle>
                <CardDescription>{STEPS[currentStep].description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {renderStepContent()}
                <div className="flex justify-between">
                  <Button
                    variant="outline"
                    onClick={handleBack}
                    disabled={currentStep === 0}
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back
                  </Button>
                  <Button onClick={handleNext}>
                    {currentStep === STEPS.length - 1 ? 'Get Started' : 'Next'}
                    {currentStep < STEPS.length - 1 && <ArrowRight className="w-4 h-4 ml-2" />}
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
