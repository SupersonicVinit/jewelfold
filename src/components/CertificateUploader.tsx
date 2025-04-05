
import { FC, useState, ChangeEvent, useRef } from 'react';
import { FileText, Upload, X, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Certificate } from '@/types/product';
import { generateId, isCertificateFile } from '@/utils/fileUtils';
import { useToast } from '@/components/ui/use-toast';
import { Input } from '@/components/ui/input';

interface CertificateUploaderProps {
  certificates: Certificate[];
  onChange: (certificates: Certificate[]) => void;
}

const CertificateUploader: FC<CertificateUploaderProps> = ({ 
  certificates, 
  onChange 
}) => {
  const [newCertificateName, setNewCertificateName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      
      if (!isCertificateFile(file)) {
        toast({
          title: "Invalid file",
          description: "Please select a PDF file for the certificate",
          variant: "destructive"
        });
        return;
      }
      
      const newCertificate: Certificate = {
        name: newCertificateName || file.name.replace(/\.[^/.]+$/, ""),
        file: file,
        id: generateId()
      };
      
      onChange([...certificates, newCertificate]);
      setNewCertificateName('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const removeCertificate = (id: string) => {
    const updatedCertificates = certificates.filter(cert => cert.id !== id);
    onChange(updatedCertificates);
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        {certificates.map(certificate => (
          <div 
            key={certificate.id} 
            className="flex items-center justify-between p-3 border rounded-md"
          >
            <div className="flex items-center gap-2">
              <FileText size={20} className="text-gold" />
              <span className="text-sm font-medium">{certificate.name}</span>
            </div>
            <button
              type="button"
              onClick={() => removeCertificate(certificate.id)}
              className="text-gray-400 hover:text-red-500"
            >
              <X size={18} />
            </button>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <Input
          type="text"
          value={newCertificateName}
          onChange={(e) => setNewCertificateName(e.target.value)}
          placeholder="Certificate name"
          className="flex-grow"
        />
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="application/pdf"
          className="hidden"
        />
        <Button 
          type="button" 
          variant="outline" 
          onClick={() => fileInputRef.current?.click()}
          className="shrink-0"
        >
          <Plus size={16} className="mr-1" />
          Add
        </Button>
      </div>
    </div>
  );
};

export default CertificateUploader;
