
import { FC } from 'react';
import { Gemstone } from '@/types/product';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Plus, Trash2 } from 'lucide-react';
import { generateId } from '@/utils/fileUtils';

interface GemstoneInputProps {
  gemstones: Gemstone[];
  onChange: (gemstones: Gemstone[]) => void;
}

const GemstoneInput: FC<GemstoneInputProps> = ({ gemstones, onChange }) => {
  const addGemstone = () => {
    const newGemstone = {
      name: '',
      quantity: undefined,
      weight: '',
      quality: '',
      id: generateId()
    };
    onChange([...gemstones, newGemstone]);
  };

  const updateGemstone = (index: number, field: keyof Gemstone, value: string | number | undefined) => {
    const updated = [...gemstones];
    updated[index] = { ...updated[index], [field]: value };
    onChange(updated);
  };

  const removeGemstone = (index: number) => {
    const updated = gemstones.filter((_, i) => i !== index);
    onChange(updated);
  };

  return (
    <div className="space-y-4">
      {gemstones.map((gemstone, index) => (
        <div key={index} className="p-4 border rounded-md space-y-3 relative">
          <button
            type="button"
            onClick={() => removeGemstone(index)}
            className="absolute top-2 right-2 text-gray-400 hover:text-red-500"
          >
            <Trash2 size={16} />
          </button>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Gemstone Name</label>
            <Input
              value={gemstone.name}
              onChange={(e) => updateGemstone(index, 'name', e.target.value)}
              placeholder="Diamond, Ruby, Emerald, etc."
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="space-y-2">
              <label className="text-sm font-medium">Quantity</label>
              <Input
                type="number"
                min="0"
                value={gemstone.quantity || ''}
                onChange={(e) => updateGemstone(index, 'quantity', e.target.value ? Number(e.target.value) : undefined)}
                placeholder="1"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Weight (carats)</label>
              <Input
                value={gemstone.weight || ''}
                onChange={(e) => updateGemstone(index, 'weight', e.target.value)}
                placeholder="0.5"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Quality/Grade</label>
              <Input
                value={gemstone.quality || ''}
                onChange={(e) => updateGemstone(index, 'quality', e.target.value)}
                placeholder="VVS1, VS2, etc."
              />
            </div>
          </div>
        </div>
      ))}

      <Button type="button" variant="outline" onClick={addGemstone} className="w-full">
        <Plus size={16} className="mr-1" />
        Add Gemstone
      </Button>
    </div>
  );
};

export default GemstoneInput;
