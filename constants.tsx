
import React from 'react';
import { 
  Wrench, 
  Calendar, 
  Package, 
  FileText, 
  Users, 
  LayoutDashboard, 
  TrendingUp,
  BarChart3,
  ClipboardList
} from 'lucide-react';
import { UserRole, Appointment, InventoryItem } from './types';

export const NAVIGATION_ITEMS = [
  { 
    id: 'dashboard', 
    label: 'Dashboard', 
    icon: <LayoutDashboard size={20} />, 
    roles: [UserRole.CUSTOMER, UserRole.STAFF, UserRole.ADMIN] 
  },
  { 
    id: 'sales-summary', 
    label: 'Sales Summary', 
    icon: <TrendingUp size={20} />, 
    roles: [UserRole.ADMIN] 
  },
  { 
    id: 'inventory-summary', 
    label: 'Stock Insights', 
    icon: <ClipboardList size={20} />, 
    roles: [UserRole.ADMIN] 
  },
  { 
    id: 'appointments', 
    label: 'Appointments', 
    icon: <Calendar size={20} />, 
    roles: [UserRole.CUSTOMER, UserRole.STAFF, UserRole.ADMIN] 
  },
  { 
    id: 'services', 
    label: 'Services', 
    icon: <Wrench size={20} />, 
    roles: [UserRole.CUSTOMER, UserRole.STAFF, UserRole.ADMIN] 
  },
  { 
    id: 'inventory', 
    label: 'Inventory', 
    icon: <Package size={20} />, 
    roles: [UserRole.ADMIN] 
  },
  { 
    id: 'invoices', 
    label: 'Billing', 
    icon: <FileText size={20} />, 
    roles: [UserRole.STAFF, UserRole.ADMIN, UserRole.CUSTOMER] 
  },
  { 
    id: 'staff', 
    label: 'Team', 
    icon: <Users size={20} />, 
    roles: [UserRole.ADMIN] 
  }
];

// Mock data for initial load
export const MOCK_INVENTORY: InventoryItem[] = [
  { id: '1', partName: 'Engine Oil (5W-30)', category: 'Fluids', quantity: 45, minThreshold: 10, price: 45.0, lastRestocked: '2024-03-01' },
  { id: '2', partName: 'Brake Pads (Front)', category: 'Braking', quantity: 4, minThreshold: 5, price: 85.0, lastRestocked: '2024-02-15' },
  { id: '3', partName: 'Oil Filter', category: 'Filters', quantity: 20, minThreshold: 8, price: 15.0, lastRestocked: '2024-03-10' },
  { id: '4', partName: 'Air Filter', category: 'Filters', quantity: 2, minThreshold: 5, price: 25.0, lastRestocked: '2024-03-12' },
];

export const MOCK_APPOINTMENTS: Appointment[] = [
  { id: 'a1', customerId: 'c1', customerName: 'John Doe', vehicleInfo: 'Toyota Camry (2020)', date: '2024-05-20', time: '09:00', serviceType: 'Maintenance', status: 'CONFIRMED', description: 'Regular oil change and checkup' },
  { id: 'a2', customerId: 'c2', customerName: 'Jane Smith', vehicleInfo: 'Tesla Model 3', date: '2024-05-21', time: '14:00', serviceType: 'Repair', status: 'PENDING', description: 'Suspension noise in front left' },
];
