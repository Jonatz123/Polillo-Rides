import React, { useState, useEffect } from 'react';
import { Passenger, NewPassenger } from '../types';

interface PassengerFormProps {
  passenger: Passenger | null;
  onSave: (passengerData: NewPassenger, newAvatarFile?: File) => void;
}

const PassengerForm: React.FC<PassengerFormProps> = ({ passenger, onSave }) => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
  });
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [newAvatarFile, setNewAvatarFile] = useState<File | undefined>();

  useEffect(() => {
    if (passenger) {
      setFormData({
        name: passenger.name,
        phone: passenger.phone,
      });
      setAvatarPreview(passenger.avatarUrl);
    } else {
        setFormData({
            name: '',
            phone: '',
        });
        setAvatarPreview(null);
    }
    setNewAvatarFile(undefined);
  }, [passenger]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const passengerData: NewPassenger = {
      name: formData.name,
      phone: formData.phone,
      avatarUrl: passenger?.avatarUrl || '', 
      notes: passenger?.notes || '',
    };
    onSave(passengerData, newAvatarFile);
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
      
      <div className="flex justify-end pt-4">
        <button type="submit" className="bg-blue-900 text-white font-semibold px-6 py-3 rounded-lg hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
          Save Passenger
        </button>
      </div>
    </form>
  );
};

export default PassengerForm;
