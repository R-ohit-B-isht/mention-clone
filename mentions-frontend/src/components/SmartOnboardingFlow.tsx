import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, ArrowLeft, Sparkles, Globe, Users, Target, CheckCircle, Loader2 } from 'lucide-react'
import { Card, CardContent } from './ui/card'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Badge } from './ui/badge'
import { Progress } from './ui/progress'
import { API_BASE_URL } from '../config/constants'

interface SmartOnboardingFlowProps {
  isOpen: boolean
  onComplete: (data: OnboardingData) => void
  onClose: () => void
}

interface OnboardingData {
  workspace_id: string
  brand_id: string
  brand_name: string
  industry: string
  competitors: string[]
}

interface BrandDetectionResult {
  brand_name: string
  industry: string
  description: string
  competitors: string[]
  confidence: number
}

export function SmartOnboardingFlow({ isOpen, onComplete }: SmartOnboardingFlowProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [userEmail, setUserEmail] = useState('')
  const [userName, setUserName] = useState('')
  const [brandInput, setBrandInput] = useState('')
  const [isDetecting, setIsDetecting] = useState(false)
  const [detectionResult, setDetectionResult] = useState<BrandDetectionResult | null>(null)
  const [isCreatingWorkspace, setIsCreatingWorkspace] = useState(false)

  const steps = [
    {
      id: 'welcome',
      title: 'Welcome to Mentions.so',
      description: 'Let\'s set up your brand monitoring in just a few steps'
    },
    {
      id: 'user-info',
      title: 'Tell us about yourself',
      description: 'We need some basic information to get started'
    },
    {
      id: 'brand-detection',
      title: 'Brand Detection',
      description: 'Enter your brand name or website URL'
    },
    {
      id: 'brand-analysis',
      title: 'Brand Analysis',
      description: 'Review the detected brand information'
    },
    {
      id: 'competitor-detection',
      title: 'Competitor Detection',
      description: 'Review and customize your competitor list'
    },
    {
      id: 'setup-complete',
      title: 'Setup Complete',
      description: 'Your workspace is ready!'
    }
  ]

  const detectBrand = async () => {
    if (!brandInput.trim()) return

    setIsDetecting(true)
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/brand-detection/detect`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ input: brandInput }),
      })

      if (response.ok) {
        const result = await response.json()
        setDetectionResult(result)
        setCurrentStep(3)
      } else {
        console.error('Brand detection failed')
      }
    } catch (error) {
      console.error('Error detecting brand:', error)
    } finally {
      setIsDetecting(false)
    }
  }

  const createWorkspace = async () => {
    if (!detectionResult) return

    setIsCreatingWorkspace(true)

    try {
      const response = await fetch(`${API_BASE_URL}/api/onboarding/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_email: userEmail,
          user_name: userName,
          brand_input: brandInput,
        }),
      })

      if (response.ok) {
        const result = await response.json()
        setCurrentStep(5)
        
        setTimeout(() => {
          onComplete({
            workspace_id: result.workspace_id,
            brand_id: result.brand_id,
            brand_name: result.brand_name,
            industry: result.industry,
            competitors: result.competitors
          })
        }, 2000)
      } else {
        console.error('Workspace creation failed')
      }
    } catch (error) {
      console.error('Error creating workspace:', error)
    } finally {
      setIsCreatingWorkspace(false)
    }
  }

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1)
    }
  }

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const progress = ((currentStep + 1) / steps.length) * 100

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="w-full max-w-2xl"
      >
        <Card className="bg-gray-900 border-gray-700">
          <CardContent className="p-8">
            <div className="mb-6">
              <Progress value={progress} className="mb-4" />
              <div className="flex justify-between text-sm text-gray-400">
                <span>Step {currentStep + 1} of {steps.length}</span>
                <span>{Math.round(progress)}% Complete</span>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                {currentStep === 0 && (
                  <div className="text-center space-y-6">
                    <div className="flex justify-center">
                      <div className="w-16 h-16 bg-violet-600 rounded-full flex items-center justify-center">
                        <Sparkles className="w-8 h-8 text-white" />
                      </div>
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-white mb-2">{steps[0].title}</h2>
                      <p className="text-gray-400">{steps[0].description}</p>
                    </div>
                    <Button onClick={nextStep} className="bg-violet-600 hover:bg-violet-700">
                      Get Started <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                  </div>
                )}

                {currentStep === 1 && (
                  <div className="space-y-6">
                    <div className="text-center">
                      <h2 className="text-2xl font-bold text-white mb-2">{steps[1].title}</h2>
                      <p className="text-gray-400">{steps[1].description}</p>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="userName" className="text-white">Full Name</Label>
                        <Input
                          id="userName"
                          value={userName}
                          onChange={(e) => setUserName(e.target.value)}
                          placeholder="Enter your full name"
                          className="bg-gray-800 border-gray-600 text-white"
                        />
                      </div>
                      <div>
                        <Label htmlFor="userEmail" className="text-white">Email Address</Label>
                        <Input
                          id="userEmail"
                          type="email"
                          value={userEmail}
                          onChange={(e) => setUserEmail(e.target.value)}
                          placeholder="Enter your email address"
                          className="bg-gray-800 border-gray-600 text-white"
                        />
                      </div>
                    </div>
                    <div className="flex justify-between">
                      <Button variant="outline" onClick={prevStep}>
                        <ArrowLeft className="mr-2 w-4 h-4" /> Back
                      </Button>
                      <Button 
                        onClick={nextStep} 
                        disabled={!userName.trim() || !userEmail.trim()}
                        className="bg-violet-600 hover:bg-violet-700"
                      >
                        Continue <ArrowRight className="ml-2 w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )}

                {currentStep === 2 && (
                  <div className="space-y-6">
                    <div className="text-center">
                      <h2 className="text-2xl font-bold text-white mb-2">{steps[2].title}</h2>
                      <p className="text-gray-400">{steps[2].description}</p>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="brandInput" className="text-white">Brand Name or Website</Label>
                        <Input
                          id="brandInput"
                          value={brandInput}
                          onChange={(e) => setBrandInput(e.target.value)}
                          placeholder="e.g., mentions.so or Your Company Name"
                          className="bg-gray-800 border-gray-600 text-white"
                        />
                      </div>
                      <div className="flex items-center space-x-2 text-sm text-gray-400">
                        <Globe className="w-4 h-4" />
                        <span>We'll automatically detect your industry and competitors</span>
                      </div>
                    </div>
                    <div className="flex justify-between">
                      <Button variant="outline" onClick={prevStep}>
                        <ArrowLeft className="mr-2 w-4 h-4" /> Back
                      </Button>
                      <Button 
                        onClick={detectBrand} 
                        disabled={!brandInput.trim() || isDetecting}
                        className="bg-violet-600 hover:bg-violet-700"
                      >
                        {isDetecting ? (
                          <>
                            <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                            Detecting...
                          </>
                        ) : (
                          <>
                            Detect Brand <ArrowRight className="ml-2 w-4 h-4" />
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                )}

                {currentStep === 3 && detectionResult && (
                  <div className="space-y-6">
                    <div className="text-center">
                      <h2 className="text-2xl font-bold text-white mb-2">{steps[3].title}</h2>
                      <p className="text-gray-400">{steps[3].description}</p>
                    </div>
                    <div className="space-y-4">
                      <div className="bg-gray-800 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="text-lg font-semibold text-white">{detectionResult.brand_name}</h3>
                          <Badge variant="secondary" className="bg-green-600">
                            {detectionResult.confidence}% Confidence
                          </Badge>
                        </div>
                        <p className="text-gray-300 mb-3">{detectionResult.description}</p>
                        <div className="flex items-center space-x-2 mb-3">
                          <Target className="w-4 h-4 text-violet-400" />
                          <span className="text-sm text-gray-400">Industry: {detectionResult.industry}</span>
                        </div>
                        {detectionResult.competitors.length > 0 && (
                          <div>
                            <div className="flex items-center space-x-2 mb-2">
                              <Users className="w-4 h-4 text-violet-400" />
                              <span className="text-sm text-gray-400">Competitors:</span>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {detectionResult.competitors.map((competitor, index) => (
                                <Badge key={index} variant="outline" className="text-xs">
                                  {competitor}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex justify-between">
                      <Button variant="outline" onClick={prevStep}>
                        <ArrowLeft className="mr-2 w-4 h-4" /> Back
                      </Button>
                      <Button 
                        onClick={nextStep} 
                        className="bg-violet-600 hover:bg-violet-700"
                      >
                        Continue to Competitors <ArrowRight className="ml-2 w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )}

                {currentStep === 4 && detectionResult && (
                  <div className="space-y-6">
                    <div className="text-center">
                      <h2 className="text-2xl font-bold text-white mb-2">{steps[4].title}</h2>
                      <p className="text-gray-400">{steps[4].description}</p>
                    </div>
                    <div className="space-y-4">
                      <div className="bg-gray-800 rounded-lg p-4">
                        <div className="flex items-center space-x-2 mb-3">
                          <Users className="w-4 h-4 text-violet-400" />
                          <span className="text-sm text-gray-400">Detected Competitors:</span>
                        </div>
                        <div className="flex flex-wrap gap-2 mb-4">
                          {detectionResult.competitors.map((competitor, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {competitor}
                            </Badge>
                          ))}
                        </div>
                        <p className="text-gray-300 text-sm mb-3">
                          These competitors will be monitored for mentions and analysis. You can add more competitors later in your workspace settings.
                        </p>
                      </div>
                    </div>
                    <div className="flex justify-between">
                      <Button variant="outline" onClick={prevStep}>
                        <ArrowLeft className="mr-2 w-4 h-4" /> Back
                      </Button>
                      <Button 
                        onClick={createWorkspace} 
                        disabled={isCreatingWorkspace}
                        className="bg-violet-600 hover:bg-violet-700"
                      >
                        {isCreatingWorkspace ? (
                          <>
                            <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                            Creating Workspace...
                          </>
                        ) : (
                          <>
                            Create Workspace <ArrowRight className="ml-2 w-4 h-4" />
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                )}

                {currentStep === 5 && (
                  <div className="text-center space-y-6">
                    <div className="flex justify-center">
                      <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center">
                        <CheckCircle className="w-8 h-8 text-white" />
                      </div>
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-white mb-2">{steps[5].title}</h2>
                      <p className="text-gray-400">{steps[5].description}</p>
                    </div>
                    <div className="bg-gray-800 rounded-lg p-4">
                      <p className="text-green-400 text-sm">
                        ✓ Workspace created successfully<br />
                        ✓ Brand monitoring configured<br />
                        ✓ Competitor tracking enabled
                      </p>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
