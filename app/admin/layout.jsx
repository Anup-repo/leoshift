import AdminAuthWrapper from './AdminAuthWrapper';

export const metadata = {
  title: 'Admin | LeoShift Executive Dashboard',
  description: 'Internal order management dashboard',
  robots: 'noindex, nofollow',
};

export default function AdminLayout({ children }) {
  return <AdminAuthWrapper>{children}</AdminAuthWrapper>;
}
