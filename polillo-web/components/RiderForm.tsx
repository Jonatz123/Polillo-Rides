import React, { useState, useEffect, useRef } from 'react';
import { Rider, Attachment, NewRider } from '../types';
import { PaperclipIcon, XIcon } from './icons';

type LocalFile = {
  file: File;
  name: string;
};

interface RiderFormProps {
  rider: Rider | null;
  onSave: (riderData: NewRider, newAvatarFile?: File, newAttachmentFiles?: File[]) => void;
}

const barangays = [
  "Anawan", "Atulayan", "Bañadero", "Binibitinan", "Bislian", "Bucao",
  "Canicanian", "Kalubakis", "Languyin", "Libjo", "Pamatdan", "Pilion",
  "Pinaglubayan", "Poblacion", "Sabang", "Salipsip", "Sibulan",
  "Tamulaya", "Taluong"
];

const RiderForm: React.FC<RiderFormProps> = ({ rider, onSave }) => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    vehicleModel: '',
    licensePlate: '',
    status: 'Active',
    homeBarangay: '',
  });

  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [newAvatarFile, setNewAvatarFile] = useState<File | undefined>();
  const [existingAttachments, setExistingAttachments] = useState<Attachment[]>([]);
  const [newAttachments, setNewAttachments] = useState<LocalFile[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (rider) {
      setFormData({
        name: rider.name,
        phone: rider.phone,
        vehicleModel: rider.vehicleModel,
        licensePlate: rider.licensePlate,
        status: rider.status,
        homeBarangay: rider.homeBarangay || '',
      });
      setAvatarPreview(rider.avatarUrl);
      setExistingAttachments(rider.attachments || []);
    } else {
        setFormData({
            name: '',
            phone: '',
            vehicleModel: '',
            licensePlate: '',
            status: 'Active',
            homeBarangay: '',
        });
        setAvatarPreview(null);
        setExistingAttachments([]);
    }
    setNewAvatarFile(undefined);
    setNewAttachments([]);
  }, [rider]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setNewAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      const localFiles: LocalFile[] = files.map((file: File) => ({ file, name: file.name }));
      setNewAttachments(prev => [...prev, ...localFiles]);
    }
  };
  
  const handleRemoveExistingAttachment = (url: string) => {
    setExistingAttachments(prev => prev.filter(file => file.url !== url));
  };

  const handleRemoveNewAttachment = (fileName: string) => {
    setNewAttachments(prev => prev.filter(file => file.name !== fileName));
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  };

  const handleAttachClick = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const riderData: NewRider = {
      ...formData,
      rating: rider?.rating || 5,
      status: formData.status as 'Active' | 'Inactive',
      avatarUrl: rider?.avatarUrl || '', 
      attachments: existingAttachments,
      commissionOwed: rider?.commissionOwed || 0,
      currentLocation: rider?.currentLocation || formData.homeBarangay,
    };

    onSave(riderData, newAvatarFile, newAttachments.map(f => f.file));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-base font-medium text-gray-700 dark:text-gray-300 mb-2">Profile Picture</label>
        <div className="flex items-center space-x-4">
            <img src={avatarPreview || 'https://via.placeholder.com/80'} alt="Avatar Preview" className="w-20 h-20 rounded-full object-cover bg-gray-200" />
            <input type="file" id="avatarUrl" accept="image/*" onChange={handleImageChange} className="block w-full text-base text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"/>
        </div>
      </div>
      <div>
        <label htmlFor="name" className="block text-base font-medium text-gray-700 dark:text-gray-300">Name <span className="text-red-500">*</span></label>
        <input type="text" name="name" id="name" value={formData.name} onChange={handleChange} required className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-800 focus:ring-2 focus:ring-blue-800/50 sm:text-base dark:bg-gray-700 dark:border-gray-600 dark:text-white px-4 py-3" />
      </div>
      <div>
        <label htmlFor="phone" className="block text-base font-medium text-gray-700 dark:text-gray-300">Phone <span className="text-red-500">*</span></label>
        <input type="tel" name="phone" id="phone" value={formData.phone} onChange={handleChange} required className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-800 focus:ring-2 focus:ring-blue-800/50 sm:text-base dark:bg-gray-700 dark:border-gray-600 dark:text-white px-4 py-3" />
      </div>
      <div>
        <label htmlFor="homeBarangay" className="block text-base font-medium text-gray-700 dark:text-gray-300">Home Barangay <span className="text-red-500">*</span></label>
        <select name="homeBarangay" id="homeBarangay" value={formData.homeBarangay} onChange={handleChange} required className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-800 focus:ring-2 focus:ring-blue-800/50 sm:text-base dark:bg-gray-700 dark:border-gray-600 dark:text-white px-4 py-3">
            <option value="">Select a Barangay</option>
            {barangays.map(b => <option key={b} value={b}>{b}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="vehicleModel" className="block text-base font-medium text-gray-700 dark:text-gray-300">Vehicle Model <span className="text-red-500">*</span></label>
        <input type="text" name="vehicleModel" id="vehicleModel" value={formData.vehicleModel} onChange={handleChange} required className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-800 focus:ring-2 focus:ring-blue-800/50 sm:text-base dark:bg-gray-700 dark:border-gray-600 dark:text-white px-4 py-3" />
      </div>
      <div>
        <label htmlFor="licensePlate" className="block text-base font-medium text-gray-700 dark:text-gray-300">License Plate <span className="text-red-500">*</span></label>
        <input type="text" name="licensePlate" id="licensePlate" value={formData.licensePlate} onChange={handleChange} required className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-800 focus:ring-2 focus:ring-blue-800/50 sm:text-base dark:bg-gray-700 dark:border-gray-600 dark:text-white px-4 py-3" />
      </div>
      <div>
        <label htmlFor="status" className="block text-base font-medium text-gray-700 dark:text-gray-300">Status</label>
        <select name="status" id="status" value={formData.status} onChange={handleChange} className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-800 focus:ring-2 focus:ring-blue-800/50 sm:text-base dark:bg-gray-700 dark:border-gray-600 dark:text-white px-4 py-3">
          <option>Active</option>
          <option>Inactive</option>
        </select>
      </div>
      <div>
        <label className="block text-base font-medium text-gray-700 dark:text-gray-300">Attachments</label>
        <input
            type="file"
            multiple
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            aria-hidden="true"
        />
        <button
            type="button"
            onClick={handleAttachClick}
            className="mt-2 flex items-center justify-center w-full px-4 py-3 border border-dashed border-gray-300 dark:border-gray-600 rounded-lg text-base font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
        >
            <PaperclipIcon className="w-5 h-5 mr-2" />
            Attach Files
        </button>
        {(existingAttachments.length > 0 || newAttachments.length > 0) && (
            <div className="mt-2 space-y-2 max-h-32 overflow-y-auto">
                {existingAttachments.map((file, index) => (
                    <div key={`${file.name}-${index}`} className="flex items-center justify-between bg-gray-100 dark:bg-gray-700 p-2 rounded-md">
                        <a href={file.url} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 dark:text-blue-400 truncate hover:underline" title={file.name}>{file.name}</a>
                        <button type="button" onClick={() => handleRemoveExistingAttachment(file.url)} aria-label={`Remove ${file.name}`}>
                            <XIcon className="w-4 h-4 text-gray-500 hover:text-red-500"/>
                        </button>
                    </div>
                ))}
                 {newAttachments.map((file, index) => (
                    <div key={`${file.name}-${index}`} className="flex items-center justify-between bg-blue-50 dark:bg-blue-900/40 p-2 rounded-md">
                        <span className="text-sm text-gray-800 dark:text-gray-200 truncate" title={file.name}>{file.name}</span>
                        <button type="button" onClick={() => handleRemoveNewAttachment(file.name)} aria-label={`Remove ${file.name}`}>
                            <XIcon className="w-4 h-4 text-gray-500 hover:text-red-500"/>
                        </button>
                    </div>
                ))}
            </div>
        )}
      </div>
      <div className="flex justify-end pt-4">
        <button type="submit" className="bg-blue-900 text-white font-semibold px-6 py-3 rounded-lg hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
          Save Rider
        </button>
      </div>
    </form>
  );
};

export default RiderForm;
