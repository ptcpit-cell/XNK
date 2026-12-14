export interface MainTab {
  id: string;
  label: string;
  icon: string;
  route: string | null;
  appHasPermission?: string;
}
export interface SubTab {
  id: string;
  label: string;
  icon: string;
  route: string;
  parentId: string; // xác định rõ subtab này thuộc main tab nào
  appHasPermission?: string;
}
export interface PermissionResult {
  permissionId: number;
}
export interface RoleSaveRequest {
  roleId: number;
  tenRole: string;
  permissionIds: number[];
  userIds: number[];
}
export interface RoleRow {
  roleId: number;
  tenRole: string;
  isActived: boolean;
  isDeleted: boolean;
}
export interface PermissionRow {
  permissionId: number;
  permissionName: string;
  component: string;
  isActived: boolean;
}
export interface UserRow {
  userId: number;
  userName: string;
  tenNguoiDung: string;
  chiNhanhId: number;
  tenChiNhanh: string;
  isActived: boolean;
}
export interface UserRoleRow {
  userId: number;
  roleId: number;
}
export interface UserSaveRequest {
  userId: number;
  userName: string;
  tenNguoiDung: string;
  chiNhanhId: number;
  password: string; // rỗng khi sửa và không đổi pass -> backend tự giữ nguyên
  roleIds: number[];
}

export interface TonKhoQuaTang {
  maQua: string;
  tenQua: string;
  tenNhaCungCap: string | null;
  loaiQua: string | null;
  giaVonBanDau: number;
  mau: string | null;
  size: string | null;
  logo: string | null;
  giaBan: number | null;
  tenKho: string | null;
  soLuong: number;
  ngayTao: string;
}

export interface TonKhoPage {
  total: number;
  items: TonKhoQuaTang[];
}

export interface DanhMucQuaTang {
  maQua: string;
  tenQua: string;
  tenNhaCungCap: string | null;
  giaVonBanDau: number;
  loaiQua: string | null;
  mau: string | null;
  size: string | null;
  logo: string | null;
  nguoiTao: string | null;
  ngayTao: string;
  trangThai: boolean;
}

export interface PhieuBanGiaoLine {
  maQua: string;
  tenQua: string;
  soLuong: number;
  ghiChu?: string;          // phân loại mã, màu sắc... nếu có
}
export interface PhieuBanGiao {
  ngay: Date;
  tenBenGiao: string;       // tạm dùng username, đổi sau
  chiNhanhGiao: string;     // tên chi nhánh giao
  tenBenNhan?: string;      // để trống thì in khoảng trắng cho người nhận tự ghi
  chiNhanhNhan: string;     // tên chi nhánh nhận
  ghiChu?: string;
  nguoiLapPhieu?: string;
  lines: PhieuBanGiaoLine[];
}

export interface Supplier{
  id: number;
  code: string;
  name: string;
  address: string;
  phone: string;
  isActived: boolean;
  isDeleted: boolean;
}

export interface Warehouse{
  id: number;
  code: string;
  name: string;
  chiNhanhId: number;
  isActived: boolean;
}