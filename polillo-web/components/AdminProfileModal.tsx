import React, { useState, useEffect, useRef } from 'react';
import Modal from './Modal';
import { EditIcon, XIcon, CameraIcon } from './icons';
import { Admin } from '../types';

interface AdminProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  admin: Admin;
  onUpdateAdmin: (adminData: Partial<Admin>, avatarFile?: File) => void;
}

const AdminProfileModal: React.FC<AdminProfileModalProps> = ({ isOpen, onClose, admin, onUpdateAdmin }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState(admin.name);
  const [avatarPreview, setAvatarPreview] = useState(admin.avatarUrl);
  const [newAvatarFile, setNewAvatarFile] = useState<File | undefined>();
  const avatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Reset form when modal is opened or admin data changes
    if (isOpen) {
      setIsEditing(false);
      setEditedName(admin.name);
      setAvatarPreview(admin.avatarUrl);
      setNewAvatarFile(undefined);
    }
  }, [isOpen, admin]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setNewAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleSave = () => {
    onUpdateAdmin({ name: editedName }, newAvatarFile);
    setIsEditing(false);
  };
  
  const handleCancel = () => {
    // Reset to original state
    setEditedName(admin.name);
    setAvatarPreview(admin.avatarUrl);
    setNewAvatarFile(undefined);
    setIsEditing(false);
  };
  
  const handleCloseAndReset = () => {
    setIsEditing(false);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleCloseAndReset} title="" size="sm" position="top" bare>
      <div className="bg-slate-900 text-white rounded-xl shadow-2xl border border-slate-700 w-full max-w-sm mx-auto">
        <div className="flex justify-between items-center p-4 border-b border-slate-700">
          <h2 className="text-xl font-bold text-slate-200">{isEditing ? 'Edit Profile' : 'Admin Profile'}</h2>
          <button onClick={handleCloseAndReset} className="p-1 rounded-full text-slate-400 hover:bg-slate-700 hover:text-white transition-colors">
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex flex-col items-center space-y-4">
            <div className="relative group">
              <img src={avatarPreview} alt="Admin Avatar" className="w-24 h-24 rounded-full object-cover" />
              {isEditing && (
                <>
                  <button
                    onClick={() => avatarInputRef.current?.click()}
                    className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-label="Change profile picture"
                  >
                    <CameraIcon className="w-8 h-8" />
                  </button>
                  <input
                    type="file"
                    ref={avatarInputRef}
                    onChange={handleAvatarChange}
                    className="hidden"
                    accept="image/*"
                  />
                </>
              )}
            </div>

            {isEditing ? (
              <div className="w-full">
                <label htmlFor="admin-name" className="block text-xs font-medium text-slate-400 mb-1">Name</label>
                <input
                  id="admin-name"
                  type="text"
                  value={editedName}
                  onChange={(e) => setEditedName(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            ) : (
               <h3 className="text-2xl font-bold text-slate-100">{admin.name}</h3>
            )}
          </div>
          
          {!isEditing ? (
            <>
              <div className="space-y-3">
                <div className="bg-slate-800 p-3 rounded-lg">
                  <p className="text-xs font-medium text-slate-400">Role</p>
                  <p className="text-slate-100 font-semibold text-lg">{admin.role}</p>
                </div>
                <div className="bg-slate-800 p-3 rounded-lg">
                  <p className="text-xs font-medium text-slate-400">Member Since</p>
                  <p className="text-slate-100 font-semibold text-lg">{admin.memberSince}</p>
                </div>
              </div>

              <button
                onClick={() => setIsEditing(true)}
                className="w-full flex items-center justify-center bg-blue-600 text-white font-semibold px-4 py-3 rounded-lg shadow-md hover:bg-blue-700 transition-colors interactive-scale"
              >
                <EditIcon className="w-5 h-5 mr-2" />
                Edit Profile
              </button>
            </>
          ) : (
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={handleCancel}
                className="px-4 py-2 rounded-md text-sm font-medium bg-slate-600 text-slate-100 hover:bg-slate-500"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 rounded-md text-sm font-medium bg-blue-600 text-white hover:bg-blue-700"
              >
                Save Changes
              </button>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default AdminProfileModal;