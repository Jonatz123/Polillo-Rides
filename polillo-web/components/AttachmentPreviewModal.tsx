import React from 'react';
import { Attachment } from '../types';
import Modal from './Modal';
import { DownloadIcon } from './icons';

interface AttachmentPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  file: { name: string, type: string, url: string } | null;
}

const AttachmentPreviewModal: React.FC<AttachmentPreviewModalProps> = ({ isOpen, onClose, file }) => {
  if (!isOpen || !file) return null;

  const handleDownload = async () => {
    try {
        const response = await fetch(file.url);
        const blob = await response.blob();
        const downloadUrl = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = downloadUrl;
        a.download = file.name;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
        console.error("Download failed:", error);
        alert("Could not download the file.");
    }
  };

  const renderPreview = () => {
    if (file.type.startsWith('image/')) {
      return <img src={file.url} alt={file.name} className="max-w-full max-h-[70vh] object-contain mx-auto" />;
    }
    if (file.type === 'application/pdf') {
       // Note: PDF preview from Firebase Storage URL might be blocked by browser security (CORS).
       // A direct link is a more reliable fallback.
      return (
        <div className="text-center p-8 bg-gray-100 dark:bg-gray-700 rounded-lg">
             <p className="text-gray-600 dark:text-gray-300 mb-4">Inline PDF preview may be unavailable. Please download to view.</p>
             <a href={file.url} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">Open PDF in new tab</a>
        </div>
      );
    }
    return (
      <div className="text-center p-8 bg-gray-100 dark:bg-gray-700 rounded-lg">
        <p className="text-gray-600 dark:text-gray-300 mb-4">Preview not available for this file type: <span className="font-semibold">{file.type}</span></p>
        <button
          onClick={handleDownload}
          className="flex items-center justify-center mx-auto bg-indigo-500 text-white px-4 py-2 rounded-lg shadow-md hover:bg-indigo-600 transition-colors"
        >
          <DownloadIcon className="w-5 h-5 mr-2" />
          Download File
        </button>
      </div>
    );
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={file.name} size="3xl">
      <div>
        {renderPreview()}
      </div>
    </Modal>
  );
};

export default AttachmentPreviewModal;