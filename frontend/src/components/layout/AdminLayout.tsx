import { NavLink, Outlet } from 'react-router-dom';
import {
  Books,
  Buildings,
  ChalkboardTeacher,
  SquaresFour,
  Student,
} from '@phosphor-icons/react';

const ADMIN_NAV = [
  { to: '/admin', label: 'Tổng quan', icon: SquaresFour, end: true },
  { to: '/admin/students', label: 'Sinh viên', icon: Student, end: false },
  { to: '/admin/faculties', label: 'Khoa', icon: Buildings, end: false },
  { to: '/admin/majors', label: 'Ngành', icon: Books, end: false },
  { to: '/admin/classes', label: 'Lớp học', icon: ChalkboardTeacher, end: false },
];

export function AdminLayout() {
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 border-b border-rule pb-3 lg:flex-row lg:items-center lg:justify-between">
        <h1 className="text-xl font-semibold text-ink sm:text-2xl">
          Quản lý đào tạo
        </h1>

        <nav
          aria-label="Menu quản trị"
          className="groove-track flex items-center gap-1 overflow-x-auto p-1"
        >
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className="groove-tab inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium no-underline"
              >
                <Icon size={16} aria-hidden="true" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <Outlet />
    </div>
  );
}
