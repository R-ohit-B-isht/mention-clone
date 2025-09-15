import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { ArrowLeft, ArrowRight, Loader2, Target, Users, CheckCircle } from 'lucide-react';
import { API_BASE_URL } from '../config/constants';

interface BrandCreationFlowProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (brandData: {id: string, name: string, industry: string}) => void;
  workspaceId: string;
}

export const BrandCreationFlow: React.FC<BrandCreationFlowProps> = ({
  isOpen,
  onClose,
  onComplete,
  workspaceId
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [brandInput, setBrandInput] = useState('');
  const [detectionResult, setDetectionResult] = useState<{brand_name: string, industry: string, description: string, competitors: string[]} | null>(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const steps = [
    { id: 'brand-input', title: 'Add New Brand', description: 'Enter your brand name or website URL' },
    { id: 'brand-analysis', title: 'Brand Analysis', description: 'Review the detected brand information' },
    { id: 'brand-created', title: 'Brand Added', description: 'Your new brand has been added to the workspace' }
  ];

  const detectBrand = async () => {
    if (!brandInput.trim()) return;
    setIsDetecting(true);
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/brand-detection/detect`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: brandInput }),
      });

      if (response.ok) {
        const result = await response.json();
        setDetectionResult(result);
        setCurrentStep(1);
      }
    } catch (error) {
      console.error('Error detecting brand:', error);
    } finally {
      setIsDetecting(false);
    }
  };

  const createBrand = async () => {
    if (!detectionResult) return;
    setIsCreating(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/brands/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workspace_id: workspaceId,
          name: detectionResult.brand_name,
          industry: detectionResult.industry,
          competitors: detectionResult.competitors,
          monitoring_goals: ["Brand mentions", "Competitor analysis", "Market sentiment"]
        }),
      });

      if (response.ok) {
        const result = await response.json();
        setCurrentStep(2);
        setTimeout(() => {
          onComplete(result);
          onClose();
        }, 2000);
      }
    } catch (error) {
      console.error('Error creating brand:', error);
    } finally {
      setIsCreating(false);
    }
  };

  if (!isOpen) return null;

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
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-white">{steps[currentStep].title}</h2>
                <Button variant="ghost" onClick={onClose} className="text-gray-400">×</Button>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div key={currentStep}>
                {currentStep === 0 && (
                  <div className="space-y-6">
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
                    <div className="flex justify-end">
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
                            Analyze Brand <ArrowRight className="ml-2 w-4 h-4" />
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                )}

                {currentStep === 1 && detectionResult && (
                  <div className="space-y-6">
                    <div className="bg-gray-800 rounded-lg p-4">
                      <h3 className="text-lg font-semibold text-white mb-3">{detectionResult.brand_name}</h3>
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
                            {detectionResult.competitors.map((competitor: string, index: number) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {competitor}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="flex justify-between">
                      <Button variant="outline" onClick={() => setCurrentStep(0)}>
                        <ArrowLeft className="mr-2 w-4 h-4" /> Back
                      </Button>
                      <Button 
                        onClick={createBrand} 
                        disabled={isCreating}
                        className="bg-violet-600 hover:bg-violet-700"
                      >
                        {isCreating ? (
                          <>
                            <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                            Adding Brand...
                          </>
                        ) : (
                          <>
                            Add Brand <ArrowRight className="ml-2 w-4 h-4" />
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                )}

                {currentStep === 2 && (
                  <div className="text-center space-y-6">
                    <div className="flex justify-center">
                      <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center">
                        <CheckCircle className="w-8 h-8 text-white" />
                      </div>
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-white mb-2">Brand Added Successfully!</h2>
                      <p className="text-gray-400">Your new brand has been added to the workspace</p>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};
