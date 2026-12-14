namespace XNK_Services.EF
{
    public class Gift
    {
        public int Id { get; set; }
        public string Code { get; set; } = null!;
        public string Name { get; set; } = null!;
        public int SupplierId { get; set; }
        public int MauId { get; set; }
        public int SizeId { get; set; }
        public int LogoId { get; set; }
        public decimal OriginPrice { get; set; }
        public bool IsActive { get; set; }
        public DateTime CreatedAt { get; set; }
        public int CreatedBy { get; set; }
        public bool IsDeleted { get; set; } // Xoá trong danh mục chung, không xoá trong kho
    }
    public class GiftPrice
    {
        public int Id { get; set; }
        public int ChiNhanhId { get; set; }
        public int GiftId { get; set; }
        public decimal Price { get; set; }
        public int? CreatedBy { get; set; }
        public bool IsDeleted { get; set; } // Xoá đối với từng cửa hàng
    }
    public class GiftType
    {
        public int Id { get; set; }
        public string Name { get; set; } = null!;
        public bool IsActived { get; set; }
        public bool IsDeleted { get; set; }
    }
    public class GiftTypeMap
    {
        public int GiftId { get; set; }
        public int TypeId { get; set; }
    }
    public class GiftChange
    {
        public int Id { get; set; }
        public int GiftId { get; set; }
        public int WarehouseId { get; set; }
        public int QtyChange { get; set; }
        public int Quantity { get; set; }
        public DateTime SetTime { get; set; }
    }
}
