namespace XNK_Services.DTO
{
    public class TonKhoQuaTangDto
    {
        public string MaQua { get; set; } = null!;
        public string TenQua { get; set; } = null!;
        public string? TenNhaCungCap { get; set; }   // LEFT JOIN nên có thể null
        public decimal GiaVonBanDau { get; set; }
        public string? LoaiQua { get; set; }
        public string? Mau { get; set; }
        public string? Size { get; set; }
        public string? Logo { get; set; }
        public decimal? GiaBan { get; set; }         // chi nhánh chưa đặt giá thì null
        public string? TenKho { get; set; }          // Warehouse.Name/Code đều cho phép null
        public int SoLuong { get; set; }
        public DateTime NgayTao { get; set; }
        public int TongSoDong { get; set; }          // tổng dòng khớp điều kiện, trước phân trang
    }
    public class DanhMucQuaTangDto
    {
        public string MaQua { get; set; } = null!;
        public string TenQua { get; set; } = null!;
        public string? TenNhaCungCap { get; set; }
        public decimal GiaVonBanDau { get; set; }
        public string? LoaiQua { get; set; }
        public string? Mau { get; set; }
        public string? Size { get; set; }
        public string? Logo { get; set; }
        public string? NguoiTao { get; set; }
        public DateTime NgayTao { get; set; }
        public bool TrangThai { get; set; }
        public int TongSoDong { get; set; }
    }
}
