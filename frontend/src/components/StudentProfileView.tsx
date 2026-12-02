import { useState, type ReactNode } from 'react';
import type { StudentProfile } from '../types/api';
import {
  displayValue,
  formatDateTimeVN,
  formatDateVN,
  getInitials,
} from '../lib/format';
import { StatusTag } from './ui/Primitives';

function InfoRow({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className={`text-sm font-medium text-ink truncate ${mono ? 'font-code' : ''}`} title={value}>
        {value}
      </dd>
    </div>
  );
}

export function StudentProfileView({
  profile,
  actions,
  embedded = false,
}: {
  profile: StudentProfile;
  actions?: ReactNode;
  embedded?: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const showAvatar = Boolean(profile.anh_dai_dien && !imgFailed);

  const sheetClass = embedded ? 'bg-cotton text-print' : 'stock-sheet overflow-hidden';

  return (
    <article className={sheetClass}>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-rule px-5 py-4">
        <div className="flex items-center gap-3.5">
          {showAvatar ? (
            <img
              src={profile.anh_dai_dien!}
              alt=""
              width={48}
              height={48}
              onError={() => setImgFailed(true)}
              className="h-12 w-12 shrink-0 rounded-card border border-rule object-cover"
            />
          ) : (
            <div
              aria-hidden="true"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-card border border-rule-2 bg-paper-2 text-base font-semibold text-ink"
            >
              {getInitials(profile.ho_ten)}
            </div>
          )}

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-lg font-semibold text-ink sm:text-xl">{profile.ho_ten}</h1>
              <StatusTag status={profile.trang_thai} />
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-4 gap-y-0.5 text-xs text-muted">
              <span>
                MSSV: <strong className="font-code font-medium text-ink">{profile.mssv}</strong>
              </span>
              <span>
                Lớp: <strong className="font-medium text-ink">{profile.ma_lop}</strong> ({profile.ten_lop})
              </span>
              <span>Khóa {profile.khoa_hoc}</span>
            </div>
          </div>
        </div>

        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </header>

      <div className="grid grid-cols-1 divide-y divide-rule border-b border-rule bg-paper sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        <div className="px-5 py-2.5">
          <p className="text-xs text-muted">Khoa</p>
          <p className="truncate text-sm font-medium text-ink" title={profile.ten_khoa}>
            {profile.ten_khoa}
          </p>
        </div>
        <div className="px-5 py-2.5">
          <p className="text-xs text-muted">Ngành</p>
          <p className="truncate text-sm font-medium text-ink" title={profile.ten_nganh}>
            {profile.ten_nganh}
          </p>
        </div>
        <div className="px-5 py-2.5">
          <p className="text-xs text-muted">Hệ đào tạo</p>
          <p className="text-sm font-medium text-ink">{displayValue(profile.he_dao_tao)}</p>
        </div>
        <div className="px-5 py-2.5">
          <p className="text-xs text-muted">Ngày nhập học</p>
          <p className="text-sm font-medium text-ink">{formatDateVN(profile.ngay_nhap_hoc)}</p>
        </div>
      </div>

      <section className="border-b border-rule px-5 py-3.5">
        <h2 className="text-sm font-semibold text-ink">Cá nhân và giấy tờ</h2>
        <dl className="mt-2.5 grid grid-cols-2 gap-x-5 gap-y-2.5 sm:grid-cols-4">
          <InfoRow label="Ngày sinh" value={formatDateVN(profile.ngay_sinh)} />
          <InfoRow label="Giới tính" value={displayValue(profile.gioi_tinh)} />
          <InfoRow label="Nơi sinh" value={displayValue(profile.noi_sinh)} />
          <InfoRow label="Dân tộc" value={displayValue(profile.dan_toc)} />
          <InfoRow label="Tôn giáo" value={displayValue(profile.ton_giao)} />
          <InfoRow label="Số CCCD" value={displayValue(profile.cccd)} mono />
          <InfoRow label="Ngày cấp CCCD" value={formatDateVN(profile.ngay_cap_cccd)} />
          <InfoRow label="Nơi cấp CCCD" value={displayValue(profile.noi_cap_cccd)} />
        </dl>
      </section>

      <section className="border-b border-rule px-5 py-3.5">
        <h2 className="text-sm font-semibold text-ink">Liên hệ và địa chỉ</h2>
        <dl className="mt-2.5 grid grid-cols-1 gap-x-5 gap-y-2.5 sm:grid-cols-3 lg:grid-cols-4">
          <InfoRow label="Email trường" value={displayValue(profile.email_truong)} />
          <InfoRow label="Email cá nhân" value={displayValue(profile.email_ca_nhan)} />
          <InfoRow label="Số điện thoại" value={displayValue(profile.so_dien_thoai)} mono />
          <InfoRow label="SĐT phụ huynh" value={displayValue(profile.sdt_phu_huynh)} mono />
          <div className="sm:col-span-2">
            <InfoRow label="Địa chỉ thường trú" value={displayValue(profile.dia_chi_thuong_tru)} />
          </div>
          <div className="sm:col-span-2">
            <InfoRow label="Địa chỉ tạm trú" value={displayValue(profile.dia_chi_tam_tru)} />
          </div>
        </dl>
      </section>

      <section className="px-5 py-3.5">
        <h2 className="text-sm font-semibold text-ink">Gia đình và lịch sử</h2>
        <dl className="mt-2.5 grid grid-cols-2 gap-x-5 gap-y-2.5 sm:grid-cols-4">
          <InfoRow label="Họ tên cha" value={displayValue(profile.ho_ten_cha)} />
          <InfoRow label="Họ tên mẹ" value={displayValue(profile.ho_ten_me)} />
          <InfoRow label="Ngày tạo" value={formatDateTimeVN(profile.tao_luc)} />
          <InfoRow label="Cập nhật" value={formatDateTimeVN(profile.cap_nhat_luc)} />
        </dl>
      </section>
    </article>
  );
}
