import React from 'react';
import { Admin, Rider } from '../types';
import Modal from './Modal';
import { CheckIcon, DownloadIcon } from './icons';
import { Logo, logoBase64DataUri } from './Logo';

interface CommissionHistoryItem {
  id: string;
  passengerName: string;
  date: string;
  fare: number;
  commission: number;
  pickupLocation: string;
  dropoffLocation: string;
}

interface PaidConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  admin: Admin;
  rider: Rider;
  history: CommissionHistoryItem[];
}

const handleDownloadReport = (rider: Rider, history: CommissionHistoryItem[], admin: Admin) => {
  const reportTitle = `Trip Report for ${rider.name}`;
  const generatedDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric'
  });

  const styles = `
    <style>
      body { font-family: 'Inter', sans-serif; margin: 20px; color: #333; }
      h1, h2 { color: #1e3a8a; border-bottom: 2px solid #1e3a8a; padding-bottom: 5px; }
      h1 { font-size: 24px; }
      h2 { font-size: 18px; margin-top: 30px; }
      table { width: 100%; border-collapse: collapse; margin-top: 15px; }
      th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
      th { background-color: #f2f2f2; }
      .summary { margin-top: 20px; padding: 15px; background-color: #eef2ff; border-left: 4px solid #4f46e5; }
      .summary p { margin: 5px 0; }
      .header { display: flex; justify-content: space-between; align-items: center; }
      .header img { width: 80px; height: 80px; object-fit: contain;}
      .signatory { margin-top: 80px; display: grid; grid-template-columns: 1fr 1fr; gap: 50px; }
      .signatory-box { border-top: 1px solid #333; padding-top: 10px; text-align: center; font-size: 14px; }
      @media print {
          .no-print { display: none; }
          body { -webkit-print-color-adjust: exact; }
      }
    </style>
  `;

  const tableRows = history.map(item => `
    <tr>
      <td>${item.date}</td>
      <td>${item.passengerName}</td>
      <td>${item.pickupLocation} &rarr; ${item.dropoffLocation}</td>
      <td>₱${item.fare.toFixed(2)}</td>
      <td>₱${item.commission.toFixed(2)}</td>
    </tr>
  `).join('');

  const totalRides = history.length;
  const totalFare = history.reduce((sum, item) => sum + item.fare, 0);
  const totalCommission = history.reduce((sum, item) => sum + item.commission, 0);

  const htmlContent = `
    <html>
      <head>
        <title>${reportTitle}</title>
        ${styles}
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
      </head>
      <body>
        <div class="header">
          <div>
            <h1>${reportTitle}</h1>
            <p>Report Generated: ${generatedDate}</p>
          </div>
           <img src="${logoBase64DataUri}" alt="Logo" />
        </div>

        <div class="summary">
          <h2>Summary</h2>
          <p><strong>Total Completed Rides:</strong> ${totalRides}</p>
          <p><strong>Total Fare Collected:</strong> ₱${totalFare.toFixed(2)}</p>
          <p><strong>Total Commission Paid:</strong> ₱${totalCommission.toFixed(2)}</p>
        </div>

        <h2>Trip Details</h2>
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Passenger</th>
              <th>Barangay-Destination</th>
              <th>Fare</th>
              <th>Commission (15%)</th>
            </tr>
          </thead>
          <tbody>
            ${tableRows}
          </tbody>
        </table>

        <div class="signatory">
            <div class="signatory-box">${rider.name}<br>(Driver's Signature)</div>
            <div class="signatory-box">${admin.name}<br>(Polillo Rides Admin)</div>
        </div>
      </body>
    </html>
  `;

  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.focus();
    // Use a timeout to ensure content has time to render before printing.
    setTimeout(() => {
        printWindow.print();
        // The print window is intentionally not closed automatically.
        // This prevents race conditions where the window closes before the user
        // can interact with the print dialog, which was causing errors.
        // The user can manually close the tab after printing or saving.
    }, 500);
  }
};


const PaidConfirmationModal: React.FC<PaidConfirmationModalProps> = ({ isOpen, onClose, admin, rider, history }) => {
  if (!isOpen || !rider) return null;
  
  const onDownloadClick = () => {
    handleDownloadReport(rider, history, admin);
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Payment Confirmed">
      <div className="text-center p-4">
        <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-emerald-100 dark:bg-emerald-900">
            <CheckIcon className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
        </div>
        <h3 className="text-base leading-6 font-medium text-gray-900 dark:text-white mt-3">
            Commission Paid Successfully!
        </h3>
        <div className="mt-2 px-4 py-2">
            <p className="text-sm text-gray-500 dark:text-gray-400">
                The commission owed by {rider.name} has been reset to ₱0.00. You can now download a PDF report of their recent trips for your records.
            </p>
        </div>
        <div className="items-center px-4 py-3 space-y-2 sm:space-y-0 sm:flex sm:flex-row-reverse sm:gap-2">
            <button
                onClick={onDownloadClick}
                className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-3 py-1.5 bg-blue-900 text-sm font-medium text-white hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:w-auto"
            >
                <DownloadIcon className="w-4 h-4 mr-2" />
                Download PDF Report
            </button>
            <button
                onClick={onClose}
                type="button"
                className="w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-3 py-1.5 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:w-auto dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-600"
            >
                Done
            </button>
        </div>
      </div>
    </Modal>
  );
};

export default PaidConfirmationModal;