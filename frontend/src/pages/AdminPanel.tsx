import React, { useState } from 'react';
import Sidebar from '../components/Admin/Sidebar';
import Modal from '../components/Admin/Modal';
import DashboardPage from './Admin/DashboardPage';
import UsersPage from './Admin/UsersPage';
import OrdersPage from './Admin/OrdersPage';
import ProductsPage from './Admin/ProductsPage';
import AnalyticsPage from './Admin/AnalyticsPage';
import AuditLogsPage from './Admin/AuditLogsPage';
import CouponsPage from './Admin/CouponsPage';
import { showSuccess, showError } from "@/utils/toastService";
//import CouponForm from '../components/Admin/CouponForm'; // update path as needed

type ModalType = 'edit-coupon' | 'create-coupon' | '';

interface Item {
  id: string | number;
  [key: string]: any;
}

const AdminPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [showModal, setShowModal] = useState<boolean>(false);
  const [modalType, setModalType] = useState<ModalType>('');
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);

  const openModal = (type: ModalType, item: Item | null = null) => {
    setModalType(type);
    setSelectedItem(item);
    setShowModal(true);
  };

  const closeModal = () => {
    setModalType('');
    setSelectedItem(null);
    setShowModal(false);
  };

  const renderPage = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardPage />;
      case 'users':
        return <UsersPage openModal={openModal} />;
      case 'orders':
        return <OrdersPage openModal={openModal} />;
      case 'products':
        return <ProductsPage openModal={openModal} />;
      case 'coupons':
        return <CouponsPage openModal={openModal} />;
      case 'analytics':
        return <AnalyticsPage />;
      case 'audit':
        return <AuditLogsPage />;
      default:
        return <div className="text-gray-500">Select a valid tab</div>;
    }
  };

  const renderModalContent = () => {
    if (modalType === 'edit-coupon' || modalType === 'create-coupon') {
      return (
        <CouponForm
          initialData={modalType === 'edit-coupon' ? selectedItem : null}
          onSuccess={closeModal}
        />
      );
    }

    return <div className="text-gray-500">Modal type not supported</div>;
  };

  return (
    <div className="min-h-screen flex bg-zinc-300">
      {/* Sidebar */}
      <div className="fixed top-0 left-0 h-full w-64 bg-white shadow-lg z-50">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      </div>

      {/* Main content */}
      <main className="flex-1 ml-64 p-4 md:p-8 w-full">
        <div className="max-w-7xl mx-auto">{renderPage()}</div>
      </main>

      {/* Modal */}
      <Modal
        show={showModal}
        onClose={closeModal}
        title={
          modalType === 'edit-coupon'
            ? 'Edit Coupon'
            : modalType === 'create-coupon'
            ? 'Create Coupon'
            : 'Modal'
        }
      >
        {renderModalContent()}
      </Modal>
    </div>
  );
};

export default AdminPanel;
