import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, ApiClientError } from '../../lib/api';
import { Alert, Card, Spinner } from '../../components/ui/Primitives';

interface Counts {
  faculties: number;
  majors: number;
  classes: number;
  students: number;
}

export function AdminOverviewPage() {
  const [counts, setCounts] = useState<Counts | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.admin.listFaculties({ page: 1, per_page: 1 }),
      api.admin.listMajors({ page: 1, per_page: 1 }),
      api.admin.listClasses({ page: 1, per_page: 1 }),
      api.admin.listStudents({ page: 1, per_page: 1 }),
    ])
      .then(([faculties, majors, classes, students]) => {
        if (!active) return;
        setCounts({
          faculties: faculties.total,
          majors: majors.total,
          classes: classes.total,
          students: students.total,
        });
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof ApiClientError
            ? err.message
            : 'Không thể tải thống kê tổng quan.',
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <Card>
        <Spinner label="Đang tải thống kê…" />
      </Card>
    );
  }

  if (error || !counts) {
    return <Alert variant="error">{error || 'Không thể tải dữ liệu.'}</Alert>;
  }

  const stats = [
    { label: 'Khoa', value: counts.faculties, to: '/admin/faculties' },
    { label: 'Ngành', value: counts.majors, to: '/admin/majors' },
    { label: 'Lớp học', value: counts.classes, to: '/admin/classes' },
    { label: 'Sinh viên', value: counts.students, to: '/admin/students' },
  ];

  const steps = [
    { step: 1, title: 'Khoa', done: counts.faculties > 0, to: '/admin/faculties' },
    { step: 2, title: 'Ngành', done: counts.majors > 0, to: '/admin/majors' },
    { step: 3, title: 'Lớp học', done: counts.classes > 0, to: '/admin/classes' },
    { step: 4, title: 'Sinh viên', done: counts.students > 0, to: '/admin/students' },
  ];

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden">
        <div className="grid grid-cols-2 divide-y divide-rule lg:grid-cols-4 lg:divide-x lg:divide-y-0">
          {stats.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="block p-5 no-underline transition-colors hover:bg-paper"
            >
              <p className="text-sm font-medium whitespace-nowrap text-muted">
                {item.label}
              </p>
              <p className="font-code mt-1.5 text-3xl font-semibold text-ink">
                {item.value}
              </p>
            </Link>
          ))}
        </div>
      </Card>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-ink">
          Thứ tự tạo dữ liệu
        </h2>
        <ol className="divide-y divide-rule border-y border-rule">
          {steps.map((s) => (
            <li
              key={s.step}
              className="flex items-center justify-between gap-3 py-3"
            >
              <div className="flex items-center gap-3">
                <span className="font-code text-xs font-semibold text-muted">
                  0{s.step}
                </span>
                <span className="text-sm font-medium text-ink">{s.title}</span>
                {s.done && (
                  <span className="text-xs font-medium text-success">
                    Đã có dữ liệu
                  </span>
                )}
              </div>
              <Link
                to={s.to}
                className="text-sm font-medium whitespace-nowrap text-ink underline hover:text-accent-2"
              >
                Mở danh sách
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
