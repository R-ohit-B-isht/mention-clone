import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Button } from './ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { Badge } from './ui/badge'
import { Building2, Plus, Users } from 'lucide-react'
import { API_BASE_URL } from '@/config/constants'

interface Brand {
  id: string
  name: string
  industry: string
  competitors: string[]
  monitoring_goals: string[]
  status: string
}

interface BrandSelectorProps {
  selectedBrand: string
  onBrandChange: (brandName: string, brandId: string) => void
  onCreateBrand: () => void
  refreshTrigger?: number
}

export function BrandSelector({ selectedBrand, onBrandChange, onCreateBrand, refreshTrigger }: BrandSelectorProps) {
  const [brands, setBrands] = useState<Brand[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadBrands()
  }, [refreshTrigger])

  const loadBrands = async () => {
    try {
      const workspaceResponse = await fetch(`${API_BASE_URL}/api/workspaces/`)
      if (workspaceResponse.ok) {
        const workspaces = await workspaceResponse.json()
        console.log('BrandSelector: Loading workspaces:', workspaces.length)
        
        let allBrands: Brand[] = []
        for (const workspace of workspaces) {
          const response = await fetch(`${API_BASE_URL}/api/brands/workspace/${workspace.id}`)
          if (response.ok) {
            const brandsData = await response.json()
            console.log(`BrandSelector: Workspace ${workspace.name} has ${brandsData.length} brands`)
            if (brandsData.length > 0) {
              allBrands = brandsData
              break
            }
          }
        }
        setBrands(allBrands)
        console.log('BrandSelector: Set brands:', allBrands.length)
      }
    } catch (error) {
      console.error('Failed to load brands:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center space-x-4"
    >
      <div className="flex items-center space-x-2">
        <Building2 className="w-5 h-5 text-violet-400" />
      </div>
      
      {loading ? (
        <div className="w-48 h-10 bg-gray-800 rounded animate-pulse" />
      ) : brands.length > 0 ? (
        <Select value={selectedBrand} onValueChange={(value) => {
          const brand = brands.find(b => b.name === value)
          if (brand) {
            onBrandChange(brand.name, brand.id)
          }
        }}>
          <SelectTrigger className="w-48 bg-gray-800 border-gray-600">
            <SelectValue placeholder="Select a brand">
              {selectedBrand && (
                <div className="flex items-center space-x-2">
                  <span>{selectedBrand}</span>
                  {brands.find(b => b.name === selectedBrand) && (
                    <Badge variant="secondary" className="text-xs">
                      {brands.find(b => b.name === selectedBrand)?.industry}
                    </Badge>
                  )}
                </div>
              )}
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="bg-gray-800 border-gray-600">
            {brands.map((brand) => (
              <SelectItem key={brand.id} value={brand.name} className="text-white">
                <div className="flex items-center space-x-2">
                  <span>{brand.name}</span>
                  <Badge variant="secondary" className="text-xs">
                    {brand.industry}
                  </Badge>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-400">No brands found</span>
        </div>
      )}
      
      <Button
        variant="outline"
        size="sm"
        onClick={onCreateBrand}
        className="border-violet-600 text-violet-400 hover:bg-violet-600 hover:text-white"
      >
        <Plus className="w-4 h-4 mr-1" />
        Add Brand
      </Button>
      
      {selectedBrand && brands.length > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex items-center space-x-2"
        >
          {brands.find(b => b.name === selectedBrand)?.competitors && brands.find(b => b.name === selectedBrand)?.competitors && brands.find(b => b.name === selectedBrand)!.competitors!.length > 0 && (
            <div className="flex items-center space-x-1">
              <Users className="w-4 h-4 text-gray-400" />
              <span className="text-xs text-gray-400">
                {brands.find(b => b.name === selectedBrand)!.competitors!.length} competitors
              </span>
            </div>
          )}
        </motion.div>
      )}
    </motion.div>
  )
}
